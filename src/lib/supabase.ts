import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

// The anon key is a public browser key; Row Level Security in
// supabase/schema.sql is what protects the data. Never put a service-role
// key in frontend env vars.
export const supabase: SupabaseClient | null =
  url && anon && !url.includes('your-project-ref') ? createClient(url, anon) : null;

export const isDemoMode = !supabase;
