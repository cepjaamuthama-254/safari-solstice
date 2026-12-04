import { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import SEO from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useSiteSettings } from '@/hooks/useSiteSettings';

// Fallback images in case Supabase has none
import masaiMara from '@/assets/masai-mara.jpg';
import heroSafari from '@/assets/hero-safari.jpg';
import heroBeach from '@/assets/hero-beach.jpg';
import team1 from '@/assets/gallery/team-1.jpg';
import team2 from '@/assets/gallery/team-2.jpg';
import team3 from '@/assets/gallery/team-3.jpg';
import team4 from '@/assets/gallery/team-4.jpg';
import vehicle from '@/assets/gallery/vehicle.jpg';
import zipline from '@/assets/gallery/zipline.jpg';
import teamBuilding from '@/assets/gallery/team-building.jpg';
import climbing from '@/assets/gallery/climbing.jpg';
import bus from '@/assets/gallery/bus.jpg';

interface GalleryImage {
  id: string;
  url: string;
  alt: string;
  category: string;
}

const fallbackImages: GalleryImage[] = [
  { id: '1', url: masaiMara, alt: 'Masai Mara savannah with wildlife', category: 'Safari' },
  { id: '2', url: heroBeach, alt: 'Luxury beach resort in Kenya', category: 'Beach' },
  { id: '3', url: heroSafari, alt: 'African safari sunset with elephants', category: 'Safari' },
  { id: '4', url: team2, alt: 'Bush & Wine Adventures team guide', category: 'Team' },
  { id: '5', url: vehicle, alt: 'Bush & Wine Adventures branded vehicle', category: 'Transport' },
  { id: '6', url: zipline, alt: 'Adventure zipline activity', category: 'Activities' },
  { id: '7', url: team3, alt: 'Team enjoying wine tasting', category: 'Team' },
  { id: '8', url: teamBuilding, alt: 'Team building activities', category: 'Activities' },
  { id: '9', url: team4, alt: 'Happy team members', category: 'Team' },
  { id: '10', url: climbing, alt: 'Rock climbing adventure', category: 'Activities' },
  { id: '11', url: bus, alt: 'Tour bus with Bush & Wine branding', category: 'Transport' },
  { id: '12', url: team1, alt: 'Professional guides and team', category: 'Team' },
];

const Gallery = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const { getSetting } = useSiteSettings();
  
  const galleryTitle = getSetting('gallery_page', 'title', 'Gallery');
  const gallerySubtitle = getSetting('gallery_page', 'subtitle', 'Moments from Our Adventures');

  useEffect(() => {
    loadImages();
  }, []);

  async function loadImages() {
    try {
      const { data, error } = await supabase
        .from('website_images')
        .select('id, url, alt_text, name')
        .eq('category', 'gallery')
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (error) throw error;

      if (data && data.length > 0) {
        setImages(data.map(img => ({
          id: img.id,
          url: img.url,
          alt: img.alt_text || img.name,
          category: 'Gallery',
        })));
      } else {
        // Use fallback images if none in Supabase
        setImages(fallbackImages);
      }
    } catch (error) {
      console.error('Error loading gallery:', error);
      setImages(fallbackImages);
    } finally {
      setLoading(false);
    }
  }

  const openLightbox = (imageUrl: string, index: number) => {
    setSelectedImage(imageUrl);
    setCurrentIndex(index);
  };

  const navigateImage = (direction: 'prev' | 'next') => {
    const newIndex = direction === 'next' 
      ? (currentIndex + 1) % images.length 
      : (currentIndex - 1 + images.length) % images.length;
    setCurrentIndex(newIndex);
    setSelectedImage(images[newIndex].url);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedImage) return;
      
      if (e.key === 'ArrowRight') navigateImage('next');
      if (e.key === 'ArrowLeft') navigateImage('prev');
      if (e.key === 'Escape') setSelectedImage(null);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedImage, currentIndex, images]);

  return (
    <>
      <SEO
        title="Gallery | Bush & Wine Adventures - Safari & Beach Photos Kenya"
        description="Browse stunning photos from our safari adventures and beach holidays. See the wildlife, landscapes, and experiences that await you in Kenya and East Africa."
      />

      {/* Hero */}
      <section className="relative h-96 flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-black">
          <img
            src={masaiMara}
            alt=""
            className="h-full w-full object-contain"
          />
          <div className="absolute inset-0 bg-primary/70" />
        </div>
        <div className="relative z-10 text-center text-white px-4">
          <h1 className="text-5xl md:text-6xl font-bold mb-4">{galleryTitle}</h1>
          <p className="text-xl">{gallerySubtitle}</p>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2 text-muted-foreground">Loading gallery...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {images.map((image, idx) => (
                <div
                  key={image.id}
                  className="group relative aspect-square overflow-hidden rounded-2xl cursor-pointer card-hover bg-muted"
                  onClick={() => openLightbox(image.url, idx)}
                >
                  <img
                    src={image.url}
                    alt={image.alt}
                    className="w-full h-full object-contain transition-opacity duration-300 group-hover:opacity-90"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute bottom-4 left-4 text-white">
                      <span className="inline-block px-3 py-1 bg-accent text-accent-foreground text-xs font-semibold rounded-full">
                        {image.category}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox with Navigation */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setSelectedImage(null)}
        >
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute top-4 right-4 text-white hover:text-accent transition-colors z-10"
            aria-label="Close gallery"
          >
            <X className="h-8 w-8" />
          </button>

          {/* Previous Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              navigateImage('prev');
            }}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:text-accent hover:bg-white/10 h-12 w-12 z-10"
            aria-label="Previous image"
          >
            <ChevronLeft className="h-8 w-8" />
          </Button>

          {/* Image */}
          <div className="relative max-w-full max-h-[90vh]">
            <img
              src={selectedImage}
              alt={images[currentIndex]?.alt || 'Gallery image'}
              className="max-w-full max-h-[90vh] object-contain animate-scale-in"
              onClick={(e) => e.stopPropagation()}
            />
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white text-sm bg-black/50 px-4 py-2 rounded-full">
              {currentIndex + 1} / {images.length}
            </div>
          </div>

          {/* Next Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              navigateImage('next');
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:text-accent hover:bg-white/10 h-12 w-12 z-10"
            aria-label="Next image"
          >
            <ChevronRight className="h-8 w-8" />
          </Button>
        </div>
      )}
    </>
  );
};

export default Gallery;
