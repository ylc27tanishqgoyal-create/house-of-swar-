import { NextResponse } from "next/server";

const VALID_ARCHIVES: Record<string, { id: "archive_001" | "archive_002"; name: string }> = {
  archive_001: {
    id: "archive_001",
    name: "Journey of Sitar",
  },
  "journey-of-sitar": {
    id: "archive_001",
    name: "Journey of Sitar",
  },
  archive_002: {
    id: "archive_002",
    name: "Mayuri Veena",
  },
  "mayuri-veena": {
    id: "archive_002",
    name: "Mayuri Veena",
  },
};

function formatMobileNumber(rawMobile: string): string | null {
  const trimmed = rawMobile.trim();
  const digitsOnly = trimmed.replace(/[\s\-\(\)\.+]/g, "");

  const indianCore = trimmed
    .replace(/[\s\-\(\)]/g, "")
    .replace(/^(\+91|91|0)/, "");
  if (/^[6-9]\d{9}$/.test(indianCore)) {
    return `+91 ${indianCore}`;
  }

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
    const archiveId = (body.archiveId || body.archive_id)?.toString().trim();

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

    if (!archiveId || !VALID_ARCHIVES[archiveId]) {
      return NextResponse.json(
        { error: "Please select an archive (Journey of Sitar or Mayuri Veena)." },
        { status: 400 }
      );
    }

    const archive = VALID_ARCHIVES[archiveId];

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
        { error: "We are unable to process your enquiry right now. Please try again shortly." },
        { status: 500 }
      );
    }

    const headers = buildSupabaseHeaders(supabaseKey);

    const insertPayload = {
      full_name: fullName.slice(0, 200),
      email: email.toLowerCase().slice(0, 254),
      mobile_number: formattedMobile,
      archive_id: archive.id,
      archive_name: archive.name,
      enquiry_status: "NEW",
      submitted_at: new Date().toISOString(),
    };

    const dbResponse = await fetch(`${supabaseUrl}/rest/v1/swar_beloved_archive_enquiries`, {
      method: "POST",
      headers,
      body: JSON.stringify(insertPayload),
    });

    if (!dbResponse.ok) {
      const dbErrorText = await dbResponse.text();
      console.error(
        "[House of Swar] swar_beloved_archive_enquiries insertion failed:",
        dbResponse.status,
        dbErrorText
      );

      return NextResponse.json(
        {
          error: "We could not record your enquiry right now. Please try again shortly.",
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
          source: `swar_beloved_archive_${archive.id}`,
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
        fullName: insertPayload.full_name,
        email: insertPayload.email,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("[House of Swar] Swar Beloved archive enquiry exception:", error);
    return NextResponse.json(
      {
        error: "We could not record your enquiry right now. Please try again shortly.",
      },
      { status: 500 }
    );
  }
}
