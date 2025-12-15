import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import SEO from '@/components/SEO';
import { packages, Package } from '@/data/packages';
import masaiMara from '@/assets/masai-mara.jpg';

const Packages = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { value: 'all', label: 'All Packages' },
    { value: 'safari', label: 'Safari' },
    { value: 'beach', label: 'Beach' },
    { value: 'inbound', label: 'Inbound Tours' },
    { value: 'outbound', label: 'Outbound Tours' },
  ];

  const filteredPackages = selectedCategory === 'all' 
    ? packages 
    : packages.filter(pkg => pkg.category === selectedCategory);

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

      {/* Filters */}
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPackages.map((pkg) => (
              <Card key={pkg.id} className="overflow-hidden card-hover">
                <div 
                  className="h-64 bg-cover bg-center"
                  style={{ 
                    backgroundImage: `url('${pkg.featured_image}')` 
                  }}
                >
                  <div className="h-full bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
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

          {filteredPackages.length === 0 && (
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
