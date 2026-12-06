import { createClient, SupabaseClient } from '@supabase/supabase-js';

const FALLBACK_SUPABASE_URL = 'https://ywcceqhsaoouujxqhydw.supabase.co';
const FALLBACK_SUPABASE_KEY = 'sb_publishable_MW21Jny4HgyFOlgyA9wXgw_h73VmFd7';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || FALLBACK_SUPABASE_URL;
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  FALLBACK_SUPABASE_KEY;

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseKey);

export const isSupabaseConfigured = (): boolean => {
  return true;
};
