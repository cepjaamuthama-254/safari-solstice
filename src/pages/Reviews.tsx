import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { Star, CheckCircle2, User, MapPinned, MessageSquareQuote, Send, Sparkles } from 'lucide-react';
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
import { reviewCountries } from '@/lib/reviewMetadata';
import { CountryLabel } from '@/components/ReviewMetadata';

const db = supabase as any;

const schema = z.object({
  author_name: z.string().trim().min(1, 'Please enter your name').max(100),
  package_name: z.string().trim().max(200).optional(),
  comment: z.string().trim().min(5, 'Please write a few words').max(2000),
  rating: z.number().int().min(1, 'Please choose a star rating').max(5),
  visited_on: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])-01$/).optional(),
  country_code: z.string().refine((code) => reviewCountries.some((c) => c.code === code)).optional(),
});

const SCALE = [
  { n: 1, emoji: '😞', label: 'Disappointed' },
  { n: 2, emoji: '😕', label: 'Fair' },
  { n: 3, emoji: '😐', label: 'Okay' },
  { n: 4, emoji: '😊', label: 'Great' },
  { n: 5, emoji: '🤩', label: 'Unforgettable' },
];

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
  const [visitedMonth, setVisitedMonth] = useState('');
  const [countryCode, setCountryCode] = useState('');

  useEffect(() => {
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
    const parsed = schema.safeParse({ author_name: name, package_name: pkg || undefined, comment, rating,
      visited_on: visitedMonth ? `${visitedMonth}-01` : undefined, country_code: countryCode || undefined });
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

  const active = hover || rating;
  const current = SCALE.find((s) => s.n === active);

  return (
    <>
      <SEO title="Share Your Experience | Bush & Wine Adventures" description="Tell us about your trip with Bush & Wine Adventures." />
      <section className="relative overflow-hidden py-16 md:py-24 min-h-[85vh] bg-gradient-to-b from-primary/10 via-background to-accent/10">
        <div aria-hidden className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-primary/20 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-accent/20 blur-3xl" />

        <div className="relative container mx-auto px-4 max-w-2xl">
          {done ? (
            <Card className="p-10 md:p-14 text-center rounded-3xl border-primary/20 shadow-2xl bg-card/90 backdrop-blur animate-scale-in">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
                <CheckCircle2 className="h-12 w-12 text-primary" />
              </div>
              <h1 className="text-4xl font-bold mb-3 text-foreground">Asante sana!</h1>
              <p className="text-muted-foreground text-lg mb-8">Thank you for sharing your experience with us. We hope to welcome you back soon.</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button asChild size="lg"><Link to="/packages">Explore More Safaris</Link></Button>
                <Button asChild size="lg" variant="outline"><Link to="/">Back to Home</Link></Button>
              </div>
            </Card>
          ) : (
            <>
              <div className="text-center mb-10 animate-fade-in">
                <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-5">
                  <Sparkles className="h-4 w-4" /> Guest Testimonials
                </span>
                <h1 className="text-4xl md:text-5xl font-bold mb-3 text-foreground">Share Your Experience</h1>
                <p className="text-muted-foreground text-lg">We'd love to hear about your adventure with Bush & Wine.</p>
              </div>

              <Card className="p-6 md:p-10 rounded-3xl border-primary/15 shadow-2xl bg-card/90 backdrop-blur animate-fade-in">
                <form onSubmit={submit} className="space-y-7">
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="flex items-center gap-2"><User className="h-4 w-4 text-primary" /> Your Name</Label>
                      <Input id="name" className="h-12 rounded-xl" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} placeholder="e.g. Sarah Thompson" />
                    </div>
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2"><MapPinned className="h-4 w-4 text-primary" /> Package You Took</Label>
                      <Select value={pkg} onValueChange={setPkg}>
                        <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select your package" /></SelectTrigger>
                        <SelectContent>
                          {pkgOptions.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                          <SelectItem value="Custom / Other Trip">Custom / Other Trip</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="visited-month">When did you visit? <span className="text-muted-foreground font-normal">(optional)</span></Label>
                      <Input id="visited-month" type="month" className="h-12 rounded-xl" value={visitedMonth} onChange={(e) => setVisitedMonth(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="review-country">Your Country <span className="text-muted-foreground font-normal">(optional)</span></Label>
                      <Select value={countryCode || 'none'} onValueChange={(value) => setCountryCode(value === 'none' ? '' : value)}>
                        <SelectTrigger id="review-country" className="h-12 rounded-xl"><SelectValue placeholder="Select your country" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Prefer not to say</SelectItem>
                          {reviewCountries.map((c) => <SelectItem key={c.code} value={c.code}><CountryLabel code={c.code} /> <span className="sr-only">{c.name}</span></SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="comment" className="flex items-center gap-2"><MessageSquareQuote className="h-4 w-4 text-primary" /> Your Comment</Label>
                    <Textarea id="comment" rows={6} className="rounded-xl resize-none" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={2000} placeholder="Tell us what you loved..." />
                    <p className="text-xs text-muted-foreground text-right">{comment.length}/2000</p>
                  </div>

                  <div className="rounded-2xl border border-border bg-muted/40 p-5 md:p-6">
                    <div className="flex items-center justify-between mb-4">
                      <Label>Your Rating</Label>
                      <span className="text-sm font-medium text-primary min-h-5">
                        {current ? `${current.emoji} ${current.label}` : 'Tap a star'}
                      </span>
                    </div>

                    <div className="flex justify-center gap-2 md:gap-3 mb-6" onMouseLeave={() => setHover(0)}>
                      {SCALE.map(({ n }) => (
                        <button type="button" key={n} aria-label={`${n} stars`} onClick={() => setRating(n)} onMouseEnter={() => setHover(n)} className="transition-transform hover:scale-125 active:scale-95">
                          <Star className={`h-10 w-10 md:h-11 md:w-11 transition-colors ${active >= n ? 'fill-accent text-accent' : 'text-muted-foreground/50'}`} />
                        </button>
                      ))}
                    </div>

                    {/* Emoji graph guide */}
                    <div className="grid grid-cols-5 items-end gap-2">
                      {SCALE.map((s) => {
                        const on = active === s.n;
                        return (
                          <button
                            type="button"
                            key={s.n}
                            onClick={() => setRating(s.n)}
                            onMouseEnter={() => setHover(s.n)}
                            onMouseLeave={() => setHover(0)}
                            className="flex flex-col items-center gap-1.5 group"
                          >
                            <span className={`text-2xl md:text-3xl transition-all ${on ? 'scale-125' : active ? 'opacity-40 grayscale' : 'opacity-80'}`}>{s.emoji}</span>
                            <div
                              className={`w-full rounded-t-md transition-all ${active >= s.n ? (s.n >= 4 ? 'bg-primary' : 'bg-accent') : 'bg-border group-hover:bg-muted-foreground/30'}`}
                              style={{ height: `${s.n * 10}px` }}
                            />
                            <span className={`text-[10px] md:text-xs text-center leading-tight ${on ? 'text-foreground font-semibold' : 'text-muted-foreground'}`}>
                              {s.n}★<br className="md:hidden" /> <span className="hidden sm:inline">{s.label}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <Button type="submit" size="lg" className="w-full h-12 rounded-xl text-base gap-2" disabled={sending}>
                    <Send className="h-4 w-4" /> {sending ? 'Sending...' : 'Send Review'}
                  </Button>
                </form>
              </Card>
            </>
          )}
        </div>
      </section>
    </>
  );
};

export default Reviews;
