-- Insert the correct footer contact address settings
INSERT INTO site_settings (setting_key, setting_value, setting_type, label, section, description)
VALUES 
  ('address_line1', 'Liaison House, State House Ave, CSRD, Nairobi', 'text', 'Office Address Line 1', 'footer_contact', 'First line of office address (building, street)'),
  ('address_line2', 'P.O. Box 28331-00100, Nairobi, Kenya', 'text', 'Office Address Line 2', 'footer_contact', 'Second line of office address (P.O. Box, country)')
ON CONFLICT (setting_key, section) DO UPDATE SET 
  setting_value = EXCLUDED.setting_value,
  label = EXCLUDED.label,
  description = EXCLUDED.description;

-- Remove the old generic 'address' setting if it exists
DELETE FROM site_settings WHERE setting_key = 'address' AND section = 'footer';