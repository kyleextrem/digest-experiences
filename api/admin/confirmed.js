import { requireAdmin } from '../_lib/adminAuth.js';
import { createServiceClient } from '../_lib/supabase.js';
import {
  corsHeaders,
  methodNotAllowed,
  readJsonBody,
  sendJson,
} from '../_lib/http.js';
import { z } from 'zod';

const upsertSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(1).max(160),
  status: z.enum(['announced', 'completed', 'cancelled']).default('announced'),
  startsAt: z.string().datetime().optional().nullable(),
  venue: z.string().trim().max(200).optional().nullable(),
  summary: z.string().trim().max(2000).optional().default(''),
  bookingUrl: z.string().url().optional().nullable().or(z.literal('')),
  ideaId: z.string().uuid().optional().nullable(),
  isPublished: z.boolean().optional(),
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
        .from('confirmed_experiences')
        .select('*')
        .order('starts_at', { ascending: true, nullsFirst: false });
      if (error) throw error;
      sendJson(res, 200, { experiences: data || [] });
      return;
    }

    if (req.method === 'POST' || req.method === 'PATCH') {
      const body = await readJsonBody(req);
      const parsed = upsertSchema.safeParse(body);
      if (!parsed.success) {
        sendJson(res, 400, { error: 'Invalid confirmed experience payload' });
        return;
      }

      const row = {
        slug: parsed.data.slug,
        title: parsed.data.title,
        status: parsed.data.status,
        starts_at: parsed.data.startsAt || null,
        venue: parsed.data.venue || null,
        summary: parsed.data.summary || '',
        booking_url: parsed.data.bookingUrl || null,
        idea_id: parsed.data.ideaId || null,
        is_published: parsed.data.isPublished ?? false,
      };

      let result;
      if (parsed.data.id) {
        result = await supabase
          .from('confirmed_experiences')
          .update(row)
          .eq('id', parsed.data.id)
          .select('*')
          .single();
      } else {
        result = await supabase.from('confirmed_experiences').insert(row).select('*').single();
      }

      if (result.error) throw result.error;
      sendJson(res, parsed.data.id ? 200 : 201, { experience: result.data });
      return;
    }

    methodNotAllowed(res, ['GET', 'POST', 'PATCH']);
  } catch (error) {
    console.error('admin_confirmed_failed', error?.message || 'unknown');
    sendJson(res, 500, { error: 'Unable to manage confirmed experiences' });
  }
}
