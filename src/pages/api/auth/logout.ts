import type { APIRoute } from 'astro';
import { getSupabaseServer } from '../../../lib/supabase/server';
import { assertSameOrigin, json } from '../../../lib/studio';

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  if (!assertSameOrigin(request)) return json({ error: 'Invalid request origin.' }, { status: 403 });
  const supabase = getSupabaseServer(cookies, request);
  if (supabase) await supabase.auth.signOut();
  return redirect('/studio', 303);
};
