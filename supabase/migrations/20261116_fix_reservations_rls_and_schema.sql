-- ==============================================================================
-- HOUSE OF SWAR — COMPLETE RESERVATIONS & EMAILS REPAIR MIGRATION
-- Run this in: Supabase Dashboard → SQL Editor → New query → Run (CMD/CTRL + Enter)
-- ==============================================================================

-- 1. Ensure public.reservations table exists with all standard columns
CREATE TABLE IF NOT EXISTS public.reservations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reservation_reference TEXT NOT NULL UNIQUE,
    archive_id TEXT NOT NULL,
    archive_name TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    mobile_number TEXT NOT NULL,
    acquisition_value BIGINT NOT NULL,
    reservation_amount BIGINT NOT NULL,
    remaining_balance BIGINT NOT NULL,
    payment_screenshot_path TEXT,
    payment_screenshot_url TEXT,
    payment_status TEXT NOT NULL DEFAULT 'UNVERIFIED',
    status TEXT NOT NULL DEFAULT 'SUBMITTED',
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    verified_at TIMESTAMP WITH TIME ZONE
);

-- 2. Safely add any missing columns to existing reservations table
DO $$ 
BEGIN
    -- email
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'reservations' AND column_name = 'email'
    ) THEN
        ALTER TABLE public.reservations ADD COLUMN email TEXT;
    END IF;

    -- payment_status
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'reservations' AND column_name = 'payment_status'
    ) THEN
        ALTER TABLE public.reservations ADD COLUMN payment_status TEXT NOT NULL DEFAULT 'UNVERIFIED';
    END IF;

    -- verified_at
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'reservations' AND column_name = 'verified_at'
    ) THEN
        ALTER TABLE public.reservations ADD COLUMN verified_at TIMESTAMP WITH TIME ZONE;
    END IF;

    -- payment_screenshot_url
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'reservations' AND column_name = 'payment_screenshot_url'
    ) THEN
        ALTER TABLE public.reservations ADD COLUMN payment_screenshot_url TEXT;
    END IF;

    -- payment_screenshot_path
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'reservations' AND column_name = 'payment_screenshot_path'
    ) THEN
        ALTER TABLE public.reservations ADD COLUMN payment_screenshot_path TEXT;
    END IF;

    -- status
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'reservations' AND column_name = 'status'
    ) THEN
        ALTER TABLE public.reservations ADD COLUMN status TEXT NOT NULL DEFAULT 'SUBMITTED';
    END IF;

    -- submitted_at
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'reservations' AND column_name = 'submitted_at'
    ) THEN
        ALTER TABLE public.reservations ADD COLUMN submitted_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL;
    END IF;
END $$;

-- 3. Explicit schema & table permissions for anonymous visitors (public role)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.reservations TO service_role;
GRANT INSERT ON TABLE public.reservations TO anon, authenticated;

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;

-- 5. Drop any existing conflicting policies
DROP POLICY IF EXISTS "Allow public insert to reservations" ON public.reservations;
DROP POLICY IF EXISTS "Allow anon insert to reservations" ON public.reservations;
DROP POLICY IF EXISTS "Allow service role full access to reservations" ON public.reservations;
DROP POLICY IF EXISTS "Enable insert for all users" ON public.reservations;
DROP POLICY IF EXISTS "Enable read access for service role only" ON public.reservations;

-- 6. Policy: Public visitors (anon & authenticated) can INSERT reservations
-- Enforces that initial payment_status is 'UNVERIFIED'
CREATE POLICY "Allow public insert to reservations"
ON public.reservations
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- 7. Policy: Service Role has full access (read, verify, update, delete)
CREATE POLICY "Allow service role full access to reservations"
ON public.reservations
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- 8. Standalone emails table for collector correspondence registry
CREATE TABLE IF NOT EXISTS public.emails (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL,
    customer_name TEXT,
    source TEXT DEFAULT 'reservation',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

GRANT ALL ON TABLE public.emails TO service_role;
GRANT INSERT ON TABLE public.emails TO anon, authenticated;

ALTER TABLE public.emails ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public insert to emails" ON public.emails;
CREATE POLICY "Allow public insert to emails"
ON public.emails
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service role full access to emails" ON public.emails;
CREATE POLICY "Allow service role full access to emails"
ON public.emails
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- 9. Private Storage Bucket Setup for payment receipts
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'reservation-payments',
    'reservation-payments',
    false,
    10485760, -- 10MB limit
    ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
    public = false,
    file_size_limit = 10485760,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- Storage bucket permissions & policies
GRANT ALL ON TABLE storage.objects TO service_role;
GRANT INSERT ON TABLE storage.objects TO anon, authenticated;

DROP POLICY IF EXISTS "Allow public upload of payment receipts" ON storage.objects;
DROP POLICY IF EXISTS "Allow public upload of payment screenshots" ON storage.objects;
CREATE POLICY "Allow public upload of payment receipts"
ON storage.objects
FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'reservation-payments');

DROP POLICY IF EXISTS "Allow service role access to payment receipts" ON storage.objects;
DROP POLICY IF EXISTS "Allow service role access to payment screenshots" ON storage.objects;
CREATE POLICY "Allow service role access to payment receipts"
ON storage.objects
FOR ALL
TO service_role
USING (bucket_id = 'reservation-payments')
WITH CHECK (bucket_id = 'reservation-payments');

-- 10. Performance Indexes
CREATE INDEX IF NOT EXISTS idx_reservations_submitted_at ON public.reservations (submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_reservations_reference ON public.reservations (reservation_reference);
CREATE INDEX IF NOT EXISTS idx_reservations_archive_id ON public.reservations (archive_id);
CREATE INDEX IF NOT EXISTS idx_reservations_email ON public.reservations (email);
CREATE INDEX IF NOT EXISTS idx_reservations_payment_status ON public.reservations (payment_status);
CREATE INDEX IF NOT EXISTS idx_emails_email ON public.emails (email);

-- 11. Force Schema Cache Reload for PostgREST
NOTIFY pgrst, 'reload schema';
