import { useEffect, useMemo, useState } from 'react';
import { Star, Copy, Trash2, Radio, Eye, MapPin, Clock, Smartphone, RefreshCw, Pencil } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { reviewCountries, reviewCountryLabel, visitLabel } from '@/lib/reviewMetadata';
import ReviewMetadata from '@/components/ReviewMetadata';

const db = supabase as any;
const MAX_LIVE = 6;
const REVIEW_URL = 'https://bushwineadventures.co.ke/reviews';

interface Review {
  id: string; author_name: string; package_name: string | null; comment: string; rating: number;
  is_live: boolean; is_seed: boolean; source?: string; country: string | null; city: string | null; device: string | null; created_at: string;
  country_code?: string | null; visited_on?: string | null;
}
interface Open { id: string; country: string | null; city: string | null; device: string | null; created_at: string; }

const fmt = (d: string) => new Date(d).toLocaleString('en-GB', { timeZone: 'Africa/Nairobi', dateStyle: 'medium', timeStyle: 'short' });
const place = (c: string | null, ci: string | null) => [ci, c].filter(Boolean).join(', ') || 'Unknown location';

const AdminReviews = () => {
  const { toast } = useToast();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [opens, setOpens] = useState<Open[]>([]);
  const [filter, setFilter] = useState<'all' | 'live' | 'offline'>('all');
  const [syncing, setSyncing] = useState(false);
  const [pending, setPending] = useState<Review | null>(null);
  const [editing, setEditing] = useState<Review | null>(null);
  const [editCountry, setEditCountry] = useState('');
  const [editMonth, setEditMonth] = useState('');
  const [editYear, setEditYear] = useState('');
  const [saving, setSaving] = useState(false);

  const openEdit = (r: Review) => {
    setEditing(r);
    setEditCountry(r.country_code || '');
    const d = r.visited_on && /^\d{4}-\d{2}/.test(r.visited_on) ? r.visited_on : '';
    setEditMonth(d ? d.slice(5, 7) : '');
    setEditYear(d ? d.slice(0, 4) : '');
  };

  const saveEdit = async () => {
    if (!editing) return;
    setSaving(true);
    const visited_on = editYear && editMonth ? `${editYear}-${editMonth}-01` : null;
    const countryName = reviewCountries.find((c) => c.code === editCountry)?.name || null;
    const { error } = await db.from('guest_reviews')
      .update({ country_code: editCountry || null, country: editCountry ? countryName : editing.country, visited_on })
      .eq('id', editing.id);
    setSaving(false);
    if (error) { toast({ title: 'Failed to save', variant: 'destructive' }); return; }
    toast({ title: 'Review details updated' });
    setEditing(null); load();
  };

  const load = async () => {
    const [{ data: r }, { data: o }] = await Promise.all([
      db.from('guest_reviews').select('*').order('created_at', { ascending: false }),
      db.from('review_link_opens').select('*').order('created_at', { ascending: false }).limit(200),
    ]);
    setReviews(r || []);
    setOpens(o || []);
  };
  useEffect(() => { load(); }, []);

  const live = reviews.filter((r) => r.is_live);
  const shown = reviews.filter((r) => (filter === 'all' ? true : filter === 'live' ? r.is_live : !r.is_live));
  const avg = useMemo(() => (reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : '–'), [reviews]);
  const newCount = reviews.filter((r) => !r.is_seed).length;

  const setLive = async (id: string, value: boolean) => {
    const { error } = await db.from('guest_reviews').update({ is_live: value }).eq('id', id);
    if (error) throw error;
  };

  const deploy = async (r: Review) => {
    if (live.length >= MAX_LIVE) { setPending(r); return; }
    try { await setLive(r.id, true); toast({ title: 'Now live on homepage' }); load(); }
    catch { toast({ title: 'Failed to update', variant: 'destructive' }); }
  };

  const replace = async (oldId: string) => {
    if (!pending) return;
    try {
      await setLive(oldId, false);
      await setLive(pending.id, true);
      toast({ title: 'Replaced — homepage updated' });
      setPending(null); load();
    } catch { toast({ title: 'Failed to update', variant: 'destructive' }); }
  };

  const takeDown = async (r: Review) => {
    try { await setLive(r.id, false); toast({ title: 'Removed from homepage' }); load(); }
    catch { toast({ title: 'Failed to update', variant: 'destructive' }); }
  };

  const remove = async (r: Review) => {
    if (!confirm(`Delete review from ${r.author_name}?`)) return;
    await db.from('guest_reviews').delete().eq('id', r.id);
    load();
  };

  const syncGoogle = async () => {
    setSyncing(true);
    const { data, error } = await supabase.functions.invoke('sync-google-reviews');
    setSyncing(false);
    if (error || data?.error) {
      let d = data?.error || error?.message;
      try { d = await (error as any).context.text(); } catch {}
      console.error('sync failed', d);
      toast({ title: 'Could not fetch Google reviews', variant: 'destructive' });
      return;
    }
    toast({ title: data.imported ? `${data.imported} new Google review(s) added` : 'No new Google reviews' });
    load();
  };

  const copy = () => { navigator.clipboard.writeText(REVIEW_URL); toast({ title: 'Link copied' }); };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Comments</h1>
        <p className="text-muted-foreground">Guest reviews. Up to {MAX_LIVE} can be live on the homepage.</p>
      </div>

      <Card className="p-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Send this link to your guests</p>
          <p className="font-mono font-medium break-all">{REVIEW_URL}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" onClick={syncGoogle} disabled={syncing}><RefreshCw className={`h-4 w-4 mr-2 ${syncing ? 'animate-spin' : ''}`} />{syncing ? 'Fetching…' : 'Sync Google Reviews'}</Button>
          <Button onClick={copy}><Copy className="h-4 w-4 mr-2" />Copy Link</Button>
        </div>
      </Card>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Link opens', value: opens.length, icon: Eye },
          { label: 'New reviews', value: newCount, icon: Star },
          { label: 'Live on homepage', value: `${live.length}/${MAX_LIVE}`, icon: Radio },
          { label: 'Average rating', value: avg, icon: Star },
        ].map((s) => (
          <Card key={s.label} className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground text-sm"><s.icon className="h-4 w-4" />{s.label}</div>
            <p className="text-2xl font-bold mt-1">{s.value}</p>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Tabs value={filter} onValueChange={(v) => setFilter(v as any)}>
            <TabsList>
              <TabsTrigger value="all">All ({reviews.length})</TabsTrigger>
              <TabsTrigger value="live">Live ({live.length})</TabsTrigger>
              <TabsTrigger value="offline">Not live ({reviews.length - live.length})</TabsTrigger>
            </TabsList>
          </Tabs>
          {shown.length === 0 && <p className="text-muted-foreground py-8 text-center">No reviews here yet.</p>}
          {shown.map((r) => (
            <Card key={r.id} className={`p-5 border-l-4 ${r.is_live ? 'border-l-primary' : 'border-l-muted'}`}>
              <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                <div>
                  <p className="font-semibold">{r.author_name}</p>
                  {r.package_name && <p className="text-sm text-muted-foreground">{r.package_name}</p>}
                </div>
                <div className="flex gap-2">
                  {r.source === 'google' && <Badge variant="outline">Google</Badge>}
                  {r.is_seed && <Badge variant="outline">Original</Badge>}
                  {r.is_live ? <Badge><Radio className="h-3 w-3 mr-1" />LIVE</Badge> : <Badge variant="secondary">Not live</Badge>}
                </div>
              </div>
              <div className="flex gap-0.5 mb-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`h-4 w-4 ${i < r.rating ? 'fill-accent text-accent' : 'text-muted-foreground'}`} />
                ))}
              </div>
              <p className="text-foreground/80 italic mb-3">"{r.comment}"</p>
              {(reviewCountryLabel(r.country_code, r.country) || visitLabel(r.visited_on)) && (
                <ReviewMetadata code={r.country_code} country={r.country} visitedOn={r.visited_on} />
              )}
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground mb-4">
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{fmt(r.created_at)}</span>
                {!r.is_seed && r.source !== 'google' && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{place(r.country, r.city)}</span>}
                {r.device && <span className="flex items-center gap-1"><Smartphone className="h-3 w-3" />{r.device}</span>}
              </div>
              <div className="flex gap-2">
                {r.is_live ? (
                  <Button size="sm" variant="outline" onClick={() => takeDown(r)}>Take off homepage</Button>
                ) : (
                  <Button size="sm" onClick={() => deploy(r)}><Radio className="h-4 w-4 mr-1" />Deploy to Live</Button>
                )}
                <Button size="sm" variant="ghost" onClick={() => openEdit(r)} title="Edit country & visit date"><Pencil className="h-4 w-4" /></Button>
                <Button size="sm" variant="ghost" onClick={() => remove(r)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </Card>
          ))}
        </div>

        <Card className="p-5 h-fit">
          <h2 className="font-semibold mb-3 flex items-center gap-2"><Eye className="h-4 w-4" />Recent link opens</h2>
          {opens.length === 0 && <p className="text-sm text-muted-foreground">No one has opened the link yet.</p>}
          <ul className="space-y-3 max-h-[600px] overflow-auto">
            {opens.slice(0, 50).map((o) => (
              <li key={o.id} className="text-sm border-b border-border pb-2">
                <p className="font-medium flex items-center gap-1"><MapPin className="h-3 w-3" />{place(o.country, o.city)}</p>
                <p className="text-xs text-muted-foreground">{fmt(o.created_at)} · {o.device}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit travel details</DialogTitle>
            <DialogDescription>Set the country and visit month for {editing?.author_name}'s review. These show on the homepage.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Country</label>
              <select value={editCountry} onChange={(e) => setEditCountry(e.target.value)} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm">
                <option value="">Not specified</option>
                {reviewCountries.map((c) => <option key={c.code} value={c.code}>{c.name} ({c.code})</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium mb-1 block">Visit month</label>
                <select value={editMonth} onChange={(e) => setEditMonth(e.target.value)} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm">
                  <option value="">—</option>
                  {['January','February','March','April','May','June','July','August','September','October','November','December'].map((m, i) => (
                    <option key={m} value={String(i + 1).padStart(2, '0')}>{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Visit year</label>
                <select value={editYear} onChange={(e) => setEditYear(e.target.value)} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm">
                  <option value="">—</option>
                  {Array.from({ length: 8 }, (_, i) => new Date().getFullYear() - i).map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button onClick={saveEdit} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!pending} onOpenChange={(o) => !o && setPending(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Which review should it replace?</DialogTitle>
            <DialogDescription>The homepage shows {MAX_LIVE} reviews. Pick one to swap out for {pending?.author_name}'s.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 max-h-[60vh] overflow-auto">
            {live.map((l) => (
              <button key={l.id} onClick={() => replace(l.id)} className="w-full text-left p-3 rounded-md border border-border hover:bg-muted transition-colors">
                <p className="font-medium">{l.author_name}</p>
                <p className="text-sm text-muted-foreground line-clamp-2">{l.comment}</p>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminReviews;
