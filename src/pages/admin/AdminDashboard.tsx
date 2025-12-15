import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { supabasePackagesService, SupabaseTourPackage } from '@/services/supabasePackages';
import { packages as staticPackages } from '@/data/packages';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, Calendar, FileCode, Database, RefreshCw, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function AdminDashboard() {
  const [supabasePackages, setSupabasePackages] = useState<SupabaseTourPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const loadDashboardData = useCallback(async (showRefreshing = false) => {
    try {
      if (showRefreshing) setRefreshing(true);
      const packages = await supabasePackagesService.getAllPackages();
      setSupabasePackages(packages);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  useEffect(() => {
    const interval = setInterval(() => {
      loadDashboardData();
    }, 30000);
    return () => clearInterval(interval);
  }, [loadDashboardData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const activePackages = supabasePackages.filter(p => p.is_active).length;
  const inactivePackages = supabasePackages.filter(p => !p.is_active).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome to Bush & Wine Adventures Admin
            {lastUpdated && (
              <span className="ml-2 text-xs">
                (Updated: {lastUpdated.toLocaleTimeString()})
              </span>
            )}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => loadDashboardData(true)}
          disabled={refreshing}
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Data Comparison Widget */}
      <Card className="border-2 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Data Comparison
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
              <FileCode className="h-8 w-8 mx-auto text-blue-500 mb-2" />
              <p className="text-3xl font-bold text-blue-500">{staticPackages.length}</p>
              <p className="text-sm text-muted-foreground">Static Packages</p>
            </div>
            <div className="text-center p-4 bg-green-50 dark:bg-green-950 rounded-lg">
              <Database className="h-8 w-8 mx-auto text-green-500 mb-2" />
              <p className="text-3xl font-bold text-green-500">{supabasePackages.length}</p>
              <p className="text-sm text-muted-foreground">Supabase Packages</p>
            </div>
            <div className="text-center p-4 bg-primary/10 rounded-lg">
              <p className="text-3xl font-bold text-primary">{activePackages}</p>
              <p className="text-sm text-muted-foreground">Active</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-3xl font-bold">{inactivePackages}</p>
              <p className="text-sm text-muted-foreground">Inactive</p>
            </div>
          </div>
          
          <div className="mt-4 flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Badge variant="default">Supabase Connected</Badge>
              <span className="text-sm text-muted-foreground">
                {supabasePackages.length === 0 
                  ? 'No packages in database yet' 
                  : `${supabasePackages.length} packages in database`}
              </span>
            </div>
            <Link to="/admin/packages">
              <Button variant="outline" size="sm">
                Manage Packages
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Supabase Packages</CardTitle>
            <Database className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{supabasePackages.length}</div>
            <p className="text-xs text-muted-foreground">
              {activePackages} active, {inactivePackages} inactive
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Static Packages</CardTitle>
            <FileCode className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-500">{staticPackages.length}</div>
            <p className="text-xs text-muted-foreground">
              Hardcoded data (fallback)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active on Website</CardTitle>
            <Package className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{activePackages}</div>
            <p className="text-xs text-muted-foreground">
              Visible to visitors
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Sync Status</CardTitle>
            <RefreshCw className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {supabasePackages.length > 0 ? '✓' : '—'}
            </div>
            <p className="text-xs text-muted-foreground">
              {supabasePackages.length > 0 
                ? 'Using Supabase CMS' 
                : 'Using static data'}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link to="/admin/packages">
              <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
                <Package className="h-6 w-6" />
                <span>Manage Packages</span>
              </Button>
            </Link>
            <Link to="/admin/packages/new">
              <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
                <Database className="h-6 w-6" />
                <span>Add New Package</span>
              </Button>
            </Link>
            <Link to="/admin/gallery">
              <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
                <FileCode className="h-6 w-6" />
                <span>Gallery</span>
              </Button>
            </Link>
            <Link to="/admin/settings">
              <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
                <Calendar className="h-6 w-6" />
                <span>Settings</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
