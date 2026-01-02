-- Add inclusions and exclusions columns to tour_packages table
-- These are stored as JSONB arrays of strings
ALTER TABLE public.tour_packages 
ADD COLUMN IF NOT EXISTS inclusions jsonb DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS exclusions jsonb DEFAULT '[]'::jsonb;