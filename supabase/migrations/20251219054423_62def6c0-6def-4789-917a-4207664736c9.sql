-- Add more footer settings for full control
INSERT INTO public.site_settings (section, setting_key, setting_value, label, description, setting_type) VALUES
-- Social Media URLs
('footer_socials', 'facebook_url', 'https://www.facebook.com/BushWineAdventures', 'Facebook URL', 'Your Facebook page URL', 'text'),
('footer_socials', 'instagram_url', 'https://instagram.com/bushandwineadventures', 'Instagram URL', 'Your Instagram profile URL', 'text'),
('footer_socials', 'youtube_url', 'https://youtube.com/@bushwineadventures', 'YouTube URL', 'Your YouTube channel URL', 'text'),
('footer_socials', 'twitter_url', 'https://x.com/BushnWine', 'X (Twitter) URL', 'Your X/Twitter profile URL', 'text'),
('footer_socials', 'tiktok_url', 'https://www.tiktok.com/@bushwineadventures', 'TikTok URL', 'Your TikTok profile URL', 'text'),
('footer_socials', 'threads_url', 'https://www.threads.net/@bushandwineadventures', 'Threads URL', 'Your Threads profile URL', 'text'),

-- Footer Contact Details
('footer_contact', 'address_line1', 'Liaison House, State House Ave, CSRD, Nairobi', 'Address Line 1', 'First line of your office address', 'text'),
('footer_contact', 'address_line2', 'P.O. Box 28331-00100, Nairobi, Kenya', 'Address Line 2', 'Second line (P.O. Box, etc.)', 'text'),
('footer_contact', 'phone_1', '+254 732 210 344', 'Phone Number 1', 'Primary phone number', 'text'),
('footer_contact', 'phone_2', '+254 720 827 020', 'Phone Number 2', 'Secondary phone number', 'text'),
('footer_contact', 'email_safaris', 'safaris@bushwineadventures.co.ke', 'Safari Bookings Email', 'Email for safari bookings', 'text'),
('footer_contact', 'email_info', 'info@bushwineadventures.co.ke', 'General Inquiries Email', 'Email for general questions', 'text'),
('footer_contact', 'email_careers', 'careers@bushwineadventures.co.ke', 'Careers Email', 'Email for job applications', 'text'),

-- Footer Text
('footer_text', 'company_tagline', 'Your trusted partner for unforgettable safari and coastal adventures across Kenya and East Africa.', 'Company Tagline', 'Short description under company name', 'textarea'),
('footer_text', 'socials_label', 'Follow us on socials:', 'Social Media Label', 'Text above social icons', 'text'),
('footer_text', 'copyright_text', 'Bush & Wine Adventures. All rights reserved.', 'Copyright Text', 'Copyright notice (year is added automatically)', 'text'),

-- Popular Packages Links
('footer_links', 'package_1_name', 'Masai Mara Safari', 'Package 1 Name', 'First popular package name', 'text'),
('footer_links', 'package_1_url', '/packages/masai-mara-flying-safari', 'Package 1 URL', 'Link to first package', 'text'),
('footer_links', 'package_2_name', 'Beach Holidays', 'Package 2 Name', 'Second popular package name', 'text'),
('footer_links', 'package_2_url', '/packages/christmas-new-year-neptune-beach', 'Package 2 URL', 'Link to second package', 'text'),
('footer_links', 'package_3_name', 'Grizzly Circuit', 'Package 3 Name', 'Third popular package name', 'text'),
('footer_links', 'package_3_url', '/packages/grizzly-circuit-6-days', 'Package 3 URL', 'Link to third package', 'text'),
('footer_links', 'package_4_name', 'Pilgrimage Tours', 'Package 4 Name', 'Fourth popular package name', 'text'),
('footer_links', 'package_4_url', '/packages/egypt-israel-pilgrimage-10-days', 'Package 4 URL', 'Link to fourth package', 'text')
ON CONFLICT (section, setting_key) DO UPDATE SET setting_value = EXCLUDED.setting_value;