import { createClient, SupabaseClient, User } from '@supabase/supabase-js';

let supabaseClient: SupabaseClient | null = null;

export function getSupabaseClient(url?: string, anonKey?: string): SupabaseClient | null {
  const envUrl = url || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const envKey = anonKey || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!envUrl || !envKey || envUrl.includes('your-project-ref') || envKey.includes('your-supabase-anon-key')) {
    return null;
  }

  if (!supabaseClient || url || anonKey) {
    try {
      supabaseClient = createClient(envUrl, envKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        },
      });
    } catch (err) {
      console.warn('Failed to initialize Supabase client:', err);
      return null;
    }
  }

  return supabaseClient;
}

export async function testSupabaseConnection(url: string, anonKey: string): Promise<{ success: boolean; message: string }> {
  try {
    const testClient = createClient(url, anonKey);
    // Simple query to verify connection
    const { error } = await testClient.from('workouts').select('count', { count: 'exact', head: true });
    
    if (error) {
      // If table doesn't exist yet, but connection works
      if (error.code === 'PGRST301' || error.message?.includes('relation') || error.message?.includes('does not exist')) {
        return { 
          success: true, 
          message: 'Connected to Supabase! (Database tables can be created running the SQL script in SQL Editor).' 
        };
      }
      return { success: false, message: error.message };
    }

    return { success: true, message: 'Successfully connected to Supabase database!' };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Connection failed. Please check your Supabase URL and Anon Key.';
    return { success: false, message: errorMsg };
  }
}

/**
 * Sign in with Google using Supabase OAuth
 */
export async function signInWithGoogle(url?: string, anonKey?: string): Promise<{ success: boolean; message?: string }> {
  const client = getSupabaseClient(url, anonKey);
  if (!client) {
    return {
      success: false,
      message: 'Supabase client is not connected. Please provide your Supabase URL and Anon Key first.',
    };
  }

  try {
    const redirectTo = typeof window !== 'undefined' ? window.location.origin : undefined;
    const { error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    });

    if (error) {
      return { success: false, message: error.message };
    }

    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Google authentication failed';
    return { success: false, message: msg };
  }
}

/**
 * Sign out current session
 */
export async function signOutFromSupabase(url?: string, anonKey?: string): Promise<boolean> {
  const client = getSupabaseClient(url, anonKey);
  if (!client) return false;
  try {
    await client.auth.signOut();
    return true;
  } catch {
    return false;
  }
}

/**
 * Get current authenticated user
 */
export async function getCurrentUser(url?: string, anonKey?: string): Promise<User | null> {
  const client = getSupabaseClient(url, anonKey);
  if (!client) return null;
  try {
    const { data } = await client.auth.getUser();
    return data.user;
  } catch {
    return null;
  }
}

