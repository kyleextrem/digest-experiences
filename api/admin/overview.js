import { requireAdmin } from '../_lib/adminAuth.js';
import { createServiceClient } from '../_lib/supabase.js';
import { corsHeaders, methodNotAllowed, sendJson } from '../_lib/http.js';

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

  const auth = await requireAdmin(req);
  if (!auth.ok) {
    sendJson(res, auth.status, { error: auth.error });
    return;
  }

  try {
    const supabase = createServiceClient();

    const [
      subscribersRes,
      interestStatsRes,
      recentSubscribersRes,
      partnerRes,
      suggestionsRes,
    ] = await Promise.all([
      supabase
        .from('subscribers')
        .select('id', { count: 'exact', head: true })
        .not('email_verified_at', 'is', null),
      supabase.from('idea_interest_stats').select('idea_id, slug, name, status, interest_count'),
      supabase
        .from('subscribers')
        .select('id, first_name, email, created_at, email_verified_at')
        .not('email_verified_at', 'is', null)
        .order('created_at', { ascending: false })
        .limit(10),
      supabase
        .from('partner_enquiries')
        .select('id, name, email, organisation, collaboration_type, status, created_at')
        .eq('status', 'new')
        .order('created_at', { ascending: false })
        .limit(10),
      supabase
        .from('activity_suggestions')
        .select('id, name, email, suggestion, status, created_at')
        .eq('status', 'unreviewed')
        .order('created_at', { ascending: false })
        .limit(10),
    ]);

    const interestByActivity = (interestStatsRes.data || []).sort(
      (a, b) => b.interest_count - a.interest_count
    );

    sendJson(res, 200, {
      totalSubscribers: subscribersRes.count || 0,
      interestByActivity,
      mostPopular: interestByActivity.slice(0, 5),
      recentSignups: recentSubscribersRes.data || [],
      newPartnerEnquiries: partnerRes.data || [],
      unreviewedSuggestions: suggestionsRes.data || [],
    });
  } catch (error) {
    console.error('admin_overview_failed', error?.message || 'unknown');
    sendJson(res, 500, { error: 'Unable to load admin overview' });
  }
}
