import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const VITE_ENV = (import.meta as { env?: Record<string, string | undefined> }).env;
const SUPABASE_URL = VITE_ENV?.VITE_SUPABASE_URL?.trim() || '';
const SUPABASE_ANON_KEY = VITE_ENV?.VITE_SUPABASE_ANON_KEY?.trim() || '';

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

const ALLOWED_IMAGE_MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export const MAX_EVIDENCE_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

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

export function validateEvidenceFile(file: File): string {
  const safeExt = ALLOWED_IMAGE_MIME_TO_EXT[file.type];
  if (!safeExt) {
    throw new Error('Unsupported image format. Please upload a JPEG, PNG, or WebP photo.');
  }

  if (file.size <= 0 || file.size > MAX_EVIDENCE_FILE_BYTES) {
    throw new Error('Photo size must be under 5 MB.');
  }

  return safeExt;
}

export async function uploadEvidencePhoto(
  file: File,
  userId: string,
): Promise<string | null> {
  const safeExt = validateEvidenceFile(file);

  if (!supabase) return null;

  const cleanUserId = userId.trim();
  if (!/^[0-9a-f-]{36}$/i.test(cleanUserId)) {
    throw new Error('Invalid citizen session for upload.');
  }

  const uniqueId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const objectPath = `${cleanUserId}/${uniqueId}.${safeExt}`;

  const { error } = await supabase.storage
    .from('complaint-evidence')
    .upload(objectPath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    throw error;
  }

  return objectPath;
}
