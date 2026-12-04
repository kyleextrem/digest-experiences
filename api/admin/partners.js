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
  businessName: z.string().trim().min(1).max(160),
  displayName: z.string().trim().min(1).max(160),
  logoUrl: z.string().url().optional().nullable().or(z.literal('')),
  websiteUrl: z.string().url().optional().nullable().or(z.literal('')),
  publicDescription: z.string().trim().max(2000).optional().default(''),
  contactName: z.string().trim().max(120).optional().nullable(),
  contactEmail: z.string().trim().email().optional().nullable().or(z.literal('')),
  hubspotCompanyId: z.string().trim().max(120).optional().nullable(),
  internalNotes: z.string().trim().max(4000).optional().nullable(),
  isActive: z.boolean().optional(),
});

function emptyToNull(value) {
  if (value === '' || value === undefined) return null;
  return value;
}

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
        .from('experience_partners')
        .select('*')
        .order('display_name', { ascending: true });
      if (error) throw error;
      sendJson(res, 200, { partners: data || [] });
      return;
    }

    if (req.method === 'POST' || req.method === 'PATCH') {
      const body = await readJsonBody(req);
      const parsed = upsertSchema.safeParse(body);
      if (!parsed.success) {
        sendJson(res, 400, { error: 'Invalid partner payload' });
        return;
      }

      const row = {
        slug: parsed.data.slug,
        business_name: parsed.data.businessName,
        display_name: parsed.data.displayName,
        logo_url: emptyToNull(parsed.data.logoUrl),
        website_url: emptyToNull(parsed.data.websiteUrl),
        public_description: parsed.data.publicDescription || '',
        contact_name: emptyToNull(parsed.data.contactName),
        contact_email: emptyToNull(parsed.data.contactEmail),
        hubspot_company_id: emptyToNull(parsed.data.hubspotCompanyId),
        internal_notes: emptyToNull(parsed.data.internalNotes),
        is_active: parsed.data.isActive ?? true,
      };

      let result;
      if (parsed.data.id) {
        result = await supabase
          .from('experience_partners')
          .update(row)
          .eq('id', parsed.data.id)
          .select('*')
          .single();
      } else {
        result = await supabase.from('experience_partners').insert(row).select('*').single();
      }

      if (result.error) throw result.error;
      sendJson(res, parsed.data.id ? 200 : 201, { partner: result.data });
      return;
    }

    methodNotAllowed(res, ['GET', 'POST', 'PATCH']);
  } catch (error) {
    console.error('admin_partners_failed', error?.message || 'unknown');
    sendJson(res, 500, { error: 'Unable to manage partners' });
  }
}
