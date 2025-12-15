import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '@/services/api';
import { packages as staticPackages, Package } from '@/data/packages';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, Eye, RefreshCw, ExternalLink, Database, FileCode } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface BackendPackage {
  id: number;
  slug: string;
  title: string;
  category: string;
  summary: string;
  price_kes?: number;
  price_usd?: number;
  featured: boolean;
  featured_image: string;
  published: boolean;
  published_at?: string;
  created_at: string;
}

export default function AdminPackages() {
  const [backendPackages, setBackendPackages] = useState<BackendPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [copying, setCopying] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [backendError, setBackendError] = useState<string | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  const loadBackendPackages = useCallback(async (showRefreshing = false) => {
    try {
      if (showRefreshing) setRefreshing(true);
      setBackendError(null);
      const data = await api.getAdminPackages();
      setBackendPackages(Array.isArray(data) ? data : []);
      setLastUpdated(new Date());
    } catch (error: any) {
      console.error('Failed to load backend packages:', error);
      setBackendError(error.message);
      setBackendPackages([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadBackendPackages();
  }, [loadBackendPackages]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      loadBackendPackages();
    }, 30000);
    return () => clearInterval(interval);
  }, [loadBackendPackages]);

  async function handleDelete(id: number) {
    if (!confirm('Are you sure you want to delete this package?')) return;

    try {
      await api.deletePackage(id);
      toast({
        title: 'Package deleted',
        description: 'Package has been successfully deleted.',
      });
      loadBackendPackages();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  }

  async function handlePublish(id: number) {
    try {
      await api.publishPackage(id);
      toast({
        title: 'Package published',
        description: 'Package is now live on the website.',
      });
      loadBackendPackages();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  }

  async function handleEditPackage(pkg: Package) {
    // Check if already exists in backend
    const existingBackendPkg = backendPackages.find((p) => p.slug === pkg.slug);
    if (existingBackendPkg) {
      // Navigate directly to edit page
      navigate(`/admin/packages/${existingBackendPkg.id}/edit`);
      return;
    }

    // Copy to backend first, then navigate to edit
    try {
      setCopying(pkg.slug);
      const backendData = {
        title: pkg.title,
        slug: pkg.slug,
        category: pkg.category,
        summary: pkg.summary,
        price_kes: pkg.price_kes,
        price_usd: pkg.price_usd,
        validity_start: pkg.validity_start,
        validity_end: pkg.validity_end,
        featured: pkg.featured,
        featured_image: pkg.featured_image,
        gallery: pkg.gallery,
        itinerary: pkg.itinerary,
        inclusions: pkg.inclusions,
        exclusions: pkg.exclusions,
        t_and_c: pkg.t_and_c,
        seo_title: pkg.seo_title,
        seo_description: pkg.seo_description,
        published: false,
      };

      const response = await api.createPackage(backendData);
      toast({
        title: 'Package ready for editing',
        description: 'Opening editor...',
      });
      
      // Navigate to the edit page with the new package ID
      if (response && response.id) {
        navigate(`/admin/packages/${response.id}/edit`);
      } else {
        // Refresh and find the package by slug
        const packagesResponse = await api.getAdminPackages();
        const packagesArray = Array.isArray(packagesResponse) ? packagesResponse : (packagesResponse?.data || packagesResponse?.packages || []);
        const newPkg = packagesArray.find((p: any) => p.slug === pkg.slug);
        if (newPkg) {
          navigate(`/admin/packages/${newPkg.id}/edit`);
        }
      }
    } catch (error: any) {
      toast({
        title: 'Failed to prepare package',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setCopying(null);
    }
  }

  const formatPrice = (pkg: Package | BackendPackage) => {
    if (pkg.price_usd) return `$${pkg.price_usd}`;
    if (pkg.price_kes) return `KES ${pkg.price_kes.toLocaleString()}`;
    return 'Price on request';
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
            Manage frontend and backend packages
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
            onClick={() => loadBackendPackages(true)}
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
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <FileCode className="h-5 w-5 text-blue-500" />
              <span className="text-sm font-medium">Frontend Packages</span>
            </div>
            <p className="text-3xl font-bold mt-2 text-blue-500">{staticPackages.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5 text-green-500" />
              <span className="text-sm font-medium">Backend Packages</span>
            </div>
            <p className="text-3xl font-bold mt-2 text-green-500">{backendPackages.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium">Published</span>
            </div>
            <p className="text-3xl font-bold mt-2">{backendPackages.filter((p) => p.published).length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Edit className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm font-medium">Drafts</span>
            </div>
            <p className="text-3xl font-bold mt-2">{backendPackages.filter((p) => !p.published).length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Frontend Packages Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <FileCode className="h-5 w-5 text-blue-500" />
          <h2 className="text-xl font-bold">Frontend Packages</h2>
          <Badge variant="outline" className="text-blue-500 border-blue-500">
            {staticPackages.length} packages
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Click "Edit" to copy a package to the backend and customize it (images, text, prices).
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {staticPackages.map((pkg) => {
            const existsInBackend = backendPackages.some((p) => p.slug === pkg.slug);
            const backendPkg = backendPackages.find((p) => p.slug === pkg.slug);
            return (
              <Card key={pkg.id} className="overflow-hidden border-blue-200 hover:shadow-lg transition-shadow">
                <div className="h-40 bg-cover bg-center relative" style={{ backgroundImage: `url(${pkg.featured_image})` }}>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                  <div className="absolute top-3 left-3">
                    <Badge className="bg-blue-500">{pkg.category}</Badge>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3">
                    <h3 className="font-bold text-lg text-white line-clamp-2">{pkg.title}</h3>
                  </div>
                </div>
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground line-clamp-2">{pkg.summary}</p>
                  <p className="font-semibold text-primary mt-2 text-lg">{formatPrice(pkg)}</p>
                  
                  <div className="flex flex-col gap-2 mt-4">
                    <div className="flex items-center gap-2">
                      <Link to={`/packages/${pkg.slug}`} target="_blank" className="flex-1">
                        <Button variant="outline" size="sm" className="w-full">
                          <ExternalLink className="h-4 w-4 mr-1" />
                          View Live
                        </Button>
                      </Link>
                    </div>
                    
                    {/* Edit Button - Main CTA */}
                    <Button
                      size="sm"
                      onClick={() => handleEditPackage(pkg)}
                      disabled={copying === pkg.slug}
                      className={`w-full ${existsInBackend ? 'bg-green-600 hover:bg-green-700' : ''}`}
                    >
                      {copying === pkg.slug ? (
                        <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                      ) : (
                        <Edit className="h-4 w-4 mr-1" />
                      )}
                      {copying === pkg.slug ? 'Opening Editor...' : 'Edit Package'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Backend Packages Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Database className="h-5 w-5 text-green-500" />
          <h2 className="text-xl font-bold">Backend Packages (Editable)</h2>
          <Badge variant="outline" className="text-green-500 border-green-500">
            {backendPackages.length} packages
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          These packages are stored in the backend and can be edited, published, or deleted.
        </p>

        {backendError && (
          <Card className="border-destructive bg-destructive/10">
            <CardContent className="pt-6">
              <p className="text-destructive text-sm">
                Backend unavailable: {backendError}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => loadBackendPackages(true)}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Retry
              </Button>
            </CardContent>
          </Card>
        )}

        {!backendError && backendPackages.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Database className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">No backend packages yet</p>
              <p className="text-sm text-muted-foreground mb-4">
                Copy packages from frontend or create a new one
              </p>
              <Link to="/admin/packages/new">
                <Button>Create Your First Package</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {backendPackages.map((pkg) => (
              <Card key={pkg.id} className="border-green-200">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold">{pkg.title}</h3>
                        <Badge variant={pkg.published ? 'default' : 'secondary'}>
                          {pkg.published ? 'Published' : 'Draft'}
                        </Badge>
                        <Badge variant="outline" className="text-green-500 border-green-500">
                          Backend
                        </Badge>
                      </div>
                      <p className="text-muted-foreground mb-3 line-clamp-2">{pkg.summary}</p>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>Slug: {pkg.slug}</span>
                        <span>Price: {formatPrice(pkg)}</span>
                        {pkg.published_at && (
                          <span>Published: {new Date(pkg.published_at).toLocaleDateString()}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {!pkg.published && (
                        <Button size="sm" variant="default" onClick={() => handlePublish(pkg.id)}>
                          Publish
                        </Button>
                      )}
                      <Link to={`/admin/packages/${pkg.id}/edit`}>
                        <Button size="sm" variant="outline">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link to={`/packages/${pkg.slug}`} target="_blank">
                        <Button size="sm" variant="outline">
                          <Eye className="h-4 w-4" />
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
        )}
      </div>
    </div>
  );
}
