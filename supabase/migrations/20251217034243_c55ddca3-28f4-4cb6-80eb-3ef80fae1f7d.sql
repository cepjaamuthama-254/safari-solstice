-- Fix image URLs for packages with /src/assets/ paths (not valid for Supabase)
UPDATE tour_packages SET image_url = 'https://images.unsplash.com/photo-1489392191049-fc10c97e64b6?auto=format&fit=crop&w=800&q=80' 
WHERE id = 'c98ce28b-ffa8-4fc3-a874-25f3b560f319'; -- Kenya Highlands

UPDATE tour_packages SET image_url = 'https://images.unsplash.com/photo-1547970810-dc1eac37d174?auto=format&fit=crop&w=800&q=80' 
WHERE id = '572350de-25e6-408f-918e-c8603b45e6dc'; -- Tsavo East West

UPDATE tour_packages SET image_url = 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=800&q=80' 
WHERE id = '7b8acefe-db23-4339-abb2-96f2d2838fbb'; -- Lake Naivasha & Nakuru

UPDATE tour_packages SET image_url = 'https://images.unsplash.com/photo-1547970810-dc1eac37d174?auto=format&fit=crop&w=800&q=80' 
WHERE id = '85617f2f-c1f0-4b82-bd35-2b376b165a82'; -- Amboseli National Park

UPDATE tour_packages SET image_url = 'https://images.unsplash.com/photo-1535941339077-2dd1c7963098?auto=format&fit=crop&w=800&q=80' 
WHERE id = '6d1abe5a-e92c-430e-ad46-c382fa5d4e17'; -- Lake Nakuru

UPDATE tour_packages SET image_url = 'https://images.unsplash.com/photo-1505142468610-359e7d316be0?auto=format&fit=crop&w=800&q=80' 
WHERE id = 'b6ac710c-43a9-4641-97bc-e64fd9aad585'; -- Diani Beach Paradise

UPDATE tour_packages SET image_url = 'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=800&q=80' 
WHERE id = '917cc103-2b8d-4953-ad22-5c8b2304f230'; -- North Coast Beach Resorts

UPDATE tour_packages SET image_url = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' 
WHERE id = '9da769e8-fb52-49db-b9b4-8cdde24793ae'; -- Watamu Beach

UPDATE tour_packages SET image_url = 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=800&q=80' 
WHERE id = 'ea1439e0-fb47-49e1-82ae-7ce81bee4d38'; -- Custom Tour Package