-- Add missing columns to tour_packages
ALTER TABLE public.tour_packages 
ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'safari',
ADD COLUMN IF NOT EXISTS price_resident NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS price_non_resident NUMERIC DEFAULT 0;

-- Copy existing price to price_non_resident for existing records
UPDATE public.tour_packages 
SET price_non_resident = price 
WHERE price_non_resident = 0 AND price > 0;

-- Fix storage policies for tour-images bucket
-- First drop existing policies
DROP POLICY IF EXISTS "Admin can upload images" ON storage.objects;
DROP POLICY IF EXISTS "Admin can update images" ON storage.objects;
DROP POLICY IF EXISTS "Admin can delete images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can upload tour images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update tour images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete tour images" ON storage.objects;
DROP POLICY IF EXISTS "Public can view tour images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view tour images" ON storage.objects;

-- Create proper storage policies
CREATE POLICY "Anyone can view tour images"
ON storage.objects FOR SELECT
USING (bucket_id = 'tour-images');

CREATE POLICY "Authenticated admins can upload tour images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'tour-images' 
  AND public.is_admin()
);

CREATE POLICY "Authenticated admins can update tour images"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'tour-images' 
  AND public.is_admin()
);

CREATE POLICY "Authenticated admins can delete tour images"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'tour-images' 
  AND public.is_admin()
);