import { createServiceClient } from '../_lib/supabase.js';
import { suggestionSchema } from '../_lib/validation.js';
import { enforceRateLimit } from '../_lib/rateLimit.js';
import {
  corsHeaders,
  getClientIp,
  methodNotAllowed,
  readJsonBody,
  sendJson,
} from '../_lib/http.js';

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
      key: `suggest:${ip}`,
      limit: 6,
      windowSeconds: 60 * 30,
    });
    if (!rate.allowed) {
      sendJson(res, 429, { error: 'Too many requests. Please try again later.' });
      return;
    }

    const body = await readJsonBody(req);
    const parsed = suggestionSchema.safeParse(body);
    if (!parsed.success || (body.website && String(body.website).length > 0)) {
      sendJson(res, 400, { error: 'Please share a short idea and try again.' });
      return;
    }

    const supabase = createServiceClient();
    const { error } = await supabase.from('activity_suggestions').insert({
      name: parsed.data.name || null,
      email: parsed.data.email || null,
      suggestion: parsed.data.suggestion,
      status: 'unreviewed',
    });

    if (error) throw error;

    sendJson(res, 200, {
      ok: true,
      message: 'Thanks — we have saved your idea for review.',
    });
  } catch (error) {
    console.error('suggest_failed', error?.message || 'unknown');
    sendJson(res, 500, { error: 'Unable to save your suggestion right now.' });
  }
}
