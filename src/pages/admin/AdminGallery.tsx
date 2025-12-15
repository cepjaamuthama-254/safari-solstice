import { Card, CardContent } from '@/components/ui/card';
import { Image } from 'lucide-react';

export default function AdminGallery() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Gallery Management</h1>
        <p className="text-muted-foreground">Upload and manage gallery images</p>
      </div>

      <Card>
        <CardContent className="py-12 text-center">
          <Image className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Gallery Coming Soon</h3>
          <p className="text-muted-foreground">
            Gallery management will be available once the gallery storage is set up in Supabase.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
