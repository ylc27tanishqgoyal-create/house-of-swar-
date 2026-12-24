import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const suggestionText = (body.suggestion_text || body.suggestion || "") as string;

    // 1. Validate that textarea is not empty and has meaningful content
    if (!suggestionText || typeof suggestionText !== "string" || suggestionText.trim().length < 5) {
      return NextResponse.json(
        { error: "Please describe a cultural tradition, instrument, period, or story (at least 5 characters)." },
        { status: 400 }
      );
    }

    const trimmed = suggestionText.trim();

    // 2. Supabase connection
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json(
        { error: "Supabase connection is not configured on the server." },
        { status: 500 }
      );
    }

    // 3. Insert into public.suggestions table
    const response = await fetch(`${supabaseUrl}/rest/v1/suggestions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        suggestion_text: trimmed,
        submitted_at: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[House of Swar] Supabase insert failed:", response.status, errorText);
      return NextResponse.json(
        {
          error:
            "Could not save your suggestion. Please ensure the 'suggestions' table has been created via SQL Editor in Supabase.",
          details: errorText,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    console.error("[House of Swar] Suggestion API error:", message);
    return NextResponse.json({ error: "Failed to process submission." }, { status: 500 });
  }
}
