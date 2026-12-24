-- Migration: Create suggestions table for House of Swar
-- Description: Stores visitor suggestions for upcoming cultural editions and musical archives.
-- Submissions are anonymous by default.

CREATE TABLE IF NOT EXISTS public.suggestions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    suggestion TEXT NOT NULL,
    email TEXT,
    name TEXT,
    status TEXT NOT NULL DEFAULT 'received',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.suggestions ENABLE ROW LEVEL SECURITY;

-- Allow anonymous or authenticated visitors to submit suggestions
CREATE POLICY "Allow public insert to suggestions"
ON public.suggestions
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Allow admins (or service role) to view suggestions
CREATE POLICY "Allow service role full access"
ON public.suggestions
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Create index for fast retrieval by created_at
CREATE INDEX IF NOT EXISTS idx_suggestions_created_at ON public.suggestions (created_at DESC);
