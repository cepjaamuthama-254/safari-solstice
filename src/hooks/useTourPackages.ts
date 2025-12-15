import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface TourPackage {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  short_description: string | null;
  price: number;
  duration: string | null;
  location: string | null;
  category: string | null;
  image_url: string | null;
  gallery_images: string[];
  highlights: string[];
  inclusions: string[];
  exclusions: string[];
  is_active: boolean;
  is_featured: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export const useTourPackages = () => {
  const [packages, setPackages] = useState<TourPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPackages = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('tour_packages')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) throw error;
      setPackages(data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchPublicPackages = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('tour_packages')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (error) throw error;
      setPackages(data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getPackageBySlug = async (slug: string): Promise<TourPackage | null> => {
    const { data, error } = await supabase
      .from('tour_packages')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (error) throw error;
    return data;
  };

  const createPackage = async (pkg: Partial<TourPackage>) => {
    const { data, error } = await supabase
      .from('tour_packages')
      .insert([pkg as any])
      .select()
      .single();

    if (error) throw error;
    await fetchPackages();
    return data;
  };

  const updatePackage = async (id: string, pkg: Partial<TourPackage>) => {
    const { data, error } = await supabase
      .from('tour_packages')
      .update(pkg as any)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    await fetchPackages();
    return data;
  };

  const deletePackage = async (id: string) => {
    const { error } = await supabase
      .from('tour_packages')
      .delete()
      .eq('id', id);

    if (error) throw error;
    await fetchPackages();
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  return {
    packages,
    loading,
    error,
    fetchPackages,
    fetchPublicPackages,
    getPackageBySlug,
    createPackage,
    updatePackage,
    deletePackage
  };
};
