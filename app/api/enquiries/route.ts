import { NextResponse } from "next/server";

// Valid archive mapping
const VALID_ARCHIVES: Record<string, { id: string; name: string }> = {
  "journey-of-sitar": {
    id: "journey-of-sitar",
    name: "Journey of Sitar",
  },
  "mayuri-veena": {
    id: "mayuri-veena",
    name: "Mayuri Veena",
  },
};

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const archiveId = (body.archiveId || body.archive_id)?.toString().trim();
    const customerName = (body.customerName || body.customer_name)?.toString().trim();
    const email = (body.email)?.toString().trim();
    const rawMobile = (body.mobileNumber || body.mobile_number)?.toString().trim();
    const rawNote = (body.note)?.toString().trim();

    // 1. Validate Archive Selection
    if (!archiveId || !VALID_ARCHIVES[archiveId]) {
      return NextResponse.json(
        { error: "Please select a collectible archive (Journey of Sitar or Mayuri Veena)." },
        { status: 400 }
      );
    }
    const archive = VALID_ARCHIVES[archiveId];

    // 2. Validate Customer Name
    if (!customerName || customerName.length < 2) {
      return NextResponse.json(
        { error: "Please provide your full name." },
        { status: 400 }
      );
    }

    // 3. Validate Email Format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    // 4. Validate Indian Mobile Number (10 digits starting with 6, 7, 8, or 9)
    const cleanedMobile = rawMobile
      ? rawMobile.replace(/[\s\-\(\)]/g, "").replace(/^(\+91|91|0)/, "")
      : "";
    if (!/^[6-9]\d{9}$/.test(cleanedMobile)) {
      return NextResponse.json(
        { error: "Please provide a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }
    const formattedMobile = `+91 ${cleanedMobile}`;

    // 5. Clean Optional Note
    const note = rawNote && rawNote.length > 0 ? rawNote.slice(0, 2000) : null;

    // 6. Supabase Credentials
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

    // 7. Insert Record into private_enquiries
    const insertPayload = {
      archive_id: archive.id,
      archive_name: archive.name,
      customer_name: customerName,
      email: email.toLowerCase(),
      mobile_number: formattedMobile,
      note: note,
      enquiry_status: "NEW", // Strictly enforced by backend / database default
      submitted_at: new Date().toISOString(),
    };

    const insertUrl = `${supabaseUrl}/rest/v1/private_enquiries`;

    const dbResponse = await fetch(insertUrl, {
      method: "POST",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(insertPayload),
    });

    if (!dbResponse.ok) {
      const dbErrorText = await dbResponse.text();
      console.error("[House of Swar] private_enquiries insertion failed:", dbResponse.status, dbErrorText);

      let parsedError: { message?: string; code?: string; details?: string; hint?: string } | null = null;
      try {
        parsedError = JSON.parse(dbErrorText);
      } catch {
        parsedError = null;
      }

      // Check for missing table code (PGRST205 or 42P01)
      const isMissingTable =
        parsedError?.code === "PGRST205" ||
        parsedError?.code === "42P01" ||
        dbErrorText.includes("Could not find the table");

      const isRlsError =
        parsedError?.code === "42501" ||
        dbErrorText.includes("row-level security");

      let errorMessage = "Could not record enquiry in Supabase. Please ensure the 'private_enquiries' table exists and RLS allows inserts.";

      if (isMissingTable) {
        errorMessage = "The 'private_enquiries' table is not yet created in Supabase. Please run the SQL migration in your Supabase SQL Editor: 'supabase/migrations/20261118_create_private_enquiries_table.sql'.";
      } else if (isRlsError) {
        errorMessage = "Supabase Row-Level Security policy blocked the enquiry. Please run the updated SQL migration in Supabase SQL Editor: 'supabase/migrations/20261118_create_private_enquiries_table.sql'.";
      } else if (parsedError?.message) {
        errorMessage = `Database error: ${parsedError.message}`;
      }

      return NextResponse.json(
        {
          error: errorMessage,
          code: parsedError?.code,
          details: parsedError?.details || dbErrorText,
        },
        { status: 502 }
      );
    }

    // 8. Also record customer email into emails table for communications registry
    try {
      const emailsInsertUrl = `${supabaseUrl}/rest/v1/emails`;
      await fetch(emailsInsertUrl, {
        method: "POST",
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          email: email.toLowerCase(),
          customer_name: customerName,
          source: `enquiry_${archive.id}`,
          created_at: new Date().toISOString(),
        }),
      });
    } catch {
      // Non-blocking
    }

    return NextResponse.json(
      {
        success: true,
        archiveId: archive.id,
        archiveName: archive.name,
        customerName: customerName,
        email: email.toLowerCase(),
        mobileNumber: formattedMobile,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("[House of Swar] Enquiry submission exception:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred while processing your enquiry.",
      },
      { status: 500 }
    );
  }
}
