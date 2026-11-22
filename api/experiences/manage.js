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

      const { data, error } = await supabase.rpc('apply_interest_manage_update', {
        p_token_hash: hashToken(parsed.data.token),
        p_idea_ids: parsed.data.ideaIds,
      });

      if (error) {
        if (error.code === '22023' || /invalid_idea_ids/i.test(error.message || '')) {
          sendJson(res, 400, { error: 'Unable to update interests.' });
          return;
        }
        throw error;
      }

      if (!data?.ok) {
        sendJson(res, 400, { error: 'This link is invalid or has expired.' });
        return;
      }

      sendJson(res, 200, {
        ok: true,
        message: 'Your interests have been updated.',
        interestCount: data.interest_count,
      });
      return;
    }

    methodNotAllowed(res, ['GET', 'POST']);
  } catch (error) {
    console.error('manage_failed', error?.message || 'unknown');
    sendJson(res, 500, { error: 'Unable to manage interests right now.' });
  }
}
