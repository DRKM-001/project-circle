// Supabase browser client. Safe to import anywhere: when the env vars are
// not set (no live project yet — the user is creating a fresh, separate
// Supabase project), `supabase` is null and the app runs in demo mode with
// local state. Never point this at the ventasTecate project.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseConfigured = Boolean(url && anonKey && !url.includes("your-project-ref"));

export const supabase: SupabaseClient | null = supabaseConfigured
  ? createClient(url as string, anonKey as string)
  : null;
