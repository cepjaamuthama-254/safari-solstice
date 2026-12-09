import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabasePackagesService, SupabaseTourPackage } from '@/services/supabasePackages';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, RefreshCw, ImageIcon, Upload, X, Plus, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

const packageSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().optional(),
  price: z.number().min(0, 'Price must be positive'),
  price_resident: z.number().min(0, 'Price must be positive'),
  price_non_resident: z.number().min(0, 'Price must be positive'),
  currency: z.string().min(1, 'Currency is required'),
  category: z.string().min(1, 'Category is required'),
  duration: z.string().optional(),
  image_url: z.string().optional(),
  is_active: z.boolean().default(true),
  inclusions: z.array(z.string()).default([]),
  exclusions: z.array(z.string()).default([]),
});

type PackageFormData = z.infer<typeof packageSchema>;

export default function AdminPackageEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!!id);
  const isEdit = !!id;

  const form = useForm<PackageFormData>({
    resolver: zodResolver(packageSchema),
    defaultValues: {
      title: '',
      description: '',
      price: 0,
      price_resident: 0,
      price_non_resident: 0,
      currency: 'USD',
      category: 'safari',
      duration: '',
      image_url: '',
      is_active: true,
      inclusions: [],
      exclusions: [],
    },
  });

  const [newInclusion, setNewInclusion] = useState('');
  const [newExclusion, setNewExclusion] = useState('');

  useEffect(() => {
    if (isEdit) {
      loadPackage();
    }
  }, [id]);

  async function loadPackage() {
    try {
      setInitialLoading(true);
      const pkg = await supabasePackagesService.getPackageById(id!);
      if (pkg) {
        form.reset({
          title: pkg.title,
          description: pkg.description || '',
          price: pkg.price,
          price_resident: pkg.price_resident || 0,
          price_non_resident: pkg.price_non_resident || 0,
          currency: pkg.currency,
          category: pkg.category || 'safari',
          duration: pkg.duration || '',
          image_url: pkg.image_url || '',
          is_active: pkg.is_active,
          inclusions: pkg.inclusions || [],
          exclusions: pkg.exclusions || [],
        });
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
      setInitialLoading(false);
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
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
      
      const publicUrl = await supabasePackagesService.uploadImage(file);
      form.setValue('image_url', publicUrl, { shouldDirty: true });
      
      toast({
        title: 'Image uploaded',
        description: 'Image has been successfully uploaded.',
      });
    } catch (error: any) {
      console.error('Upload error:', error);
      toast({
        title: 'Upload failed',
        description: error.message || 'Failed to upload image. Make sure you are logged in as an admin.',
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function onSubmit(data: PackageFormData) {
    try {
      setLoading(true);

      // Keep legacy price/currency fields in sync with dual pricing so older
      // consumers cannot continue displaying a previous amount.
      const pricingData = {
        ...data,
        price: data.price_non_resident > 0
          ? data.price_non_resident
          : data.price_resident > 0
            ? data.price_resident
            : data.price,
        currency: data.price_non_resident > 0
          ? 'USD'
          : data.price_resident > 0
            ? 'KES'
            : data.currency,
      };
      
      if (isEdit) {
        await supabasePackagesService.updatePackage(id!, pricingData);
        toast({
          title: 'Package updated',
          description: 'Package has been successfully updated.',
        });
      } else {
        await supabasePackagesService.createPackage({
          title: data.title,
          description: data.description || null,
          price: pricingData.price,
          price_resident: pricingData.price_resident,
          price_non_resident: pricingData.price_non_resident,
          currency: pricingData.currency,
          category: data.category,
          duration: data.duration || null,
          image_url: data.image_url || null,
          is_active: data.is_active,
          inclusions: data.inclusions,
          exclusions: data.exclusions,
        });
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

  if (initialLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const watchedValues = form.watch();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/admin/packages')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <h1 className="text-3xl font-bold">{isEdit ? 'Edit Package' : 'New Package'}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-2">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
                        <FormLabel>Title *</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter package title" {...field} />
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
                        <FormLabel>Category *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="safari">Safari</SelectItem>
                            <SelectItem value="beach">Beach</SelectItem>
                            <SelectItem value="inbound">Inbound Tours</SelectItem>
                            <SelectItem value="outbound">Outbound Tours</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Enter package description" 
                            rows={5}
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Pricing & Duration */}
              <Card>
                <CardHeader>
                  <CardTitle>Pricing & Duration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="price_resident"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Resident Price (KES)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="0"
                              step="1"
                              placeholder="e.g., 45000"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormDescription>Price for Kenyan residents</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="price_non_resident"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Non-Resident Price (USD)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="0"
                              step="1"
                              placeholder="e.g., 450"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormDescription>Price for non-residents</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="price"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>General Price (Legacy)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="0"
                              step="0.01"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormDescription>Used if dual pricing not set</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="currency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Currency (Legacy)</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select currency" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="USD">USD ($)</SelectItem>
                              <SelectItem value="KES">KES (Ksh)</SelectItem>
                              <SelectItem value="EUR">EUR (€)</SelectItem>
                              <SelectItem value="GBP">GBP (£)</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="duration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Duration</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 3 Days / 2 Nights" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Image */}
              <Card>
                <CardHeader>
                  <CardTitle>Package Image</CardTitle>
                </CardHeader>
                <CardContent>
                  {watchedValues.image_url ? (
                    <div className="relative inline-block">
                      <img
                        src={watchedValues.image_url}
                        alt="Package"
                        className="max-w-md rounded-lg"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://placehold.co/800x400/1a1a2e/ffffff?text=Image+Error';
                        }}
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2"
                        onClick={() => form.setValue('image_url', '')}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center w-full h-56 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                      <div className="flex flex-col items-center justify-center py-6">
                        {uploading ? (
                          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
                        ) : (
                          <>
                            <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                            <p className="text-sm text-muted-foreground">Click to upload image</p>
                            <p className="text-xs text-muted-foreground mt-1">Max 5MB • JPEG, PNG, GIF, WebP</p>
                            <div className="mt-3 p-2 bg-muted/30 rounded text-xs text-muted-foreground text-center">
                              <p className="font-medium">Recommended specs:</p>
                              <p>1200 × 800px (3:2 ratio) • Landscape orientation</p>
                              <p>High quality, well-lit safari/tour photos work best</p>
                            </div>
                          </>
                        )}
                      </div>
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={uploading}
                      />
                    </label>
                  )}

                  <FormField
                    control={form.control}
                    name="image_url"
                    render={({ field }) => (
                      <FormItem className="mt-4">
                        <FormLabel>Or enter image URL directly</FormLabel>
                        <FormControl>
                          <Input placeholder="https://..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Inclusions & Exclusions */}
              <Card>
                <CardHeader>
                  <CardTitle>Inclusions & Exclusions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Inclusions */}
                  <div className="space-y-3">
                    <FormLabel>What's Included</FormLabel>
                    <div className="flex gap-2">
                      <Input
                        placeholder="e.g., Park entrance fees"
                        value={newInclusion}
                        onChange={(e) => setNewInclusion(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && newInclusion.trim()) {
                            e.preventDefault();
                            const current = form.getValues('inclusions') || [];
                            form.setValue('inclusions', [...current, newInclusion.trim()], { shouldDirty: true });
                            setNewInclusion('');
                          }
                        }}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => {
                          if (newInclusion.trim()) {
                            const current = form.getValues('inclusions') || [];
                            form.setValue('inclusions', [...current, newInclusion.trim()], { shouldDirty: true });
                            setNewInclusion('');
                          }
                        }}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="space-y-2">
                      {(watchedValues.inclusions || []).map((item, index) => (
                        <div key={index} className="flex items-center gap-2 p-2 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-800">
                          <span className="flex-1 text-sm">{item}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-destructive hover:text-destructive"
                            onClick={() => {
                              const current = form.getValues('inclusions') || [];
                              form.setValue('inclusions', current.filter((_, i) => i !== index), { shouldDirty: true });
                            }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                      {(watchedValues.inclusions || []).length === 0 && (
                        <p className="text-sm text-muted-foreground italic">No inclusions added yet</p>
                      )}
                    </div>
                  </div>

                  <Separator />

                  {/* Exclusions */}
                  <div className="space-y-3">
                    <FormLabel>What's Not Included</FormLabel>
                    <div className="flex gap-2">
                      <Input
                        placeholder="e.g., International flights"
                        value={newExclusion}
                        onChange={(e) => setNewExclusion(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && newExclusion.trim()) {
                            e.preventDefault();
                            const current = form.getValues('exclusions') || [];
                            form.setValue('exclusions', [...current, newExclusion.trim()], { shouldDirty: true });
                            setNewExclusion('');
                          }
                        }}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => {
                          if (newExclusion.trim()) {
                            const current = form.getValues('exclusions') || [];
                            form.setValue('exclusions', [...current, newExclusion.trim()], { shouldDirty: true });
                            setNewExclusion('');
                          }
                        }}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="space-y-2">
                      {(watchedValues.exclusions || []).map((item, index) => (
                        <div key={index} className="flex items-center gap-2 p-2 bg-red-50 dark:bg-red-950/30 rounded-lg border border-red-200 dark:border-red-800">
                          <span className="flex-1 text-sm">{item}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-destructive hover:text-destructive"
                            onClick={() => {
                              const current = form.getValues('exclusions') || [];
                              form.setValue('exclusions', current.filter((_, i) => i !== index), { shouldDirty: true });
                            }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                      {(watchedValues.exclusions || []).length === 0 && (
                        <p className="text-sm text-muted-foreground italic">No exclusions added yet</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Status */}
              <Card>
                <CardHeader>
                  <CardTitle>Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <FormField
                    control={form.control}
                    name="is_active"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between">
                        <div>
                          <FormLabel>Active</FormLabel>
                          <p className="text-sm text-muted-foreground">
                            When active, this package is visible on the public website
                          </p>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Submit */}
              <div className="flex justify-end gap-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => navigate('/admin/packages')}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading && <RefreshCw className="h-4 w-4 mr-2 animate-spin" />}
                  {isEdit ? 'Update Package' : 'Create Package'}
                </Button>
              </div>
            </form>
          </Form>
        </div>

        {/* Preview */}
        <div className="lg:col-span-1">
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle className="text-lg">Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {watchedValues.image_url ? (
                <img 
                  src={watchedValues.image_url} 
                  alt={watchedValues.title || 'Package'} 
                  className="w-full h-32 object-cover rounded-lg"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://placehold.co/400x200/1a1a2e/ffffff?text=No+Image';
                  }}
                />
              ) : (
                <div className="w-full h-32 bg-muted rounded-lg flex items-center justify-center">
                  <ImageIcon className="h-8 w-8 text-muted-foreground" />
                </div>
              )}
              
              <div>
                <div className="flex gap-2 mb-2">
                  <Badge variant="outline">{watchedValues.category?.toUpperCase() || 'SAFARI'}</Badge>
                  {watchedValues.duration && (
                    <Badge variant="secondary">{watchedValues.duration}</Badge>
                  )}
                </div>
                <h3 className="font-bold text-lg">{watchedValues.title || 'Package Title'}</h3>
                <p className="text-sm text-muted-foreground line-clamp-3 mt-1">
                  {watchedValues.description || 'No description'}
                </p>
              </div>

              <div className="space-y-1">
                {watchedValues.price_resident > 0 && (
                  <div className="text-lg font-bold text-primary">
                    <span className="text-xs font-normal text-muted-foreground">Residents: </span>
                    KES {watchedValues.price_resident?.toLocaleString() || '0'}
                  </div>
                )}
                {watchedValues.price_non_resident > 0 && (
                  <div className="text-lg font-bold text-accent">
                    <span className="text-xs font-normal text-muted-foreground">Non-residents: </span>
                    ${watchedValues.price_non_resident?.toLocaleString() || '0'}
                  </div>
                )}
                {(!watchedValues.price_resident && !watchedValues.price_non_resident && watchedValues.price > 0) && (
                  <div className="text-lg font-bold text-primary">
                    {watchedValues.currency === 'USD' && '$'}
                    {watchedValues.currency === 'KES' && 'KES '}
                    {watchedValues.currency === 'EUR' && '€'}
                    {watchedValues.currency === 'GBP' && '£'}
                    {watchedValues.price?.toLocaleString() || '0'}
                  </div>
                )}
              </div>

              <Badge variant={watchedValues.is_active ? 'default' : 'secondary'}>
                {watchedValues.is_active ? 'Active' : 'Inactive'}
              </Badge>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}