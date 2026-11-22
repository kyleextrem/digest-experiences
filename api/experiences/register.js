import { createServiceClient } from '../_lib/supabase.js';
import { registerSchema } from '../_lib/validation.js';
import { generateOpaqueToken, hashToken, tokenExpiry } from '../_lib/tokens.js';
import { sendRegistrationEmail } from '../_lib/email.js';
import { enforceRateLimit } from '../_lib/rateLimit.js';
import {
  isHoneypotTriggered,
  resolveRegistrationIntent,
} from '../_lib/registration.js';
import {
  corsHeaders,
  getClientIp,
  methodNotAllowed,
  readJsonBody,
  sendJson,
} from '../_lib/http.js';
import { getEnv } from '../_lib/env.js';

const GENERIC_MESSAGE =
  'If that email can receive mail, we have sent a confirmation link to continue. Check your inbox.';

export default async function handler(req, res) {
  corsHeaders(res);
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== 'POST') {
    methodNotAllowed(res, ['POST']);
    return;
  }

  try {
    const ip = getClientIp(req);
    const rate = await enforceRateLimit({
      key: `register:${ip}`,
      limit: 8,
      windowSeconds: 60 * 15,
    });
    if (!rate.allowed) {
      sendJson(res, 429, { error: 'Too many requests. Please try again later.' });
      return;
    }

    const body = await readJsonBody(req);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success || isHoneypotTriggered(body?.website)) {
      sendJson(res, 400, { error: 'Please check your details and try again.' });
      return;
    }

    const { firstName, email, ideaIds, marketingConsent } = parsed.data;
    const supabase = createServiceClient();

    if (ideaIds.length > 0) {
      const { data: validIdeas, error: ideasError } = await supabase
        .from('experience_ideas')
        .select('id')
        .in('id', ideaIds)
        .eq('is_published', true);

      if (ideasError) throw ideasError;
      if (!validIdeas || validIdeas.length !== ideaIds.length) {
        sendJson(res, 400, { error: 'Please check your details and try again.' });
        return;
      }
    }

    const { data: existing, error: existingError } = await supabase
      .from('subscribers')
      .select('id, email_verified_at')
      .eq('email', email)
      .maybeSingle();

    if (existingError) throw existingError;

    const intent = resolveRegistrationIntent(existing);

    const rawToken = generateOpaqueToken();
    const tokenHash = hashToken(rawToken);

    const { error: insertError } = await supabase.rpc('create_registration_request', {
      p_email: email,
      p_first_name: firstName,
      p_marketing_consent: marketingConsent,
      p_consent_version: 'experiences-v1',
      p_intent: intent,
      p_idea_ids: ideaIds,
      p_token_hash: tokenHash,
      p_expires_at: tokenExpiry(24),
    });

    if (insertError) throw insertError;

    const emailResult = await sendRegistrationEmail({
      email,
      firstName,
      token: rawToken,
      intent,
    });

    const payload = {
      ok: true,
      message: GENERIC_MESSAGE,
    };

    // Local/dev aid only — never enabled when live email sending is on.
    if (
      getEnv('EXPERIENCES_EXPOSE_DEV_CONFIRM_PATH') === 'true' &&
      !emailResult.sent &&
      emailResult.confirmPath
    ) {
      payload.devConfirmPath = emailResult.confirmPath;
    }

    sendJson(res, 200, payload);
  } catch (error) {
    console.error('register_failed', error?.message || 'unknown');
    // Still avoid email enumeration on unexpected failures after validation.
    sendJson(res, 200, { ok: true, message: GENERIC_MESSAGE });
  }
}
