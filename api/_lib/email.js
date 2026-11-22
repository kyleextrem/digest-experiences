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

function emailShell({ preview, heading, bodyHtml }) {
  const brand = 'Newcastle Digest Experiences';
  return `<!DOCTYPE html>
<html lang="en-AU">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(heading)}</title>
</head>
<body style="margin:0;padding:0;background:#f4f1ea;color:#1a1a1a;font-family:Georgia,'Times New Roman',serif;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preview)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f1ea;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border:1px solid #e4ddd0;">
          <tr>
            <td style="padding:28px 28px 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#6b655c;">
              ${escapeHtml(brand)}
            </td>
          </tr>
          <tr>
            <td style="padding:8px 28px 0;font-size:28px;line-height:1.2;color:#1a1a1a;">
              ${escapeHtml(heading)}
            </td>
          </tr>
          <tr>
            <td style="padding:20px 28px 28px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:16px;line-height:1.6;color:#3f3a34;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:0 28px 28px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:13px;line-height:1.5;color:#6b655c;border-top:1px solid #eee8dc;">
              <p style="margin:20px 0 0;">This is for Newcastle Digest Experiences updates only — separate from the main Digest newsletter and Dinner Club booking list.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function ctaButton(url, label) {
  return `<p style="margin:28px 0;">
  <a href="${escapeHtml(url)}" style="display:inline-block;background:#0f766e;color:#ffffff;text-decoration:none;padding:14px 22px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:14px;font-weight:600;letter-spacing:0.02em;">
    ${escapeHtml(label)}
  </a>
</p>
<p style="margin:0;font-size:13px;color:#6b655c;">If the button does not work, copy and paste this link:<br />
<a href="${escapeHtml(url)}" style="color:#0f766e;word-break:break-all;">${escapeHtml(url)}</a></p>`;
}

/**
 * Sends confirmation/update emails when EXPERIENCES_SEND_EMAILS=true.
 * Never logs raw tokens. Returns { sent, confirmPath } for safe local testing.
 */
export async function sendRegistrationEmail({ email, firstName, token, intent }) {
  const baseUrl = getAppBaseUrl();
  const confirmPath = `/confirm-interest?token=${encodeURIComponent(token)}`;
  const confirmUrl = `${baseUrl}${confirmPath}`;

  const isUpdate = intent === 'update_interests';
  const subject = isUpdate
    ? 'Confirm your Newcastle Digest Experiences interests'
    : 'Confirm your Newcastle Digest Experiences signup';

  const heading = isUpdate ? 'Confirm your interest update' : 'Confirm your email';
  const intro = isUpdate
    ? 'We received a request to update the experiences you are interested in.'
    : 'Thanks for joining Newcastle Digest Experiences. Confirm your email to finish signing up.';

  const html = emailShell({
    preview: subject,
    heading,
    bodyHtml: `
      <p style="margin:0 0 16px;">Hi ${escapeHtml(firstName)},</p>
      <p style="margin:0 0 16px;">${intro}</p>
      <p style="margin:0 0 16px;">This registers your interest only — it is not a ticket booking.</p>
      ${ctaButton(confirmUrl, isUpdate ? 'Confirm interest update' : 'Confirm email')}
      <p style="margin:24px 0 0;font-size:13px;color:#6b655c;">This link expires in 24 hours and can only be used once. If you did not request this, you can ignore this email.</p>
    `,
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

export async function sendRegistrationConfirmedEmail({
  email,
  firstName,
  interestCount,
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
    : 'You are on the Newcastle Digest Experiences list';

  const interestLine =
    interestCount > 0
      ? `We have saved ${interestCount} activit${interestCount === 1 ? 'y' : 'ies'} against your email.`
      : 'You are on the general Experiences waitlist. You can add activity interests any time.';

  const manageBlock = manageUrl
    ? `
      <p style="margin:16px 0;">Need to change what you are interested in?</p>
      ${ctaButton(manageUrl, 'Manage your interests')}
      <p style="margin:16px 0 0;font-size:13px;color:#6b655c;">This manage link expires in 24 hours and works once.</p>
    `
    : `<p style="margin:16px 0 0;">To update preferences later, register again with the same email and we will send a fresh confirmation link.</p>`;

  const html = emailShell({
    preview: subject,
    heading: isUpdate ? 'Interests updated' : 'You are confirmed',
    bodyHtml: `
      <p style="margin:0 0 16px;">Hi ${escapeHtml(firstName)},</p>
      <p style="margin:0 0 16px;">${
        isUpdate
          ? 'Your Newcastle Digest Experiences interests are now up to date.'
          : 'Thanks — your email is confirmed and you are on the Experiences updates list.'
      }</p>
      <p style="margin:0 0 16px;">${interestLine}</p>
      <p style="margin:0 0 16px;">We will only email you about Experiences you may care about. This is not a ticket purchase.</p>
      ${manageBlock}
    `,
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

export async function sendManageInterestsEmail({ email, firstName, token }) {
  const baseUrl = getAppBaseUrl();
  const managePath = `/manage-interests?token=${encodeURIComponent(token)}`;
  const manageUrl = `${baseUrl}${managePath}`;

  const html = emailShell({
    preview: 'Manage your Newcastle Digest Experiences interests',
    heading: 'Manage your interests',
    bodyHtml: `
      <p style="margin:0 0 16px;">Hi ${escapeHtml(firstName)},</p>
      <p style="margin:0 0 16px;">Use the secure link below to review or change the Newcastle Digest Experiences you are interested in.</p>
      ${ctaButton(manageUrl, 'Manage your interests')}
      <p style="margin:24px 0 0;font-size:13px;color:#6b655c;">This link expires in 24 hours and can only be used once.</p>
    `,
  });

  if (!isEmailSendEnabled()) {
    return { sent: false, managePath };
  }

  await getResend().emails.send({
    from: fromAddress(),
    to: email,
    subject: 'Manage your Newcastle Digest Experiences interests',
    html,
  });

  return { sent: true, managePath: null };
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
    html: emailShell({
      preview: `Partner enquiry from ${name}`,
      heading: 'New partner enquiry',
      bodyHtml: `
        <p style="margin:0 0 12px;">From ${escapeHtml(name)} (${escapeHtml(email)}).</p>
        <p style="margin:0 0 12px;">Organisation: ${escapeHtml(organisation || '—')}</p>
        <p style="margin:0;">Type: ${escapeHtml(collaborationType)}</p>
      `,
    }),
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
