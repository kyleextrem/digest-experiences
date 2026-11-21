import { createServiceClient } from '../_lib/supabase.js';
import { partnerSchema } from '../_lib/validation.js';
import { notifyPartnerEnquiry } from '../_lib/email.js';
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
      key: `partner:${ip}`,
      limit: 5,
      windowSeconds: 60 * 30,
    });
    if (!rate.allowed) {
      sendJson(res, 429, { error: 'Too many requests. Please try again later.' });
      return;
    }

    const body = await readJsonBody(req);
    const parsed = partnerSchema.safeParse(body);
    if (!parsed.success || (body.website && String(body.website).length > 0)) {
      sendJson(res, 400, { error: 'Please check your details and try again.' });
      return;
    }

    const supabase = createServiceClient();
    const { error } = await supabase.from('partner_enquiries').insert({
      name: parsed.data.name,
      email: parsed.data.email,
      organisation: parsed.data.organisation || null,
      collaboration_type: parsed.data.collaborationType,
      message: parsed.data.message,
      links: parsed.data.links || null,
      status: 'new',
    });

    if (error) throw error;

    try {
      await notifyPartnerEnquiry({
        name: parsed.data.name,
        email: parsed.data.email,
        organisation: parsed.data.organisation,
        collaborationType: parsed.data.collaborationType,
      });
    } catch (notifyError) {
      console.error('partner_notify_failed', notifyError?.message || 'unknown');
    }

    sendJson(res, 200, {
      ok: true,
      message: 'Thanks — we have received your enquiry and will be in touch.',
    });
  } catch (error) {
    console.error('partner_failed', error?.message || 'unknown');
    sendJson(res, 500, { error: 'Unable to send your enquiry right now.' });
  }
}
