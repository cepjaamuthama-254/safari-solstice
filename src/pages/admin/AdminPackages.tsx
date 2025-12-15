import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabasePackagesService, SupabaseTourPackage } from '@/services/supabasePackages';
import { packages as staticPackages, Package } from '@/data/packages';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Plus, Edit, Trash2, Eye, RefreshCw, ExternalLink, Database, FileCode } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function AdminPackages() {
  const [backendPackages, setBackendPackages] = useState<SupabaseTourPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [backendError, setBackendError] = useState<string | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  const loadBackendPackages = useCallback(async (showRefreshing = false) => {
    try {
      if (showRefreshing) setRefreshing(true);
      setBackendError(null);
      const data = await supabasePackagesService.getAllPackages();
      setBackendPackages(data);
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

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this package?')) return;

    try {
      await supabasePackagesService.deletePackage(id);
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

  async function handleToggleActive(pkg: SupabaseTourPackage) {
    try {
      await supabasePackagesService.togglePackageStatus(pkg.id, !pkg.is_active);
      toast({
        title: pkg.is_active ? 'Package deactivated' : 'Package activated',
        description: `Package is now ${pkg.is_active ? 'hidden from' : 'visible on'} the website.`,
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
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5 text-green-500" />
              <span className="text-sm font-medium">Total Packages</span>
            </div>
            <p className="text-3xl font-bold mt-2 text-green-500">{backendPackages.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium">Active</span>
            </div>
            <p className="text-3xl font-bold mt-2">{backendPackages.filter((p) => p.is_active).length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Edit className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm font-medium">Inactive</span>
            </div>
            <p className="text-3xl font-bold mt-2">{backendPackages.filter((p) => !p.is_active).length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Backend Error */}
      {backendError && (
        <Card className="border-destructive bg-destructive/10">
          <CardContent className="pt-6">
            <p className="text-destructive text-sm">
              Database error: {backendError}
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

      {/* Packages List */}
      {!backendError && backendPackages.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Database className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">No packages yet</p>
            <p className="text-sm text-muted-foreground mb-4">
              Create your first tour package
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
                  <div className="flex gap-4">
                    {/* Image */}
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
                    {/* Active Toggle */}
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
      )}

      {/* Legacy Frontend Packages Notice */}
      {staticPackages.length > 0 && (
        <Card className="border-blue-200 bg-blue-50/50 dark:bg-blue-950/20">
          <CardHeader>
            <div className="flex items-center gap-2">
              <FileCode className="h-5 w-5 text-blue-500" />
              <CardTitle className="text-lg">Legacy Frontend Packages</CardTitle>
              <Badge variant="outline" className="text-blue-500 border-blue-500">
                {staticPackages.length} packages
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              These are hardcoded packages from the frontend. They will be replaced by the CMS packages above once you add them to the database.
            </p>
            <div className="flex flex-wrap gap-2">
              {staticPackages.slice(0, 5).map((pkg) => (
                <Badge key={pkg.id} variant="outline">
                  {pkg.title}
                </Badge>
              ))}
              {staticPackages.length > 5 && (
                <Badge variant="outline">+{staticPackages.length - 5} more</Badge>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
