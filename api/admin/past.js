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
  occurredOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  venue: z.string().trim().min(1).max(200),
  summary: z.string().trim().min(1).max(2000),
  attendeeNote: z.string().trim().max(300).optional().nullable(),
  ticketNote: z.string().trim().max(300).optional().nullable(),
  imageUrl: z.string().trim().max(500).optional().nullable(),
  adminNotes: z.string().trim().max(2000).optional().nullable(),
  sortOrder: z.number().int().optional(),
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
        .from('past_experiences')
        .select('*')
        .order('occurred_on', { ascending: false });
      if (error) throw error;
      sendJson(res, 200, { experiences: data || [] });
      return;
    }

    if (req.method === 'POST' || req.method === 'PATCH') {
      const body = await readJsonBody(req);
      const parsed = upsertSchema.safeParse(body);
      if (!parsed.success) {
        sendJson(res, 400, { error: 'Invalid past experience payload' });
        return;
      }

      const row = {
        slug: parsed.data.slug,
        title: parsed.data.title,
        occurred_on: parsed.data.occurredOn,
        venue: parsed.data.venue,
        summary: parsed.data.summary,
        attendee_note: parsed.data.attendeeNote || null,
        ticket_note: parsed.data.ticketNote || null,
        image_url: parsed.data.imageUrl || null,
        admin_notes: parsed.data.adminNotes || null,
        sort_order: parsed.data.sortOrder ?? 0,
        is_published: parsed.data.isPublished ?? true,
      };

      let result;
      if (parsed.data.id) {
        result = await supabase
          .from('past_experiences')
          .update(row)
          .eq('id', parsed.data.id)
          .select('*')
          .single();
      } else {
        result = await supabase.from('past_experiences').insert(row).select('*').single();
      }

      if (result.error) throw result.error;
      sendJson(res, parsed.data.id ? 200 : 201, { experience: result.data });
      return;
    }

    methodNotAllowed(res, ['GET', 'POST', 'PATCH']);
  } catch (error) {
    console.error('admin_past_failed', error?.message || 'unknown');
    sendJson(res, 500, { error: 'Unable to manage past experiences' });
  }
}
