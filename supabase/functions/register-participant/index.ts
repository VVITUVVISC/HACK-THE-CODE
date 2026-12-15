import { corsHeaders, errorResponse, jsonResponse } from '../_shared/cors.ts';
import { generateSessionToken, getAdminClient, hashToken } from '../_shared/supabaseAdmin.ts';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_YEARS = new Set(['1st Year', '2nd Year', '3rd Year', '4th Year']);

// Simple in-memory IP rate limit per Edge Function isolate
const rateWindow = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(ip: string, maxReq = 25): boolean {
  const now = Date.now();
  const entry = rateWindow.get(ip);
  if (!entry || now > entry.resetAt) {
    rateWindow.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= maxReq) return false;
  entry.count++;
  return true;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return errorResponse('Method not allowed', 405);

  try {
    const ip = req.headers.get('x-forwarded-for') ?? 'unknown';
    if (!checkRateLimit(ip)) {
      return errorResponse('Too many requests. Please wait a moment before retrying.', 429);
    }

    const body = await req.json();
    const email = String(body.email ?? '').trim().toLowerCase();
    const rollNumber = String(body.roll_number ?? '').trim().toUpperCase();
    const yearOfStudy = String(body.year_of_study ?? '').trim();
    const fullName = body.full_name ? String(body.full_name).trim() : null;
    const department = body.department ? String(body.department).trim() : null;
    const collegeName = body.college_name ? String(body.college_name).trim() : null;
    const resumeMode = Boolean(body.resume);

    if (!EMAIL_RE.test(email)) return errorResponse('Please enter a valid email address.', 400);
    if (!rollNumber || rollNumber.length < 3 || rollNumber.length > 30) {
      return errorResponse('Please enter a valid roll number.', 400);
    }
    if (!VALID_YEARS.has(yearOfStudy)) {
      return errorResponse('Please select a valid year of study.', 400);
    }

    const supabase = getAdminClient();

    const { data: event, error: evErr } = await supabase
      .from('events')
      .select('id, name')
      .eq('is_active', true)
      .limit(1)
      .single();
    if (evErr || !event) return errorResponse('Active event not found.', 404);

    const { data: settings } = await supabase
      .from('event_settings')
      .select('*')
      .eq('event_id', event.id)
      .single();

    if (!settings?.registration_open && !resumeMode) {
      return errorResponse('Registration is currently closed by the organizers.', 403);
    }

    // Check existing participant by roll number or email
    const { data: existingByRoll } = await supabase
      .from('participants')
      .select('*')
      .eq('event_id', event.id)
      .eq('roll_number', rollNumber)
      .maybeSingle();

    if (existingByRoll) {
      // Allow verified resume if BOTH email and roll number match
      if (existingByRoll.email.toLowerCase() === email) {
        if (existingByRoll.is_disqualified) {
          return errorResponse('This participant has been disqualified by the organizers.', 403);
        }
        const sessionToken = generateSessionToken();
        const tokenHash = await hashToken(sessionToken);
        const resolvedName = existingByRoll.full_name || fullName;
        await supabase
          .from('participants')
          .update({
            session_token_hash: tokenHash,
            ...(fullName && !existingByRoll.full_name ? { full_name: fullName } : {}),
          })
          .eq('id', existingByRoll.id);

        return jsonResponse({
          resumed: true,
          session_token: sessionToken,
          participant: {
            id: existingByRoll.id,
            participant_code: existingByRoll.participant_code,
            email: existingByRoll.email,
            roll_number: existingByRoll.roll_number,
            year_of_study: existingByRoll.year_of_study,
            full_name: resolvedName,
            preferred_language: existingByRoll.preferred_language ?? null,
            registered_at: existingByRoll.registered_at,
          },
        });
      }
      return errorResponse(
        `Roll number ${rollNumber} is already registered. To resume your existing session, enter the exact email used during registration.`,
        409,
      );
    }

    const { data: existingByEmail } = await supabase
      .from('participants')
      .select('id')
      .eq('event_id', event.id)
      .eq('email', email)
      .maybeSingle();
    if (existingByEmail) {
      return errorResponse('This email address is already registered with a different roll number.', 409);
    }

    if (settings?.max_participants) {
      const { count } = await supabase
        .from('participants')
        .select('id', { count: 'exact', head: true })
        .eq('event_id', event.id);
      if ((count ?? 0) >= settings.max_participants) {
        return errorResponse('Maximum participant capacity reached for this event.', 403);
      }
    }

    if (!fullName || fullName.length < 2) {
      return errorResponse('Please enter your full name.', 400);
    }
    if (settings?.require_department && !department) return errorResponse('Department is required.', 400);
    if (settings?.require_college && !collegeName) return errorResponse('College name is required.', 400);

    const randomNum = crypto.getRandomValues(new Uint32Array(1))[0] % 9000 + 1000;
    const participantCode = `HTC-${rollNumber.slice(-4)}-${randomNum}`;
    const sessionToken = generateSessionToken();
    const tokenHash = await hashToken(sessionToken);

    const { data: created, error: insErr } = await supabase
      .from('participants')
      .insert({
        event_id: event.id,
        participant_code: participantCode,
        email,
        roll_number: rollNumber,
        year_of_study: yearOfStudy,
        full_name: fullName,
        department,
        college_name: collegeName,
        session_token_hash: tokenHash,
      })
      .select()
      .single();

    if (insErr || !created) {
      return errorResponse(insErr?.message ?? 'Failed to register participant.', 500);
    }

    return jsonResponse({
      resumed: false,
      session_token: sessionToken,
      participant: {
        id: created.id,
        participant_code: created.participant_code,
        email: created.email,
        roll_number: created.roll_number,
        year_of_study: created.year_of_study,
        full_name: created.full_name,
        registered_at: created.registered_at,
      },
    }, 201);
  } catch (err) {
    return errorResponse(err instanceof Error ? err.message : 'Unexpected server error', 500);
  }
});
