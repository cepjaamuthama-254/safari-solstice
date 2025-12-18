import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Image, 
  Upload, 
  Trash2, 
  Loader2, 
  Eye, 
  EyeOff,
  ImageIcon,
  Sparkles,
  X
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface WebsiteImage {
  id: string;
  name: string;
  alt_text: string | null;
  category: string;
  storage_path: string;
  url: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
}

export default function AdminGallery() {
  const [activeTab, setActiveTab] = useState<'gallery' | 'hero'>('gallery');
  const [images, setImages] = useState<WebsiteImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Upload form state
  const [uploadForm, setUploadForm] = useState({
    name: '',
    alt_text: '',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);

  useEffect(() => {
    loadImages();
  }, [activeTab]);

  async function loadImages() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('website_images')
        .select('*')
        .eq('category', activeTab)
        .order('display_order', { ascending: true });

      if (error) throw error;
      setImages(data || []);
    } catch (error: any) {
      console.error('Error loading images:', error);
      toast({
        title: 'Error',
        description: 'Failed to load images',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: 'Invalid file',
        description: 'Please select an image file',
        variant: 'destructive',
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: 'Please select an image under 5MB',
        variant: 'destructive',
      });
      return;
    }

    setSelectedFile(file);
    setUploadForm(prev => ({ ...prev, name: file.name.split('.')[0] }));

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setFilePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  }

  async function handleUpload() {
    if (!selectedFile) {
      toast({
        title: 'No file selected',
        description: 'Please select an image to upload',
        variant: 'destructive',
      });
      return;
    }

    setUploading(true);
    try {
      // Generate unique file path
      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${activeTab}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from('website-images')
        .upload(fileName, selectedFile);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('website-images')
        .getPublicUrl(fileName);

      // Save to database
      const { error: dbError } = await supabase
        .from('website_images')
        .insert({
          name: uploadForm.name || selectedFile.name,
          alt_text: uploadForm.alt_text || null,
          category: activeTab,
          storage_path: fileName,
          url: publicUrl,
          display_order: images.length,
          is_active: true,
        });

      if (dbError) throw dbError;

      toast({
        title: 'Success',
        description: 'Image uploaded successfully',
      });

      // Reset form
      setSelectedFile(null);
      setFilePreview(null);
      setUploadForm({ name: '', alt_text: '' });
      if (fileInputRef.current) fileInputRef.current.value = '';

      // Reload images
      loadImages();
    } catch (error: any) {
      console.error('Upload error:', error);
      toast({
        title: 'Upload failed',
        description: error.message || 'Failed to upload image',
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
    }
  }

  async function toggleImageActive(image: WebsiteImage) {
    try {
      const { error } = await supabase
        .from('website_images')
        .update({ is_active: !image.is_active })
        .eq('id', image.id);

      if (error) throw error;

      setImages(images.map(img => 
        img.id === image.id ? { ...img, is_active: !img.is_active } : img
      ));

      toast({
        title: 'Updated',
        description: `Image ${image.is_active ? 'hidden' : 'shown'} on website`,
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to update image',
        variant: 'destructive',
      });
    }
  }

  async function deleteImage(image: WebsiteImage) {
    try {
      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from('website-images')
        .remove([image.storage_path]);

      if (storageError) console.error('Storage delete error:', storageError);

      // Delete from database
      const { error: dbError } = await supabase
        .from('website_images')
        .delete()
        .eq('id', image.id);

      if (dbError) throw dbError;

      setImages(images.filter(img => img.id !== image.id));

      toast({
        title: 'Deleted',
        description: 'Image deleted successfully',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to delete image',
        variant: 'destructive',
      });
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Image Management</h1>
        <p className="text-muted-foreground">
          Manage gallery and hero images for the website
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'gallery' | 'hero')}>
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="gallery" className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4" />
            Gallery Images
          </TabsTrigger>
          <TabsTrigger value="hero" className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            Hero Images
          </TabsTrigger>
        </TabsList>

        <TabsContent value="gallery" className="mt-6 space-y-6">
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-primary" />
                Gallery Section
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                These images appear in the public Gallery page. Visitors can view and browse through them.
              </p>
            </CardHeader>
          </Card>
          
          <UploadSection
            uploading={uploading}
            uploadForm={uploadForm}
            setUploadForm={setUploadForm}
            selectedFile={selectedFile}
            filePreview={filePreview}
            fileInputRef={fileInputRef}
            handleFileSelect={handleFileSelect}
            handleUpload={handleUpload}
            setSelectedFile={setSelectedFile}
            setFilePreview={setFilePreview}
          />

          <ImagesGrid
            loading={loading}
            images={images}
            onToggleActive={toggleImageActive}
            onDelete={deleteImage}
            onPreview={setPreviewImage}
          />
        </TabsContent>

        <TabsContent value="hero" className="mt-6 space-y-6">
          <Card className="border-accent/20 bg-accent/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-accent" />
                Hero Section
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                These images appear as large banner/hero images on the homepage and other pages.
                Recommended size: 1920x1080 pixels (16:9 aspect ratio).
              </p>
            </CardHeader>
          </Card>

          <UploadSection
            uploading={uploading}
            uploadForm={uploadForm}
            setUploadForm={setUploadForm}
            selectedFile={selectedFile}
            filePreview={filePreview}
            fileInputRef={fileInputRef}
            handleFileSelect={handleFileSelect}
            handleUpload={handleUpload}
            setSelectedFile={setSelectedFile}
            setFilePreview={setFilePreview}
          />

          <ImagesGrid
            loading={loading}
            images={images}
            onToggleActive={toggleImageActive}
            onDelete={deleteImage}
            onPreview={setPreviewImage}
          />
        </TabsContent>
      </Tabs>

      {/* Image Preview Modal */}
      {previewImage && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setPreviewImage(null)}
        >
          <button
            onClick={() => setPreviewImage(null)}
            className="absolute top-4 right-4 text-white hover:text-accent"
          >
            <X className="h-8 w-8" />
          </button>
          <img
            src={previewImage}
            alt="Preview"
            className="max-w-full max-h-[90vh] object-contain"
          />
        </div>
      )}
    </div>
  );
}

