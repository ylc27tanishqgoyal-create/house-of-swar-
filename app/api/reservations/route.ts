import { NextResponse } from "next/server";

// Trusted backend configuration — prices are NEVER trusted from the client
const ARCHIVE_CONFIG: Record<
  string,
  {
    id: string;
    name: string;
    code: string;
    acquisitionValue: number;
    reservationAmount: number;
    remainingBalance: number;
    editionSize: number;
  }
> = {
  "journey-of-sitar": {
    id: "journey-of-sitar",
    name: "Archive 001 — Journey of Sitar",
    code: "SIT",
    acquisitionValue: 50000,
    reservationAmount: 20000,
    remainingBalance: 30000,
    editionSize: 5,
  },
  "mayuri-veena": {
    id: "mayuri-veena",
    name: "Archive 002 — Mayuri Veena",
    code: "MV",
    acquisitionValue: 500000,
    reservationAmount: 150000,
    remainingBalance: 350000,
    editionSize: 8,
  },
};

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    const archiveId = (formData.get("archiveId") as string)?.trim();
    const customerName = (formData.get("customerName") as string)?.trim();
    const mobileNumber = (formData.get("mobileNumber") as string)?.trim();
    const email = (formData.get("email") as string)?.trim();
    const screenshot = formData.get("screenshot") as File | null;

    // 1. Validate Archive Selection against trusted configuration
    if (!archiveId || !ARCHIVE_CONFIG[archiveId]) {
      return NextResponse.json(
        { error: "Please select a valid archive collection." },
        { status: 400 }
      );
    }
    const archive = ARCHIVE_CONFIG[archiveId];

    // 2. Validate Customer Name
    if (!customerName || customerName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }

    // 3. Validate Indian Mobile Number (10 digits starting with 6-9, ignoring optional +91 or leading 0)
    const cleanedMobile = mobileNumber ? mobileNumber.replace(/[\s\-\(\)]/g, "").replace(/^(\+91|91|0)/, "") : "";
    if (!/^[6-9]\d{9}$/.test(cleanedMobile)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }

    // 4. Validate Email Address Format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    // 5. Validate Payment Screenshot
    if (!screenshot || !(screenshot instanceof File) || screenshot.size === 0) {
      return NextResponse.json(
        { error: "Please attach your bank transfer payment receipt." },
        { status: 400 }
      );
    }

    // Max upload size: 10MB
    const MAX_FILE_SIZE = 10 * 1024 * 1024;
    if (screenshot.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Payment screenshot must be smaller than 10MB." },
        { status: 400 }
      );
    }

    // Allowed image formats
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowedTypes.includes(screenshot.type.toLowerCase())) {
      return NextResponse.json(
        { error: "Only JPG, PNG, and WEBP image formats are supported." },
        { status: 400 }
      );
    }

    // 5. Generate unique prestigious reservation reference number
    const randomHex = Math.floor(1000 + Math.random() * 9000);
    const reservationReference = `HOS-2026-${archive.code}-${randomHex}`;

    // Compute extension & storage filename
    let ext = "jpg";
    let contentType = "image/jpeg";
    const lowerName = (screenshot.name || "").toLowerCase();
    const mime = (screenshot.type || "").toLowerCase();

    if (mime.includes("png") || lowerName.endsWith(".png")) {
      ext = "png";
      contentType = "image/png";
    } else if (mime.includes("webp") || lowerName.endsWith(".webp")) {
      ext = "webp";
      contentType = "image/webp";
    } else {
      ext = "jpg";
      contentType = "image/jpeg";
    }

    // Structure path as: reservations/{reservation_reference}/{filename}
    const sanitizedOriginalName = (screenshot.name || `payment-receipt.${ext}`)
      .replace(/[^a-zA-Z0-9._-]/g, "_");
    const storagePath = `reservations/${reservationReference}/${sanitizedOriginalName}`;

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

    // 7. Upload screenshot to Supabase Storage bucket 'reservation-payments' as a genuine image binary
    const arrayBuf = await screenshot.arrayBuffer();
    const screenshotBuffer = Buffer.from(arrayBuf);
    const storageUploadUrl = `${supabaseUrl}/storage/v1/object/reservation-payments/${storagePath}`;

    const uploadResponse = await fetch(storageUploadUrl, {
      method: "POST",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        "Content-Type": contentType,
        "Content-Length": screenshotBuffer.length.toString(),
        "x-upsert": "false",
      },
      body: screenshotBuffer,
    });

    if (!uploadResponse.ok) {
      const uploadErrorText = await uploadResponse.text();
      console.error("[House of Swar] Screenshot storage upload failed:", uploadResponse.status, uploadErrorText);
      return NextResponse.json(
        {
          error: `Payment screenshot upload failed: ${uploadErrorText}`,
        },
        { status: 502 }
      );
    }

    const publicScreenshotUrl = `${supabaseUrl}/storage/v1/object/public/reservation-payments/${storagePath}`;

    // 8. Insert record into Supabase reservations table
    const tableInsertUrl = `${supabaseUrl}/rest/v1/reservations`;
    const insertPayload = {
      reservation_reference: reservationReference,
      archive_id: archive.id,
      archive_name: archive.name,
      customer_name: customerName,
      mobile_number: `+91 ${cleanedMobile}`,
      email: email.toLowerCase(),
      acquisition_value: archive.acquisitionValue,
      reservation_amount: archive.reservationAmount,
      remaining_balance: archive.remainingBalance,
      payment_screenshot_path: storagePath,
      payment_screenshot_url: publicScreenshotUrl,
      payment_status: "UNVERIFIED",
      status: "SUBMITTED",
      submitted_at: new Date().toISOString(),
    };

    const dbResponse = await fetch(tableInsertUrl, {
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
      console.error("[House of Swar] Database insertion failed:", dbResponse.status, dbErrorText);
      let parsedError: { message?: string; code?: string; details?: string; hint?: string } | null = null;
      try {
        parsedError = JSON.parse(dbErrorText);
      } catch {
        parsedError = null;
      }

      const errorMessage = parsedError?.message
        ? `Database error: ${parsedError.message}${parsedError.details ? ` (${parsedError.details})` : ""}`
        : "Could not record reservation in Supabase. Please ensure the 'reservations' table exists or run the SQL migration in Supabase SQL Editor.";

      return NextResponse.json(
        {
          error: errorMessage,
          code: parsedError?.code,
          details: parsedError?.details || dbErrorText,
        },
        { status: 502 }
      );
    }

    // 9. Also record customer email into emails table for communications registry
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
          source: `reservation_${archive.id}`,
          created_at: new Date().toISOString(),
        }),
      });
    } catch (e) {
      console.warn("[House of Swar] Note: emails table insert skipped or optional:", e);
    }

    // 10. Immediate success response with reservation data (no misleading payment claims)
    return NextResponse.json(
      {
        success: true,
        reference: reservationReference,
        archiveId: archive.id,
        archiveName: archive.name,
        customerName: customerName,
        email: email.toLowerCase(),
        mobileNumber: `+91 ${cleanedMobile}`,
        acquisitionValue: archive.acquisitionValue,
        reservationAmount: archive.reservationAmount,
        remainingBalance: archive.remainingBalance,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("[House of Swar] Reservation submission error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "An unexpected error occurred while processing reservation.",
      },
      { status: 500 }
    );
  }
}
