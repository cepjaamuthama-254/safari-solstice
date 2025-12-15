import { useState, useEffect, useCallback } from 'react';
import { api } from '@/services/api';
import { packages as staticPackages, Package } from '@/data/packages';

export interface BackendPackage {
  id: number;
  slug: string;
  title: string;
  category: string;
  summary: string;
  price_kes?: number;
  price_usd?: number;
  validity_start?: string;
  validity_end?: string;
  featured: boolean;
  featured_image: string;
  gallery: string[];
  itinerary: { day: number; title: string; description: string }[];
  inclusions: string[];
  exclusions: string[];
  t_and_c: string[];
  seo_title?: string;
  seo_description?: string;
  published: boolean;
  published_at?: string;
  created_at: string;
  updated_at: string;
}

export interface MergedPackage {
  source: 'static' | 'backend';
  staticData?: Package;
  backendData?: BackendPackage;
  slug: string;
  title: string;
  category: string;
  summary: string;
  price_kes?: number;
  price_usd?: number;
  featured: boolean;
  featured_image: string;
}

export function usePackageData() {
  const [backendPackages, setBackendPackages] = useState<BackendPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [backendAvailable, setBackendAvailable] = useState(true);

  const loadBackendPackages = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getAdminPackages();
      // Handle both array and object responses
      const packagesArray = Array.isArray(data) 
        ? data 
        : (data?.packages || data?.data || []);
      setBackendPackages(packagesArray);
      setBackendAvailable(true);
      setLastUpdated(new Date());
    } catch (err: any) {
      console.error('Failed to load backend packages:', err);
      setError(err.message);
      setBackendAvailable(false);
      setBackendPackages([]);
    } finally {
      setLoading(false);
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

  // Get merged view with source identification
  const getMergedPackages = useCallback((): MergedPackage[] => {
    const merged: MergedPackage[] = [];

    // Add static packages
    staticPackages.forEach((pkg) => {
      merged.push({
        source: 'static',
        staticData: pkg,
        slug: pkg.slug,
        title: pkg.title,
        category: pkg.category,
        summary: pkg.summary,
        price_kes: pkg.price_kes,
        price_usd: pkg.price_usd,
        featured: pkg.featured,
        featured_image: pkg.featured_image,
      });
    });

    // Add backend packages (excluding those with same slug as static)
    backendPackages.forEach((pkg) => {
      const existsInStatic = staticPackages.some((s) => s.slug === pkg.slug);
      if (!existsInStatic) {
        merged.push({
          source: 'backend',
          backendData: pkg,
          slug: pkg.slug,
          title: pkg.title,
          category: pkg.category,
          summary: pkg.summary,
          price_kes: pkg.price_kes,
          price_usd: pkg.price_usd,
          featured: pkg.featured,
          featured_image: pkg.featured_image,
        });
      }
    });

    return merged;
  }, [backendPackages]);

  // Find static package by slug
  const getStaticPackage = useCallback((slug: string): Package | undefined => {
    return staticPackages.find((p) => p.slug === slug);
  }, []);

  // Find backend package by slug
  const getBackendPackage = useCallback(
    (slug: string): BackendPackage | undefined => {
      return backendPackages.find((p) => p.slug === slug);
    },
    [backendPackages]
  );

  // Get package with backend priority
  const getPackageWithPriority = useCallback(
    async (slug: string): Promise<{ data: Package | BackendPackage | null; source: 'backend' | 'static' | null }> => {
      // Try backend first
      try {
        const response = await api.getPackageBySlug(slug);
        if (response.package) {
          return { data: response.package, source: 'backend' };
        }
      } catch {
        // Backend not available, try static
      }

      // Fallback to static
      const staticPkg = staticPackages.find((p) => p.slug === slug);
      if (staticPkg) {
        return { data: staticPkg, source: 'static' };
      }

      return { data: null, source: null };
    },
    []
  );

  // Copy static package to backend
  const copyToBackend = useCallback(
    async (slug: string): Promise<boolean> => {
      const staticPkg = staticPackages.find((p) => p.slug === slug);
      if (!staticPkg) {
        throw new Error('Static package not found');
      }

      // Check if already exists in backend
      const existsInBackend = backendPackages.some((p) => p.slug === slug);
      if (existsInBackend) {
        throw new Error('Package already exists in backend');
      }

      // Create in backend
      const backendData = {
        title: staticPkg.title,
        slug: staticPkg.slug,
        category: staticPkg.category,
        summary: staticPkg.summary,
        price_kes: staticPkg.price_kes,
        price_usd: staticPkg.price_usd,
        validity_start: staticPkg.validity_start,
        validity_end: staticPkg.validity_end,
        featured: staticPkg.featured,
        featured_image: staticPkg.featured_image,
        gallery: staticPkg.gallery,
        itinerary: staticPkg.itinerary,
        inclusions: staticPkg.inclusions,
        exclusions: staticPkg.exclusions,
        t_and_c: staticPkg.t_and_c,
        seo_title: staticPkg.seo_title,
        seo_description: staticPkg.seo_description,
        published: false, // Set as unpublished by default
      };

      await api.createPackage(backendData);
      await loadBackendPackages();
      return true;
    },
    [backendPackages, loadBackendPackages]
  );

  return {
    staticPackages,
    backendPackages,
    loading,
    error,
    lastUpdated,
    backendAvailable,
    refresh: loadBackendPackages,
    getMergedPackages,
    getStaticPackage,
    getBackendPackage,
    getPackageWithPriority,
    copyToBackend,
    staticCount: staticPackages.length,
    backendCount: backendPackages.length,
  };
}
