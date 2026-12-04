import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, Award, Shield, Users, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import SEO from '@/components/SEO';
import ResponsiveCardImage from '@/components/ResponsiveCardImage';
import { packages as staticPackages } from '@/data/packages';
import { supabasePackagesService, SupabaseTourPackage } from '@/services/supabasePackages';
import { supabase } from '@/integrations/supabase/client';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import heroSafari from '@/assets/hero-safari.jpg';
import kenyaTourismBoard from '@/assets/partners/kenya-tourism-board.png';
import magicalKenya from '@/assets/partners/magical-kenya.png';
import katoBonded from '@/assets/partners/kato-bonded.png';
import ustoa from '@/assets/partners/ustoa.png';
import tripadvisor from '@/assets/partners/tripadvisor.png';
import tra from '@/assets/partners/tra.png';
import safariBookings from '@/assets/partners/safari-bookings.png';
import agpo from '@/assets/partners/agpo.png';
import { reviewCountryLabel, visitLabel } from '@/lib/reviewMetadata';
import ReviewMetadata from '@/components/ReviewMetadata';

const partners = [
  { name: 'Kenya Tourism Board', logo: kenyaTourismBoard },
  { name: 'Magical Kenya', logo: magicalKenya },
  { name: 'Kenya Association of Tour Operators (KATO)', logo: katoBonded },
  { name: 'United States Tour Operators Association (USTOA)', logo: ustoa },
  { name: 'Tripadvisor', logo: tripadvisor },
  { name: 'Tourism Regulatory Authority', logo: tra },
  { name: 'SafariBookings', logo: safariBookings },
  { name: 'Access to Government Procurement Opportunities (AGPO)', logo: agpo },
];

interface Testimonial { name: string; text: string; rating: number; package_name?: string | null; country_code?: string | null; country?: string | null; visited_on?: string | null; }

const fallbackTestimonials: Testimonial[] = [
              {
                name: 'Charlie',
                text: 'Honest and devoted to their customers; I was charged twice at a shop and Dan got into contact with them and made sure I was refunded. Overall very nicely handled, things went smoothly. Nice to have the logistics cared for so we could just sit back and enjoy the beautiful views.',
                rating: 5,
                package_name: 'Masai Mara Safari',
                country_code: 'NL',
                visited_on: '2026-07-01',
              },
              {
                name: 'Valdemar Wijkmark',
                text: 'Dan from Bush & Wine Adventures has been an excellent contact and organizer for our Amboseli Safari trip. The trip went smoothly with reasonable prices. The Safari guide Ian left us satisfied and answered all our questions during the trip.',
                rating: 5,
                package_name: 'Amboseli Safari',
                country_code: 'SE',
                visited_on: '2026-06-01',
              },
              {
                name: "George Ng'ang'a",
                text: "If you're looking for an authentic Kenyan escape that perfectly blends nature, culture, and comfort, Bush and Wine Adventure is the place to be! From the moment you arrive, you're welcomed with warm hospitality and breathtaking views of the countryside.",
                rating: 5,
                package_name: 'Custom Safari',
                country_code: 'KE',
                visited_on: '2026-08-01',
              },
              {
                name: 'Emily Siringi',
                text: 'It was amazing, loved everything about the place. The service was great and amazing. Dan is the best. He ensured everything was smooth and perfect 👌. Be blessed Dan for making my trip to capetown one to remember ♥️.',
                rating: 5,
                package_name: 'Cape Town Escape',
                country_code: 'KE',
                visited_on: '2026-05-01',
              },
              {
                name: 'James Mwangi',
                text: 'Bush & Wine Adventures made our family safari unforgettable! The attention to detail, from accommodation to game drives, was exceptional. Our children loved every moment. Already planning our next trip with them!',
                rating: 5,
                package_name: 'Family Safari',
                country_code: 'KE',
                visited_on: '2026-09-01',
              },
              {
                name: 'Sarah Thompson',
                text: 'Professional service from start to finish. The beach holiday package at Diani was exactly what we needed - pristine beaches, great food, and wonderful hospitality. Thank you for making our anniversary special!',
                rating: 5,
                package_name: 'Diani Beach Holiday',
                country_code: 'GB',
                visited_on: '2026-04-01',
              },
];

