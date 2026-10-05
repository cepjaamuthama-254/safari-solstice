ALTER TABLE public.guest_reviews ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'website';
ALTER TABLE public.guest_reviews ADD COLUMN IF NOT EXISTS external_id text;
CREATE UNIQUE INDEX IF NOT EXISTS guest_reviews_external_id_key ON public.guest_reviews(external_id);
GRANT ALL ON public.guest_reviews TO service_role;