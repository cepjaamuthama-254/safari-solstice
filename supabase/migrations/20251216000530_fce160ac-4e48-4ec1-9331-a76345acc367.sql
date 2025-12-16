-- Fix storage policies - drop existing ones first
DROP POLICY IF EXISTS "Anyone can view tour images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload tour images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update tour images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete tour images" ON storage.objects;

-- Recreate storage policies for tour-images bucket
CREATE POLICY "Public read access to tour images"
ON storage.objects FOR SELECT
USING (bucket_id = 'tour-images');

CREATE POLICY "Admin upload tour images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'tour-images' AND public.is_admin());

CREATE POLICY "Admin update tour images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'tour-images' AND public.is_admin());

CREATE POLICY "Admin delete tour images"
ON storage.objects FOR DELETE
USING (bucket_id = 'tour-images' AND public.is_admin());