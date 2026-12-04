import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import SEO from '@/components/SEO';
import { supabasePackagesService, SupabaseTourPackage } from '@/services/supabasePackages';
import { packages as staticPackages } from '@/data/packages';
import masaiMara from '@/assets/masai-mara.jpg';
import { getOptimizedImageUrl } from '@/utils/optimizedImages';

const Packages = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const { data: supabasePackages = [], isLoading: loading } = useQuery({
    queryKey: ['published-packages'],
    queryFn: () => supabasePackagesService.getPublishedPackages(),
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
  const filteredStaticPackages = selectedCategory === 'all'
    ? staticPackages
    : staticPackages.filter(pkg => pkg.category === selectedCategory);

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
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${masaiMara})` }}>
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
          {loading && !useSupabase ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredStaticPackages.map((pkg) => (
                <Card key={pkg.id} className="overflow-hidden card-hover">
                  <div className="relative h-64 overflow-hidden bg-muted">
                    <img src={getImageUrl(pkg.featured_image)} alt={pkg.title} className="absolute inset-0 h-full w-full object-contain" loading="lazy" decoding="async" />
                  </div>
                  <div className="p-6"><h3 className="text-2xl font-bold mb-3 text-primary">{pkg.title}</h3><p className="text-muted-foreground line-clamp-3">{pkg.summary}</p></div>
                </Card>
              ))}
            </div>
          ) : useSupabase ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredSupabasePackages.map((pkg) => (
                <Card key={pkg.id} className="overflow-hidden card-hover">
                  <div className="relative h-64 overflow-hidden bg-muted">
                    {pkg.image_url && (
                      <img src={getOptimizedImageUrl('tour-images', pkg.image_url) || pkg.image_url} data-original={pkg.image_url || ''} alt={pkg.title} className="absolute inset-0 h-full w-full object-contain" loading="lazy" decoding="async" onError={(event) => { const image = event.currentTarget; if (image.src !== image.dataset.original) image.src = image.dataset.original || image.src; }} />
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
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredStaticPackages.map((pkg) => (
                <Card key={pkg.id} className="overflow-hidden card-hover">
                  <div className="relative h-64 overflow-hidden bg-muted">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/80 to-accent/60" />
                    <img src={getImageUrl(pkg.featured_image)} alt={pkg.title} className="absolute inset-0 h-full w-full object-contain" loading="lazy" decoding="async" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
                      <div className="text-white"><span className="inline-block px-3 py-1 bg-accent text-accent-foreground text-xs font-semibold rounded-full mb-2">{pkg.category.toUpperCase()}</span></div>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-2xl font-bold mb-3 text-primary">{pkg.title}</h3>
                    <p className="text-muted-foreground mb-4 line-clamp-3">{pkg.summary}</p>
                    {pkg.validity_start && pkg.validity_end && <p className="text-sm text-muted-foreground mb-3">Valid: {new Date(pkg.validity_start).toLocaleDateString()} - {new Date(pkg.validity_end).toLocaleDateString()}</p>}
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex-1">
                        {(pkg.price_usd || pkg.price_kes || pkg.room_rates) ? (
                          <div className="space-y-1">
                            {pkg.price_kes && <div className="text-lg font-bold text-primary"><span className="text-xs font-normal text-muted-foreground">Citizens: </span>KES {pkg.price_kes.toLocaleString()}</div>}
                            {pkg.price_usd && <div className="text-lg font-bold text-accent"><span className="text-xs font-normal text-muted-foreground">Non-residents: </span>${pkg.price_usd}</div>}
                            {!pkg.price_usd && !pkg.price_kes && pkg.room_rates && <div className="text-lg font-bold text-primary">From KES {Object.values(pkg.room_rates)[0]?.toLocaleString()}</div>}
                          </div>
                        ) : (
                          <Link to="/contact"><Button variant="default" className="bg-primary hover:bg-primary-hover">Inquire</Button></Link>
                        )}
                      </div>
                      <Link to={`/packages/${pkg.slug}`}><Button variant="outline">View Details</Button></Link>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {!loading && !useSupabase && filteredStaticPackages.length === 0 && <div className="text-center py-12"><p className="text-xl text-muted-foreground">No packages found in this category.</p></div>}
          {!loading && useSupabase && filteredSupabasePackages.length === 0 && <div className="text-center py-12"><p className="text-xl text-muted-foreground">No packages found in this category.</p></div>}
        </div>
      </section>
    </>
  );
};

export default Packages;
