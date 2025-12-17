import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Check, X, MessageCircle, Edit, RefreshCw, Phone, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import SEO from '@/components/SEO';
import { supabasePackagesService, SupabaseTourPackage } from '@/services/supabasePackages';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import masaiMara from '@/assets/masai-mara.jpg';

const SupabasePackageDetail = () => {
  const { id } = useParams();
  const { admin } = useAdminAuth();
  const [packageData, setPackageData] = useState<SupabaseTourPackage | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPackage() {
      if (!id) {
        setLoading(false);
        return;
      }

      try {
        const data = await supabasePackagesService.getPackageById(id);
        setPackageData(data);
      } catch (error) {
        console.error('Failed to load package:', error);
      } finally {
        setLoading(false);
      }
    }

    loadPackage();
  }, [id]);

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

  // Get category display name
  const getCategoryDisplay = (category: string) => {
    const categoryMap: Record<string, string> = {
      'safari': 'SAFARI',
      'beach': 'BEACH HOLIDAY',
      'inbound': 'INBOUND TOUR',
      'outbound': 'OUTBOUND TOUR',
    };
    return categoryMap[category] || category.toUpperCase();
  };

  return (
    <>
      <SEO
        title={`${packageData.title} | Bush & Wine Adventures`}
        description={packageData.description || `Discover our ${packageData.title} package`}
        image={packageData.image_url || masaiMara}
      />

      {/* Admin Edit FAB */}
      {admin && (
        <Link
          to={`/admin/packages/${packageData.id}/edit`}
          className="fixed bottom-6 right-6 z-50"
        >
          <Button size="lg" className="rounded-full shadow-lg h-14 w-14 p-0">
            <Edit className="h-6 w-6" />
          </Button>
        </Link>
      )}

      {/* Hero */}
      <section className="relative h-[70vh] flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${packageData.image_url || masaiMara})`,
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-black/40" />
        </div>
        <div className="relative z-10 text-center text-white px-4 max-w-4xl">
          <span className="inline-block px-4 py-2 bg-accent text-accent-foreground text-sm font-semibold rounded-full mb-4">
            {getCategoryDisplay(packageData.category)}
          </span>
          <h1 className="text-4xl md:text-6xl font-bold mb-4">{packageData.title}</h1>
          {packageData.duration && (
            <p className="text-lg mb-4 opacity-90">{packageData.duration}</p>
          )}
          <p className="text-xl mb-6">{packageData.description}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to={`/contact?package=${encodeURIComponent(packageData.title)}`}>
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
            <Card className="p-6">
              <h2 className="text-3xl font-bold mb-4 text-primary">Pricing</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                {packageData.price_resident > 0 && (
                  <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
                    <div className="text-sm font-medium text-muted-foreground mb-1">🇰🇪 Citizens (KES)</div>
                    <div className="text-3xl font-bold text-primary">
                      KES {packageData.price_resident.toLocaleString()}
                    </div>
                    <div className="text-sm text-muted-foreground">per person</div>
                  </div>
                )}
                {packageData.price_non_resident > 0 && (
                  <div className="p-4 bg-accent/10 rounded-lg border border-accent/20">
                    <div className="text-sm font-medium text-muted-foreground mb-1">🌍 Non-residents (USD)</div>
                    <div className="text-3xl font-bold text-accent">
                      ${packageData.price_non_resident.toLocaleString()}
                    </div>
                    <div className="text-sm text-muted-foreground">per person</div>
                  </div>
                )}
                {packageData.price_resident === 0 && packageData.price_non_resident === 0 && packageData.price > 0 && (
                  <div className="p-4 bg-primary/10 rounded-lg border border-primary/20 col-span-2">
                    <div className="text-sm font-medium text-muted-foreground mb-1">Price</div>
                    <div className="text-3xl font-bold text-primary">
                      {packageData.currency === 'KES' ? 'KES ' : '$'}{packageData.price.toLocaleString()}
                    </div>
                    <div className="text-sm text-muted-foreground">per person</div>
                  </div>
                )}
              </div>
            </Card>

            {/* Package Details */}
            <Card className="p-6">
              <h2 className="text-3xl font-bold mb-4 text-primary">Package Details</h2>
              <div className="prose dark:prose-invert max-w-none">
                <p className="text-muted-foreground text-lg">{packageData.description}</p>
                
                {packageData.duration && (
                  <div className="mt-4 p-4 bg-muted rounded-lg">
                    <h3 className="font-semibold mb-2">Duration</h3>
                    <p className="text-muted-foreground">{packageData.duration}</p>
                  </div>
                )}
              </div>
            </Card>

            {/* What's Included */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="text-2xl font-bold mb-4 text-primary flex items-center gap-2">
                  <Check className="h-6 w-6 text-accent" />
                  What's Included
                </h3>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">Professional guide services</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">Accommodation as per itinerary</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">Meals as specified</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">Park entry fees</span>
                  </li>
                </ul>
              </Card>

              <Card className="p-6">
                <h3 className="text-2xl font-bold mb-4 text-destructive flex items-center gap-2">
                  <X className="h-6 w-6" />
                  Not Included
                </h3>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <X className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">International flights</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <X className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">Travel insurance</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <X className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">Personal expenses</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <X className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">Tips and gratuities</span>
                  </li>
                </ul>
              </Card>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="p-6 sticky top-24">
              <h3 className="text-2xl font-bold mb-4 text-primary">Book This Package</h3>
              <div className="space-y-4">
                <Link to={`/contact?package=${encodeURIComponent(packageData.title)}`}>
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
                    <Phone className="mr-2 h-5 w-5" />
                    Call: +254 732 210 344
                  </Button>
                </a>
                <a href="mailto:safaris@bushwineadventures.co.ke">
                  <Button variant="outline" className="w-full" size="lg">
                    <Mail className="mr-2 h-5 w-5" />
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

export default SupabasePackageDetail;
