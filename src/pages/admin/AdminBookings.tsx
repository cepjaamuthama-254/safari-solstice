import { Card, CardContent } from '@/components/ui/card';
import { Calendar } from 'lucide-react';

export default function AdminBookings() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Bookings</h1>
        <p className="text-muted-foreground">Manage customer bookings</p>
      </div>

      <Card>
        <CardContent className="py-12 text-center">
          <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Bookings Coming Soon</h3>
          <p className="text-muted-foreground">
            Booking management will be available once the bookings table is set up in Supabase.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
