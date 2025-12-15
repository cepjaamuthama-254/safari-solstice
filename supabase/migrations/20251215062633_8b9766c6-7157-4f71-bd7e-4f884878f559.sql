-- Drop existing restrictive policies for admin operations
DROP POLICY IF EXISTS "Admins can create packages" ON public.tour_packages;
DROP POLICY IF EXISTS "Admins can update packages" ON public.tour_packages;
DROP POLICY IF EXISTS "Admins can delete packages" ON public.tour_packages;
DROP POLICY IF EXISTS "Admins can view all packages" ON public.tour_packages;

-- Create permissive policies (admin panel is PIN-protected)
CREATE POLICY "Allow all to view packages" 
ON public.tour_packages 
FOR SELECT 
USING (true);

CREATE POLICY "Allow all to create packages" 
ON public.tour_packages 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow all to update packages" 
ON public.tour_packages 
FOR UPDATE 
USING (true);

CREATE POLICY "Allow all to delete packages" 
ON public.tour_packages 
FOR DELETE 
USING (true);