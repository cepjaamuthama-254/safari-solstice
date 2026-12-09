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
  X,
  Download,
  Pencil,
  Video,
  Play,
  ChevronLeft,
  ChevronRight,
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
import { gallerySeedImages, heroSeedImages, SeedImage } from '@/data/imageSeedData';
import { createOptimizedVariantFromUrl, uploadOptimizedImage } from '@/utils/optimizedImages';

// Import all gallery images
import busImg from '@/assets/gallery/bus.jpg';
import climbingImg from '@/assets/gallery/climbing.jpg';
import team1Img from '@/assets/gallery/team-1.jpg';
import team2Img from '@/assets/gallery/team-2.jpg';
import team3Img from '@/assets/gallery/team-3.jpg';
import team4Img from '@/assets/gallery/team-4.jpg';
import teamBuildingImg from '@/assets/gallery/team-building.jpg';
import vehicleImg from '@/assets/gallery/vehicle.jpg';
import ziplineImg from '@/assets/gallery/zipline.jpg';

// Import hero images
import heroSafariImg from '@/assets/hero-safari.jpg';
import heroBeachImg from '@/assets/hero-beach.jpg';
import aboutHeroImg from '@/assets/about-hero.jpeg';
import masaiMaraImg from '@/assets/masai-mara.jpg';
import dianiBeachImg from '@/assets/diani-beach.jpg';
import amboselisafariImg from '@/assets/amboseli-safari.jpg';

