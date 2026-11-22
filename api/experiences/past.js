import { createServiceClient } from '../_lib/supabase.js';
import { methodNotAllowed, sendJson, corsHeaders } from '../_lib/http.js';

const PUBLIC_COLUMNS =
  'id, slug, title, occurred_on, venue, summary, attendee_note, ticket_note, image_url, hero_image_url, body, collaborators, gallery, cta_label, cta_href, layout_key, seo_title, seo_description, related_slugs, sort_order';

const LEGACY_COLUMNS =
  'id, slug, title, occurred_on, venue, summary, attendee_note, ticket_note, image_url, sort_order';

export default async function handler(req, res) {
  corsHeaders(res);
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== 'GET') {
    methodNotAllowed(res, ['GET']);
    return;
  }

  try {
    const supabase = createServiceClient();
    const slug =
      typeof req.query?.slug === 'string'
        ? req.query.slug.trim()
        : Array.isArray(req.query?.slug)
          ? String(req.query.slug[0] || '').trim()
          : '';

    const runQuery = (columns) => {
      let query = supabase.from('past_experiences').select(columns).eq('is_published', true);
      if (slug) {
        query = query.eq('slug', slug).maybeSingle();
      } else {
        query = query.order('occurred_on', { ascending: false });
      }
      return query;
    };

    let result = await runQuery(PUBLIC_COLUMNS);
    if (result.error && /column|does not exist/i.test(result.error.message || '')) {
      result = await runQuery(LEGACY_COLUMNS);
    }
    if (result.error) throw result.error;

    if (slug) {
      if (!result.data) {
        sendJson(res, 404, { error: 'Past experience not found' });
        return;
      }
      sendJson(res, 200, { experience: result.data });
      return;
    }

    sendJson(res, 200, { experiences: result.data || [] });
  } catch (error) {
    console.error('past_list_failed', error?.message || 'unknown');
    sendJson(res, 500, { error: 'Unable to load past experiences' });
  }
}
