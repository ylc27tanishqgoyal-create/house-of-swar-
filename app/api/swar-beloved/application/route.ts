import { NextResponse } from "next/server";

function formatMobileNumber(rawMobile: string): string | null {
  const trimmed = rawMobile.trim();
  const digitsOnly = trimmed.replace(/[\s\-\(\)\.+]/g, "");

  // Standard 10-digit Indian mobile number (with or without +91 / 91 / 0 prefix)
  const indianCore = trimmed
    .replace(/[\s\-\(\)]/g, "")
    .replace(/^(\+91|91|0)/, "");
  if (/^[6-9]\d{9}$/.test(indianCore)) {
    return `+91 ${indianCore}`;
  }

  // Allow valid international mobile numbers (7 to 15 digits)
  if (/^\d{7,15}$/.test(digitsOnly)) {
    return trimmed.startsWith("+") ? trimmed : `+${digitsOnly}`;
  }

  return null;
}

function buildSupabaseHeaders(supabaseKey: string): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: supabaseKey,
    "Content-Type": "application/json",
    Prefer: "return=minimal",
  };
  // Only include Bearer token when using a JWT-formatted key (legacy anon or service_role)
  if (supabaseKey.startsWith("eyJ")) {
    headers.Authorization = `Bearer ${supabaseKey}`;
  }
  return headers;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const fullName = (body.fullName || body.full_name)?.toString().trim();
    const email = body.email?.toString().trim();
    const rawMobile = (body.mobileNumber || body.mobile_number)?.toString().trim();
    const musicConnection = (body.musicConnection || body.music_connection)?.toString().trim();
    const reasonForJoining = (body.reasonForJoining || body.reason_for_joining)?.toString().trim();

    if (!fullName || fullName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const formattedMobile = rawMobile ? formatMobileNumber(rawMobile) : null;
    if (!formattedMobile) {
      return NextResponse.json(
        { error: "Please enter a valid mobile number." },
        { status: 400 }
      );
    }

    if (!musicConnection || musicConnection.length < 3) {
      return NextResponse.json(
        { error: "Please share your connection with Indian classical music." },
        { status: 400 }
      );
    }

    if (!reasonForJoining || reasonForJoining.length < 3) {
      return NextResponse.json(
        { error: "Please share why you would like to be part of Swar Beloved." },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      console.error("[House of Swar] Supabase credentials are missing in environment.");
      return NextResponse.json(
        { error: "We are unable to process your application right now. Please try again shortly." },
        { status: 500 }
      );
    }

    const headers = buildSupabaseHeaders(supabaseKey);

    const insertPayload = {
      full_name: fullName.slice(0, 200),
      email: email.toLowerCase().slice(0, 254),
      mobile_number: formattedMobile,
      music_connection: musicConnection,
      reason_for_joining: reasonForJoining,
      application_status: "NEW",
      submitted_at: new Date().toISOString(),
    };

    const dbResponse = await fetch(`${supabaseUrl}/rest/v1/swar_beloved_applications`, {
      method: "POST",
      headers,
      body: JSON.stringify(insertPayload),
    });

    if (!dbResponse.ok) {
      const dbErrorText = await dbResponse.text();
      console.error(
        "[House of Swar] swar_beloved_applications insertion failed:",
        dbResponse.status,
        dbErrorText
      );

      return NextResponse.json(
        {
          error: "We could not record your application right now. Please try again shortly.",
        },
        { status: 502 }
      );
    }

    // Non-blocking communications registry insert
    try {
      await fetch(`${supabaseUrl}/rest/v1/emails`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          email: email.toLowerCase(),
          customer_name: fullName,
          source: "swar_beloved_community",
          created_at: new Date().toISOString(),
        }),
      });
    } catch {
      // Non-blocking
    }

    return NextResponse.json(
      {
        success: true,
        fullName: insertPayload.full_name,
        email: insertPayload.email,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("[House of Swar] Swar Beloved application exception:", error);
    return NextResponse.json(
      {
        error: "We could not record your application right now. Please try again shortly.",
      },
      { status: 500 }
    );
  }
}
