import { createServiceClient } from '../_lib/supabase.js';
import { manageUpdateSchema } from '../_lib/validation.js';
import { hashToken } from '../_lib/tokens.js';
import { enforceRateLimit } from '../_lib/rateLimit.js';
import {
  corsHeaders,
  getClientIp,
  methodNotAllowed,
  readJsonBody,
  sendJson,
} from '../_lib/http.js';

async function loadTokenContext(supabase, rawToken) {
  const tokenHash = hashToken(rawToken);
  const { data: tokenRow, error } = await supabase
    .from('interest_manage_tokens')
    .select('id, subscriber_id, expires_at, used_at')
    .eq('token_hash', tokenHash)
    .is('used_at', null)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle();

  if (error) throw error;
  return tokenRow;
}

export default async function handler(req, res) {
  corsHeaders(res);
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  try {
    const ip = getClientIp(req);
    const rate = await enforceRateLimit({
      key: `manage:${ip}`,
      limit: 30,
      windowSeconds: 60 * 15,
    });
    if (!rate.allowed) {
      sendJson(res, 429, { error: 'Too many requests. Please try again later.' });
      return;
    }

    const supabase = createServiceClient();

    if (req.method === 'GET') {
      const token = typeof req.query?.token === 'string' ? req.query.token : '';
      if (!token) {
        sendJson(res, 400, { error: 'This link is invalid or has expired.' });
        return;
      }

      const tokenRow = await loadTokenContext(supabase, token);
      if (!tokenRow) {
        sendJson(res, 400, { error: 'This link is invalid or has expired.' });
        return;
      }

      const [{ data: subscriber }, { data: interests }, { data: ideas }] = await Promise.all([
        supabase
          .from('subscribers')
          .select('first_name')
          .eq('id', tokenRow.subscriber_id)
          .single(),
        supabase
          .from('subscriber_interests')
          .select('idea_id')
          .eq('subscriber_id', tokenRow.subscriber_id),
        supabase
          .from('experience_ideas')
          .select('id, slug, name, short_description, status, icon_key')
          .eq('is_published', true)
          .neq('status', 'archived')
          .order('sort_order'),
      ]);

      sendJson(res, 200, {
        firstName: subscriber?.first_name || '',
        selectedIdeaIds: (interests || []).map((row) => row.idea_id),
        ideas: ideas || [],
      });
      return;
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const parsed = manageUpdateSchema.safeParse(body);
      if (!parsed.success) {
        sendJson(res, 400, { error: 'Unable to update interests.' });
        return;
      }

      const ideaIds = parsed.data.ideaIds;
      if (ideaIds.length > 0) {
        const { data: validIdeas, error: ideasError } = await supabase
          .from('experience_ideas')
          .select('id')
          .in('id', ideaIds)
          .eq('is_published', true);
        if (ideasError) throw ideasError;
        if (!validIdeas || validIdeas.length !== ideaIds.length) {
          sendJson(res, 400, { error: 'Unable to update interests.' });
          return;
        }
      }

      // Mark token used first so concurrent POSTs cannot both apply updates.
      const tokenHash = hashToken(parsed.data.token);
      const usedAt = new Date().toISOString();
      const { data: tokenRow, error: consumeError } = await supabase
        .from('interest_manage_tokens')
        .update({ used_at: usedAt })
        .eq('token_hash', tokenHash)
        .is('used_at', null)
        .gt('expires_at', usedAt)
        .select('id, subscriber_id')
        .maybeSingle();
      if (consumeError) throw consumeError;
      if (!tokenRow) {
        sendJson(res, 400, { error: 'This link is invalid or has expired.' });
        return;
      }

      try {
        const { error: deleteError } = await supabase
          .from('subscriber_interests')
          .delete()
          .eq('subscriber_id', tokenRow.subscriber_id);
        if (deleteError) throw deleteError;

        if (ideaIds.length > 0) {
          const { error: insertError } = await supabase.from('subscriber_interests').insert(
            ideaIds.map((ideaId) => ({
              subscriber_id: tokenRow.subscriber_id,
              idea_id: ideaId,
            }))
          );
          if (insertError) throw insertError;
        }
      } catch (applyError) {
        await supabase
          .from('interest_manage_tokens')
          .update({ used_at: null })
          .eq('id', tokenRow.id)
          .eq('used_at', usedAt);
        throw applyError;
      }

      sendJson(res, 200, {
        ok: true,
        message: 'Your interests have been updated.',
        interestCount: ideaIds.length,
      });
      return;
    }

    methodNotAllowed(res, ['GET', 'POST']);
  } catch (error) {
    console.error('manage_failed', error?.message || 'unknown');
    sendJson(res, 500, { error: 'Unable to manage interests right now.' });
  }
}
