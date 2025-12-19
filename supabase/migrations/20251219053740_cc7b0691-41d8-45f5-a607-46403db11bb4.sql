-- Create site_settings table for dynamic website content
CREATE TABLE public.site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section text NOT NULL,
  setting_key text NOT NULL,
  setting_value text NOT NULL,
  label text NOT NULL,
  description text,
  setting_type text NOT NULL DEFAULT 'text',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(section, setting_key)
);

-- Enable RLS
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Anyone can read settings (public content)
CREATE POLICY "Anyone can view site settings"
ON public.site_settings
FOR SELECT
USING (true);

-- Only admins can modify settings
CREATE POLICY "Admins can insert settings"
ON public.site_settings
FOR INSERT
WITH CHECK (is_admin());

CREATE POLICY "Admins can update settings"
ON public.site_settings
FOR UPDATE
USING (is_admin());

CREATE POLICY "Admins can delete settings"
ON public.site_settings
FOR DELETE
USING (is_admin());

-- Create trigger for updated_at
CREATE TRIGGER update_site_settings_updated_at
BEFORE UPDATE ON public.site_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Seed initial settings with clear labels
INSERT INTO public.site_settings (section, setting_key, setting_value, label, description, setting_type) VALUES
-- Homepage Hero Section
('hero', 'title_line1', 'Discover the Wild Beauty of', 'Hero Title - Line 1', 'First line of the main homepage title', 'text'),
('hero', 'title_line2', 'East Africa', 'Hero Title - Line 2 (Highlighted)', 'Second line of the title, shown in accent color', 'text'),
('hero', 'subtitle', 'Unforgettable safari adventures, pristine beaches, and cultural journeys await you', 'Hero Subtitle', 'Description text below the main title', 'textarea'),
('hero', 'cta_button_1', 'Explore Packages', 'Primary Button Text', 'Text for the main call-to-action button', 'text'),
('hero', 'cta_button_2', 'WhatsApp Us', 'Secondary Button Text', 'Text for the WhatsApp button', 'text'),

-- Trust Badges Section
('trust_badges', 'badge_1_title', 'Licensed Agent', 'Badge 1 Title', 'First trust badge heading', 'text'),
('trust_badges', 'badge_1_subtitle', 'Certified & Trusted', 'Badge 1 Subtitle', 'First trust badge description', 'text'),
('trust_badges', 'badge_2_title', 'Secure Booking', 'Badge 2 Title', 'Second trust badge heading', 'text'),
('trust_badges', 'badge_2_subtitle', 'Safe & Reliable', 'Badge 2 Subtitle', 'Second trust badge description', 'text'),
('trust_badges', 'badge_3_title', 'Expert Guides', 'Badge 3 Title', 'Third trust badge heading', 'text'),
('trust_badges', 'badge_3_subtitle', 'Local Knowledge', 'Badge 3 Subtitle', 'Third trust badge description', 'text'),

-- Featured Packages Section
('featured', 'section_title', 'Featured Safari Packages', 'Section Title', 'Heading for the featured packages section', 'text'),
('featured', 'section_subtitle', 'Explore our most popular adventures', 'Section Subtitle', 'Description below the section title', 'text'),

-- About Section on Homepage
('about_preview', 'title', 'Why Choose Bush & Wine Adventures?', 'About Section Title', 'Title for the about preview on homepage', 'text'),
('about_preview', 'description', 'With years of experience in East African tourism, we provide authentic, personalized safari and beach experiences that create lasting memories.', 'About Description', 'Main description text', 'textarea'),

-- Footer
('footer', 'company_description', 'Your trusted partner for unforgettable East African safari and beach adventures. Licensed and certified travel agency based in Kenya.', 'Company Description', 'Short description in footer', 'textarea'),
('footer', 'address', 'Nairobi, Kenya', 'Office Address', 'Physical address shown in footer', 'text'),
('footer', 'email', 'safaris@bushwineadventures.co.ke', 'Contact Email', 'Main contact email address', 'text'),
('footer', 'phone', '+254 732 210 344', 'Phone Number', 'Main contact phone number', 'text'),
('footer', 'whatsapp', '+254732210344', 'WhatsApp Number', 'WhatsApp number (without spaces)', 'text'),

-- About Page
('about_page', 'title', 'About Bush & Wine Adventures', 'Page Title', 'Main heading on About page', 'text'),
('about_page', 'intro', 'We are a premier East African safari and travel company dedicated to creating extraordinary adventures.', 'Introduction', 'Opening paragraph', 'textarea'),
('about_page', 'mission_title', 'Our Mission', 'Mission Title', 'Mission section heading', 'text'),
('about_page', 'mission_text', 'To provide authentic, sustainable, and unforgettable travel experiences that connect travelers with the incredible wildlife, landscapes, and cultures of East Africa.', 'Mission Statement', 'Mission description', 'textarea'),
('about_page', 'vision_title', 'Our Vision', 'Vision Title', 'Vision section heading', 'text'),
('about_page', 'vision_text', 'To be the most trusted and innovative safari company, known for exceptional service and responsible tourism.', 'Vision Statement', 'Vision description', 'textarea'),

-- Contact Page
('contact_page', 'title', 'Contact Us', 'Page Title', 'Main heading on Contact page', 'text'),
('contact_page', 'subtitle', 'Get in touch with our travel experts', 'Page Subtitle', 'Subheading on Contact page', 'text'),
('contact_page', 'form_title', 'Send us a Message', 'Form Title', 'Heading above contact form', 'text'),

-- Gallery Page
('gallery_page', 'title', 'Gallery', 'Page Title', 'Main heading on Gallery page', 'text'),
('gallery_page', 'subtitle', 'Moments from Our Adventures', 'Page Subtitle', 'Subheading on Gallery page', 'text'),

-- Packages Page
('packages_page', 'title', 'Our Safari Packages', 'Page Title', 'Main heading on Packages page', 'text'),
('packages_page', 'subtitle', 'Discover your perfect East African adventure', 'Page Subtitle', 'Subheading on Packages page', 'text'),

-- Services Page
('services_page', 'title', 'Our Services', 'Page Title', 'Main heading on Services page', 'text'),
('services_page', 'subtitle', 'Comprehensive travel solutions for every adventure', 'Page Subtitle', 'Subheading on Services page', 'text');
