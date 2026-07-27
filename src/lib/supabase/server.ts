import { createServerClient, parseCookieHeader, type CookieOptions } from '@supabase/ssr';
import type { AstroCookies } from 'astro';
import { isSupabaseConfigured, requiredSupabaseConfig } from './config';

export const getSupabaseServer = (cookies: AstroCookies, request?: Request) => {
  if (!isSupabaseConfigured) return null;

  const { url, key } = requiredSupabaseConfig();
  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return parseCookieHeader(request?.headers.get('cookie') ?? '').map(({ name, value }) => ({
          name,
          value: value ?? '',
        }));
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options: CookieOptions }>) {
        cookiesToSet.forEach(({ name, value, options }) => {
          cookies.set(name, value, options as Parameters<AstroCookies['set']>[2]);
        });
      },
    },
  });
};

export const getAdminUser = async (cookies: AstroCookies, request?: Request) => {
  const supabase = getSupabaseServer(cookies, request);
  if (!supabase) return { supabase: null, user: null, isAdmin: false };

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { supabase, user: null, isAdmin: false };

  const { data: profile } = await supabase
    .from('profiles')
    .select('is_admin')
    .eq('id', user.id)
    .maybeSingle();

  return { supabase, user, isAdmin: profile?.is_admin === true };
};
