-- Update Masai Mara package with inclusions/exclusions
UPDATE tour_packages 
SET 
  inclusions = '["2 nights accommodation on full board", "Shared 4×4 game drives", "Return domestic flights Nairobi-Masai Mara", "Airstrip transfers", "Professional driver-guide", "Drinking water during game drives"]'::jsonb,
  exclusions = '["Park entry fees (USD 80 per person per day)", "Drinks and beverages", "Tips and gratuities", "Travel insurance", "Personal expenses"]'::jsonb
WHERE title ILIKE '%Masai Mara%';

-- Update Samburu package
UPDATE tour_packages 
SET 
  inclusions = '["2 nights accommodation on full board", "Shared game drives in 4×4", "Professional guide", "Park entry fees", "Drinking water"]'::jsonb,
  exclusions = '["Drinks and beverages", "Tips", "Travel insurance", "Personal expenses"]'::jsonb
WHERE title ILIKE '%Samburu%';

-- Update Amboseli packages
UPDATE tour_packages 
SET 
  inclusions = '["2 nights full board accommodation", "Shared game drives", "Park entry fees", "Guide", "Drinking water"]'::jsonb,
  exclusions = '["Drinks", "Tips", "Travel insurance", "Personal expenses"]'::jsonb
WHERE title ILIKE '%Amboseli%';

-- Update Tsavo package
UPDATE tour_packages 
SET 
  inclusions = '["Accommodation on full board", "Game drives in 4x4 vehicle", "Park entry fees", "Professional guide", "Drinking water"]'::jsonb,
  exclusions = '["Personal expenses", "Tips", "Travel insurance", "Drinks and beverages"]'::jsonb
WHERE title ILIKE '%Tsavo%';

-- Update Lake Nakuru/Naivasha packages
UPDATE tour_packages 
SET 
  inclusions = '["Accommodation on full board", "Game drives", "Boat ride on Lake Naivasha", "Park entry fees", "Guide"]'::jsonb,
  exclusions = '["Personal expenses", "Tips", "Travel insurance", "Drinks"]'::jsonb
WHERE title ILIKE '%Lake Nakuru%' OR title ILIKE '%Lake Naivasha%';

-- Update Diani Beach package
UPDATE tour_packages 
SET 
  inclusions = '["SGR train tickets (Nairobi-Mombasa)", "Beach resort accommodation", "Breakfast daily", "Airport/SGR transfers"]'::jsonb,
  exclusions = '["Lunch and dinner", "Personal expenses", "Water sports", "Tips"]'::jsonb
WHERE title ILIKE '%Diani%';

-- Update Lamu package
UPDATE tour_packages 
SET 
  inclusions = '["Accommodation on half board", "Return flights to Lamu", "Island transfers by dhow", "Cultural tour guide"]'::jsonb,
  exclusions = '["Lunch", "Personal expenses", "Water activities", "Tips"]'::jsonb
WHERE title ILIKE '%Lamu%';

-- Update Christmas/Neptune package
UPDATE tour_packages 
SET 
  inclusions = '["Accommodation on all-inclusive basis", "All meals, snacks and local drinks", "Beach access and swimming pools", "Nightly entertainment"]'::jsonb,
  exclusions = '["Transport to Mombasa", "Airport/SGR transfers", "Premium drinks", "Excursions and water sports", "Personal expenses"]'::jsonb
WHERE title ILIKE '%Neptune%' OR title ILIKE '%Christmas%';

-- Update Grizzly Circuit package
UPDATE tour_packages 
SET 
  inclusions = '["5 nights accommodation on full board", "All game drives in shared 4×4", "Professional driver-guide", "Park entry fees", "Drinking water during drives"]'::jsonb,
  exclusions = '["Drinks and beverages", "Tips and gratuities", "Masai village visit (optional)", "Travel insurance", "Personal expenses"]'::jsonb
WHERE title ILIKE '%Grizzly%';

