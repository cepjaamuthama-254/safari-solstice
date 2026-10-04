import { useEffect, useState } from 'react';
import { z } from 'zod';
import { Star, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import SEO from '@/components/SEO';
import { supabase } from '@/integrations/supabase/client';
import { packages as staticPackages } from '@/data/packages';
import { getVisitorInfo } from '@/lib/visitorInfo';
import { useToast } from '@/hooks/use-toast';

const db = supabase as any;

const schema = z.object({
  author_name: z.string().trim().min(1, 'Please enter your name').max(100),
  package_name: z.string().trim().max(200).optional(),
  comment: z.string().trim().min(5, 'Please write a few words').max(2000),
  rating: z.number().int().min(1, 'Please choose a star rating').max(5),
});

const Reviews = () => {
  const { toast } = useToast();
  const [pkgOptions, setPkgOptions] = useState<string[]>(staticPackages.map((p) => p.title));
  const [name, setName] = useState('');
  const [pkg, setPkg] = useState('');
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    // Log link open (once per session)
    if (!sessionStorage.getItem('review_open_logged')) {
      sessionStorage.setItem('review_open_logged', '1');
      getVisitorInfo().then((v) =>
        db.from('review_link_opens').insert({ ...v, referrer: document.referrer?.slice(0, 300) || null })
      );
    }
    supabase.from('tour_packages').select('title').eq('is_active', true).then(({ data }) => {
      if (data?.length) {
        setPkgOptions(Array.from(new Set([...data.map((d) => d.title), ...staticPackages.map((p) => p.title)])));
      }
    });
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse({ author_name: name, package_name: pkg || undefined, comment, rating });
    if (!parsed.success) {
      toast({ title: parsed.error.errors[0].message, variant: 'destructive' });
      return;
    }
    setSending(true);
    const v = await getVisitorInfo();
    const { error } = await db.from('guest_reviews').insert({ ...parsed.data, ...v });
    setSending(false);
    if (error) {
      toast({ title: 'Could not send. Please try again.', variant: 'destructive' });
      return;
    }
    setDone(true);
  };

  return (
    <>
      <SEO title="Share Your Experience | Bush & Wine Adventures" description="Tell us about your trip with Bush & Wine Adventures." />
      <section className="py-16 md:py-24 bg-primary/5 min-h-[80vh]">
        <div className="container mx-auto px-4 max-w-xl">
          {done ? (
            <Card className="p-10 text-center">
              <CheckCircle2 className="h-14 w-14 text-primary mx-auto mb-4" />
              <h1 className="text-3xl font-bold mb-3 text-foreground">Asante sana!</h1>
              <p className="text-muted-foreground">Thank you for sharing your experience with us. We hope to welcome you back soon.</p>
            </Card>
          ) : (
            <Card className="p-6 md:p-10">
              <h1 className="text-3xl md:text-4xl font-bold mb-2 text-foreground">Share Your Experience</h1>
              <p className="text-muted-foreground mb-8">We'd love to hear about your trip with Bush & Wine Adventures.</p>
              <form onSubmit={submit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Your Name</Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} placeholder="e.g. Sarah Thompson" />
                </div>
                <div className="space-y-2">
                  <Label>Package You Took</Label>
                  <Select value={pkg} onValueChange={setPkg}>
                    <SelectTrigger><SelectValue placeholder="Select your package" /></SelectTrigger>
                    <SelectContent>
                      {pkgOptions.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                      <SelectItem value="Custom / Other Trip">Custom / Other Trip</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="comment">Your Comment</Label>
                  <Textarea id="comment" rows={6} value={comment} onChange={(e) => setComment(e.target.value)} maxLength={2000} placeholder="Tell us what you loved..." />
                </div>
                <div className="space-y-2">
                  <Label>Your Rating</Label>
                  <div className="flex gap-2" onMouseLeave={() => setHover(0)}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button type="button" key={n} aria-label={`${n} stars`} onClick={() => setRating(n)} onMouseEnter={() => setHover(n)}>
                        <Star className={`h-9 w-9 transition-transform hover:scale-110 ${(hover || rating) >= n ? 'fill-accent text-accent' : 'text-muted-foreground'}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <Button type="submit" size="lg" className="w-full" disabled={sending}>
                  {sending ? 'Sending...' : 'Send'}
                </Button>
              </form>
            </Card>
          )}
        </div>
      </section>
    </>
  );
};

export default Reviews;
