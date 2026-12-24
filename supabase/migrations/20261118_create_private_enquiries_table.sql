-- ==============================================================================
-- HOUSE OF SWAR — PRIVATE ENQUIRIES TABLE & RLS POLICIES
-- Run this in: Supabase Dashboard → SQL Editor → New query → Run (CMD/CTRL + Enter)
-- ==============================================================================

-- 1. Create public.private_enquiries table if not exists
CREATE TABLE IF NOT EXISTS public.private_enquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    archive_id TEXT NOT NULL,
    archive_name TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    email TEXT NOT NULL,
    mobile_number TEXT NOT NULL,
    note TEXT,
    enquiry_status TEXT NOT NULL DEFAULT 'NEW',
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    contacted_at TIMESTAMP WITH TIME ZONE,
    
    CONSTRAINT check_archive_id CHECK (
        archive_id IN ('journey-of-sitar', 'mayuri-veena')
    ),
    CONSTRAINT check_enquiry_status CHECK (
        enquiry_status IN ('NEW', 'CONTACTED', 'IN_DISCUSSION', 'CLOSED')
    )
);

-- 2. Indexes for efficient administration and filtering
CREATE INDEX IF NOT EXISTS idx_private_enquiries_submitted_at ON public.private_enquiries(submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_private_enquiries_status ON public.private_enquiries(enquiry_status);
CREATE INDEX IF NOT EXISTS idx_private_enquiries_archive_id ON public.private_enquiries(archive_id);
CREATE INDEX IF NOT EXISTS idx_private_enquiries_email ON public.private_enquiries(email);

-- 3. Explicit schema & table permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.private_enquiries TO service_role;
GRANT INSERT ON TABLE public.private_enquiries TO anon, authenticated;

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.private_enquiries ENABLE ROW LEVEL SECURITY;

-- 5. Drop any existing policies
DROP POLICY IF EXISTS "Allow public insert to private_enquiries" ON public.private_enquiries;
DROP POLICY IF EXISTS "Allow service role full access to private_enquiries" ON public.private_enquiries;
DROP POLICY IF EXISTS "Disallow public select on private_enquiries" ON public.private_enquiries;
DROP POLICY IF EXISTS "Disallow public update on private_enquiries" ON public.private_enquiries;
DROP POLICY IF EXISTS "Disallow public delete on private_enquiries" ON public.private_enquiries;

-- 6. Policy: Public visitors (anon and authenticated) can INSERT new enquiries
CREATE POLICY "Allow public insert to private_enquiries"
    ON public.private_enquiries
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

-- 7. Policy: Service role has full administrative access (SELECT, INSERT, UPDATE, DELETE)
CREATE POLICY "Allow service role full access to private_enquiries"
    ON public.private_enquiries
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- 8. Table & column descriptions
COMMENT ON TABLE public.private_enquiries IS 'House of Swar — Private collector enquiries for rare musical archives.';
COMMENT ON COLUMN public.private_enquiries.enquiry_status IS 'Internal lifecycle status: NEW, CONTACTED, IN_DISCUSSION, CLOSED';
