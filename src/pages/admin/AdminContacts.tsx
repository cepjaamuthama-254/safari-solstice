import { Card, CardContent } from '@/components/ui/card';
import { MessageCircle } from 'lucide-react';

export default function AdminContacts() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Contact Submissions</h1>
        <p className="text-muted-foreground">View and manage contact form submissions</p>
      </div>

      <Card>
        <CardContent className="py-12 text-center">
          <MessageCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Contacts Coming Soon</h3>
          <p className="text-muted-foreground">
            Contact management will be available once the contacts table is set up in Supabase.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
