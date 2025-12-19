
import { createClient } from '@supabase/supabase-js';

// Use placeholders to prevent the 'supabaseUrl is required' error on initialization
// if the environment variables are not yet set.
const supabaseUrl = (process.env as any).SUPABASE_URL || 'https://placeholder-project.supabase.co';
const supabaseAnonKey = (process.env as any).SUPABASE_ANON_KEY || 'placeholder-anon-key';

/**
 * Utility to check if Supabase is properly configured with real credentials.
 */
export const isSupabaseConfigured = () => {
  const url = (process.env as any).SUPABASE_URL;
  const key = (process.env as any).SUPABASE_ANON_KEY;
  return !!url && !!key && url !== '' && key !== '';
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
