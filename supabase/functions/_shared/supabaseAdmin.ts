import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.47.10';

export function getAdminClient() {
  const url = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  if (!url || !serviceKey) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function hashToken(token: string): Promise<string> {
  const encoded = new TextEncoder().encode(token);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function generateSessionToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function verifyParticipantSession(
  supabase: ReturnType<typeof getAdminClient>,
  req: Request,
) {
  const token = req.headers.get('x-participant-token')?.trim();
  if (!token) return null;
  const tokenHash = await hashToken(token);
  const { data: participant, error } = await supabase
    .from('participants')
    .select('*')
    .eq('session_token_hash', tokenHash)
    .maybeSingle();
  if (error || !participant) return null;
  return participant;
}

export async function verifyAdminUser(
  supabase: ReturnType<typeof getAdminClient>,
  req: Request,
) {
  const authHeader = req.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) return null;
  const jwt = authHeader.slice(7).trim();
  const { data: userData, error: userErr } = await supabase.auth.getUser(jwt);
  if (userErr || !userData.user) return null;

  const { data: adminRow, error: adminErr } = await supabase
    .from('admin_users')
    .select('*')
    .eq('auth_user_id', userData.user.id)
    .eq('is_active', true)
    .maybeSingle();

  if (adminErr || !adminRow) return null;
  return adminRow;
}
