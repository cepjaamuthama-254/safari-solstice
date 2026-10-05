import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const GW = 'https://connector-gateway.lovable.dev/google_business_profile';
const STARS: Record<string, number> = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  try {
    const url = Deno.env.get('SUPABASE_URL')!;
    const userClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    });
    const { data: isAdmin } = await userClient.rpc('is_admin');
    if (!isAdmin) return json({ error: 'Admins only' }, 403);

    const LK = Deno.env.get('LOVABLE_API_KEY');
    const GK = Deno.env.get('GOOGLE_BUSINESS_PROFILE_API_KEY');
    if (!LK || !GK) return json({ error: 'Google connection missing' }, 500);
    const h = { Authorization: `Bearer ${LK}`, 'X-Connection-Api-Key': GK };
    const get = async (p: string) => {
      const r = await fetch(GW + p, { headers: h });
      if (!r.ok) throw new Error(`[${r.status}] ${await r.text()}`);
      return r.json();
    };

    const reviews: any[] = [];
    const accts = await get('/account_management/v1/accounts');
    for (const a of accts.accounts ?? []) {
      const locs = await get(`/business_information/v1/${a.name}/locations?readMask=name,title&pageSize=100`);
      for (const l of locs.locations ?? []) {
        let token = '';
        do {
          const r = await get(`/my_business/v4/${a.name}/${l.name}/reviews?pageSize=50${token ? `&pageToken=${token}` : ''}`);
          reviews.push(...(r.reviews ?? []));
          token = r.nextPageToken ?? '';
        } while (token);
      }
    }

    const rows = reviews
      .filter((r) => r.comment && STARS[r.starRating])
      .map((r) => ({
        external_id: r.reviewId,
        source: 'google',
        author_name: r.reviewer?.displayName || 'Google guest',
        comment: String(r.comment).split('(Translated by Google)')[0].trim(),
        rating: STARS[r.starRating],
        is_live: false,
        is_seed: false,
        created_at: r.createTime,
      }));

    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { data: existing } = await admin.from('guest_reviews').select('external_id').not('external_id', 'is', null);
    const have = new Set((existing ?? []).map((e: any) => e.external_id));
    const fresh = rows.filter((r) => !have.has(r.external_id));
    if (fresh.length) {
      const { error } = await admin.from('guest_reviews').insert(fresh);
      if (error) throw error;
    }
    return json({ found: reviews.length, imported: fresh.length });
  } catch (e) {
    console.error(e);
    return json({ error: String((e as Error).message ?? e) }, 500);
  }
});
