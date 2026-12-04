import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Check, X, Calendar, MessageCircle, Edit, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import SEO from '@/components/SEO';
import ResponsiveCardImage from '@/components/ResponsiveCardImage';
import { packages, Package } from '@/data/packages';
import { api } from '@/services/api';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import masaiMara from '@/assets/masai-mara.jpg';

interface BackendPackage {
  id: number;
  slug: string;
  title: string;
  category: string;
  summary: string;
  price_kes?: number;
  price_usd?: number;
  validity_start?: string;
  validity_end?: string;
  featured: boolean;
  featured_image: string;
  itinerary: { day: number; title: string; description: string }[];
  room_rates?: { double?: number; single?: number; triple?: number; child?: string };
  inclusions: string[];
  exclusions: string[];
  t_and_c: string[];
  seo_title?: string;
  seo_description?: string;
  published?: boolean;
}

const PackageDetail = () => {
  const { slug } = useParams();
  const { admin } = useAdminAuth();
  const [packageData, setPackageData] = useState<Package | BackendPackage | null>(null);
  const [source, setSource] = useState<'backend' | 'static' | null>(null);
  const [loading, setLoading] = useState(true);
  const [backendId, setBackendId] = useState<number | null>(null);

  useEffect(() => {
    async function loadPackage() {
      if (!slug) {
        setLoading(false);
        return;
      }

      // Try backend first
      try {
        const response = await api.getPackageBySlug(slug);
        if (response.package) {
          setPackageData(response.package);
          setSource('backend');
          setBackendId(response.package.id);
          setLoading(false);
          return;
        }
      } catch {
        // Backend not available or package not found, try static
      }

      // Fallback to static
      const staticPkg = packages.find((pkg) => pkg.slug === slug);
      if (staticPkg) {
        setPackageData(staticPkg);
        setSource('static');
      }
      setLoading(false);
    }

    loadPackage();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!packageData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Package Not Found</h1>
          <Link to="/packages">
            <Button>Back to Packages</Button>
          </Link>
        </div>
      </div>
    );
  }

  const whatsappMessage = encodeURIComponent(
    `Hello Bush & Wine Adventures! I'm interested in the ${packageData.title} package. Can you provide more details?`
  );
  const whatsappLink = `https://wa.me/254732210344?text=${whatsappMessage}`;

  return (
    <>
      <SEO
        title={packageData.seo_title || packageData.title}
        description={packageData.seo_description || packageData.summary}
        image={packageData.featured_image}
      />

      {/* Admin Edit FAB */}
      {admin && backendId && (
        <Link
          to={`/admin/packages/${backendId}/edit`}
          className="fixed bottom-6 right-6 z-50"
        >
          <Button size="lg" className="rounded-full shadow-lg h-14 w-14 p-0">
            <Edit className="h-6 w-6" />
          </Button>
        </Link>
      )}

      {/* Hero */}
      <section className="relative h-[70vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-black">
          <ResponsiveCardImage
            src={packageData.featured_image || masaiMara}
            alt=""
            className="h-full w-full object-contain"
            loading="eager"
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-black/40" />
        </div>
        <div className="relative z-10 text-center text-white px-4 max-w-3xl">
          <span className="inline-block px-3 py-1.5 bg-accent text-accent-foreground text-xs font-semibold rounded-full mb-3">
            {packageData.category.toUpperCase()}
          </span>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 leading-tight">{packageData.title}</h1>
          <p className="text-sm sm:text-base md:text-lg mb-5 line-clamp-3">{packageData.summary}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/contact">
              <Button size="lg" className="bg-accent hover:bg-gold-shimmer text-accent-foreground">
                Book Now
              </Button>
            </Link>
            <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
              <Button size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 text-white border-white">
                <MessageCircle className="mr-2 h-5 w-5" />
                WhatsApp Inquiry
              </Button>
            </a>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12">
        <Link to="/packages" className="inline-flex items-center text-primary hover:underline mb-8">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Packages
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Pricing */}
            {(packageData.price_usd || packageData.price_kes || packageData.room_rates) && (
              <Card className="p-6">
                <h2 className="text-3xl font-bold mb-4 text-primary">Pricing</h2>
                
                {/* Dual Pricing: Citizens & Non-residents */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  {packageData.price_kes && (
                    <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
                      <div className="text-sm font-medium text-muted-foreground mb-1">🇰🇪 Citizens (KES)</div>
                      <div className="text-3xl font-bold text-primary">
                        KES {packageData.price_kes.toLocaleString()}
                      </div>
                      <div className="text-sm text-muted-foreground">per person</div>
                    </div>
                  )}
                  {packageData.price_usd && (
                    <div className="p-4 bg-accent/10 rounded-lg border border-accent/20">
                      <div className="text-sm font-medium text-muted-foreground mb-1">🌍 Non-residents (USD)</div>
                      <div className="text-3xl font-bold text-accent">
                        ${packageData.price_usd}
                      </div>
                      <div className="text-sm text-muted-foreground">per person</div>
                    </div>
                  )}
                </div>

                {packageData.room_rates && (
                  <div className="space-y-2 mt-4">
                    <h3 className="font-semibold text-lg mb-3">Room Rates (per night)</h3>
                    {packageData.room_rates.double && (
                      <div className="flex justify-between border-b pb-2">
                        <span>Double Room</span>
                        <span className="font-semibold">KES {packageData.room_rates.double.toLocaleString()}</span>
                      </div>
                    )}
                    {packageData.room_rates.single && (
                      <div className="flex justify-between border-b pb-2">
                        <span>Single Room</span>
                        <span className="font-semibold">KES {packageData.room_rates.single.toLocaleString()}</span>
                      </div>
                    )}
                    {packageData.room_rates.triple && (
                      <div className="flex justify-between border-b pb-2">
                        <span>Triple Room</span>
                        <span className="font-semibold">KES {packageData.room_rates.triple.toLocaleString()}</span>
                      </div>
                    )}
                    {packageData.room_rates.child && (
                      <div className="text-sm text-muted-foreground mt-2">
                        Child Rate: {packageData.room_rates.child}
                      </div>
                    )}
                  </div>
                )}
                {(packageData.validity_start && packageData.validity_end) && (
                  <div className="mt-4 p-3 bg-sand-light rounded-lg">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4" />
                      <span>Valid: {new Date(packageData.validity_start).toLocaleDateString()} - {new Date(packageData.validity_end).toLocaleDateString()}</span>
                    </div>
                  </div>
                )}
              </Card>
            )}

            {/* Itinerary */}
            <Card className="p-6">
              <h2 className="text-3xl font-bold mb-6 text-primary">Itinerary</h2>
              <Accordion type="single" collapsible className="w-full">
                {packageData.itinerary.map((day, idx) => (
                  <AccordionItem key={idx} value={`day-${day.day}`}>
                    <AccordionTrigger className="text-lg font-semibold">
                      Day {day.day}: {day.title}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">
                      {day.description}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Card>

            {/* Inclusions & Exclusions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="text-2xl font-bold mb-4 text-primary flex items-center gap-2">
                  <Check className="h-6 w-6 text-accent" />
                  Included
                </h3>
                <ul className="space-y-2">
                  {packageData.inclusions.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card className="p-6">
                <h3 className="text-2xl font-bold mb-4 text-destructive flex items-center gap-2">
                  <X className="h-6 w-6" />
                  Not Included
                </h3>
                <ul className="space-y-2">
                  {packageData.exclusions.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <X className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>

            {/* Terms & Conditions */}
            <Card className="p-6">
              <h3 className="text-2xl font-bold mb-4 text-primary">Terms & Conditions</h3>
              <ul className="space-y-2 text-muted-foreground">
                {packageData.t_and_c.map((term, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-accent">•</span>
                    <span>{term}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="p-6 sticky top-24">
              <h3 className="text-2xl font-bold mb-4 text-primary">Book This Package</h3>
              <div className="space-y-4">
                <Link to="/contact">
                  <Button className="w-full bg-primary hover:bg-primary-hover" size="lg">
                    Book Now
                  </Button>
                </Link>
                <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" className="w-full" size="lg">
                    <MessageCircle className="mr-2 h-5 w-5" />
                    WhatsApp Us
                  </Button>
                </a>
                <a href="tel:+254732210344">
                  <Button variant="outline" className="w-full" size="lg">
                    Call: +254 732 210 344
                  </Button>
                </a>
                <a href="mailto:info@bushwineadventures.co.ke">
                  <Button variant="outline" className="w-full" size="lg">
                    Email Us
                  </Button>
                </a>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
};

export default PackageDetail;
