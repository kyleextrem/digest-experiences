import { createPublicClient } from '../_lib/supabase.js';
import { methodNotAllowed, sendJson, corsHeaders } from '../_lib/http.js';
import {
  PUBLIC_CONFIRMED_COLUMNS,
  PUBLIC_STATUSES,
  UPCOMING_STATUSES,
  mapPublicConfirmed,
} from '../_lib/confirmedPublic.js';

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
    const supabase = createPublicClient();
    const url = new URL(req.url, 'http://localhost');
    const slug = url.searchParams.get('slug');
    const ideaId = url.searchParams.get('ideaId');
    const scope = url.searchParams.get('scope') || 'upcoming';

    if (slug) {
      const { data, error } = await supabase
        .from('confirmed_experiences')
        .select(
          `${PUBLIC_CONFIRMED_COLUMNS}, partner:experience_partners!confirmed_experiences_partner_id_fkey(id, slug, display_name, business_name, logo_url, website_url, public_description, is_active), idea:experience_ideas!confirmed_experiences_idea_id_fkey(id, slug, name)`
        )
        .eq('slug', slug)
        .eq('is_published', true)
        .in('status', PUBLIC_STATUSES)
        .maybeSingle();

      if (error) throw error;
      if (!data) {
        sendJson(res, 404, { error: 'Experience not found' });
        return;
      }

      const partner =
        data.partner && data.partner.is_active
          ? data.partner
          : null;
      sendJson(res, 200, {
        experience: mapPublicConfirmed(data, partner, data.idea),
      });
      return;
    }

    let query = supabase
      .from('confirmed_experiences')
      .select(
        `${PUBLIC_CONFIRMED_COLUMNS}, partner:experience_partners!confirmed_experiences_partner_id_fkey(id, slug, display_name, business_name, logo_url, website_url, public_description, is_active), idea:experience_ideas!confirmed_experiences_idea_id_fkey(id, slug, name)`
      )
      .eq('is_published', true)
      .order('starts_at', { ascending: true, nullsFirst: false });

    if (ideaId) {
      query = query.eq('idea_id', ideaId).in('status', PUBLIC_STATUSES);
    } else if (scope === 'upcoming') {
      query = query.in('status', UPCOMING_STATUSES);
    } else {
      query = query.in('status', PUBLIC_STATUSES);
    }

    const { data, error } = await query;
    if (error) throw error;

    sendJson(res, 200, {
      experiences: (data || []).map((row) =>
        mapPublicConfirmed(
          row,
          row.partner && row.partner.is_active ? row.partner : null,
          row.idea
        )
      ),
    });
  } catch (error) {
    console.error('confirmed_list_failed', error?.message || 'unknown');
    sendJson(res, 500, { error: 'Unable to load experiences' });
  }
}
