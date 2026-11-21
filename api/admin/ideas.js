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
  name: z.string().trim().min(1).max(120).optional(),
  shortDescription: z.string().trim().min(1).max(500).optional(),
  status: z
    .enum(['exploring', 'gaining_interest', 'planning', 'announced', 'completed', 'archived'])
    .optional(),
  isPublished: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  iconKey: z.string().trim().max(40).optional(),
});

const createSchema = z.object({
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(1).max(120),
  shortDescription: z.string().trim().min(1).max(500),
  categoryId: z.string().uuid().optional().nullable(),
  status: z
    .enum(['exploring', 'gaining_interest', 'planning', 'announced', 'completed', 'archived'])
    .default('exploring'),
  iconKey: z.string().trim().max(40).default('spark'),
  sortOrder: z.number().int().default(200),
  isPublished: z.boolean().default(true),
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
        .from('experience_ideas')
        .select(
          'id, slug, name, short_description, status, icon_key, sort_order, is_published, category_id, created_at, updated_at'
        )
        .order('sort_order');
      if (error) throw error;
      sendJson(res, 200, { ideas: data || [] });
      return;
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const parsed = createSchema.safeParse(body);
      if (!parsed.success) {
        sendJson(res, 400, { error: 'Invalid idea payload' });
        return;
      }
      const { data, error } = await supabase
        .from('experience_ideas')
        .insert({
          slug: parsed.data.slug,
          name: parsed.data.name,
          short_description: parsed.data.shortDescription,
          category_id: parsed.data.categoryId || null,
          status: parsed.data.status,
          icon_key: parsed.data.iconKey,
          sort_order: parsed.data.sortOrder,
          is_published: parsed.data.isPublished,
        })
        .select('*')
        .single();
      if (error) throw error;
      sendJson(res, 201, { idea: data });
      return;
    }

    if (req.method === 'PATCH') {
      const body = await readJsonBody(req);
      const parsed = patchSchema.safeParse(body);
      if (!parsed.success) {
        sendJson(res, 400, { error: 'Invalid update payload' });
        return;
      }

      const updates = {};
      if (parsed.data.name !== undefined) updates.name = parsed.data.name;
      if (parsed.data.shortDescription !== undefined) {
        updates.short_description = parsed.data.shortDescription;
      }
      if (parsed.data.status !== undefined) updates.status = parsed.data.status;
      if (parsed.data.isPublished !== undefined) updates.is_published = parsed.data.isPublished;
      if (parsed.data.sortOrder !== undefined) updates.sort_order = parsed.data.sortOrder;
      if (parsed.data.iconKey !== undefined) updates.icon_key = parsed.data.iconKey;

      const { data, error } = await supabase
        .from('experience_ideas')
        .update(updates)
        .eq('id', parsed.data.id)
        .select('*')
        .single();
      if (error) throw error;
      sendJson(res, 200, { idea: data });
      return;
    }

    methodNotAllowed(res, ['GET', 'POST', 'PATCH']);
  } catch (error) {
    console.error('admin_ideas_failed', error?.message || 'unknown');
    sendJson(res, 500, { error: 'Unable to manage ideas' });
  }
}
