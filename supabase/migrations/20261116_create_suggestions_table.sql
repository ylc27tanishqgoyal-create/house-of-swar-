-- Migration: Create suggestions table for House of Swar
-- Description: Stores anonymous visitor suggestions for upcoming cultural works, instruments, and traditions.

CREATE TABLE IF NOT EXISTS public.suggestions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    suggestion_text TEXT NOT NULL,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 1. Enable Row Level Security (RLS)
ALTER TABLE public.suggestions ENABLE ROW LEVEL SECURITY;

-- 2. Allow anyone (anon and authenticated) to INSERT suggestions
DROP POLICY IF EXISTS "Allow public insert to suggestions" ON public.suggestions;
CREATE POLICY "Allow public insert to suggestions"
ON public.suggestions
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- 3. Only service_role can view / select / update / delete suggestions (protects privacy)
DROP POLICY IF EXISTS "Allow service role full access to suggestions" ON public.suggestions;
CREATE POLICY "Allow service role full access to suggestions"
ON public.suggestions
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- 4. Index for fast sorting by submitted_at
CREATE INDEX IF NOT EXISTS idx_suggestions_submitted_at ON public.suggestions (submitted_at DESC);
