-- Create storage bucket for website images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('website-images', 'website-images', true)
ON CONFLICT (id) DO NOTHING;

-- Create table for tracking website images
CREATE TABLE IF NOT EXISTS public.website_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    alt_text TEXT,
    category TEXT NOT NULL CHECK (category IN ('gallery', 'hero')),
    storage_path TEXT NOT NULL,
    url TEXT NOT NULL,
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    uploaded_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.website_images ENABLE ROW LEVEL SECURITY;

-- Public can view active images
CREATE POLICY "Anyone can view active images" ON public.website_images
FOR SELECT USING (is_active = true);

-- Admins can manage all images
CREATE POLICY "Admins can insert images" ON public.website_images
FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update images" ON public.website_images
FOR UPDATE USING (public.is_admin());

CREATE POLICY "Admins can delete images" ON public.website_images
FOR DELETE USING (public.is_admin());

CREATE POLICY "Admins can view all images" ON public.website_images
FOR SELECT USING (public.is_admin());

-- Storage policies for website-images bucket
CREATE POLICY "Anyone can view website images" ON storage.objects
FOR SELECT USING (bucket_id = 'website-images');

CREATE POLICY "Admins can upload website images" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'website-images' AND public.is_admin());

CREATE POLICY "Admins can update website images" ON storage.objects
FOR UPDATE USING (bucket_id = 'website-images' AND public.is_admin());

CREATE POLICY "Admins can delete website images" ON storage.objects
FOR DELETE USING (bucket_id = 'website-images' AND public.is_admin());

-- Add trigger for updated_at
CREATE TRIGGER update_website_images_updated_at
BEFORE UPDATE ON public.website_images
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();