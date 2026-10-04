CREATE TABLE public.guest_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_name text NOT NULL,
  package_name text,
  comment text NOT NULL,
  rating integer NOT NULL DEFAULT 5,
  is_live boolean NOT NULL DEFAULT false,
  is_seed boolean NOT NULL DEFAULT false,
  country text,
  city text,
  device text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.guest_reviews TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.guest_reviews TO authenticated;
GRANT ALL ON public.guest_reviews TO service_role;
ALTER TABLE public.guest_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit review" ON public.guest_reviews FOR INSERT TO anon, authenticated
  WITH CHECK (is_live = false AND is_seed = false AND rating BETWEEN 1 AND 5 AND length(comment) BETWEEN 1 AND 2000 AND length(author_name) BETWEEN 1 AND 100);
CREATE POLICY "Public reads live reviews" ON public.guest_reviews FOR SELECT TO anon, authenticated USING (is_live = true OR public.is_admin());
CREATE POLICY "Admins update reviews" ON public.guest_reviews FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admins delete reviews" ON public.guest_reviews FOR DELETE TO authenticated USING (public.is_admin());
CREATE TRIGGER update_guest_reviews_updated_at BEFORE UPDATE ON public.guest_reviews FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.review_link_opens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country text,
  city text,
  device text,
  referrer text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.review_link_opens TO anon;
GRANT SELECT, INSERT, DELETE ON public.review_link_opens TO authenticated;
GRANT ALL ON public.review_link_opens TO service_role;
ALTER TABLE public.review_link_opens ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone logs open" ON public.review_link_opens FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Admins read opens" ON public.review_link_opens FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Admins delete opens" ON public.review_link_opens FOR DELETE TO authenticated USING (public.is_admin());

INSERT INTO public.guest_reviews (author_name, comment, rating, is_live, is_seed, created_at) VALUES
('Emily Siringi','It was amazing, loved everything about the place. The service was great and amazing. Dan is the best. He ensured everything was smooth and perfect 👌. Be blessed Dan for making my trip to capetown one to remember ♥️.',5,true,true,now()-interval '3 days'),
('James Mwangi','Bush & Wine Adventures made our family safari unforgettable! The attention to detail, from accommodation to game drives, was exceptional. Our children loved every moment. Already planning our next trip with them!',5,true,true,now()-interval '2 days'),
('Sarah Thompson','Professional service from start to finish. The beach holiday package at Diani was exactly what we needed - pristine beaches, great food, and wonderful hospitality. Thank you for making our anniversary special!',5,true,true,now()-interval '1 day');