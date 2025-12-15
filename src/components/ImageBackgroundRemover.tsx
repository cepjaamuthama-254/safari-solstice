import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { removeBackground, loadImageFromUrl } from '@/utils/removeBackground';
import mpesaLogo from '@/assets/mpesa-logo.png';
import paymentMethods from '@/assets/payment-methods.png';
import paypalLogo from '@/assets/paypal-logo.png';

const ImageBackgroundRemover = () => {
  const { toast } = useToast();
  const [processing, setProcessing] = useState(false);
  const [processedImages, setProcessedImages] = useState<{
    mpesa?: string;
    payment?: string;
    paypal?: string;
  }>({});

  const images = [
    { key: 'mpesa', url: mpesaLogo, name: 'M-PESA Logo' },
    { key: 'payment', url: paymentMethods, name: 'Payment Methods' },
    { key: 'paypal', url: paypalLogo, name: 'PayPal Logo' },
  ];

  const processImage = async (imageUrl: string, key: string, name: string) => {
    try {
      toast({
        title: `Processing ${name}...`,
        description: 'Removing background, please wait.',
      });

      const img = await loadImageFromUrl(imageUrl);
      const blob = await removeBackground(img);
      const url = URL.createObjectURL(blob);

      setProcessedImages(prev => ({ ...prev, [key]: url }));

      toast({
        title: 'Success!',
        description: `${name} background removed. Right-click the image below to save.`,
      });
    } catch (error) {
      console.error(`Error processing ${name}:`, error);
      toast({
        title: 'Error',
        description: `Failed to process ${name}. Check console for details.`,
        variant: 'destructive',
      });
    }
  };

  const processAllImages = async () => {
    setProcessing(true);
    for (const { url, key, name } of images) {
      await processImage(url, key, name);
    }
    setProcessing(false);
  };

  return (
    <div className="container mx-auto p-8 max-w-4xl">
      <Card className="p-8">
        <h1 className="text-3xl font-bold mb-6">Payment Image Background Remover</h1>
        <p className="text-muted-foreground mb-6">
          Process the payment images to remove backgrounds. After processing, right-click each image to save it,
          then replace the original files in src/assets/.
        </p>

        <Button 
          onClick={processAllImages} 
          disabled={processing}
          className="mb-8"
          size="lg"
        >
          {processing ? 'Processing...' : 'Remove All Backgrounds'}
        </Button>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {images.map(({ key, url, name }) => (
            <div key={key} className="space-y-4">
              <div className="border rounded-lg p-4 bg-muted/50">
                <h3 className="font-semibold mb-2">{name}</h3>
                <h4 className="text-sm text-muted-foreground mb-2">Original:</h4>
                <img src={url} alt={name} className="w-full rounded" />
              </div>

              {processedImages[key as keyof typeof processedImages] && (
                <div className="border rounded-lg p-4 bg-accent/10">
                  <h4 className="text-sm font-semibold text-accent mb-2">Processed (Right-click to save):</h4>
                  <img 
                    src={processedImages[key as keyof typeof processedImages]} 
                    alt={`${name} - Processed`} 
                    className="w-full rounded bg-white/10"
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-8 p-4 bg-muted rounded-lg">
          <h3 className="font-semibold mb-2">Instructions:</h3>
          <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
            <li>Click "Remove All Backgrounds" to process all images</li>
            <li>Wait for each image to be processed (may take 10-30 seconds each)</li>
            <li>Right-click each processed image and "Save Image As..."</li>
            <li>Save with the original filenames: mpesa-logo.png, payment-methods.png, paypal-logo.png</li>
            <li>Replace the files in src/assets/ folder</li>
          </ol>
        </div>
      </Card>
    </div>
  );
};

export default ImageBackgroundRemover;