const Index = () => {
  const [testimonials, setTestimonials] = useState(fallbackTestimonials);
  useEffect(() => {
    (supabase as any).from('guest_reviews').select('author_name, comment, rating, package_name, country_code, country, visited_on').eq('is_live', true).order('created_at', { ascending: true }).limit(6)
      .then(({ data }: any) => {
        if (data?.length) setTestimonials(data.map((r: any) => ({ name: r.author_name, text: r.comment, rating: r.rating, package_name: r.package_name, country_code: r.country_code, country: r.country, visited_on: r.visited_on })));
      });
  }, []);
  const [supabasePackages, setSupabasePackages] = useState<SupabaseTourPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [heroVideoUrl, setHeroVideoUrl] = useState<string | null>(null);
  const { getSetting } = useSiteSettings();

  useEffect(() => {
    let cancelled = false;

    supabasePackagesService.getPublishedPackages()
      .then((data) => { if (!cancelled) setSupabasePackages(data); })
      .catch((error) => console.error('Failed to load packages:', error))
      .finally(() => { if (!cancelled) setLoading(false); });

    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const skipVideo = connection?.saveData || connection?.effectiveType === 'slow-2g' || connection?.effectiveType === '2g';
    let timerId: number | undefined;
    let idleId: number | undefined;

    const loadHeroVideo = async () => {
      if (cancelled || skipVideo) return;
      try {
        const { data: videos, error } = await supabase.storage.from('website-images').list('videos', { limit: 1 });
        if (error) throw error;
        if (!cancelled && videos?.length) {
          const result = supabase.storage.from('website-images').getPublicUrl('videos/' + videos[0].name);
          setHeroVideoUrl(result.data.publicUrl);
        } else if (!cancelled) setHeroVideoUrl('/videos/hero-video.mp4');
      } catch (error) {
        console.error('Failed to load hero video:', error);
        if (!cancelled) setHeroVideoUrl('/videos/hero-video.mp4');
      }
    };

    const scheduleVideo = () => {
      const idleWindow = window as Window & { requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number };
      if (idleWindow.requestIdleCallback) idleId = idleWindow.requestIdleCallback(loadHeroVideo, { timeout: 5000 });
      else timerId = window.setTimeout(loadHeroVideo, 4000);
    };

    if (!skipVideo) {
      if (document.readyState === 'complete') timerId = window.setTimeout(scheduleVideo, 1800);
      else window.addEventListener('load', scheduleVideo, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener('load', scheduleVideo);
      if (timerId !== undefined) window.clearTimeout(timerId);
      if (idleId !== undefined) (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback?.(idleId);
    };
  }, []);

  // Use Supabase packages if available, otherwise fall back to static featured packages
  const useSupabase = supabasePackages.length > 0;
  const featuredStaticPackages = staticPackages.filter((pkg) => pkg.featured).slice(0, 6);
  const featuredPackages = useSupabase ? supabasePackages.slice(0, 6) : featuredStaticPackages;

  // Get dynamic content with fallbacks
  const heroTitleLine1 = getSetting('hero', 'title_line1', 'Discover the Wild Beauty of');
  const heroTitleLine2 = getSetting('hero', 'title_line2', 'East Africa');
  const heroSubtitle = getSetting('hero', 'subtitle', 'Unforgettable safari adventures, pristine beaches, and cultural journeys await you');
  const ctaButton1 = getSetting('hero', 'cta_button_1', 'Explore Packages');
  const ctaButton2 = getSetting('hero', 'cta_button_2', 'WhatsApp Us');
  
  const badge1Title = getSetting('trust_badges', 'badge_1_title', 'Licensed Agent');
  const badge1Subtitle = getSetting('trust_badges', 'badge_1_subtitle', 'Certified & Trusted');
  const badge2Title = getSetting('trust_badges', 'badge_2_title', 'Secure Booking');
  const badge2Subtitle = getSetting('trust_badges', 'badge_2_subtitle', 'Safe & Reliable');
  const badge3Title = getSetting('trust_badges', 'badge_3_title', 'Expert Guides');
  const badge3Subtitle = getSetting('trust_badges', 'badge_3_subtitle', 'Local Knowledge');
  
  const featuredTitle = getSetting('featured', 'section_title', 'Featured Safari Packages');
  const featuredSubtitle = getSetting('featured', 'section_subtitle', 'Explore our most popular adventures');
  
  const whatsappNumber = getSetting('footer', 'whatsapp', '254732210344');

  return (
    <>
      <SEO />
      <Helmet>
        <link rel="preload" as="image" href={heroSafari} fetchPriority="high" />
      </Helmet>
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <img
          src={heroSafari}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-[54%_center]"
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="none"
          poster={heroSafari}
          onCanPlay={(event) => event.currentTarget.classList.remove('opacity-0')}
          className="absolute inset-0 h-full w-full object-cover object-[54%_center] opacity-0 transition-opacity duration-500"
        >
          {heroVideoUrl && <source src={heroVideoUrl} type="video/mp4" />}
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/70" />
        
        <div className="relative z-10 text-center text-white px-4 animate-fade-in">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]">
            {heroTitleLine1} <br />
            <span className="text-accent drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]">{heroTitleLine2}</span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-gray-100 max-w-2xl mx-auto drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            {heroSubtitle}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/packages">
              <Button size="lg" className="bg-accent hover:bg-gold-shimmer text-accent-foreground text-lg px-8 py-6">
                {ctaButton1}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <a href={`https://wa.me/${whatsappNumber}?text=Hello%20Bush%20%26%20Wine%20Adventures`} target="_blank" rel="noopener noreferrer">
              <Button size="lg" variant="outline" className="text-lg px-8 py-6 bg-white/10 hover:bg-white/20 text-white border-white">
                {ctaButton2}
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="py-12 bg-primary/5">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="flex items-center gap-4 justify-center">
              <Award className="h-12 w-12 text-accent" />
              <div>
                <h3 className="font-semibold text-lg text-foreground">{badge1Title}</h3>
                <p className="text-sm text-primary">{badge1Subtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 justify-center">
              <Shield className="h-12 w-12 text-accent" />
              <div>
                <h3 className="font-semibold text-lg text-foreground">{badge2Title}</h3>
                <p className="text-sm text-primary">{badge2Subtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 justify-center">
              <Users className="h-12 w-12 text-accent" />
              <div>
                <h3 className="font-semibold text-lg text-foreground">{badge3Title}</h3>
                <p className="text-sm text-primary">{badge3Subtitle}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Packages */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 animate-fade-in">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">{featuredTitle}</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              {featuredSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {useSupabase ? (
              // Supabase packages
              supabasePackages.slice(0, 6).map((pkg, idx) => (
                <Card
                  key={pkg.id}
                  className="overflow-hidden card-hover animate-scale-in"
                  style={{ animationDelay: `${idx * 0.1}s` }}
                >
                  <div className="relative h-64 overflow-hidden bg-muted">
                    {pkg.image_url && (
                      <ResponsiveCardImage
                        src={pkg.image_url}
                        bucket="tour-images"
                        alt={pkg.title}
                        className="absolute inset-0 h-full w-full object-contain"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        loading={idx < 3 ? "eager" : "lazy"}
                        fetchPriority={idx < 3 ? "high" : "auto"}
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
                      <div className="text-white">
                        {pkg.duration && (
                          <span className="inline-block px-3 py-1 bg-accent text-accent-foreground text-xs font-semibold rounded-full mb-2">
                            {pkg.duration.toUpperCase()}
                          </span>
                        )}
                        <h3 className="text-2xl font-bold">{pkg.title}</h3>
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <p className="text-muted-foreground mb-4 line-clamp-2">{pkg.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="text-2xl font-bold text-primary">
                        {pkg.currency === 'USD' ? `$${pkg.price}` : `KES ${pkg.price.toLocaleString()}`}
                      </div>
                      <Link to={`/package/${pkg.id}`}>
                        <Button variant="outline">View Details</Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              // Static packages (fallback)
              featuredStaticPackages.map((pkg, idx) => (
                <Card
                  key={pkg.id}
                  className="overflow-hidden card-hover animate-scale-in"
                  style={{ animationDelay: `${idx * 0.1}s` }}
                >
                  <div className="relative h-64 overflow-hidden bg-muted">
                    <ResponsiveCardImage
                      src={pkg.featured_image}
                      alt={pkg.title}
                      className="absolute inset-0 h-full w-full object-contain"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
                      <div className="text-white">
                        <span className="inline-block px-3 py-1 bg-accent text-accent-foreground text-xs font-semibold rounded-full mb-2">
                          {pkg.category.toUpperCase()}
                        </span>
                        <h3 className="text-2xl font-bold">{pkg.title}</h3>
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <p className="text-muted-foreground mb-4">{pkg.summary}</p>
                    <div className="flex items-center justify-between">
                      <div className="text-2xl font-bold text-primary">
                        {pkg.price_usd ? `$${pkg.price_usd}` : `KES ${pkg.price_kes?.toLocaleString()}`}
                      </div>
                      <Link to={`/packages/${pkg.slug}`}>
                        <Button variant="outline">View Details</Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>

          <div className="text-center mt-12">
            <Link to="/packages">
              <Button size="lg" className="bg-primary hover:bg-primary-hover">
                View All Packages
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-primary/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">What Our Guests Say</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {testimonials.map((testimonial, idx) => (
              <Card key={idx} className="p-6 animate-fade-in bg-card" style={{ animationDelay: `${idx * 0.1}s` }}>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  {testimonial.package_name && (
                    <span className="inline-block px-3 py-1 bg-primary/10 text-primary text-xs font-semibold rounded-full">
                      {testimonial.package_name}
                    </span>
                  )}
                  {(reviewCountryLabel(testimonial.country_code, testimonial.country) || visitLabel(testimonial.visited_on)) && (
                    <ReviewMetadata code={testimonial.country_code} country={testimonial.country} visitedOn={testimonial.visited_on} className="mt-0 mb-0" />
                  )}
                </div>
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-accent text-accent" />
                  ))}
                </div>
                <p className="text-foreground/80 mb-4 italic">"{testimonial.text}"</p>
                <p className="font-semibold text-foreground">— {testimonial.name}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Partners */}
      <section className="py-16 bg-background overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">Our Partners</h2>
          </div>
        </div>
        <div className="relative">
          <div className="flex w-max partner-marquee">
            {[...partners, ...partners].map((p, idx) => {
              const isDuplicate = idx >= partners.length;
              return (
                <div
                  key={`${p.name}-${idx}`}
                  aria-hidden={isDuplicate || undefined}
                  className="shrink-0 mx-5 flex items-center justify-center h-24 px-8 rounded-xl bg-sand-light border border-border"
                >
                  <ResponsiveCardImage
                    src={p.logo}
                    alt={isDuplicate ? '' : p.name}
                    className="max-h-14 w-auto object-contain"
                  />
                </div>
              );
            })}
          </div>
          <div className="pointer-events-none absolute inset-y-0 left-0 w-16 md:w-32 bg-gradient-to-r from-background to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-16 md:w-32 bg-gradient-to-l from-background to-transparent" />
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 hero-pattern" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Ready for Your Adventure?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto text-gray-100">
            Book your dream safari or beach getaway today. Our team is ready to help you create unforgettable memories.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/contact">
              <Button size="lg" className="bg-accent hover:bg-gold-shimmer text-accent-foreground text-lg px-8">
                Book Now
              </Button>
            </Link>
            <a href="tel:+254732210344">
              <Button size="lg" variant="outline" className="text-lg px-8 bg-white/10 hover:bg-white/20 border-white">
                Call Us Now
              </Button>
            </a>
          </div>
        </div>
      </section>
    </>
  );
};

export default Index;