// Map paths to imported images
const imageMap: Record<string, string> = {
  '/src/assets/gallery/bus.jpg': busImg,
  '/src/assets/gallery/climbing.jpg': climbingImg,
  '/src/assets/gallery/team-1.jpg': team1Img,
  '/src/assets/gallery/team-2.jpg': team2Img,
  '/src/assets/gallery/team-3.jpg': team3Img,
  '/src/assets/gallery/team-4.jpg': team4Img,
  '/src/assets/gallery/team-building.jpg': teamBuildingImg,
  '/src/assets/gallery/vehicle.jpg': vehicleImg,
  '/src/assets/gallery/zipline.jpg': ziplineImg,
  '/src/assets/hero-safari.jpg': heroSafariImg,
  '/src/assets/hero-beach.jpg': heroBeachImg,
  '/src/assets/about-hero.jpeg': aboutHeroImg,
  '/src/assets/masai-mara.jpg': masaiMaraImg,
  '/src/assets/diani-beach.jpg': dianiBeachImg,
  '/src/assets/amboseli-safari.jpg': amboselisafariImg,
};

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
  const [importing, setImporting] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [optimizationProgress, setOptimizationProgress] = useState('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [previewImageIndex, setPreviewImageIndex] = useState<number>(0);
  const [heroVideoUrl, setHeroVideoUrl] = useState<string>('/videos/hero-video.mp4');
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [previewVideo, setPreviewVideo] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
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
    if (activeTab === 'hero') {
      loadHeroVideo();
    }
  }, [activeTab]);

  async function loadHeroVideo() {
    try {
      // Check if there's a video in storage
      const { data } = await supabase.storage
        .from('website-images')
        .list('videos', { limit: 1 });
      
      if (data && data.length > 0) {
        const { data: { publicUrl } } = supabase.storage
          .from('website-images')
          .getPublicUrl(`videos/${data[0].name}`);
        setHeroVideoUrl(publicUrl);
      }
    } catch (error) {
      console.error('Error loading hero video:', error);
    }
  }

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

  async function optimizeExistingImages() {
    if (optimizing) return;
    setOptimizing(true);
    let completed = 0;
    let failed = 0;
    try {
      const [{ data: websiteRows, error: websiteError }, { data: packageRows, error: packageError }] = await Promise.all([
        supabase.from('website_images').select('url, category').eq('is_active', true).not('url', 'is', null),
        supabase.from('tour_packages').select('image_url').eq('is_active', true).not('image_url', 'is', null),
      ]);
      if (websiteError) throw websiteError;
      if (packageError) throw packageError;

      const uniqueTasks = new Map<string, { bucket: 'website-images' | 'tour-images'; url: string }>();
      for (const row of websiteRows || []) {
        if (row.url) uniqueTasks.set(`website-images:${row.url}`, { bucket: 'website-images', url: row.url });
      }
      for (const row of packageRows || []) {
        if (row.image_url) uniqueTasks.set(`tour-images:${row.image_url}`, { bucket: 'tour-images', url: row.image_url });
      }
      const tasks = Array.from(uniqueTasks.values());

      for (let index = 0; index < tasks.length; index += 3) {
        const batch = tasks.slice(index, index + 3);
        setOptimizationProgress(`Optimizing ${Math.min(index + batch.length, tasks.length)} of ${tasks.length} website images…`);
        const results = await Promise.all(batch.map(async (task) => {
          try {
            await createOptimizedVariantFromUrl(task.bucket, task.url, 1440, 1080);
            return true;
          } catch (error) {
            console.warn('Image optimization skipped:', task.url, error);
            return false;
          }
        }));
        completed += results.filter(Boolean).length;
        failed += results.filter((result) => !result).length;
      }

      toast({
        title: 'Website image optimization finished',
        description: `${completed} optimized; ${failed} skipped. All active website image categories and package images were checked. Original images were kept unchanged.`,
        variant: failed > 0 && completed === 0 ? 'destructive' : 'default',
      });
    } catch (error: any) {
      toast({ title: 'Optimization failed', description: error.message || 'Could not optimize existing images.', variant: 'destructive' });
    } finally {
      setOptimizationProgress('');
      setOptimizing(false);
    }
  }

  async function importSeedImages() {
    const seedImages = activeTab === 'gallery' ? gallerySeedImages : heroSeedImages;
    
    if (images.length > 0) {
      const confirmImport = window.confirm(
        `You already have ${images.length} images. Import will add ${seedImages.length} more. Continue?`
      );
      if (!confirmImport) return;
    }

    setImporting(true);
    let successCount = 0;
    let failCount = 0;

    try {
      for (let i = 0; i < seedImages.length; i++) {
        const seedImage = seedImages[i];
        const imageUrl = imageMap[seedImage.localPath];
        
        if (!imageUrl) {
          console.error(`Image not found: ${seedImage.localPath}`);
          failCount++;
          continue;
        }

        try {
          // Fetch the image as blob
          const response = await fetch(imageUrl);
          const blob = await response.blob();
          
          // Generate unique file path
          const fileExt = seedImage.localPath.split('.').pop() || 'jpg';
          const fileName = `${activeTab}/${Date.now()}-${seedImage.name.toLowerCase().replace(/\s+/g, '-')}.${fileExt}`;

          // Upload to storage
          const { error: uploadError } = await supabase.storage
            .from('website-images')
            .upload(fileName, blob, { contentType: blob.type });

          if (uploadError) {
            console.error(`Upload error for ${seedImage.name}:`, uploadError);
            failCount++;
            continue;
          }
          await uploadOptimizedImage('website-images', fileName, blob, 1440, 1080);

          // Get public URL
          const { data: { publicUrl } } = supabase.storage
            .from('website-images')
            .getPublicUrl(fileName);

          // Save to database
          const { error: dbError } = await supabase
            .from('website_images')
            .insert({
              name: seedImage.name,
              alt_text: seedImage.alt_text,
              category: activeTab,
              storage_path: fileName,
              url: publicUrl,
              display_order: images.length + i,
              is_active: true,
            });

          if (dbError) {
            console.error(`DB error for ${seedImage.name}:`, dbError);
            failCount++;
            continue;
          }

          successCount++;
        } catch (err) {
          console.error(`Error importing ${seedImage.name}:`, err);
          failCount++;
        }
      }

      toast({
        title: 'Import Complete',
        description: `Successfully imported ${successCount} images${failCount > 0 ? `, ${failCount} failed` : ''}`,
        variant: successCount > 0 ? 'default' : 'destructive',
      });

      loadImages();
    } catch (error: any) {
      console.error('Import error:', error);
      toast({
        title: 'Import Failed',
        description: error.message || 'Failed to import images',
        variant: 'destructive',
      });
    } finally {
      setImporting(false);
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
      await uploadOptimizedImage('website-images', fileName, selectedFile, 1440, 1080);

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

  async function replaceImage(image: WebsiteImage, file: File) {
    try {
      // Delete old image from storage
      await supabase.storage
        .from('website-images')
        .remove([image.storage_path]);

      // Upload new image
      const fileExt = file.name.split('.').pop();
      const fileName = `${activeTab}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('website-images')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Get new public URL
      const { data: { publicUrl } } = supabase.storage
        .from('website-images')
        .getPublicUrl(fileName);

      // Update database record
      const { error: dbError } = await supabase
        .from('website_images')
        .update({ 
          storage_path: fileName, 
          url: publicUrl,
          updated_at: new Date().toISOString()
        })
        .eq('id', image.id);

      if (dbError) throw dbError;

      // Update local state
      setImages(images.map(img => 
        img.id === image.id 
          ? { ...img, storage_path: fileName, url: publicUrl } 
          : img
      ));

      toast({
        title: 'Image Replaced',
        description: `"${image.name}" has been updated`,
      });
    } catch (error: any) {
      console.error('Replace error:', error);
      toast({
        title: 'Error',
        description: 'Failed to replace image',
        variant: 'destructive',
      });
    }
  }

  async function handleVideoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('video/')) {
      toast({
        title: 'Invalid file',
        description: 'Please select a video file (MP4, WebM, etc.)',
        variant: 'destructive',
      });
      return;
    }

    // Validate file size (max 50MB)
    if (file.size > 50 * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: 'Please select a video under 50MB',
        variant: 'destructive',
      });
      return;
    }

    setUploadingVideo(true);
    try {
      // Delete existing videos in the folder
      const { data: existingVideos } = await supabase.storage
        .from('website-images')
        .list('videos');

      if (existingVideos && existingVideos.length > 0) {
        await supabase.storage
          .from('website-images')
          .remove(existingVideos.map(v => `videos/${v.name}`));
      }

      // Upload new video
      const fileExt = file.name.split('.').pop();
      const fileName = `videos/hero-video-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('website-images')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('website-images')
        .getPublicUrl(fileName);

      setHeroVideoUrl(publicUrl);

      toast({
        title: 'Video Updated',
        description: 'Hero video has been replaced successfully',
      });
    } catch (error: any) {
      console.error('Video upload error:', error);
      toast({
        title: 'Upload Failed',
        description: error.message || 'Failed to upload video',
        variant: 'destructive',
      });
    } finally {
      setUploadingVideo(false);
      if (videoInputRef.current) videoInputRef.current.value = '';
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Image Management</h1>
        <p className="text-muted-foreground">
          Manage gallery and hero images for the website
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button onClick={optimizeExistingImages} disabled={optimizing}>
            {optimizing ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Optimizing images…</> : 'Optimize all existing website images'}
          </Button>
          {optimizationProgress && <span className="text-sm text-muted-foreground" role="status">{optimizationProgress}</span>}
        </div>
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
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <ImageIcon className="h-5 w-5 text-primary" />
                  Gallery Section
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  These images appear in the public Gallery page. Visitors can view and browse through them.
                </p>
              </div>
              <Button
                onClick={importSeedImages}
                disabled={importing}
                variant="outline"
                className="shrink-0"
              >
                {importing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    <Download className="mr-2 h-4 w-4" />
                    Import All ({gallerySeedImages.length})
                  </>
                )}
              </Button>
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
            category="gallery"
            onToggleActive={toggleImageActive}
            onDelete={deleteImage}
            onPreview={(url, index) => {
              setPreviewImage(url);
              setPreviewImageIndex(index);
            }}
            onReplace={replaceImage}
          />
        </TabsContent>

        <TabsContent value="hero" className="mt-6 space-y-6">
          <Card className="border-accent/20 bg-accent/5">
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-accent" />
                  Hero Section
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  These images appear as large banner/hero images on the homepage and other pages.
                  Recommended size: 1920x1080 pixels (16:9 aspect ratio).
                </p>
              </div>
              <Button
                onClick={importSeedImages}
                disabled={importing}
                variant="outline"
                className="shrink-0"
              >
                {importing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    <Download className="mr-2 h-4 w-4" />
                    Import All ({heroSeedImages.length})
                  </>
                )}
              </Button>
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
            category="hero"
            onToggleActive={toggleImageActive}
            onDelete={deleteImage}
            onPreview={(url, index) => {
              setPreviewImage(url);
              setPreviewImageIndex(index);
            }}
            onReplace={replaceImage}
          />

          {/* Hero Video Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Video className="h-5 w-5" />
                Hero Video
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                This video plays in the background of the homepage hero section.
                <br />
                <strong>Recommended:</strong> MP4 format, 1920×1080px (16:9), Max 50MB
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Current Video Preview */}
              <div className="relative aspect-video rounded-lg overflow-hidden bg-black">
                <video
                  src={heroVideoUrl}
                  className="w-full h-full object-cover"
                  muted
                  loop
                  playsInline
                  onClick={() => setPreviewVideo(heroVideoUrl)}
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 transition-opacity cursor-pointer"
                     onClick={() => setPreviewVideo(heroVideoUrl)}>
                  <Play className="h-16 w-16 text-white" />
                </div>
                <Badge className="absolute top-2 left-2 bg-black/70">
                  Current Video
                </Badge>
              </div>

              {/* Upload New Video */}
              <div className="flex items-center gap-4">
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/*"
                  onChange={handleVideoUpload}
                  className="hidden"
                />
                <Button
                  onClick={() => videoInputRef.current?.click()}
                  disabled={uploadingVideo}
                  variant="outline"
                  className="flex-1"
                >
                  {uploadingVideo ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Uploading Video...
                    </>
                  ) : (
                    <>
                      <Pencil className="mr-2 h-4 w-4" />
                      Replace Video
                    </>
                  )}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setPreviewVideo(heroVideoUrl)}
                >
                  <Play className="mr-2 h-4 w-4" />
                  Preview
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Image Preview Modal with Navigation */}
      {previewImage && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setPreviewImage(null)}
        >
          {/* Close button */}
          <button
            onClick={() => setPreviewImage(null)}
            className="absolute top-4 right-4 text-white hover:text-accent z-10"
          >
            <X className="h-8 w-8" />
          </button>
          
          {/* Previous button */}
          {images.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                const newIndex = previewImageIndex === 0 ? images.length - 1 : previewImageIndex - 1;
                setPreviewImageIndex(newIndex);
                const img = images[newIndex];
                setPreviewImage(img.url.startsWith('/src/assets') ? (imageMap[img.url] || img.url) : img.url);
              }}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full transition-colors z-10"
            >
              <ChevronLeft className="h-8 w-8" />
            </button>
          )}
          
          {/* Image */}
          <img
            src={previewImage}
            alt="Preview"
            className="max-w-full max-h-[90vh] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          
          {/* Next button */}
          {images.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                const newIndex = previewImageIndex === images.length - 1 ? 0 : previewImageIndex + 1;
                setPreviewImageIndex(newIndex);
                const img = images[newIndex];
                setPreviewImage(img.url.startsWith('/src/assets') ? (imageMap[img.url] || img.url) : img.url);
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full transition-colors z-10"
            >
              <ChevronRight className="h-8 w-8" />
            </button>
          )}
          
          {/* Image counter */}
          {images.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white px-4 py-2 rounded-full text-sm">
              {previewImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}

      {/* Video Preview Modal */}
      {previewVideo && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setPreviewVideo(null)}
        >
          <button
            onClick={() => setPreviewVideo(null)}
            className="absolute top-4 right-4 text-white hover:text-accent z-10"
          >
            <X className="h-8 w-8" />
          </button>
          <video
            src={previewVideo}
            className="max-w-full max-h-[90vh]"
            controls
            autoPlay
            onClick={(e) => e.stopPropagation()}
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
  category: 'gallery' | 'hero';
  onToggleActive: (image: WebsiteImage) => Promise<void>;
  onDelete: (image: WebsiteImage) => Promise<void>;
  onPreview: (url: string, index: number) => void;
  onReplace: (image: WebsiteImage, file: File) => Promise<void>;
}

