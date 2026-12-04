import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface SiteSetting {
  id: string;
  section: string;
  setting_key: string;
  setting_value: string;
  label: string;
  description: string | null;
  setting_type: string;
}

export interface SettingsMap {
  [section: string]: {
    [key: string]: string;
  };
}

// Public settings are shared and cached so pages do not repeat the same request.
export function useSiteSettings() {
  const { data: settings = {}, isLoading: loading, error } = useQuery<SettingsMap>({
    queryKey: ['site-settings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('site_settings')
        .select('section, setting_key, setting_value');
      if (error) throw error;

      const settingsMap: SettingsMap = {};
      (data || []).forEach((setting) => {
        if (!settingsMap[setting.section]) settingsMap[setting.section] = {};
        settingsMap[setting.section][setting.setting_key] = setting.setting_value;
      });
      return settingsMap;
    },
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  const getSetting = (section: string, key: string, fallback: string = ''): string =>
    settings[section]?.[key] ?? fallback;

  return { settings, loading, error: error instanceof Error ? error : null, getSetting };
}

// Hook for admin to manage settings
export function useAdminSiteSettings() {
  const [settings, setSettings] = useState<SiteSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const queryClient = useQueryClient();

  async function loadSettings() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .order('section')
        .order('setting_key');

      if (error) throw error;
      setSettings(data || []);
    } catch (err) {
      console.error('Error loading settings:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSettings();
  }, []);

  async function updateSetting(id: string, newValue: string) {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('site_settings')
        .update({ setting_value: newValue })
        .eq('id', id);

      if (error) throw error;

      setSettings(prev =>
        prev.map(s => s.id === id ? { ...s, setting_value: newValue } : s)
      );
      await queryClient.invalidateQueries({ queryKey: ['site-settings'] });

      return { success: true };
    } catch (err: any) {
      console.error('Error updating setting:', err);
      return { success: false, error: err.message };
    } finally {
      setSaving(false);
    }
  }

  const groupedSettings = settings.reduce((acc, setting) => {
    if (!acc[setting.section]) acc[setting.section] = [];
    acc[setting.section].push(setting);
    return acc;
  }, {} as Record<string, SiteSetting[]>);

  return { settings, groupedSettings, loading, saving, updateSetting, reload: loadSettings };
}
