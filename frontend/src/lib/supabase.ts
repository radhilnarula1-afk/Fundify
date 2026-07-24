import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Browser-side Supabase client. Only the public URL + anon key live here —
// these are safe to ship to the client (RLS enforces access, not this key).
// Secrets (service_role key) must NEVER appear in the frontend.
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  // Fail loud in dev so a missing env var doesn't silently break auth.
  // eslint-disable-next-line no-console
  console.error(
    'Missing Supabase env vars. Set NEXT_PUBLIC_SUPABASE_URL and ' +
      'NEXT_PUBLIC_SUPABASE_ANON_KEY in frontend/.env.local'
  );
}

// Singleton — Next.js can re-import modules across renders; one client avoids
// duplicate auth listeners and token-refresh timers.
let browserClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (!browserClient) {
    browserClient = createClient(SUPABASE_URL ?? '', SUPABASE_ANON_KEY ?? '', {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return browserClient;
}

export const supabase = getSupabaseClient();
