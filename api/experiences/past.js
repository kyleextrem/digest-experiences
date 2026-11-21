import { createServiceClient } from '../_lib/supabase.js';
import { methodNotAllowed, sendJson, corsHeaders } from '../_lib/http.js';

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
    const { data, error } = await supabase
      .from('past_experiences')
      .select('id, slug, title, occurred_on, venue, summary, attendee_note, ticket_note, image_url, sort_order')
      .eq('is_published', true)
      .order('occurred_on', { ascending: false });

    if (error) throw error;
    sendJson(res, 200, { experiences: data || [] });
  } catch (error) {
    console.error('past_list_failed', error?.message || 'unknown');
    sendJson(res, 500, { error: 'Unable to load past experiences' });
  }
}
