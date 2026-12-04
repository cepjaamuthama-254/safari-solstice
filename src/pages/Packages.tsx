import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import SEO from '@/components/SEO';
import { supabasePackagesService, SupabaseTourPackage } from '@/services/supabasePackages';
import { packages as staticPackages, Package } from '@/data/packages';
import masaiMara from '@/assets/masai-mara.jpg';
import { Loader2 } from 'lucide-react';

const Packages = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [supabasePackages, setSupabasePackages] = useState<SupabaseTourPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPackages();
  }, []);

  async function loadPackages() {
    try {
      setLoading(true);
      const data = await supabasePackagesService.getPublishedPackages();
      setSupabasePackages(data);
      setError(null);
    } catch (err: any) {
      console.error('Failed to load packages:', err);
      setError(err.message);
      // Fall back to static packages on error
    } finally {
      setLoading(false);
    }
  }

  const categories = [
    { value: 'all', label: 'All Packages' },
    { value: 'safari', label: 'Safari' },
    { value: 'beach', label: 'Beach' },
    { value: 'inbound', label: 'Inbound Tours' },
    { value: 'outbound', label: 'Outbound Tours' },
  ];

  // Use Supabase packages if available, otherwise fall back to static
  const useSupabase = supabasePackages.length > 0;
  
  // Filter Supabase packages by category
  const filteredSupabasePackages = selectedCategory === 'all' 
    ? supabasePackages 
    : supabasePackages.filter(pkg => pkg.category === selectedCategory);

  const filteredStaticPackages = selectedCategory === 'all' 
    ? staticPackages 
    : staticPackages.filter(pkg => pkg.category === selectedCategory);

  const formatPrice = (pkg: SupabaseTourPackage) => {
    const hasResidentPrice = pkg.price_resident && pkg.price_resident > 0;
    const hasNonResidentPrice = pkg.price_non_resident && pkg.price_non_resident > 0;
    
    if (hasResidentPrice || hasNonResidentPrice) {
      return null; // Will show dual pricing
    }
    
    if (pkg.currency === 'USD') return `$${pkg.price.toLocaleString()}`;
    if (pkg.currency === 'KES') return `KES ${pkg.price.toLocaleString()}`;
    return `${pkg.currency} ${pkg.price.toLocaleString()}`;
  };

  // Helper function to get proper image URL from static package
  // This handles both imported modules and URL strings
  const getImageUrl = (image: string): string => {
    // If it's already a URL (http/https) or a path starting with /, use as-is
    if (image.startsWith('http') || image.startsWith('/')) {
      return image;
    }
    // Otherwise it's an imported module (already resolved to URL by bundler)
    return image;
  };

  return (
    <>
      <SEO
        title="Safari & Beach Packages Kenya | Bush & Wine Adventures"
        description="Browse our curated selection of safari adventures, beach holidays, and pilgrimage tours in Kenya and East Africa. Masai Mara, Amboseli, Coastal resorts, and more."
      />
      
      {/* Hero */}
      <section className="relative h-96 flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${masaiMara})`,
          }}
        >
          <div className="absolute inset-0 bg-primary/70" />
        </div>
        <div className="relative z-10 text-center text-white px-4">
          <h1 className="text-5xl md:text-6xl font-bold mb-4">Our Packages</h1>
          <p className="text-xl">Curated Adventures Across East Africa</p>
        </div>
      </section>

      {/* Category Filters */}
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

      {/* Package Grid */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : useSupabase ? (
            // Supabase packages
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredSupabasePackages.map((pkg) => (
                <Card key={pkg.id} className="overflow-hidden card-hover">
                  <div className="relative h-64 overflow-hidden bg-muted">
                    {pkg.image_url && (
                      <img
                        src={pkg.image_url}
                        alt={pkg.title}
                        className="absolute inset-0 h-full w-full object-contain"
                        loading="lazy"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
                      <div className="text-white">
                        {pkg.category && (
                          <span className="inline-block px-3 py-1 bg-accent text-accent-foreground text-xs font-semibold rounded-full mb-2 mr-2">
                            {pkg.category.toUpperCase()}
                          </span>
                        )}
                        {pkg.duration && (
                          <span className="inline-block px-3 py-1 bg-primary/80 text-white text-xs font-semibold rounded-full mb-2">
                            {pkg.duration.toUpperCase()}
                          </span>
                        )}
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
                            {pkg.price_resident > 0 && (
                              <div className="text-lg font-bold text-primary">
                                <span className="text-xs font-normal text-muted-foreground">Residents: </span>
                                KES {pkg.price_resident.toLocaleString()}
                              </div>
                            )}
                            {pkg.price_non_resident > 0 && (
                              <div className="text-lg font-bold text-accent">
                                <span className="text-xs font-normal text-muted-foreground">Non-residents: </span>
                                ${pkg.price_non_resident.toLocaleString()}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="text-lg font-bold text-primary">
                            {formatPrice(pkg)}
                          </div>
                        )}
                      </div>
                      <Link to={`/package/${pkg.id}`}>
                        <Button variant="outline">View Details</Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            // Static packages (fallback)
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredStaticPackages.map((pkg) => (
                <Card key={pkg.id} className="overflow-hidden card-hover">
                  <div className="relative h-64 overflow-hidden bg-muted">
                    {/* Fallback gradient remains visible behind the image if it is unavailable. */}
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/80 to-accent/60" />
                    <img
                      src={getImageUrl(pkg.featured_image)}
                      alt={pkg.title}
                      className="absolute inset-0 h-full w-full object-contain"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
                      <div className="text-white">
                        <span className="inline-block px-3 py-1 bg-accent text-accent-foreground text-xs font-semibold rounded-full mb-2">
                          {pkg.category.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-2xl font-bold mb-3 text-primary">{pkg.title}</h3>
                    <p className="text-muted-foreground mb-4 line-clamp-3">{pkg.summary}</p>
                    
                    {pkg.validity_start && pkg.validity_end && (
                      <p className="text-sm text-muted-foreground mb-3">
                        Valid: {new Date(pkg.validity_start).toLocaleDateString()} - {new Date(pkg.validity_end).toLocaleDateString()}
                      </p>
                    )}
                    
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex-1">
                        {(pkg.price_usd || pkg.price_kes || pkg.room_rates) ? (
                          <div className="space-y-1">
                            {pkg.price_kes && (
                              <div className="text-lg font-bold text-primary">
                                <span className="text-xs font-normal text-muted-foreground">Citizens: </span>
                                KES {pkg.price_kes.toLocaleString()}
                              </div>
                            )}
                            {pkg.price_usd && (
                              <div className="text-lg font-bold text-accent">
                                <span className="text-xs font-normal text-muted-foreground">Non-residents: </span>
                                ${pkg.price_usd}
                              </div>
                            )}
                            {!pkg.price_usd && !pkg.price_kes && pkg.room_rates && (
                              <div className="text-lg font-bold text-primary">
                                From KES {Object.values(pkg.room_rates)[0]?.toLocaleString()}
                              </div>
                            )}
                          </div>
                        ) : (
                          <Link to="/contact">
                            <Button variant="default" className="bg-primary hover:bg-primary-hover">
                              Inquire
                            </Button>
                          </Link>
                        )}
                      </div>
                      <Link to={`/packages/${pkg.slug}`}>
                        <Button variant="outline">View Details</Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {!loading && !useSupabase && filteredStaticPackages.length === 0 && (
            <div className="text-center py-12">
              <p className="text-xl text-muted-foreground">No packages found in this category.</p>
            </div>
          )}

          {!loading && useSupabase && filteredSupabasePackages.length === 0 && (
            <div className="text-center py-12">
              <p className="text-xl text-muted-foreground">No packages found in this category.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default Packages;