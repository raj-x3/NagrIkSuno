import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

export const isSupabaseClientConfigured = Boolean(
  SUPABASE_URL && SUPABASE_ANON_KEY,
);

export const supabase: SupabaseClient | null = isSupabaseClientConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

export interface CitizenSession {
  accessToken: string;
  userId: string;
}

export async function ensureAnonymousSession(): Promise<CitizenSession | null> {
  if (!supabase) return null;

  const { data: existing } = await supabase.auth.getSession();
  if (existing.session?.access_token && existing.session.user?.id) {
    return {
      accessToken: existing.session.access_token,
      userId: existing.session.user.id,
    };
  }

  const { data, error } = await supabase.auth.signInAnonymously();
  if (error || !data.session?.access_token || !data.user?.id) {
    throw new Error(error?.message || 'Could not start anonymous citizen session');
  }

  return {
    accessToken: data.session.access_token,
    userId: data.user.id,
  };
}

export async function uploadEvidencePhoto(
  file: File,
  userId: string,
): Promise<string | null> {
  if (!supabase) return null;
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const safeExt = ['jpg', 'jpeg', 'png', 'webp'].includes(ext) ? ext : 'jpg';
  const objectPath = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;

  const { error } = await supabase.storage
    .from('complaint-evidence')
    .upload(objectPath, file, {
      contentType: file.type || 'image/jpeg',
      upsert: false,
    });

  if (error) {
    throw error;
  }

  return objectPath;
}
