import type { User, Session, AuthError } from '@supabase/supabase-js';
import { supabase } from './supabase';

export type { User, Session, AuthError };

/** Sign up with email and password; optional metadata for profile */
export async function signUp(
  email: string,
  password: string,
  metadata?: { full_name?: string; name?: string; company?: string; phone?: string; country?: string; role?: string }
) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: metadata?.full_name ?? metadata?.name,
        name: metadata?.full_name ?? metadata?.name,
        company: metadata?.company,
        phone: metadata?.phone,
        country: metadata?.country,
        role: metadata?.role,
      },
    },
  });
  return { data, error };
}

/** Sign in with email and password */
export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  return { data, error };
}

/** Sign out */
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  return { error };
}

/** Get current session */
export async function getSession() {
  const { data: { session }, error } = await supabase.auth.getSession();
  return { session, error };
}

/** Get current user */
export async function getCurrentUser(): Promise<User | null> {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

/** Subscribe to auth state changes */
export function onAuthStateChange(
  callback: (event: string, session: Session | null) => void
) {
  return supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });
}
