import type { APIRoute } from 'astro';
import { z } from 'zod';
import { getSupabaseServer } from '../../../lib/supabase/server';
import { assertSameOrigin, json } from '../../../lib/studio';

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(200),
});

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  if (!assertSameOrigin(request)) return json({ error: 'Invalid request origin.' }, { status: 403 });

  const supabase = getSupabaseServer(cookies, request);
  if (!supabase) return redirect('/studio?error=not-configured', 303);

  const contentType = request.headers.get('content-type') ?? '';
  const raw = contentType.includes('application/json')
    ? await request.json()
    : Object.fromEntries(await request.formData());
  const parsed = credentialsSchema.safeParse(raw);
  if (!parsed.success) return redirect('/studio?error=invalid-credentials', 303);

  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return redirect('/studio?error=invalid-credentials', 303);
  return redirect('/studio', 303);
};
