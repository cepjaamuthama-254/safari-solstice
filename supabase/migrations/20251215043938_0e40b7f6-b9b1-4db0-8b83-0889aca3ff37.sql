-- Drop the previous tour_packages table and recreate with correct schema
DROP TABLE IF EXISTS public.tour_packages CASCADE;

-- Create tour_packages table with the requested fields
CREATE TABLE public.tour_packages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'USD',
    duration TEXT,
    image_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.tour_packages ENABLE ROW LEVEL SECURITY;

-- Public read access for active packages only
CREATE POLICY "Anyone can view active packages"
ON public.tour_packages FOR SELECT
USING (is_active = true);

-- Admins can view all packages (including inactive)
CREATE POLICY "Admins can view all packages"
ON public.tour_packages FOR SELECT
TO authenticated
USING (public.is_admin());

-- Admins can create packages
CREATE POLICY "Admins can create packages"
ON public.tour_packages FOR INSERT
TO authenticated
WITH CHECK (public.is_admin());

-- Admins can update packages
CREATE POLICY "Admins can update packages"
ON public.tour_packages FOR UPDATE
TO authenticated
USING (public.is_admin());

-- Admins can delete packages
CREATE POLICY "Admins can delete packages"
ON public.tour_packages FOR DELETE
TO authenticated
USING (public.is_admin());

-- Trigger for updated_at
CREATE TRIGGER update_tour_packages_updated_at
BEFORE UPDATE ON public.tour_packages
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();