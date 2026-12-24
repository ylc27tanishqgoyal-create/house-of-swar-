-- Migration: Update reservations table with email & payment_status, and create emails table
-- House of Swar — Reserve Archive

-- 1. Ensure email and payment_status columns exist in public.reservations
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'reservations' 
        AND column_name = 'email'
    ) THEN
        ALTER TABLE public.reservations ADD COLUMN email TEXT;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'reservations' 
        AND column_name = 'payment_status'
    ) THEN
        ALTER TABLE public.reservations ADD COLUMN payment_status TEXT NOT NULL DEFAULT 'UNVERIFIED';
    END IF;
END $$;

-- 2. Create index on email and payment_status for fast filtering
CREATE INDEX IF NOT EXISTS idx_reservations_email ON public.reservations (email);
CREATE INDEX IF NOT EXISTS idx_reservations_payment_status ON public.reservations (payment_status);

-- 3. Create standalone emails table for collector correspondence and inquiries
CREATE TABLE IF NOT EXISTS public.emails (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL,
    customer_name TEXT,
    source TEXT DEFAULT 'reservation',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Enable Row Level Security on emails table
ALTER TABLE public.emails ENABLE ROW LEVEL SECURITY;

-- 5. Policies for public.emails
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

-- 6. Index on emails table
CREATE INDEX IF NOT EXISTS idx_emails_created_at ON public.emails (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_emails_email ON public.emails (email);
