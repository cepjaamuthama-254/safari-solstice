import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@/services/api';
import { packages as staticPackages } from '@/data/packages';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, Calendar, FileCode, Database, RefreshCw, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalPackages: 0,
    publishedPackages: 0,
    draftPackages: 0,
    totalBookings: 0,
    pendingBookings: 0,
  });
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [backendAvailable, setBackendAvailable] = useState(true);

  const loadDashboardData = useCallback(async (showRefreshing = false) => {
    try {
      if (showRefreshing) setRefreshing(true);
      
      const [packages, bookings] = await Promise.all([
        api.getAdminPackages().catch(() => []),
        api.getAdminBookings().catch(() => []),
      ]);

      const packagesArray = Array.isArray(packages) ? packages : [];
      const bookingsArray = Array.isArray(bookings) ? bookings : [];

      setStats({
        totalPackages: packagesArray.length,
        publishedPackages: packagesArray.filter((p: any) => p.published).length,
        draftPackages: packagesArray.filter((p: any) => !p.published).length,
        totalBookings: bookingsArray.length,
        pendingBookings: bookingsArray.filter((b: any) => b.status === 'pending').length,
      });

      setRecentBookings(bookingsArray.slice(0, 5));
      setBackendAvailable(packagesArray.length > 0 || bookingsArray.length > 0);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      setBackendAvailable(false);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Auto-refresh every 30 seconds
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
              <p className="text-sm text-muted-foreground">Frontend Packages</p>
            </div>
            <div className="text-center p-4 bg-green-50 dark:bg-green-950 rounded-lg">
              <Database className="h-8 w-8 mx-auto text-green-500 mb-2" />
              <p className="text-3xl font-bold text-green-500">{stats.totalPackages}</p>
              <p className="text-sm text-muted-foreground">Backend Packages</p>
            </div>
            <div className="text-center p-4 bg-primary/10 rounded-lg">
              <p className="text-3xl font-bold text-primary">{stats.publishedPackages}</p>
              <p className="text-sm text-muted-foreground">Published</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-3xl font-bold">{stats.draftPackages}</p>
              <p className="text-sm text-muted-foreground">Drafts</p>
            </div>
          </div>
          
          <div className="mt-4 flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Badge variant={backendAvailable ? 'default' : 'destructive'}>
                {backendAvailable ? 'Backend Connected' : 'Backend Offline'}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {stats.totalPackages === 0 
                  ? 'No packages in backend yet' 
                  : `${stats.totalPackages} packages synced`}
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
            <CardTitle className="text-sm font-medium">Backend Packages</CardTitle>
            <Database className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPackages}</div>
            <p className="text-xs text-muted-foreground">
              {stats.publishedPackages} published, {stats.draftPackages} drafts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalBookings}</div>
            <p className="text-xs text-muted-foreground">
              {stats.pendingBookings} pending
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Frontend Packages</CardTitle>
            <FileCode className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-500">{staticPackages.length}</div>
            <p className="text-xs text-muted-foreground">
              Static data in code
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
              {stats.totalPackages === staticPackages.length ? '✓' : '—'}
            </div>
            <p className="text-xs text-muted-foreground">
              {stats.totalPackages === staticPackages.length 
                ? 'All synced' 
                : `${Math.abs(staticPackages.length - stats.totalPackages)} difference`}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Bookings</CardTitle>
        </CardHeader>
        <CardContent>
          {recentBookings.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No bookings yet</p>
          ) : (
            <div className="space-y-4">
              {recentBookings.map((booking) => (
                <div key={booking.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                  <div>
                    <p className="font-medium">{booking.name}</p>
                    <p className="text-sm text-muted-foreground">{booking.package_title || booking.package}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant={booking.status === 'pending' ? 'secondary' : 'default'}>
                      {booking.status}
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(booking.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
              <Link to="/admin/bookings">
                <Button variant="outline" className="w-full">
                  View All Bookings
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
