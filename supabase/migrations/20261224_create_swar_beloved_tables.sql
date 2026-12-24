-- ==============================================================================
-- HOUSE OF SWAR — SWAR BELOVED TABLES & RLS POLICIES
-- Project: zyhwtbudmqnrvcmqrdaz.supabase.co
--
-- Tables created:
--   1. public.swar_beloved_applications      (Community membership applications)
--   2. public.swar_beloved_archive_enquiries (Archive acquisition enquiries)
--
-- Safe migration: Does NOT drop, modify, or touch historical reservations,
-- private_enquiries, suggestions, emails, or any existing records/storage.
--
-- How to run:
--   Supabase Dashboard -> SQL Editor -> New query -> Paste & click Run
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- TABLE A: public.swar_beloved_applications
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.swar_beloved_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    mobile_number TEXT NOT NULL,
    music_connection TEXT NOT NULL,
    reason_for_joining TEXT NOT NULL,
    application_status TEXT NOT NULL DEFAULT 'NEW',
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    reviewed_at TIMESTAMPTZ,
    internal_notes TEXT,

    CONSTRAINT check_swar_beloved_application_status CHECK (
        application_status IN ('NEW', 'UNDER_REVIEW', 'SELECTED', 'NOT_SELECTED')
    )
);

-- If an earlier draft created admin_notes, ensure internal_notes exists
ALTER TABLE public.swar_beloved_applications
    ADD COLUMN IF NOT EXISTS internal_notes TEXT;

CREATE INDEX IF NOT EXISTS idx_swar_beloved_applications_submitted_at
    ON public.swar_beloved_applications(submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_swar_beloved_applications_status
    ON public.swar_beloved_applications(application_status);
CREATE INDEX IF NOT EXISTS idx_swar_beloved_applications_email
    ON public.swar_beloved_applications(email);

-- Lock down privileges: public visitors can ONLY INSERT
REVOKE ALL ON TABLE public.swar_beloved_applications FROM anon, authenticated;
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT INSERT ON TABLE public.swar_beloved_applications TO anon, authenticated;
GRANT ALL ON TABLE public.swar_beloved_applications TO service_role;

ALTER TABLE public.swar_beloved_applications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public insert to swar_beloved_applications" ON public.swar_beloved_applications;
DROP POLICY IF EXISTS "Allow service role full access to swar_beloved_applications" ON public.swar_beloved_applications;

CREATE POLICY "Allow public insert to swar_beloved_applications"
    ON public.swar_beloved_applications
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (
        application_status = 'NEW'
        AND reviewed_at IS NULL
        AND internal_notes IS NULL
    );

CREATE POLICY "Allow service role full access to swar_beloved_applications"
    ON public.swar_beloved_applications
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

COMMENT ON TABLE public.swar_beloved_applications IS 'House of Swar — Swar Beloved community membership applications.';
COMMENT ON COLUMN public.swar_beloved_applications.application_status IS 'Internal review status: NEW, UNDER_REVIEW, SELECTED, NOT_SELECTED';
COMMENT ON COLUMN public.swar_beloved_applications.internal_notes IS 'Internal team notes only — not publicly readable.';

-- ------------------------------------------------------------------------------
-- TABLE B: public.swar_beloved_archive_enquiries
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.swar_beloved_archive_enquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    mobile_number TEXT NOT NULL,
    archive_id TEXT NOT NULL,
    archive_name TEXT NOT NULL,
    enquiry_status TEXT NOT NULL DEFAULT 'NEW',
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    contacted_at TIMESTAMPTZ,
    internal_notes TEXT,

    CONSTRAINT check_swar_beloved_archive_id CHECK (
        archive_id IN ('archive_001', 'archive_002')
    ),
    CONSTRAINT check_swar_beloved_enquiry_status CHECK (
        enquiry_status IN ('NEW', 'CONTACTED', 'IN_DISCUSSION', 'CLOSED')
    )
);

-- If an earlier draft existed, ensure internal_notes and archive_id constraint match
ALTER TABLE public.swar_beloved_archive_enquiries
    ADD COLUMN IF NOT EXISTS internal_notes TEXT;
ALTER TABLE public.swar_beloved_archive_enquiries
    DROP CONSTRAINT IF EXISTS check_swar_beloved_archive_id;
ALTER TABLE public.swar_beloved_archive_enquiries
    ADD CONSTRAINT check_swar_beloved_archive_id CHECK (
        archive_id IN ('archive_001', 'archive_002')
    );

CREATE INDEX IF NOT EXISTS idx_swar_beloved_archive_enquiries_submitted_at
    ON public.swar_beloved_archive_enquiries(submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_swar_beloved_archive_enquiries_status
    ON public.swar_beloved_archive_enquiries(enquiry_status);
CREATE INDEX IF NOT EXISTS idx_swar_beloved_archive_enquiries_archive_id
    ON public.swar_beloved_archive_enquiries(archive_id);
CREATE INDEX IF NOT EXISTS idx_swar_beloved_archive_enquiries_email
    ON public.swar_beloved_archive_enquiries(email);

-- Lock down privileges: public visitors can ONLY INSERT
REVOKE ALL ON TABLE public.swar_beloved_archive_enquiries FROM anon, authenticated;
GRANT INSERT ON TABLE public.swar_beloved_archive_enquiries TO anon, authenticated;
GRANT ALL ON TABLE public.swar_beloved_archive_enquiries TO service_role;

ALTER TABLE public.swar_beloved_archive_enquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public insert to swar_beloved_archive_enquiries" ON public.swar_beloved_archive_enquiries;
DROP POLICY IF EXISTS "Allow service role full access to swar_beloved_archive_enquiries" ON public.swar_beloved_archive_enquiries;

CREATE POLICY "Allow public insert to swar_beloved_archive_enquiries"
    ON public.swar_beloved_archive_enquiries
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (
        enquiry_status = 'NEW'
        AND archive_id IN ('archive_001', 'archive_002')
        AND contacted_at IS NULL
        AND internal_notes IS NULL
    );

CREATE POLICY "Allow service role full access to swar_beloved_archive_enquiries"
    ON public.swar_beloved_archive_enquiries
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

COMMENT ON TABLE public.swar_beloved_archive_enquiries IS 'House of Swar — Swar Beloved collectible archive acquisition enquiries.';
COMMENT ON COLUMN public.swar_beloved_archive_enquiries.enquiry_status IS 'Internal enquiry status: NEW, CONTACTED, IN_DISCUSSION, CLOSED';
COMMENT ON COLUMN public.swar_beloved_archive_enquiries.internal_notes IS 'Internal team notes only — not publicly readable.';
