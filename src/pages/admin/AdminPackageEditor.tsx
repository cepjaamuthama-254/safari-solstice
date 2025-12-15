import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { api } from '@/services/api';
import { packages as staticPackages, Package } from '@/data/packages';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Plus, Trash2, Copy, Eye, FileCode, RefreshCw, ImageIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const packageSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  slug: z.string().min(1, 'Slug is required').max(200),
  category: z.enum(['safari', 'beach', 'pilgrimage', 'coastal', 'trekking', 'inbound', 'outbound']),
  summary: z.string().min(1, 'Summary is required').max(500),
  price_kes: z.number().optional(),
  price_usd: z.number().optional(),
  validity_start: z.string().optional(),
  validity_end: z.string().optional(),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
  featured_image: z.string().min(1, 'Featured image is required'),
  gallery: z.array(z.string()).default([]),
  itinerary: z.array(z.object({
    day: z.number(),
    title: z.string(),
    description: z.string(),
  })).default([]),
  inclusions: z.array(z.string()).default([]),
  exclusions: z.array(z.string()).default([]),
  t_and_c: z.array(z.string()).default([]),
  seo_title: z.string().max(60).optional(),
  seo_description: z.string().max(160).optional(),
});

type PackageFormData = z.infer<typeof packageSchema>;

