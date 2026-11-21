import { Resend } from 'resend';
import { getAppBaseUrl, getEnv, isEmailSendEnabled } from './env.js';

function getResend() {
  return new Resend(process.env.RESEND_API_KEY);
}

function fromAddress() {
  return getEnv('EXPERIENCES_FROM_EMAIL', 'Newcastle Digest Experiences <onboarding@resend.dev>');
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

  const html = `
    <p>Hi ${escapeHtml(firstName)},</p>
    <p>${
      isUpdate
        ? 'We received a request to update the experiences you are interested in.'
        : 'Thanks for joining Newcastle Digest Experiences. Please confirm your email to finish signing up.'
    }</p>
    <p><a href="${confirmUrl}">Confirm and continue</a></p>
    <p>This link expires in 24 hours. If you did not request this, you can ignore this email.</p>
    <p>— Newcastle Digest Experiences</p>
  `;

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

export async function sendManageInterestsEmail({ email, firstName, token }) {
  const baseUrl = getAppBaseUrl();
  const managePath = `/manage-interests?token=${encodeURIComponent(token)}`;
  const manageUrl = `${baseUrl}${managePath}`;

  const html = `
    <p>Hi ${escapeHtml(firstName)},</p>
    <p>Use the secure link below to review or change the Newcastle Digest Experiences you are interested in.</p>
    <p><a href="${manageUrl}">Manage your interests</a></p>
    <p>This link expires in 24 hours.</p>
    <p>— Newcastle Digest Experiences</p>
  `;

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
    html: `
      <p>New partner enquiry from ${escapeHtml(name)} (${escapeHtml(email)}).</p>
      <p>Organisation: ${escapeHtml(organisation || '—')}</p>
      <p>Type: ${escapeHtml(collaborationType)}</p>
      <p>Review in the Experiences admin.</p>
    `,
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
