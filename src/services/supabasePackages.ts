import { supabase } from '@/integrations/supabase/client';
import { uploadOptimizedImage } from '@/utils/optimizedImages';

export interface SupabaseTourPackage {
  id: string;
  title: string;
  description: string | null;
  price: number;
  price_resident: number;
  price_non_resident: number;
  currency: string;
  duration: string | null;
  image_url: string | null;
  category: string;
  is_active: boolean;
  inclusions: string[];
  exclusions: string[];
  created_at: string;
  updated_at: string;
}

class SupabasePackagesService {
  // Public listing endpoint: request only the fields rendered on package cards.
  async getPublishedPackages(): Promise<SupabaseTourPackage[]> {
    const { data, error } = await supabase
      .from('tour_packages')
      .select('id, title, description, price, price_resident, price_non_resident, currency, duration, image_url, category, is_active, created_at')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []) as SupabaseTourPackage[];
  }

  async getPackageById(id: string): Promise<SupabaseTourPackage | null> {
    const { data, error } = await supabase
      .from('tour_packages')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data as SupabaseTourPackage | null;
  }

  // Admin endpoints
  async getAllPackages(): Promise<SupabaseTourPackage[]> {
    const { data, error } = await supabase
      .from('tour_packages')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []) as SupabaseTourPackage[];
  }

  async createPackage(pkg: Omit<SupabaseTourPackage, 'id' | 'created_at' | 'updated_at'>): Promise<SupabaseTourPackage> {
    const { data, error } = await supabase.from('tour_packages').insert([pkg as any]).select().single();
    if (error) throw error;
    return data as SupabaseTourPackage;
  }

  async updatePackage(id: string, pkg: Partial<SupabaseTourPackage>): Promise<SupabaseTourPackage> {
    const { data, error } = await supabase.from('tour_packages').update(pkg as any).eq('id', id).select().single();
    if (error) throw error;
    return data as SupabaseTourPackage;
  }

  async deletePackage(id: string): Promise<void> {
    const { error } = await supabase.from('tour_packages').delete().eq('id', id);
    if (error) throw error;
  }

  async togglePackageStatus(id: string, isActive: boolean): Promise<SupabaseTourPackage> {
    return this.updatePackage(id, { is_active: isActive });
  }

  async uploadImage(file: File): Promise<string> {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `packages/${fileName}`;
    const { error: uploadError } = await supabase.storage.from('tour-images').upload(filePath, file, { cacheControl: '31536000' });
    if (uploadError) throw uploadError;
    await uploadOptimizedImage('tour-images', filePath, file, 960, 640);
    const { data: { publicUrl } } = supabase.storage.from('tour-images').getPublicUrl(filePath);
    return publicUrl;
  }

  async deleteImage(imageUrl: string): Promise<void> {
    const urlParts = imageUrl.split('/tour-images/');
    if (urlParts.length < 2) return;
    const filePath = urlParts[1];
    const { error } = await supabase.storage.from('tour-images').remove([filePath]);
    if (error) throw error;
  }
}

export const supabasePackagesService = new SupabasePackagesService();
