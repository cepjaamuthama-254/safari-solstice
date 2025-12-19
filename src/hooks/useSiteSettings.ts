import { useState, useEffect } from 'react';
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

// Hook to fetch all settings as a nested map
export function useSiteSettings() {
  const [settings, setSettings] = useState<SettingsMap>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function loadSettings() {
      try {
        const { data, error } = await supabase
          .from('site_settings')
          .select('*');

        if (error) throw error;

        // Convert array to nested map for easy access
        const settingsMap: SettingsMap = {};
        (data || []).forEach((setting: SiteSetting) => {
          if (!settingsMap[setting.section]) {
            settingsMap[setting.section] = {};
          }
          settingsMap[setting.section][setting.setting_key] = setting.setting_value;
        });

        setSettings(settingsMap);
      } catch (err: any) {
        console.error('Error loading site settings:', err);
        setError(err);
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, []);

  // Helper function to get a setting value with fallback
  const getSetting = (section: string, key: string, fallback: string = ''): string => {
    return settings[section]?.[key] ?? fallback;
  };

  return { settings, loading, error, getSetting };
}

// Hook for admin to manage settings
export function useAdminSiteSettings() {
  const [settings, setSettings] = useState<SiteSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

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

      // Update local state
      setSettings(prev => 
        prev.map(s => s.id === id ? { ...s, setting_value: newValue } : s)
      );

      return { success: true };
    } catch (err: any) {
      console.error('Error updating setting:', err);
      return { success: false, error: err.message };
    } finally {
      setSaving(false);
    }
  }

  // Group settings by section
  const groupedSettings = settings.reduce((acc, setting) => {
    if (!acc[setting.section]) {
      acc[setting.section] = [];
    }
    acc[setting.section].push(setting);
    return acc;
  }, {} as Record<string, SiteSetting[]>);

  return { settings, groupedSettings, loading, saving, updateSetting, reload: loadSettings };
}
