import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { requiredSupabaseConfig } from './config';

let browserClient: SupabaseClient | undefined;

export const getSupabaseBrowser = () => {
  if (!browserClient) {
    const { url, key } = requiredSupabaseConfig();
    browserClient = createBrowserClient(url, key);
  }

  return browserClient;
};
