-- Update package categories based on user specifications

-- SAFARI packages
UPDATE tour_packages SET category = 'safari' WHERE title IN (
  'Masai Mara — 3 Days Flying Safari',
  'Samburu — 3 Days Safari',
  'Amboseli — 3 Days Safari',
  '6 Days — Grizzly Circuit (Aberdare, Ol Pejeta, Lake Nakuru, Masai Mara)',
  'Amboseli National Park — 3 Days Safari',
  'Lake Nakuru National Park — 2 Days Safari'
);

-- BEACH packages
UPDATE tour_packages SET category = 'beach' WHERE title IN (
  'Christmas & New Year Special — Neptune Beach Resort',
  'Diani Beach Paradise — Luxury Beach Holiday',
  'Lamu Island — Cultural Beach Experience'
);

-- INBOUND packages
UPDATE tour_packages SET category = 'inbound' WHERE title IN (
  'Tsavo East & West Safari',
  'Lake Naivasha & Lake Nakuru Safari',
  'Mount Kenya Trekking Adventure',
  'Diani Beach - South Coast Paradise',
  'North Coast Beach Resorts - Nyali, Shanzu, Watamu',
  'Nanyuki & Lakeside Adventure',
  'Custom Tour Package - Design Your Dream Safari',
  'Watamu Beach & Marine Park — Coastal Getaway',
  'Kenya Highlands & Safari Circuit'
);

-- OUTBOUND packages
UPDATE tour_packages SET category = 'outbound' WHERE title IN (
  'South Africa Adventure',
  'Tanzania Serengeti & Arusha Safari',
  'Uganda & Rwanda Gorilla Tracking'
);

-- Set remaining international packages as outbound
UPDATE tour_packages SET category = 'outbound' WHERE title IN (
  '10 Days — Egypt & Israel Pilgrimage',
  'Bali Indonesia Escape',
  'Dubai Luxury Experience',
  'Mauritius Island Paradise',
  'Thailand Far East Adventure',
  'Zanzibar Beach Escape'
);