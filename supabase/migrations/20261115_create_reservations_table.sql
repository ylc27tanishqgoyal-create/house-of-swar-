-- Migration: Create reservations table and storage bucket for House of Swar
-- Description: Stores customer reservations for Archive 001 (Journey of Sitar) and Archive 002 (Mayuri Veena)
-- Includes private screenshot storage configuration and strict Row Level Security (RLS).

-- 1. Create reservations table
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
    payment_screenshot_path TEXT NOT NULL,
    payment_screenshot_url TEXT,
    status TEXT NOT NULL DEFAULT 'SUBMITTED',
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Enable Row Level Security
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;

-- 3. Policy: Public visitors can insert their reservation
DROP POLICY IF EXISTS "Allow public insert to reservations" ON public.reservations;
CREATE POLICY "Allow public insert to reservations"
ON public.reservations
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- 4. Policy: Only service_role and authenticated dashboard users can view reservations
-- (Prevents public visitors from reading or accessing other customers' reservations)
DROP POLICY IF EXISTS "Allow service role full access to reservations" ON public.reservations;
CREATE POLICY "Allow service role full access to reservations"
ON public.reservations
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- 5. Indexes for fast query and lookup
CREATE INDEX IF NOT EXISTS idx_reservations_submitted_at ON public.reservations (submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_reservations_reference ON public.reservations (reservation_reference);
CREATE INDEX IF NOT EXISTS idx_reservations_archive_id ON public.reservations (archive_id);

-- 6. Setup private storage bucket for payment screenshots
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

-- 7. Storage Policies
DROP POLICY IF EXISTS "Allow public upload of payment screenshots" ON storage.objects;
CREATE POLICY "Allow public upload of payment screenshots"
ON storage.objects
FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'reservation-payments');

DROP POLICY IF EXISTS "Allow service role access to payment screenshots" ON storage.objects;
CREATE POLICY "Allow service role access to payment screenshots"
ON storage.objects
FOR ALL
TO service_role
USING (bucket_id = 'reservation-payments')
WITH CHECK (bucket_id = 'reservation-payments');

-- 8. Allow authenticated dashboard users to view and preview uploaded screenshots
DROP POLICY IF EXISTS "Allow authenticated select on payment screenshots" ON storage.objects;
CREATE POLICY "Allow authenticated select on payment screenshots"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'reservation-payments');