function ImagesGrid({ loading, images, category, onToggleActive, onDelete, onPreview, onReplace }: ImagesGridProps) {
  const replaceInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const handleReplaceClick = (imageId: string) => {
    replaceInputRefs.current[imageId]?.click();
  };

  const handleFileChange = async (image: WebsiteImage, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return;
    }

    await onReplace(image, file);
    e.target.value = '';
  };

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

  const isHero = category === 'hero';

  return (
    <Card>
      <CardHeader>
        <CardTitle>Current Images ({images.length})</CardTitle>
        {isHero && (
          <p className="text-sm text-muted-foreground">
            <strong>Recommended:</strong> 1920×1080px (16:9), Max 5MB, JPG/PNG/WebP
          </p>
        )}
      </CardHeader>
      <CardContent>
        <div className={`grid gap-4 ${isHero ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'}`}>
          {images.map((image, index) => (
            <div
              key={image.id}
              className={`relative group rounded-lg overflow-hidden border ${
                image.is_active ? 'border-border' : 'border-destructive/50 opacity-60'
              }`}
            >
              <div className={isHero ? 'aspect-video' : 'aspect-square'}>
                <img
                  src={image.url}
                  alt={image.alt_text || image.name}
                  className="w-full h-full object-cover cursor-pointer"
                  onClick={() => onPreview(image.url, index)}
                />
              </div>
              
              {/* Hidden file input for replace */}
              <input
                ref={(el) => { replaceInputRefs.current[image.id] = el; }}
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(image, e)}
                className="hidden"
              />
              
              {/* Overlay */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
                <div className="flex justify-end gap-1 flex-wrap">
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => onPreview(image.url, index)}
                    title="Preview"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  {isHero && (
                    <Button
                      variant="secondary"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleReplaceClick(image.id)}
                      title="Replace Image"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  )}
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
                <div className="text-white">
                  <p className="text-sm font-medium truncate">{image.name}</p>
                  {isHero && (
                    <p className="text-xs text-white/70">Click pencil to replace</p>
                  )}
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
