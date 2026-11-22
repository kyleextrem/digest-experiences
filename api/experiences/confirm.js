import { createServiceClient } from '../_lib/supabase.js';
import { confirmSchema } from '../_lib/validation.js';
import { hashToken, generateOpaqueToken, tokenExpiry } from '../_lib/tokens.js';
import { sendRegistrationConfirmedEmail } from '../_lib/email.js';
import { enforceRateLimit } from '../_lib/rateLimit.js';
import {
  corsHeaders,
  getClientIp,
  methodNotAllowed,
  readJsonBody,
  sendJson,
} from '../_lib/http.js';
import { getEnv } from '../_lib/env.js';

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
      key: `confirm:${ip}`,
      limit: 20,
      windowSeconds: 60 * 15,
    });
    if (!rate.allowed) {
      sendJson(res, 429, { error: 'Too many requests. Please try again later.' });
      return;
    }

    const body = await readJsonBody(req);
    const parsed = confirmSchema.safeParse(body);
    if (!parsed.success) {
      sendJson(res, 400, { error: 'This confirmation link is invalid or has expired.' });
      return;
    }

    const manageToken = generateOpaqueToken();
    const supabase = createServiceClient();
    const { data, error } = await supabase.rpc('confirm_registration_request', {
      p_token_hash: hashToken(parsed.data.token),
      p_manage_token_hash: hashToken(manageToken),
      p_manage_expires_at: tokenExpiry(24),
    });

    if (error) throw error;
    if (!data?.ok) {
      sendJson(res, 400, { error: 'This confirmation link is invalid or has expired.' });
      return;
    }

    // Single transactional email: confirmation acknowledgement + manage link.
    const confirmedEmail = await sendRegistrationConfirmedEmail({
      email: data.email,
      firstName: data.first_name,
      interestCount: data.interest_count ?? 0,
      intent: data.intent,
      manageToken,
    });

    const payload = {
      ok: true,
      firstName: data.first_name,
      interestCount: data.interest_count,
      intent: data.intent,
      message:
        data.intent === 'update_interests'
          ? 'Your interests have been updated.'
          : 'You are confirmed on the Experiences updates list.',
    };

    if (
      getEnv('EXPERIENCES_EXPOSE_DEV_CONFIRM_PATH') === 'true' &&
      !confirmedEmail.sent &&
      confirmedEmail.managePath
    ) {
      payload.devManagePath = confirmedEmail.managePath;
    }

    sendJson(res, 200, payload);
  } catch (error) {
    console.error('confirm_failed', error?.message || 'unknown');
    sendJson(res, 500, { error: 'Unable to confirm right now. Please try again.' });
  }
}