-- Update Egypt & Israel package
UPDATE tour_packages 
SET 
  inclusions = '["Return flights Nairobi-Cairo-Tel Aviv-Nairobi", "9 nights accommodation (3-4 star hotels)", "Select meals as per itinerary", "Guided tours at all sites", "Ground transportation", "Border crossing assistance"]'::jsonb,
  exclusions = '["Travel insurance", "Tips and gratuities", "Meals not mentioned", "Personal expenses", "Entry visas (Egypt & Israel)"]'::jsonb
WHERE title ILIKE '%Egypt%' OR title ILIKE '%Israel%';

-- Update Kenya Highlands package
UPDATE tour_packages 
SET 
  inclusions = '["3 nights accommodation on full board", "Game drives and nature walks", "Park entry fees", "Professional guide", "Transport in 4x4"]'::jsonb,
  exclusions = '["Personal expenses", "Tips", "Travel insurance", "Alcoholic drinks"]'::jsonb
WHERE title ILIKE '%Kenya Highlands%';

-- Update Dubai package
UPDATE tour_packages 
SET 
  inclusions = '["Return flights from Nairobi", "3 nights hotel accommodation", "City tour with Burj Khalifa visit", "Desert safari with BBQ dinner", "Airport transfers"]'::jsonb,
  exclusions = '["Travel insurance", "Visa fees", "Meals not mentioned", "Personal expenses", "Shopping"]'::jsonb
WHERE title ILIKE '%Dubai%';

-- Update Zanzibar package
UPDATE tour_packages 
SET 
  inclusions = '["Return flights from Nairobi", "3 nights beach resort", "Breakfast daily", "Airport transfers", "Spice tour"]'::jsonb,
  exclusions = '["Lunch and dinner", "Water sports", "Personal expenses", "Travel insurance", "Tips"]'::jsonb
WHERE title ILIKE '%Zanzibar%';

-- Update Mount Kenya package
UPDATE tour_packages 
SET 
  inclusions = '["2 nights mountain hut accommodation", "Professional mountain guide", "Park entry fees", "All meals during trek", "Porters for equipment"]'::jsonb,
  exclusions = '["Personal trekking gear", "Tips", "Travel insurance", "Transport to starting point"]'::jsonb
WHERE title ILIKE '%Mount Kenya%';

-- Update Nanyuki/Ol Pejeta package
UPDATE tour_packages 
SET 
  inclusions = '["2 nights accommodation on full board", "Ol Pejeta Conservancy game drives", "Chimpanzee sanctuary visit", "Rhino sanctuary visit", "Professional guide"]'::jsonb,
  exclusions = '["Personal expenses", "Tips", "Travel insurance", "Drinks"]'::jsonb
WHERE title ILIKE '%Nanyuki%' OR title ILIKE '%Ol Pejeta%';

-- Update Nairobi National Park package
UPDATE tour_packages 
SET 
  inclusions = '["Half day game drive in 4x4", "Park entry fees", "Professional guide", "Drinking water", "Hotel pickup and drop-off"]'::jsonb,
  exclusions = '["Lunch", "Personal expenses", "Tips", "Travel insurance"]'::jsonb
WHERE title ILIKE '%Nairobi National Park%';

-- Update Bali package
UPDATE tour_packages 
SET 
  inclusions = '["Return flights from Nairobi", "3 nights villa accommodation", "Daily breakfast", "Temple tours", "Airport transfers"]'::jsonb,
  exclusions = '["Visa on arrival fee", "Lunch and dinner", "Personal expenses", "Travel insurance", "Tips"]'::jsonb
WHERE title ILIKE '%Bali%';

-- Update Thailand package
UPDATE tour_packages 
SET 
  inclusions = '["Return flights from Nairobi", "3 nights hotel accommodation", "Bangkok city tour", "Temple visits", "Airport transfers"]'::jsonb,
  exclusions = '["Visa fees", "Meals not mentioned", "Personal expenses", "Travel insurance", "Tips"]'::jsonb
WHERE title ILIKE '%Thailand%';