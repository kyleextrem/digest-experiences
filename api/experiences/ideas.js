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

    const [{ data: ideas, error: ideasError }, { data: signals, error: signalsError }, { data: categories, error: categoriesError }] =
      await Promise.all([
        supabase
          .from('experience_ideas')
          .select(
            'id, slug, name, short_description, status, icon_key, image_url, sort_order, category:experience_categories(id, slug, name)'
          )
          .eq('is_published', true)
          .neq('status', 'archived')
          .order('sort_order', { ascending: true }),
        supabase.from('public_idea_interest_signals').select('idea_id, popularity, interest_count'),
        supabase.from('experience_categories').select('id, slug, name, sort_order').order('sort_order'),
      ]);

    if (ideasError) throw ideasError;
    if (signalsError) throw signalsError;
    if (categoriesError) throw categoriesError;

    const signalMap = new Map((signals || []).map((row) => [row.idea_id, row]));

    sendJson(res, 200, {
      categories: categories || [],
      ideas: (ideas || []).map((idea) => {
        const signal = signalMap.get(idea.id) || { popularity: 'new', interest_count: null };
        return {
          ...idea,
          popularity: signal.popularity,
          interestCount: signal.interest_count,
        };
      }),
    });
  } catch (error) {
    console.error('ideas_list_failed', error?.message || 'unknown');
    sendJson(res, 500, { error: 'Unable to load ideas' });
  }
}
