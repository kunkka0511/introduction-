import type { APIContext } from 'astro';
import { getAdminUser } from './supabase/server';

export const json = (data: unknown, init: ResponseInit = {}) =>
  new Response(JSON.stringify(data), {
    ...init,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...init.headers,
    },
  });

export const requireAdmin = async (context: APIContext) => {
  const { supabase, user, isAdmin } = await getAdminUser(context.cookies, context.request);
  if (!supabase) {
    return { response: json({ error: 'Supabase is not configured.' }, { status: 503 }) };
  }
  if (!user) {
    return { response: json({ error: 'Authentication required.' }, { status: 401 }) };
  }
  if (!isAdmin) {
    return { response: json({ error: 'Administrator access required.' }, { status: 403 }) };
  }

  return { supabase, user, response: null };
};

export const assertSameOrigin = (request: Request) => {
  const origin = request.headers.get('origin');
  if (!origin) return true;

  try {
    return new URL(request.url).origin === new URL(origin).origin;
  } catch {
    return false;
  }
};
