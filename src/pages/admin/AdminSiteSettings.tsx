import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { 
  Settings, 
  Save, 
  Loader2, 
  Check,
  Home,
  Info,
  Image,
  Phone,
  FileText,
  Map,
  Star,
  Shield
} from 'lucide-react';
import { useAdminSiteSettings, SiteSetting } from '@/hooks/useSiteSettings';
import { useToast } from '@/hooks/use-toast';

// Section labels and icons for better UX
const sectionConfig: Record<string, { label: string; icon: React.ComponentType<any>; description: string }> = {
  hero: { 
    label: 'Homepage Hero Section', 
    icon: Home,
    description: 'The main banner section at the top of the homepage'
  },
  trust_badges: { 
    label: 'Trust Badges', 
    icon: Shield,
    description: 'The three trust indicators below the hero section'
  },
  featured: { 
    label: 'Featured Packages Section', 
    icon: Star,
    description: 'Section showcasing popular tour packages'
  },
  about_preview: { 
    label: 'Homepage About Preview', 
    icon: Info,
    description: 'Brief about section shown on the homepage'
  },
  footer: { 
    label: 'Footer', 
    icon: FileText,
    description: 'Website footer with contact info and links'
  },
  about_page: { 
    label: 'About Page', 
    icon: Info,
    description: 'Full about page content'
  },
  contact_page: { 
    label: 'Contact Page', 
    icon: Phone,
    description: 'Contact page headings and text'
  },
  gallery_page: { 
    label: 'Gallery Page', 
    icon: Image,
    description: 'Gallery page headings'
  },
  packages_page: { 
    label: 'Packages Page', 
    icon: Map,
    description: 'Tour packages listing page'
  },
  services_page: { 
    label: 'Services Page', 
    icon: Settings,
    description: 'Services page headings'
  },
};

export default function AdminSiteSettings() {
  const { groupedSettings, loading, saving, updateSetting, reload } = useAdminSiteSettings();
  const { toast } = useToast();
  const [editedValues, setEditedValues] = useState<Record<string, string>>({});
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set());

  const handleChange = (id: string, value: string) => {
    setEditedValues(prev => ({ ...prev, [id]: value }));
  };

  const handleSave = async (setting: SiteSetting) => {
    const newValue = editedValues[setting.id];
    if (newValue === undefined || newValue === setting.setting_value) {
      toast({
        title: 'No changes',
        description: 'The value has not been modified',
      });
      return;
    }

    setSavingIds(prev => new Set(prev).add(setting.id));
    const result = await updateSetting(setting.id, newValue);
    setSavingIds(prev => {
      const next = new Set(prev);
      next.delete(setting.id);
      return next;
    });

    if (result.success) {
      setEditedValues(prev => {
        const next = { ...prev };
        delete next[setting.id];
        return next;
      });
      toast({
        title: 'Saved',
        description: `"${setting.label}" has been updated`,
      });
    } else {
      toast({
        title: 'Error',
        description: result.error || 'Failed to save setting',
        variant: 'destructive',
      });
    }
  };

  const hasChanges = (id: string, currentValue: string) => {
    return editedValues[id] !== undefined && editedValues[id] !== currentValue;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const sections = Object.keys(groupedSettings);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Settings className="h-8 w-8" />
          Site Settings
        </h1>
        <p className="text-muted-foreground">
          Edit website text content. Changes are saved individually and appear immediately on the site.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Content Editor</CardTitle>
          <CardDescription>
            Click on any section below to expand and edit its content. Each field has a label describing where it appears on the website.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="multiple" className="w-full">
            {sections.map((section) => {
              const config = sectionConfig[section] || { 
                label: section.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
                icon: FileText,
                description: ''
              };
              const Icon = config.icon;
              const settings = groupedSettings[section];

              return (
                <AccordionItem key={section} value={section}>
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-3 text-left">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="font-semibold">{config.label}</div>
                        <div className="text-sm text-muted-foreground font-normal">
                          {config.description}
                        </div>
                      </div>
                      <Badge variant="secondary" className="ml-auto mr-4">
                        {settings.length} {settings.length === 1 ? 'setting' : 'settings'}
                      </Badge>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-6 pt-4 pl-12">
                      {settings.map((setting) => (
                        <SettingField
                          key={setting.id}
                          setting={setting}
                          value={editedValues[setting.id] ?? setting.setting_value}
                          onChange={(value) => handleChange(setting.id, value)}
                          onSave={() => handleSave(setting)}
                          hasChanges={hasChanges(setting.id, setting.setting_value)}
                          isSaving={savingIds.has(setting.id)}
                        />
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}

interface SettingFieldProps {
  setting: SiteSetting;
  value: string;
  onChange: (value: string) => void;
  onSave: () => void;
  hasChanges: boolean;
  isSaving: boolean;
}

function SettingField({ setting, value, onChange, onSave, hasChanges, isSaving }: SettingFieldProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <Label htmlFor={setting.id} className="text-base font-medium">
            {setting.label}
          </Label>
          {setting.description && (
            <p className="text-sm text-muted-foreground">{setting.description}</p>
          )}
        </div>
        <Button
          size="sm"
          onClick={onSave}
          disabled={!hasChanges || isSaving}
          className={hasChanges ? '' : 'opacity-50'}
        >
          {isSaving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : hasChanges ? (
            <>
              <Save className="h-4 w-4 mr-1" />
              Save
            </>
          ) : (
            <>
              <Check className="h-4 w-4 mr-1" />
              Saved
            </>
          )}
        </Button>
      </div>
      
      {setting.setting_type === 'textarea' ? (
        <Textarea
          id={setting.id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`min-h-[100px] ${hasChanges ? 'border-primary' : ''}`}
        />
      ) : (
        <Input
          id={setting.id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={hasChanges ? 'border-primary' : ''}
        />
      )}
    </div>
  );
}
