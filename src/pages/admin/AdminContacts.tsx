import { useState, useEffect } from 'react';
import { api } from '@/services/api';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { RefreshCw, Mail, Phone, Calendar, Trash2, Eye, Archive, MessageCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface ContactSubmission {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  package_interest: string | null;
  message: string;
  status: 'new' | 'read' | 'replied' | 'archived';
  created_at: string;
}

export default function AdminContacts() {
  const { hasPermission } = useAdminAuth();
  const [contacts, setContacts] = useState<ContactSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedContact, setSelectedContact] = useState<ContactSubmission | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const { toast } = useToast();

  useEffect(() => {
    loadContacts();
  }, []);

  async function loadContacts() {
    try {
      const data = await api.getAdminContacts();
      setContacts(Array.isArray(data) ? data : []);
    } catch (error: any) {
      toast({
        title: 'Error loading contacts',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(id: number, status: string) {
    try {
      await api.updateContactStatus(id, status);
      toast({
        title: 'Status updated',
        description: 'Contact status has been updated.',
      });
      loadContacts();
      if (selectedContact?.id === id) {
        setSelectedContact({ ...selectedContact, status: status as any });
      }
    } catch (error: any) {
      toast({
        title: 'Update failed',
        description: error.message,
        variant: 'destructive',
      });
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Are you sure you want to delete this submission?')) return;

    try {
      await api.deleteContact(id);
      toast({
        title: 'Contact deleted',
        description: 'The submission has been removed.',
      });
      setSelectedContact(null);
      loadContacts();
    } catch (error: any) {
      toast({
        title: 'Delete failed',
        description: error.message,
        variant: 'destructive',
      });
    }
  }

  function openContact(contact: ContactSubmission) {
    setSelectedContact(contact);
    if (contact.status === 'new') {
      handleStatusChange(contact.id, 'read');
    }
  }

  const statusColors = {
    new: 'bg-blue-500',
    read: 'bg-yellow-500',
    replied: 'bg-green-500',
    archived: 'bg-gray-500',
  };

  const filteredContacts = statusFilter === 'all'
    ? contacts
    : contacts.filter(c => c.status === statusFilter);

  const newCount = contacts.filter(c => c.status === 'new').length;

  if (!hasPermission('contacts')) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-destructive">Access Denied</h2>
        <p className="text-muted-foreground mt-2">You don't have permission to view contacts.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Contact Submissions</h1>
          <p className="text-muted-foreground">
            View and manage contact form submissions
            {newCount > 0 && (
              <Badge className="ml-2 bg-blue-500">{newCount} new</Badge>
            )}
          </p>
        </div>
        <Button variant="outline" onClick={loadContacts}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-4">
        <span className="text-sm text-muted-foreground">Filter by status:</span>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All ({contacts.length})</SelectItem>
            <SelectItem value="new">New ({contacts.filter(c => c.status === 'new').length})</SelectItem>
            <SelectItem value="read">Read ({contacts.filter(c => c.status === 'read').length})</SelectItem>
            <SelectItem value="replied">Replied ({contacts.filter(c => c.status === 'replied').length})</SelectItem>
            <SelectItem value="archived">Archived ({contacts.filter(c => c.status === 'archived').length})</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Contacts List */}
      {filteredContacts.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <MessageCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No contact submissions found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredContacts.map((contact) => (
            <Card 
              key={contact.id} 
              className={`cursor-pointer hover:shadow-md transition-shadow ${contact.status === 'new' ? 'border-blue-500' : ''}`}
              onClick={() => openContact(contact)}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold">{contact.name}</h3>
                      <Badge className={statusColors[contact.status]}>
                        {contact.status}
                      </Badge>
                      {contact.package_interest && (
                        <Badge variant="outline">{contact.package_interest}</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                      <span className="flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {contact.email}
                      </span>
                      {contact.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {contact.phone}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(contact.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">{contact.message}</p>
                  </div>
                  <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    <Button size="sm" variant="outline" onClick={() => openContact(contact)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(contact.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Contact Detail Dialog */}
      <Dialog open={!!selectedContact} onOpenChange={() => setSelectedContact(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Contact Submission</DialogTitle>
          </DialogHeader>
          {selectedContact && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Name</label>
                  <p className="font-medium">{selectedContact.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Status</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Select 
                      value={selectedContact.status} 
                      onValueChange={(v) => handleStatusChange(selectedContact.id, v)}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="read">Read</SelectItem>
                        <SelectItem value="replied">Replied</SelectItem>
                        <SelectItem value="archived">Archived</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Email</label>
                  <p>
                    <a href={`mailto:${selectedContact.email}`} className="text-primary hover:underline">
                      {selectedContact.email}
                    </a>
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Phone</label>
                  <p>
                    {selectedContact.phone ? (
                      <a href={`tel:${selectedContact.phone}`} className="text-primary hover:underline">
                        {selectedContact.phone}
                      </a>
                    ) : (
                      <span className="text-muted-foreground">Not provided</span>
                    )}
                  </p>
                </div>
                {selectedContact.package_interest && (
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-muted-foreground">Package Interest</label>
                    <p>{selectedContact.package_interest}</p>
                  </div>
                )}
                <div className="col-span-2">
                  <label className="text-sm font-medium text-muted-foreground">Received</label>
                  <p>{new Date(selectedContact.created_at).toLocaleString()}</p>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Message</label>
                <Card className="mt-2">
                  <CardContent className="p-4">
                    <p className="whitespace-pre-wrap">{selectedContact.message}</p>
                  </CardContent>
                </Card>
              </div>
              <div className="flex justify-end gap-2">
                <a href={`mailto:${selectedContact.email}`}>
                  <Button onClick={() => handleStatusChange(selectedContact.id, 'replied')}>
                    <Mail className="h-4 w-4 mr-2" />
                    Reply via Email
                  </Button>
                </a>
                <Button 
                  variant="outline" 
                  onClick={() => handleStatusChange(selectedContact.id, 'archived')}
                >
                  <Archive className="h-4 w-4 mr-2" />
                  Archive
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
