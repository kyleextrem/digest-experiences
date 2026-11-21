import { requireAdmin } from '../_lib/adminAuth.js';
import { createServiceClient } from '../_lib/supabase.js';
import {
  corsHeaders,
  methodNotAllowed,
  readJsonBody,
  sendJson,
} from '../_lib/http.js';
import { z } from 'zod';

const patchSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['unreviewed', 'reviewed', 'archived']),
});

export default async function handler(req, res) {
  corsHeaders(res);
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const auth = await requireAdmin(req);
  if (!auth.ok) {
    sendJson(res, auth.status, { error: auth.error });
    return;
  }

  try {
    const supabase = createServiceClient();

    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('activity_suggestions')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      sendJson(res, 200, { suggestions: data || [] });
      return;
    }

    if (req.method === 'PATCH') {
      const body = await readJsonBody(req);
      const parsed = patchSchema.safeParse(body);
      if (!parsed.success) {
        sendJson(res, 400, { error: 'Invalid suggestion update' });
        return;
      }
      const { data, error } = await supabase
        .from('activity_suggestions')
        .update({ status: parsed.data.status })
        .eq('id', parsed.data.id)
        .select('*')
        .single();
      if (error) throw error;
      sendJson(res, 200, { suggestion: data });
      return;
    }

    methodNotAllowed(res, ['GET', 'PATCH']);
  } catch (error) {
    console.error('admin_suggestions_failed', error?.message || 'unknown');
    sendJson(res, 500, { error: 'Unable to manage suggestions' });
  }
}
