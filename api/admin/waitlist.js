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
    const format = typeof req.query?.format === 'string' ? req.query.format : 'json';
    const ideaId = typeof req.query?.ideaId === 'string' ? req.query.ideaId : null;

    let query = supabase
      .from('subscribers')
      .select(
        'id, first_name, email, marketing_consent, consent_at, email_verified_at, created_at, subscriber_interests(idea_id, experience_ideas(slug, name))'
      )
      .not('email_verified_at', 'is', null)
      .order('created_at', { ascending: false });

    const { data, error } = await query;
    if (error) throw error;

    let rows = data || [];
    if (ideaId) {
      rows = rows.filter((row) =>
        (row.subscriber_interests || []).some((interest) => interest.idea_id === ideaId)
      );
    }

    if (format === 'csv') {
      const header = [
        'first_name',
        'email',
        'interests',
        'marketing_consent',
        'consent_at',
        'email_verified_at',
        'created_at',
      ];
      const lines = [header.join(',')];
      for (const row of rows) {
        const interests = (row.subscriber_interests || [])
          .map((item) => item.experience_ideas?.name || item.experience_ideas?.slug || item.idea_id)
          .join('|');
        lines.push(
          [
            csvEscape(row.first_name),
            csvEscape(row.email),
            csvEscape(interests),
            csvEscape(row.marketing_consent === true ? 'true' : 'false'),
            csvEscape(row.consent_at || ''),
            csvEscape(row.email_verified_at || ''),
            csvEscape(row.created_at || ''),
          ].join(',')
        );
      }
      res.statusCode = 200;
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="experiences-waitlist.csv"');
      res.setHeader('Cache-Control', 'no-store');
      res.end(lines.join('\n'));
      return;
    }

    sendJson(res, 200, { subscribers: rows });
  } catch (error) {
    console.error('admin_waitlist_failed', error?.message || 'unknown');
    sendJson(res, 500, { error: 'Unable to load waitlist' });
  }
}

function csvEscape(value) {
  const str = String(value ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