interface UploadSectionProps {
  uploading: boolean;
  uploadForm: { name: string; alt_text: string };
  setUploadForm: React.Dispatch<React.SetStateAction<{ name: string; alt_text: string }>>;
  selectedFile: File | null;
  filePreview: string | null;
  fileInputRef: React.RefObject<HTMLInputElement>;
  handleFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleUpload: () => Promise<void>;
  setSelectedFile: (file: File | null) => void;
  setFilePreview: (preview: string | null) => void;
}

function UploadSection({
  uploading,
  uploadForm,
  setUploadForm,
  selectedFile,
  filePreview,
  fileInputRef,
  handleFileSelect,
  handleUpload,
  setSelectedFile,
  setFilePreview,
}: UploadSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Upload New Image
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-6 md:grid-cols-2">
          {/* Upload Area */}
          <div className="space-y-4">
            <div
              className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center hover:border-primary/50 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              {filePreview ? (
                <div className="relative">
                  <img
                    src={filePreview}
                    alt="Preview"
                    className="max-h-48 mx-auto rounded-lg object-cover"
                  />
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFile(null);
                      setFilePreview(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <>
                  <Image className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    Click to select an image<br />
                    <span className="text-sm">Max 5MB, JPG/PNG/WebP</span>
                  </p>
                </>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

          {/* Form Fields */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Image Name</Label>
              <Input
                id="name"
                value={uploadForm.name}
                onChange={(e) => setUploadForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Safari Adventure"
              />
            </div>
            <div>
              <Label htmlFor="alt_text">Alt Text (for accessibility)</Label>
              <Input
                id="alt_text"
                value={uploadForm.alt_text}
                onChange={(e) => setUploadForm(prev => ({ ...prev, alt_text: e.target.value }))}
                placeholder="e.g., Elephants at sunset in Masai Mara"
              />
            </div>
            <Button
              onClick={handleUpload}
              disabled={!selectedFile || uploading}
              className="w-full"
            >
              {uploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Image
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface ImagesGridProps {
  loading: boolean;
  images: WebsiteImage[];
  onToggleActive: (image: WebsiteImage) => Promise<void>;
  onDelete: (image: WebsiteImage) => Promise<void>;
  onPreview: (url: string) => void;
}

function ImagesGrid({ loading, images, onToggleActive, onDelete, onPreview }: ImagesGridProps) {
  if (loading) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Loader2 className="h-8 w-8 mx-auto animate-spin text-primary" />
          <p className="mt-2 text-muted-foreground">Loading images...</p>
        </CardContent>
      </Card>
    );
  }

  if (images.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Image className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Images Yet</h3>
          <p className="text-muted-foreground">
            Upload your first image using the form above.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Current Images ({images.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((image) => (
            <div
              key={image.id}
              className={`relative group rounded-lg overflow-hidden border ${
                image.is_active ? 'border-border' : 'border-destructive/50 opacity-60'
              }`}
            >
              <div className="aspect-square">
                <img
                  src={image.url}
                  alt={image.alt_text || image.name}
                  className="w-full h-full object-cover cursor-pointer"
                  onClick={() => onPreview(image.url)}
                />
              </div>
              
              {/* Overlay */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
                <div className="flex justify-end gap-1">
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => onPreview(image.url)}
                    title="Preview"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => onToggleActive(image)}
                    title={image.is_active ? 'Hide' : 'Show'}
                  >
                    {image.is_active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="destructive"
                        size="icon"
                        className="h-8 w-8"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Image?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will permanently delete "{image.name}" from the website.
                          This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => onDelete(image)}>
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
                <div className="text-white text-sm truncate">
                  {image.name}
                </div>
              </div>

              {/* Status Badge */}
              {!image.is_active && (
                <Badge variant="destructive" className="absolute top-2 left-2">
                  Hidden
                </Badge>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
