import { Resend } from 'resend';
import { getAppBaseUrl, getEnv, isEmailSendEnabled } from './env.js';

function getResend() {
  return new Resend(process.env.RESEND_API_KEY);
}

function fromAddress() {
  return getEnv(
    'EXPERIENCES_FROM_EMAIL',
    'Newcastle Digest Experiences <onboarding@resend.dev>'
  );
}

function brandShell({ title, preview, bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:#F5F7F6;color:#14212B;font-family:Georgia,'Times New Roman',serif;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preview)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F5F7F6;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border:1px solid rgba(11,31,42,0.12);">
          <tr>
            <td style="padding:28px 28px 12px;font-family:Arial,Helvetica,sans-serif;">
              <p style="margin:0;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#5C6B73;font-weight:700;">Newcastle Digest</p>
              <p style="margin:6px 0 0;font-size:22px;line-height:1.2;color:#0B1F2A;font-family:Georgia,'Times New Roman',serif;">Experiences</p>
            </td>
          </tr>
          <tr>
            <td style="padding:8px 28px 28px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#14212B;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:18px 28px 28px;border-top:1px solid rgba(11,31,42,0.12);font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.5;color:#5C6B73;">
              <p style="margin:0;">This is about Newcastle Digest Experiences — dinners, clubs and activities — not the main Digest newsletter or Dinner Club booking.</p>
              <p style="margin:12px 0 0;">Questions? Reply to this email or write to events@newcastledigest.com.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function ctaButton(href, label) {
  return `<p style="margin:24px 0;">
  <a href="${href}" style="display:inline-block;background:#1A6B63;color:#ffffff;text-decoration:none;padding:12px 18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:700;">${escapeHtml(label)}</a>
</p>`;
}

/**
 * Email confirmation after register. Sends only when EXPERIENCES_SEND_EMAILS=true.
 * Never logs raw tokens. Returns { sent, confirmPath } for local testing.
 */
export async function sendRegistrationEmail({ email, firstName, token, intent }) {
  const baseUrl = getAppBaseUrl();
  const confirmPath = `/confirm-interest?token=${encodeURIComponent(token)}`;
  const confirmUrl = `${baseUrl}${confirmPath}`;
  const isUpdate = intent === 'update_interests';

  const subject = isUpdate
    ? 'Confirm your Experiences interest update'
    : 'Confirm your Newcastle Digest Experiences signup';

  const bodyHtml = `
    <p style="margin:0 0 12px;">Hi ${escapeHtml(firstName)},</p>
    <p style="margin:0 0 12px;">${
      isUpdate
        ? 'We got a request to update which Experiences you are interested in.'
        : 'Thanks for joining the Newcastle Digest Experiences list.'
    }</p>
    <p style="margin:0 0 12px;">Please confirm your email to finish. This is interest registration only — it does not book a ticket.</p>
    ${ctaButton(confirmUrl, isUpdate ? 'Confirm update' : 'Confirm signup')}
    <p style="margin:0;font-size:14px;color:#5C6B73;">This link expires in 24 hours. If you did not request this, you can ignore the email.</p>
  `;

  const html = brandShell({
    title: subject,
    preview: subject,
    bodyHtml,
  });

  if (!isEmailSendEnabled()) {
    return { sent: false, confirmPath };
  }

  await getResend().emails.send({
    from: fromAddress(),
    to: email,
    subject,
    html,
  });

  return { sent: true, confirmPath: null };
}

/**
 * Post-confirm acknowledgement, including the manage-interests link.
 */
export async function sendRegistrationConfirmedEmail({
  email,
  firstName,
  interestCount = 0,
  intent,
  manageToken,
}) {
  const baseUrl = getAppBaseUrl();
  const managePath = manageToken
    ? `/manage-interests?token=${encodeURIComponent(manageToken)}`
    : null;
  const manageUrl = managePath ? `${baseUrl}${managePath}` : null;
  const isUpdate = intent === 'update_interests';

  const subject = isUpdate
    ? 'Your Experiences interests are updated'
    : 'You are on the Experiences list';

  const interestLine =
    interestCount > 0
      ? `We have saved ${interestCount} ${interestCount === 1 ? 'interest' : 'interests'}.`
      : 'You are on the general Experiences waitlist — no specific activities selected yet.';

  const manageBlock = manageUrl
    ? `${ctaButton(manageUrl, 'Manage your interests')}
       <p style="margin:0;font-size:14px;color:#5C6B73;">That manage link expires in 24 hours and can only be used once.</p>`
    : '';

  const bodyHtml = `
    <p style="margin:0 0 12px;">Hi ${escapeHtml(firstName)},</p>
    <p style="margin:0 0 12px;">${
      isUpdate ? 'Your interests are updated.' : 'You are confirmed on the Newcastle Digest Experiences list.'
    }</p>
    <p style="margin:0 0 12px;">${escapeHtml(interestLine)}</p>
    <p style="margin:0 0 12px;">We will email when something you care about is moving forward. This is not a ticket booking.</p>
    ${manageBlock}
  `;

  const html = brandShell({
    title: subject,
    preview: subject,
    bodyHtml,
  });

  if (!isEmailSendEnabled()) {
    return { sent: false, managePath };
  }

  await getResend().emails.send({
    from: fromAddress(),
    to: email,
    subject,
    html,
  });

  return { sent: true, managePath: null };
}

/** @deprecated Prefer sendRegistrationConfirmedEmail which includes the manage link. */
export async function sendManageInterestsEmail({ email, firstName, token }) {
  return sendRegistrationConfirmedEmail({
    email,
    firstName,
    interestCount: 0,
    intent: 'update_interests',
    manageToken: token,
  });
}

export async function notifyPartnerEnquiry({ name, email, organisation, collaborationType }) {
  const to = getEnv('EXPERIENCES_NOTIFY_EMAIL', 'events@newcastledigest.com');
  if (!isEmailSendEnabled()) {
    return { sent: false };
  }

  await getResend().emails.send({
    from: fromAddress(),
    to,
    subject: `Partner enquiry: ${collaborationType}`,
    html: brandShell({
      title: 'Partner enquiry',
      preview: `New partner enquiry from ${name}`,
      bodyHtml: `
        <p style="margin:0 0 12px;">New partner enquiry from ${escapeHtml(name)} (${escapeHtml(email)}).</p>
        <p style="margin:0 0 12px;">Organisation: ${escapeHtml(organisation || '—')}</p>
        <p style="margin:0;">Type: ${escapeHtml(collaborationType)}</p>
      `,
    }),
  });

  return { sent: true };
}

/**
 * Experience launch notification. Requires EXPERIENCES_SEND_EMAILS=true and
 * an explicit admin approve+send flow. Never treat a booking click as a sale.
 */
export async function sendExperienceLaunchEmail({
  email,
  firstName,
  experienceTitle,
  experienceUrl,
  startsLabel,
  venue,
  subject,
}) {
  const resolvedSubject =
    subject || `${experienceTitle} is open for booking`;

  const bodyHtml = `
    <p style="margin:0 0 12px;">Hi ${escapeHtml(firstName)},</p>
    <p style="margin:0 0 12px;">A Newcastle Digest Experience you expressed interest in is now bookable.</p>
    <p style="margin:0 0 12px;"><strong>${escapeHtml(experienceTitle)}</strong></p>
    ${startsLabel ? `<p style="margin:0 0 8px;">When: ${escapeHtml(startsLabel)}</p>` : ''}
    ${venue ? `<p style="margin:0 0 12px;">Where: ${escapeHtml(venue)}</p>` : ''}
    <p style="margin:0 0 12px;">Tickets are sold through our external ticketing partner. This email is not a ticket.</p>
    ${ctaButton(experienceUrl, 'View experience')}
  `;

  const html = brandShell({
    title: resolvedSubject,
    preview: resolvedSubject,
    bodyHtml,
  });

  if (!isEmailSendEnabled()) {
    return { sent: false };
  }

  await getResend().emails.send({
    from: fromAddress(),
    to: email,
    subject: resolvedSubject,
    html,
  });

  return { sent: true };
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
