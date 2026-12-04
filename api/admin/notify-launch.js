import { requireAdmin } from '../_lib/adminAuth.js';
import { createServiceClient } from '../_lib/supabase.js';
import { sendExperienceLaunchEmail } from '../_lib/email.js';
import { getAppBaseUrl, isEmailSendEnabled } from '../_lib/env.js';
import {
  corsHeaders,
  methodNotAllowed,
  readJsonBody,
  sendJson,
} from '../_lib/http.js';
import { z } from 'zod';

const previewSchema = z.object({
  experienceId: z.string().uuid(),
  subject: z.string().trim().min(4).max(160).optional(),
});

const sendSchema = previewSchema.extend({
  confirmSend: z.literal(true),
  notificationId: z.string().uuid().optional(),
});

async function loadEligibleRecipients(supabase, ideaId) {
  if (!ideaId) return [];

  const { data, error } = await supabase
    .from('subscriber_interests')
    .select(
      'subscriber_id, subscribers!inner(id, email, first_name, marketing_consent, email_verified_at)'
    )
    .eq('idea_id', ideaId);

  if (error) throw error;

  const seen = new Set();
  const recipients = [];
  for (const row of data || []) {
    const sub = row.subscribers;
    if (!sub?.email_verified_at || !sub.marketing_consent) continue;
    const email = String(sub.email).toLowerCase();
    if (seen.has(email)) continue;
    seen.add(email);
    recipients.push({
      subscriber_id: sub.id,
      email,
      first_name: sub.first_name,
    });
  }
  return recipients;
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
    const body = await readJsonBody(req);

    if (req.method === 'POST' && body?.action === 'preview') {
      const parsed = previewSchema.safeParse(body);
      if (!parsed.success) {
        sendJson(res, 400, { error: 'Invalid preview payload' });
        return;
      }

      const { data: experience, error } = await supabase
        .from('confirmed_experiences')
        .select('id, slug, title, starts_at, venue, booking_url, status, idea_id, is_published')
        .eq('id', parsed.data.experienceId)
        .single();
      if (error) throw error;

      const recipients = await loadEligibleRecipients(supabase, experience.idea_id);
      const subject =
        parsed.data.subject || `${experience.title} is open for booking`;

      const { data: prior } = await supabase
        .from('experience_launch_notifications')
        .select('id, status, sent_at, recipient_count')
        .eq('experience_id', experience.id)
        .eq('status', 'sent')
        .maybeSingle();

      sendJson(res, 200, {
        experience,
        subject,
        recipientCount: recipients.length,
        emailSendEnabled: isEmailSendEnabled(),
        alreadySent: Boolean(prior),
        priorNotification: prior || null,
        // Preview emails only — never the full list in the response body by default.
        sampleRecipients: recipients.slice(0, 3).map((r) => ({
          firstName: r.first_name,
          emailMasked: r.email.replace(/(.{2}).+(@.+)/, '$1***$2'),
        })),
      });
      return;
    }

    if (req.method === 'POST' && body?.action === 'export') {
      const parsed = previewSchema.safeParse(body);
      if (!parsed.success) {
        sendJson(res, 400, { error: 'Invalid export payload' });
        return;
      }
      const { data: experience, error } = await supabase
        .from('confirmed_experiences')
        .select('id, title, idea_id')
        .eq('id', parsed.data.experienceId)
        .single();
      if (error) throw error;
      const recipients = await loadEligibleRecipients(supabase, experience.idea_id);
      const csv = [
        'email,first_name',
        ...recipients.map((r) => `${r.email},${JSON.stringify(r.first_name)}`),
      ].join('\n');
      res.statusCode = 200;
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="launch-recipients-${experience.id}.csv"`
      );
      res.end(csv);
      return;
    }

    if (req.method === 'POST' && body?.action === 'send') {
      const parsed = sendSchema.safeParse(body);
      if (!parsed.success) {
        sendJson(res, 400, { error: 'Invalid send payload — confirmSend must be true' });
        return;
      }

      const { data: experience, error } = await supabase
        .from('confirmed_experiences')
        .select('id, slug, title, starts_at, venue, booking_url, status, idea_id, is_published')
        .eq('id', parsed.data.experienceId)
        .single();
      if (error) throw error;

      if (!experience.is_published || !['bookable', 'announced'].includes(experience.status)) {
        sendJson(res, 400, {
          error: 'Experience must be published and bookable before launch emails.',
        });
        return;
      }

      const { data: prior } = await supabase
        .from('experience_launch_notifications')
        .select('id')
        .eq('experience_id', experience.id)
        .eq('status', 'sent')
        .maybeSingle();
      if (prior) {
        sendJson(res, 409, { error: 'Launch notification already sent for this experience.' });
        return;
      }

      const recipients = await loadEligibleRecipients(supabase, experience.idea_id);
      const subject =
        parsed.data.subject || `${experience.title} is open for booking`;
      const experienceUrl = `${getAppBaseUrl()}/experiences/${experience.slug}`;
      const startsLabel = experience.starts_at
        ? new Date(experience.starts_at).toLocaleString('en-AU', {
            timeZone: 'Australia/Sydney',
            weekday: 'short',
            day: 'numeric',
            month: 'long',
            hour: 'numeric',
            minute: '2-digit',
          })
        : null;

      const { data: notification, error: insertError } = await supabase
        .from('experience_launch_notifications')
        .insert({
          experience_id: experience.id,
          idea_id: experience.idea_id,
          subject,
          preview_text: subject,
          body_html: `<p>${experience.title}</p>`,
          recipient_count: recipients.length,
          approved_by: auth.user?.id || null,
          approved_at: new Date().toISOString(),
          status: 'sending',
        })
        .select('*')
        .single();
      if (insertError) throw insertError;

      if (!isEmailSendEnabled()) {
        await supabase
          .from('experience_launch_notifications')
          .update({ status: 'cancelled' })
          .eq('id', notification.id);
        sendJson(res, 200, {
          ok: false,
          sent: 0,
          message:
            'Email sending is disabled (EXPERIENCES_SEND_EMAILS). Use recipient export for a manual send.',
          notificationId: notification.id,
          recipientCount: recipients.length,
        });
        return;
      }

      let sent = 0;
      for (const recipient of recipients) {
        await sendExperienceLaunchEmail({
          email: recipient.email,
          firstName: recipient.first_name,
          experienceTitle: experience.title,
          experienceUrl,
          startsLabel,
          venue: experience.venue,
          subject,
        });
        await supabase.from('experience_launch_notification_recipients').insert({
          notification_id: notification.id,
          subscriber_id: recipient.subscriber_id,
          email: recipient.email,
          sent_at: new Date().toISOString(),
        });
        sent += 1;
      }

      await supabase
        .from('experience_launch_notifications')
        .update({
          status: 'sent',
          sent_at: new Date().toISOString(),
          recipient_count: sent,
        })
        .eq('id', notification.id);

      sendJson(res, 200, {
        ok: true,
        sent,
        notificationId: notification.id,
        message: `Sent ${sent} launch notifications.`,
      });
      return;
    }

    methodNotAllowed(res, ['POST']);
  } catch (error) {
    console.error('admin_notify_launch_failed', error?.message || 'unknown');
    sendJson(res, 500, { error: 'Unable to process launch notification' });
  }
}
