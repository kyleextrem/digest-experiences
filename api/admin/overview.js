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
    const nowIso = new Date().toISOString();

    const [
      subscribersRes,
      pendingRes,
      interestStatsRes,
      interestsRes,
      recentSubscribersRes,
      partnerRes,
      suggestionsRes,
      allVerifiedRes,
    ] = await Promise.all([
      supabase
        .from('subscribers')
        .select('id', { count: 'exact', head: true })
        .not('email_verified_at', 'is', null),
      supabase
        .from('registration_requests')
        .select('id', { count: 'exact', head: true })
        .is('consumed_at', null)
        .gt('expires_at', nowIso),
      supabase.from('idea_interest_stats').select('idea_id, slug, name, status, interest_count'),
      supabase
        .from('subscriber_interests')
        .select('subscriber_id, idea_id, subscribers!inner(email_verified_at)')
        .not('subscribers.email_verified_at', 'is', null),
      supabase
        .from('subscribers')
        .select('id, first_name, email, created_at, email_verified_at, marketing_consent')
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
      supabase
        .from('subscribers')
        .select('id, subscriber_interests(idea_id)')
        .not('email_verified_at', 'is', null),
    ]);

    if (subscribersRes.error) throw subscribersRes.error;
    if (pendingRes.error) throw pendingRes.error;
    if (interestStatsRes.error) throw interestStatsRes.error;
    if (interestsRes.error) throw interestsRes.error;
    if (recentSubscribersRes.error) throw recentSubscribersRes.error;
    if (partnerRes.error) throw partnerRes.error;
    if (suggestionsRes.error) throw suggestionsRes.error;
    if (allVerifiedRes.error) throw allVerifiedRes.error;

    const interestByActivity = (interestStatsRes.data || []).sort(
      (a, b) => b.interest_count - a.interest_count
    );

    const generalWaitlistCount = (allVerifiedRes.data || []).filter(
      (row) => !row.subscriber_interests || row.subscriber_interests.length === 0
    ).length;

    sendJson(res, 200, {
      totalSubscribers: subscribersRes.count || 0,
      pendingConfirmations: pendingRes.count || 0,
      totalConfirmedInterests: (interestsRes.data || []).length,
      generalWaitlistCount,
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
