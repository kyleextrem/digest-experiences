import { createServiceClient } from '../_lib/supabase.js';
import { confirmSchema } from '../_lib/validation.js';
import { hashToken, generateOpaqueToken, tokenExpiry } from '../_lib/tokens.js';
import { sendManageInterestsEmail } from '../_lib/email.js';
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

    const tokenHash = hashToken(parsed.data.token);
    const supabase = createServiceClient();
    const nowIso = new Date().toISOString();

    // Consume first (conditional update) so concurrent confirms cannot both succeed.
    const { data: request, error: requestError } = await supabase
      .from('registration_requests')
      .update({ consumed_at: nowIso })
      .eq('token_hash', tokenHash)
      .is('consumed_at', null)
      .gt('expires_at', nowIso)
      .select('*')
      .maybeSingle();

    if (requestError) throw requestError;
    if (!request) {
      sendJson(res, 400, { error: 'This confirmation link is invalid or has expired.' });
      return;
    }

    try {
      const { data: subscriber, error: upsertError } = await supabase
        .from('subscribers')
        .upsert(
          {
            email: request.email,
            first_name: request.first_name,
            marketing_consent: request.marketing_consent,
            consent_version: request.consent_version,
            consent_at: nowIso,
            email_verified_at: nowIso,
            source: 'experiences',
            updated_at: nowIso,
          },
          { onConflict: 'email' }
        )
        .select('id, first_name, email')
        .single();

      if (upsertError) throw upsertError;

      const { error: deleteInterestsError } = await supabase
        .from('subscriber_interests')
        .delete()
        .eq('subscriber_id', subscriber.id);

      if (deleteInterestsError) throw deleteInterestsError;

      const ideaIds = request.idea_ids || [];
      if (ideaIds.length > 0) {
        const rows = ideaIds.map((ideaId) => ({
          subscriber_id: subscriber.id,
          idea_id: ideaId,
        }));
        const { error: insertInterestsError } = await supabase
          .from('subscriber_interests')
          .insert(rows);
        if (insertInterestsError) throw insertInterestsError;
      }

      // Issue a fresh manage token so they can tweak interests immediately.
      const manageToken = generateOpaqueToken();
      const { error: manageError } = await supabase.from('interest_manage_tokens').insert({
        subscriber_id: subscriber.id,
        token_hash: hashToken(manageToken),
        expires_at: tokenExpiry(24),
      });
      if (manageError) throw manageError;

      const manageEmail = await sendManageInterestsEmail({
        email: subscriber.email,
        firstName: subscriber.first_name,
        token: manageToken,
      });

      const payload = {
        ok: true,
        firstName: subscriber.first_name,
        interestCount: ideaIds.length,
        intent: request.intent,
        message:
          request.intent === 'update_interests'
            ? 'Your interests have been updated.'
            : 'You are confirmed on the Experiences updates list.',
      };

      if (
        getEnv('EXPERIENCES_EXPOSE_DEV_CONFIRM_PATH') === 'true' &&
        !manageEmail.sent &&
        manageEmail.managePath
      ) {
        payload.devManagePath = manageEmail.managePath;
      }

      sendJson(res, 200, payload);
    } catch (applyError) {
      // Best-effort restore so a mid-flight failure does not permanently burn the token.
      await supabase
        .from('registration_requests')
        .update({ consumed_at: null })
        .eq('id', request.id)
        .eq('consumed_at', nowIso);
      throw applyError;
    }
  } catch (error) {
    console.error('confirm_failed', error?.message || 'unknown');
    sendJson(res, 500, { error: 'Unable to confirm right now. Please try again.' });
  }
}
