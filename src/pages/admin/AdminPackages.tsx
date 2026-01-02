import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabasePackagesService, SupabaseTourPackage } from '@/services/supabasePackages';
import { packages as staticPackages, Package } from '@/data/packages';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Plus, Edit, Trash2, Eye, RefreshCw, Database, FileCode, Upload } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function AdminPackages() {
  const [supabasePackages, setSupabasePackages] = useState<SupabaseTourPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  const loadPackages = useCallback(async (showRefreshing = false) => {
    try {
      if (showRefreshing) setRefreshing(true);
      const data = await supabasePackagesService.getAllPackages();
      setSupabasePackages(data);
      setLastUpdated(new Date());
    } catch (error: any) {
      console.error('Failed to load packages:', error);
      toast({
        title: 'Error loading packages',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [toast]);

  useEffect(() => {
    loadPackages();
  }, [loadPackages]);

  useEffect(() => {
    const interval = setInterval(() => {
      loadPackages();
    }, 30000);
    return () => clearInterval(interval);
  }, [loadPackages]);

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this package?')) return;

    try {
      await supabasePackagesService.deletePackage(id);
      toast({
        title: 'Package deleted',
        description: 'Package has been successfully deleted.',
      });
      loadPackages();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  }

  async function handleToggleActive(pkg: SupabaseTourPackage) {
    try {
      await supabasePackagesService.togglePackageStatus(pkg.id, !pkg.is_active);
      toast({
        title: pkg.is_active ? 'Package deactivated' : 'Package activated',
        description: `Package is now ${pkg.is_active ? 'hidden from' : 'visible on'} the website.`,
      });
      loadPackages();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  }

  async function handleImportStaticPackage(pkg: Package) {
    try {
      setImporting(true);
      await supabasePackagesService.createPackage({
        title: pkg.title,
        description: pkg.summary,
        price: pkg.price_usd || (pkg.price_kes ? Math.round(pkg.price_kes / 130) : 0),
        price_resident: pkg.price_kes || 0,
        price_non_resident: pkg.price_usd || 0,
        currency: pkg.price_usd ? 'USD' : 'KES',
        category: pkg.category || 'safari',
        duration: pkg.itinerary?.length ? `${pkg.itinerary.length} Days` : null,
        image_url: pkg.featured_image,
        is_active: true,
        inclusions: pkg.inclusions || [],
        exclusions: pkg.exclusions || [],
      });
      toast({
        title: 'Package imported',
        description: `"${pkg.title}" has been imported to Supabase.`,
      });
      loadPackages();
    } catch (error: any) {
      toast({
        title: 'Import failed',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setImporting(false);
    }
  }

  async function handleImportAllPackages() {
    if (!confirm(`Import all ${staticPackages.length} static packages to Supabase?`)) return;
    
    setImporting(true);
    let successCount = 0;
    let errorCount = 0;

    for (const pkg of staticPackages) {
      try {
        await supabasePackagesService.createPackage({
          title: pkg.title,
          description: pkg.summary,
          price: pkg.price_usd || (pkg.price_kes ? Math.round(pkg.price_kes / 130) : 0),
          price_resident: pkg.price_kes || 0,
          price_non_resident: pkg.price_usd || 0,
          currency: pkg.price_usd ? 'USD' : 'KES',
          category: pkg.category || 'safari',
          duration: pkg.itinerary?.length ? `${pkg.itinerary.length} Days` : null,
          image_url: pkg.featured_image,
          is_active: true,
          inclusions: pkg.inclusions || [],
          exclusions: pkg.exclusions || [],
        });
        successCount++;
      } catch (error) {
        errorCount++;
        console.error(`Failed to import ${pkg.title}:`, error);
      }
    }

    toast({
      title: 'Import complete',
      description: `Imported ${successCount} packages. ${errorCount > 0 ? `${errorCount} failed.` : ''}`,
    });
    
    setImporting(false);
    loadPackages();
  }

  const formatPrice = (pkg: SupabaseTourPackage) => {
    if (pkg.currency === 'USD') return `$${pkg.price}`;
    if (pkg.currency === 'KES') return `KES ${pkg.price.toLocaleString()}`;
    return `${pkg.currency} ${pkg.price}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Package Management</h1>
          <p className="text-muted-foreground">
            Manage tour packages (Supabase CMS)
            {lastUpdated && (
              <span className="ml-2 text-xs">
                Last updated: {lastUpdated.toLocaleTimeString()}
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadPackages(true)}
            disabled={refreshing}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Link to="/admin/packages/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Package
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5 text-green-500" />
              <span className="text-sm font-medium">Supabase Packages</span>
            </div>
            <p className="text-3xl font-bold mt-2 text-green-500">{supabasePackages.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium">Active</span>
            </div>
            <p className="text-3xl font-bold mt-2">{supabasePackages.filter((p) => p.is_active).length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Edit className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm font-medium">Inactive</span>
            </div>
            <p className="text-3xl font-bold mt-2">{supabasePackages.filter((p) => !p.is_active).length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Supabase Packages List */}
      {supabasePackages.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Database className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">No packages in Supabase yet</p>
            <p className="text-sm text-muted-foreground mb-4">
              Import static packages or create new ones
            </p>
            <div className="flex justify-center gap-2">
              <Button onClick={handleImportAllPackages} disabled={importing}>
                <Upload className="h-4 w-4 mr-2" />
                Import All Static Packages ({staticPackages.length})
              </Button>
              <Link to="/admin/packages/new">
                <Button variant="outline">Create New Package</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Database className="h-5 w-5 text-green-500" />
            Supabase Packages ({supabasePackages.length})
          </h2>
          <div className="grid gap-4">
            {supabasePackages.map((pkg) => (
              <Card key={pkg.id} className="border-green-200 dark:border-green-800">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex gap-4">
                      {pkg.image_url ? (
                        <img
                          src={pkg.image_url}
                          alt={pkg.title}
                          className="w-24 h-16 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-24 h-16 bg-muted rounded-lg flex items-center justify-center">
                          <span className="text-xs text-muted-foreground">No image</span>
                        </div>
                      )}
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-bold">{pkg.title}</h3>
                          <Badge variant={pkg.is_active ? 'default' : 'secondary'}>
                            {pkg.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        <p className="text-muted-foreground mb-3 line-clamp-2">{pkg.description}</p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>Price: {formatPrice(pkg)}</span>
                          {pkg.duration && <span>Duration: {pkg.duration}</span>}
                          <span>Updated: {new Date(pkg.updated_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">Active</span>
                        <Switch
                          checked={pkg.is_active}
                          onCheckedChange={() => handleToggleActive(pkg)}
                        />
                      </div>
                      
                      <Link to={`/admin/packages/${pkg.id}/edit`}>
                        <Button size="sm" variant="outline">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button size="sm" variant="destructive" onClick={() => handleDelete(pkg.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Static Packages - Available for Import */}
      <Card className="border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileCode className="h-5 w-5 text-blue-500" />
              <CardTitle className="text-lg">Static Packages (Import to Supabase)</CardTitle>
              <Badge variant="outline" className="text-blue-500 border-blue-500">
                {staticPackages.length} packages
              </Badge>
            </div>
            {supabasePackages.length === 0 && (
              <Button 
                onClick={handleImportAllPackages} 
                disabled={importing}
                size="sm"
              >
                <Upload className="h-4 w-4 mr-2" />
                Import All
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            These are hardcoded packages from the frontend code. Click "Import" to add them to Supabase for editing.
          </p>
          <div className="grid gap-3">
            {staticPackages.map((pkg) => (
              <div key={pkg.id} className="flex items-center justify-between p-3 bg-background rounded-lg border">
                <div className="flex items-center gap-3">
                  {pkg.featured_image && (
                    <img 
                      src={pkg.featured_image} 
                      alt={pkg.title}
                      className="w-16 h-12 object-cover rounded"
                    />
                  )}
                  <div>
                    <p className="font-medium">{pkg.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {pkg.price_usd ? `$${pkg.price_usd}` : `KES ${pkg.price_kes?.toLocaleString()}`}
                      {pkg.itinerary?.length && ` • ${pkg.itinerary.length} Days`}
                    </p>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleImportStaticPackage(pkg)}
                  disabled={importing}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Import
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