export default function AdminPackageEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [frontendPackage, setFrontendPackage] = useState<Package | null>(null);
  const [activeTab, setActiveTab] = useState<string>('edit');
  const isEdit = !!id;

  const form = useForm<PackageFormData>({
    resolver: zodResolver(packageSchema),
    defaultValues: {
      title: '',
      slug: '',
      category: 'safari',
      summary: '',
      featured: false,
      published: false,
      featured_image: '',
      gallery: [],
      itinerary: [{ day: 1, title: '', description: '' }],
      inclusions: [''],
      exclusions: [''],
      t_and_c: [''],
    },
  });

  const { fields: itineraryFields, append: appendItinerary, remove: removeItinerary } = useFieldArray({
    control: form.control,
    name: 'itinerary',
  });

  const { fields: inclusionFields, append: appendInclusion, remove: removeInclusion } = useFieldArray({
    control: form.control as any,
    name: 'inclusions',
  });

  const { fields: exclusionFields, append: appendExclusion, remove: removeExclusion } = useFieldArray({
    control: form.control as any,
    name: 'exclusions',
  });

  const { fields: tcFields, append: appendTC, remove: removeTC } = useFieldArray({
    control: form.control as any,
    name: 't_and_c',
  });

  useEffect(() => {
    if (isEdit) {
      loadPackage();
    }
  }, [id]);

  // Find matching frontend package when slug changes
  const watchedSlug = form.watch('slug');
  useEffect(() => {
    const matchingFrontend = staticPackages.find((p) => p.slug === watchedSlug);
    setFrontendPackage(matchingFrontend || null);
  }, [watchedSlug]);

  // Watch form values for preview
  const watchedValues = form.watch();

  async function loadPackage() {
    try {
      setLoading(true);
      const response = await api.getAdminPackages();
      // Handle both array and object responses
      const packagesArray = Array.isArray(response) 
        ? response 
        : (response?.packages || response?.data || []);
      
      const pkg = packagesArray.find((p: any) => p.id === parseInt(id!));
      if (pkg) {
        form.reset({
          ...pkg,
          published: pkg.published ?? false,
          inclusions: pkg.inclusions?.length ? pkg.inclusions : [''],
          exclusions: pkg.exclusions?.length ? pkg.exclusions : [''],
          t_and_c: pkg.t_and_c?.length ? pkg.t_and_c : [''],
          itinerary: pkg.itinerary?.length ? pkg.itinerary : [{ day: 1, title: '', description: '' }],
        });
        
        // Find matching frontend package
        const matchingFrontend = staticPackages.find((p) => p.slug === pkg.slug);
        setFrontendPackage(matchingFrontend || null);
      } else {
        toast({
          title: 'Error',
          description: 'Package not found',
          variant: 'destructive',
        });
        navigate('/admin/packages');
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }

  function copyFromFrontend() {
    if (!frontendPackage) return;

    form.reset({
      title: frontendPackage.title,
      slug: frontendPackage.slug,
      category: frontendPackage.category as any,
      summary: frontendPackage.summary,
      price_kes: frontendPackage.price_kes,
      price_usd: frontendPackage.price_usd,
      validity_start: frontendPackage.validity_start,
      validity_end: frontendPackage.validity_end,
      featured: frontendPackage.featured,
      published: false,
      featured_image: frontendPackage.featured_image,
      gallery: frontendPackage.gallery,
      itinerary: frontendPackage.itinerary,
      inclusions: frontendPackage.inclusions.length ? frontendPackage.inclusions : [''],
      exclusions: frontendPackage.exclusions.length ? frontendPackage.exclusions : [''],
      t_and_c: frontendPackage.t_and_c.length ? frontendPackage.t_and_c : [''],
      seo_title: frontendPackage.seo_title,
      seo_description: frontendPackage.seo_description,
    });

    toast({
      title: 'Data copied',
      description: 'Frontend package data has been copied to the form.',
    });
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>, field: 'featured_image' | 'gallery') {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: 'Invalid file type',
        description: 'Please upload a JPEG, PNG, GIF, or WebP image.',
        variant: 'destructive',
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: 'Maximum file size is 5MB.',
        variant: 'destructive',
      });
      return;
    }

    try {
      setUploading(true);
      
      // Create a local preview immediately for better UX
      const localPreview = URL.createObjectURL(file);
      
      if (field === 'featured_image') {
        form.setValue('featured_image', localPreview, { shouldDirty: true });
      }
      
      // Upload to server
      const response = await api.uploadMedia(file, 'packages');
      
      if (response?.url) {
        if (field === 'featured_image') {
          form.setValue('featured_image', response.url, { shouldDirty: true });
        } else {
          const currentGallery = form.getValues('gallery') || [];
          form.setValue('gallery', [...currentGallery, response.url], { shouldDirty: true });
        }
        
        // Clean up local preview
        URL.revokeObjectURL(localPreview);
        
        toast({
          title: 'Image uploaded',
          description: 'Image has been successfully uploaded.',
        });
      } else {
        throw new Error('No URL returned from upload');
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      toast({
        title: 'Upload failed',
        description: error.message || 'Failed to upload image. Please try again.',
        variant: 'destructive',
      });
      // Reset to previous value if upload failed
      if (field === 'featured_image') {
        form.setValue('featured_image', '', { shouldDirty: false });
      }
    } finally {
      setUploading(false);
      // Reset the input so the same file can be selected again
      e.target.value = '';
    }
  }

  async function onSubmit(data: PackageFormData) {
    try {
      setLoading(true);
      
      // Filter empty strings from arrays
      const cleanedData = {
        ...data,
        inclusions: data.inclusions.filter((i) => i && i.trim()),
        exclusions: data.exclusions.filter((e) => e && e.trim()),
        t_and_c: data.t_and_c.filter((t) => t && t.trim()),
        itinerary: data.itinerary.filter((i) => i.title?.trim() || i.description?.trim()),
      };
      
      if (isEdit) {
        await api.updatePackage(parseInt(id!), cleanedData);
        toast({
          title: 'Package updated',
          description: 'Package has been successfully updated.',
        });
      } else {
        await api.createPackage(cleanedData);
        toast({
          title: 'Package created',
          description: 'Package has been successfully created.',
        });
      }
      
      navigate('/admin/packages');
    } catch (error: any) {
      console.error('Submit error:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to save package',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }

  if (loading && isEdit) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Preview Component
  const PackagePreview = () => (
    <div className="space-y-6">
      {/* Header Preview */}
      <div className="relative rounded-lg overflow-hidden">
        {watchedValues.featured_image ? (
          <img 
            src={watchedValues.featured_image} 
            alt={watchedValues.title || 'Package'} 
            className="w-full h-48 object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://placehold.co/800x400/1a1a2e/ffffff?text=No+Image';
            }}
          />
        ) : (
          <div className="w-full h-48 bg-muted flex items-center justify-center">
            <ImageIcon className="h-12 w-12 text-muted-foreground" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <Badge variant="secondary" className="mb-2">{watchedValues.category}</Badge>
          <h2 className="text-xl font-bold">{watchedValues.title || 'Package Title'}</h2>
        </div>
      </div>

      {/* Pricing Preview */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Pricing</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <div className="p-3 rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800">
            <p className="text-xs text-muted-foreground mb-1">🇰🇪 Citizens (KES)</p>
            <p className="text-lg font-bold text-green-700 dark:text-green-400">
              {watchedValues.price_kes ? `KES ${watchedValues.price_kes.toLocaleString()}` : 'Not set'}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
            <p className="text-xs text-muted-foreground mb-1">🌍 Non-Residents (USD)</p>
            <p className="text-lg font-bold text-blue-700 dark:text-blue-400">
              {watchedValues.price_usd ? `$${watchedValues.price_usd.toLocaleString()}` : 'Not set'}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Summary Preview */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {watchedValues.summary || 'No summary provided.'}
          </p>
        </CardContent>
      </Card>

      {/* Itinerary Preview */}
      {watchedValues.itinerary?.filter(i => i.title || i.description).length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Itinerary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {watchedValues.itinerary
              .filter(item => item.title || item.description)
              .map((item, index) => (
                <div key={index} className="border-l-2 border-primary pl-3 py-1">
                  <p className="text-sm font-medium">Day {item.day}: {item.title}</p>
                  <p className="text-xs text-muted-foreground">{item.description}</p>
                </div>
              ))}
          </CardContent>
        </Card>
      )}

      {/* Status Preview */}
      <Card>
        <CardContent className="pt-4 flex gap-4">
          <Badge variant={watchedValues.featured ? 'default' : 'outline'}>
            {watchedValues.featured ? '⭐ Featured' : 'Not Featured'}
          </Badge>
          <Badge variant={watchedValues.published ? 'default' : 'destructive'}>
            {watchedValues.published ? '✓ Published' : '✗ Draft'}
          </Badge>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/admin/packages')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <h1 className="text-3xl font-bold">{isEdit ? 'Edit Package' : 'New Package'}</h1>
      </div>

      {/* Frontend Preview Card */}
      {frontendPackage && (
        <Card className="border-blue-200 bg-blue-50/50 dark:bg-blue-950/20">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCode className="h-5 w-5 text-blue-500" />
                <CardTitle className="text-lg">Frontend Data Preview</CardTitle>
                <Badge variant="outline" className="text-blue-500 border-blue-500">
                  Static
                </Badge>
              </div>
              <div className="flex gap-2">
                <a href={`/packages/${frontendPackage.slug}`} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-1" />
                    View Live
                  </Button>
                </a>
                <Button variant="default" size="sm" onClick={copyFromFrontend}>
                  <Copy className="h-4 w-4 mr-1" />
                  Copy to Form
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="edit">Edit Form</TabsTrigger>
          <TabsTrigger value="preview">
            <Eye className="h-4 w-4 mr-2" />
            Live Preview
          </TabsTrigger>
        </TabsList>

        <TabsContent value="preview" className="mt-6">
          <div className="max-w-md mx-auto">
            <PackagePreview />
          </div>
        </TabsContent>

        <TabsContent value="edit" className="mt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-w-4xl">
              {/* Basic Info */}
              <Card>
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="slug"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Slug (URL-friendly)</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="safari">Safari</SelectItem>
                            <SelectItem value="beach">Beach</SelectItem>
                            <SelectItem value="pilgrimage">Pilgrimage</SelectItem>
                            <SelectItem value="coastal">Coastal</SelectItem>
                            <SelectItem value="trekking">Trekking</SelectItem>
                            <SelectItem value="inbound">Inbound</SelectItem>
                            <SelectItem value="outbound">Outbound</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="summary"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Summary</FormLabel>
                        <FormControl>
                          <Textarea {...field} rows={3} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex gap-6">
                    <FormField
                      control={form.control}
                      name="featured"
                      render={({ field }) => (
                        <FormItem className="flex items-center gap-2">
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                          <FormLabel className="!mt-0">Featured Package</FormLabel>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="published"
                      render={({ field }) => (
                        <FormItem className="flex items-center gap-2">
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                          <FormLabel className="!mt-0">Published</FormLabel>
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Pricing */}
              <Card>
                <CardHeader>
                  <CardTitle>Pricing & Validity</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="price_kes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-2">
                            <span>🇰🇪</span> Citizens Price (KES)
                          </FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="e.g. 25000"
                              {...field} 
                              value={field.value || ''}
                              onChange={e => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="price_usd"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-2">
                            <span>🌍</span> Non-Residents Price (USD)
                          </FormLabel>
                          <FormControl>
                            <Input 
                              type="number"
                              placeholder="e.g. 350"
                              {...field}
                              value={field.value || ''}
                              onChange={e => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="validity_start"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Valid From</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} value={field.value || ''} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="validity_end"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Valid Until</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} value={field.value || ''} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Images */}
              <Card>
                <CardHeader>
                  <CardTitle>Images</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="featured_image"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Featured Image</FormLabel>
                        <FormControl>
                          <div className="space-y-3">
                            <Input 
                              {...field} 
                              placeholder="Image URL or upload below" 
                            />
                            <Input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleImageUpload(e, 'featured_image')}
                              disabled={uploading}
                            />
                            {field.value && (
                              <div className="relative w-48">
                                <img 
                                  src={field.value} 
                                  alt="Preview" 
                                  className="w-full h-32 object-cover rounded border"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).style.display = 'none';
                                  }}
                                />
                                {uploading && (
                                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded">
                                    <RefreshCw className="h-6 w-6 text-white animate-spin" />
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Gallery Section */}
                  <FormField
                    control={form.control}
                    name="gallery"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Gallery Images</FormLabel>
                        <FormControl>
                          <div className="space-y-3">
                            <Input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleImageUpload(e, 'gallery')}
                              disabled={uploading}
                            />
                            {field.value && field.value.length > 0 && (
                              <div className="grid grid-cols-4 gap-2">
                                {field.value.map((url: string, index: number) => (
                                  <div key={index} className="relative group">
                                    <img 
                                      src={url} 
                                      alt={`Gallery ${index + 1}`} 
                                      className="w-full h-20 object-cover rounded border"
                                      onError={(e) => {
                                        (e.target as HTMLImageElement).style.display = 'none';
                                      }}
                                    />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const newGallery = [...field.value];
                                        newGallery.splice(index, 1);
                                        form.setValue('gallery', newGallery, { shouldDirty: true });
                                      }}
                                      className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                            <p className="text-xs text-muted-foreground">
                              Upload additional gallery images. Click the X to remove.
                            </p>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Itinerary */}
              <Card>
                <CardHeader>
                  <CardTitle>Itinerary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {itineraryFields.map((field, index) => (
                    <div key={field.id} className="border p-4 rounded space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">Day {index + 1}</h4>
                        {index > 0 && (
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => removeItinerary(index)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <FormField
                        control={form.control}
                        name={`itinerary.${index}.title`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Title</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`itinerary.${index}.description`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Textarea {...field} rows={2} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => appendItinerary({ day: itineraryFields.length + 1, title: '', description: '' })}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Day
                  </Button>
                </CardContent>
              </Card>

              {/* Inclusions */}
              <Card>
                <CardHeader>
                  <CardTitle>Inclusions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {inclusionFields.map((field, index) => (
                    <div key={field.id} className="flex gap-2">
                      <FormField
                        control={form.control}
                        name={`inclusions.${index}`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <Input {...field} placeholder="Inclusion item" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      {index > 0 && (
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => removeInclusion(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button type="button" variant="outline" onClick={() => appendInclusion('')}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Inclusion
                  </Button>
                </CardContent>
              </Card>

              {/* Exclusions */}
              <Card>
                <CardHeader>
                  <CardTitle>Exclusions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {exclusionFields.map((field, index) => (
                    <div key={field.id} className="flex gap-2">
                      <FormField
                        control={form.control}
                        name={`exclusions.${index}`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <Input {...field} placeholder="Exclusion item" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      {index > 0 && (
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => removeExclusion(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button type="button" variant="outline" onClick={() => appendExclusion('')}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Exclusion
                  </Button>
                </CardContent>
              </Card>

              {/* Terms & Conditions */}
              <Card>
                <CardHeader>
                  <CardTitle>Terms & Conditions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {tcFields.map((field, index) => (
                    <div key={field.id} className="flex gap-2">
                      <FormField
                        control={form.control}
                        name={`t_and_c.${index}`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <Input {...field} placeholder="Term or condition" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      {index > 0 && (
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => removeTC(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button type="button" variant="outline" onClick={() => appendTC('')}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Term
                  </Button>
                </CardContent>
              </Card>

              {/* SEO */}
              <Card>
                <CardHeader>
                  <CardTitle>SEO</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="seo_title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>SEO Title (max 60 chars)</FormLabel>
                        <FormControl>
                          <Input {...field} maxLength={60} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="seo_description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>SEO Description (max 160 chars)</FormLabel>
                        <FormControl>
                          <Textarea {...field} maxLength={160} rows={2} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Submit */}
              <div className="flex justify-end gap-4">
                <Button type="button" variant="outline" onClick={() => navigate('/admin/packages')}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    isEdit ? 'Update Package' : 'Create Package'
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </TabsContent>
      </Tabs>
    </div>
  );
}
