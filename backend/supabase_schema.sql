-- SQL Schema for SatyaTathya Database on Supabase
-- Run this script in the Supabase SQL Editor (https://supabase.com/dashboard/project/_/sql)

-- 1. Create the analysis_cache table to store video claim extractions
CREATE TABLE IF NOT EXISTS public.analysis_cache (
    url TEXT PRIMARY KEY,
    video_hash TEXT NOT NULL,
    spoken_claim TEXT,
    written_claim TEXT,
    core_news_claim TEXT,
    thumbnail TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index on video_hash for visual fingerprint lookups
CREATE INDEX IF NOT EXISTS idx_analysis_cache_video_hash ON public.analysis_cache(video_hash);

-- 2. Create the verification_cache table to store fact-check verifications
CREATE TABLE IF NOT EXISTS public.verification_cache (
    claim TEXT PRIMARY KEY,
    verification_json JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.analysis_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_cache ENABLE ROW LEVEL SECURITY;

-- Create policies to allow read access to authenticated users
CREATE POLICY "Allow read access for authenticated users on analysis_cache" 
ON public.analysis_cache 
FOR SELECT 
TO authenticated 
USING (true);

CREATE POLICY "Allow read access for authenticated users on verification_cache" 
ON public.verification_cache 
FOR SELECT 
TO authenticated 
USING (true);

-- Create policies to allow all access (insert/update/delete) for the service_role key (which the backend uses)
CREATE POLICY "Allow full access for service_role on analysis_cache" 
ON public.analysis_cache 
FOR ALL 
TO service_role 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Allow full access for service_role on verification_cache" 
ON public.verification_cache 
FOR ALL 
TO service_role 
USING (true) 
WITH CHECK (true);
