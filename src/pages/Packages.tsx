import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import SEO from '@/components/SEO';
import ResponsiveCardImage from '@/components/ResponsiveCardImage';
import { supabasePackagesService, SupabaseTourPackage } from '@/services/supabasePackages';
import masaiMara from '@/assets/masai-mara.jpg';


const Packages = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const { data: supabasePackages = [], isLoading: loading, isError, refetch } = useQuery({
    queryKey: ['published-packages'],
    queryFn: async () => {
      let timeoutId: number | undefined;
      try {
        return await Promise.race([
          supabasePackagesService.getPublishedPackages(),
          new Promise<never>((_, reject) => {
            timeoutId = window.setTimeout(
              () => reject(new Error('Package prices request timed out')),
              10000
            );
          }),
        ]);
      } finally {
        if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      }
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  const categories = [
    { value: 'all', label: 'All Packages' },
    { value: 'safari', label: 'Safari' },
    { value: 'beach', label: 'Beach' },
    { value: 'inbound', label: 'Inbound Tours' },
    { value: 'outbound', label: 'Outbound Tours' },
  ];

  const useSupabase = supabasePackages.length > 0;
  const filteredSupabasePackages = selectedCategory === 'all'
    ? supabasePackages
    : supabasePackages.filter(pkg => pkg.category === selectedCategory);

  const formatPrice = (pkg: SupabaseTourPackage) => {
    const hasResidentPrice = pkg.price_resident && pkg.price_resident > 0;
    const hasNonResidentPrice = pkg.price_non_resident && pkg.price_non_resident > 0;

    if (hasResidentPrice || hasNonResidentPrice) return null;
    if (pkg.currency === 'USD') return `$${pkg.price.toLocaleString()}`;
    if (pkg.currency === 'KES') return `KES ${pkg.price.toLocaleString()}`;
    return `${pkg.currency} ${pkg.price.toLocaleString()}`;
  };

  const getImageUrl = (image: string): string => image;

  return (
    <>
      <SEO
        title="Safari & Beach Packages Kenya | Bush & Wine Adventures"
        description="Browse our curated selection of safari adventures, beach holidays, and pilgrimage tours in Kenya and East Africa. Masai Mara, Amboseli, Coastal resorts, and more."
      />

      <section className="relative h-96 flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={masaiMara} alt="" className="h-full w-full object-cover" loading="eager" fetchPriority="high" decoding="async" />
          <div className="absolute inset-0 bg-primary/70" />
        </div>
        <div className="relative z-10 text-center text-white px-4">
          <h1 className="text-5xl md:text-6xl font-bold mb-4">Our Packages</h1>
          <p className="text-xl">Curated Adventures Across East Africa</p>
        </div>
      </section>

      <section className="py-8 bg-sand-light sticky top-20 z-30 shadow-md">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap gap-3 justify-center">
            {categories.map((cat) => (
              <Button
                key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
                variant={selectedCategory === cat.value ? 'default' : 'outline'}
                className={selectedCategory === cat.value ? 'bg-primary hover:bg-primary-hover' : ''}
              >
                {cat.label}
              </Button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="py-12 text-center text-muted-foreground" role="status">Loading current package prices…</div>
          ) : useSupabase ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredSupabasePackages.map((pkg, idx) => (
                <Card key={pkg.id} className="overflow-hidden card-hover">
                  <div className="relative h-64 overflow-hidden bg-muted">
                    {pkg.image_url && (
                      <ResponsiveCardImage src={pkg.image_url} bucket="tour-images" alt={pkg.title} className="absolute inset-0 h-full w-full object-contain" sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" loading={idx < 3 ? "eager" : "lazy"} fetchPriority={idx < 3 ? "high" : "auto"} />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
                      <div className="text-white">
                        {pkg.category && <span className="inline-block px-3 py-1 bg-accent text-accent-foreground text-xs font-semibold rounded-full mb-2 mr-2">{pkg.category.toUpperCase()}</span>}
                        {pkg.duration && <span className="inline-block px-3 py-1 bg-primary/80 text-white text-xs font-semibold rounded-full mb-2">{pkg.duration.toUpperCase()}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-2xl font-bold mb-3 text-primary">{pkg.title}</h3>
                    <p className="text-muted-foreground mb-4 line-clamp-3">{pkg.description}</p>
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex-1">
                        {(pkg.price_resident > 0 || pkg.price_non_resident > 0) ? (
                          <div className="space-y-1">
                            {pkg.price_resident > 0 && <div className="text-lg font-bold text-primary"><span className="text-xs font-normal text-muted-foreground">Residents: </span>KES {pkg.price_resident.toLocaleString()}</div>}
                            {pkg.price_non_resident > 0 && <div className="text-lg font-bold text-accent"><span className="text-xs font-normal text-muted-foreground">Non-residents: </span>${pkg.price_non_resident.toLocaleString()}</div>}
                          </div>
                        ) : (
                          <div className="text-lg font-bold text-primary">{formatPrice(pkg)}</div>
                        )}
                      </div>
                      <Link to={`/package/${pkg.id}`}><Button variant="outline">View Details</Button></Link>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : isError ? (
            <div className="py-12 text-center text-muted-foreground">
              <p>Package prices are taking longer than expected to load. Please try again.</p>
              <Button variant="outline" className="mt-4" onClick={() => refetch()}>Try Again</Button>
            </div>
          ) : (
            <div className="py-12 text-center text-muted-foreground">No published packages are currently available.</div>
          )}

          {!loading && useSupabase && filteredSupabasePackages.length === 0 && <div className="text-center py-12"><p className="text-xl text-muted-foreground">No packages found in this category.</p></div>}
        </div>
      </section>
    </>
  );
};

export default Packages;
