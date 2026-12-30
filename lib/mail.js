import nodemailer from 'nodemailer';
import { col, now } from './db';

const DEFAULT_FROM = process.env.MAIL_FROM || 'BM2 Sipware <support@bm2group.in>';
const DEFAULT_ALERT_EMAIL = process.env.ALERT_EMAIL || 'amitmatth121@gmail.com';

const stripHtml = (html = '') =>
  String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h1|h2|h3|h4|li|tr)>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

const siteUrl = () => {
  const envUrl = process.env.SITE_URL;
  if (envUrl && !/localhost|127\.0\.0\.1/i.test(envUrl)) {
    return envUrl.replace(/\/$/, '');
  }
  return 'https://sipware.bm2group.in';
};

const emailLogoUrl = () => {
  if (process.env.EMAIL_LOGO_URL) return process.env.EMAIL_LOGO_URL.trim();
  return 'https://ik.imagekit.io/bm2sipware/favicon.png?updatedAt=1797226787503';
};

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const formatInr = (n) => '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');

let smtpTransporter = null;

function getSmtpTransporter() {
  if (smtpTransporter) return smtpTransporter;
  const user = process.env.SMTP_USER || process.env.GMAIL_USER;
  const pass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD;
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 0);

  if (!user || !pass) {
    if (host && port) {
      smtpTransporter = nodemailer.createTransport({
        host,
        port,
        secure: process.env.SMTP_SECURE === 'true' || port === 465,
      });
      return smtpTransporter;
    }
    return null;
  }

  if (host) {
    smtpTransporter = nodemailer.createTransport({
      host,
      port: port || 587,
      secure: process.env.SMTP_SECURE === 'true' || port === 465,
      auth: { user, pass },
    });
  } else {
    smtpTransporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });
  }
  return smtpTransporter;
}

async function sendViaResend({ from, to, subject, html, text }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || apiKey === 'demo') {
    return { ok: false, error: 'RESEND_API_KEY not configured' };
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to,
        subject,
        html,
        text,
        reply_to: 'support@bm2group.in',
        headers: {
          'Auto-Submitted': 'auto-generated',
          'X-Auto-Response-Suppress': 'All',
          'X-Entity-Ref-ID': 'bm2-' + Date.now(),
        },
      }),
    });
    let data = {};
    try {
      data = await res.json();
    } catch {
      data = {};
    }
    if (!res.ok) {
      return {
        ok: false,
        error: data?.message || data?.error || `Resend HTTP ${res.status}`,
      };
    }
    return { ok: true, id: data?.id || null, provider: 'resend' };
  } catch (err) {
    return { ok: false, error: err?.message || 'Resend network error' };
  }
}

async function sendViaNodemailer({ from, to, subject, html, text }) {
  const transporter = getSmtpTransporter();
  if (!transporter) {
    return { ok: false, error: 'Nodemailer SMTP credentials not configured' };
  }
  const smtpUser = process.env.SMTP_USER || process.env.GMAIL_USER;
  const mailFrom = process.env.SMTP_FROM || (smtpUser ? `BM2 Sipware <${smtpUser}>` : from);
  try {
    const info = await transporter.sendMail({
      from: mailFrom,
      to: Array.isArray(to) ? to.join(', ') : to,
      replyTo: 'support@bm2group.in',
      subject,
      html,
      text,
      headers: {
        'Auto-Submitted': 'auto-generated',
        'X-Auto-Response-Suppress': 'All',
        'X-Entity-Ref-ID': 'bm2-' + Date.now(),
        'X-Mailer': 'BM2-Sipware-Mailer',
      },
    });
    return { ok: true, id: info?.messageId || null, provider: 'nodemailer' };
  } catch (err) {
    return { ok: false, error: err?.message || 'Nodemailer SMTP send error' };
  }
}

async function logEmailAttempt(entry) {
  try {
    const logs = await col('emailLogs');
    await logs.insertOne({ ...entry, created_at: now() });
  } catch {}
}

export async function sendAdminAlert(subject, details, extra = {}) {
  const alertTo = DEFAULT_ALERT_EMAIL;
  const fullSubject = `[BM2 Sipware Alert] ${subject}`;
  const detailText = typeof details === 'string' ? details : JSON.stringify(details, null, 2);
  const extraText = Object.keys(extra || {}).length ? '\n\nContext:\n' + JSON.stringify(extra, null, 2) : '';
  const text = `${subject}\n\n${detailText}${extraText}\n\nTimestamp: ${now()}`;
  const bodyHtml = `
    <div style="background:#fff8f8;border:1px solid #fecaca;border-radius:14px;padding:20px;color:#1e293b;margin-bottom:16px;">
      <p style="font-weight:700;margin:0 0 10px;color:#b91c1c;font-size:16px;">System Notification &amp; Alert</p>
      <pre style="white-space:pre-wrap;background:#fff;padding:14px;border-radius:10px;border:1px solid #e2e8f0;font-size:13px;color:#0f172a;font-family:Consolas,Monaco,monospace;">${escapeHtml(detailText + extraText)}</pre>
      <p style="font-size:12px;color:#64748b;margin-top:12px;margin-bottom:0;">Time: ${escapeHtml(now())}</p>
    </div>
  `;
  const html = wrapTemplate(subject, bodyHtml, 'Admin Alert & Notification', 'This is an automated administrative notification from BM2 Sipware backend.');

  let res = await sendViaNodemailer({ from: DEFAULT_FROM, to: alertTo, subject: fullSubject, html, text });
  if (!res.ok && !extra?._skipResend) {
    res = await sendViaResend({ from: DEFAULT_FROM, to: alertTo, subject: fullSubject, html, text });
  }
  return res;
}

async function getEmailProviderPreference() {
  try {
    const c = await col('globalConfigs');
    const cfg = await c.findOne({}, { projection: { email_provider: 1 } });
    return String(cfg?.email_provider || 'resend').toLowerCase();
  } catch {
    return 'resend';
  }
}

export async function sendMail(to, subject, html, options = {}) {
  const recipient = String(to || '').trim();
  const text = options.text || stripHtml(html);

  if (process.env.DISABLE_EMAILS === 'true') {
    return { ok: true, skipped: true, provider: 'disabled' };
  }

  if (!recipient) {
    return { ok: false, provider: 'none', error: 'Missing recipient email address' };
  }

  const from = options.from || DEFAULT_FROM;
  const providerPref = await getEmailProviderPreference();

  let primaryRes = { ok: false, error: 'Not attempted' };
  let secondaryRes = { ok: false, error: 'Not attempted' };
  let primaryName = 'resend';
  let secondaryName = 'nodemailer';

  if (providerPref === 'nodemailer') {
    primaryName = 'nodemailer';
    secondaryName = 'resend';
    primaryRes = await sendViaNodemailer({ from, to: recipient, subject, html, text });
    if (!primaryRes.ok) {
      secondaryRes = await sendViaResend({ from, to: recipient, subject, html, text });
    }
  } else {
    primaryName = 'resend';
    secondaryName = 'nodemailer';
    primaryRes = await sendViaResend({ from, to: recipient, subject, html, text });
    if (!primaryRes.ok) {
      secondaryRes = await sendViaNodemailer({ from, to: recipient, subject, html, text });
      if (!options._isAlert) {
        sendAdminAlert(
          `Primary Email Failed (${subject})`,
          `Primary provider (${primaryName}) failed to send email to ${recipient}.\nError: ${primaryRes.error}`,
          { recipient, subject, _skipResend: true }
        ).catch(() => {});
      }
    }
  }

  if (primaryRes.ok) {
    await logEmailAttempt({ to: recipient, subject, status: 'sent', provider: primaryName, message_id: primaryRes.id });
    return { ok: true, provider: primaryName, id: primaryRes.id, fallbackUsed: false };
  }

  if (secondaryRes.ok) {
    await logEmailAttempt({ to: recipient, subject, status: 'sent_fallback', provider: secondaryName, message_id: secondaryRes.id });
    return { ok: true, provider: secondaryName, id: secondaryRes.id, fallbackUsed: true };
  }

  const combinedError = `${primaryName}: ${primaryRes.error}; ${secondaryName}: ${secondaryRes.error}`;
  await logEmailAttempt({ to: recipient, subject, status: 'failed', provider: 'none', error: combinedError });
  return { ok: false, provider: 'none', error: combinedError };
}

/* ==================== Master Default Email Template ==================== */

const wrapTemplate = (title, bodyHtml, subtitle = 'A new era of gifting', footerNote = '') => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>${escapeHtml(title)} - BM2 Sipware</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;600;800&display=swap');
  :root{color-scheme:light only;}
  @media only screen and (max-width:480px){
    .px{padding-left:20px !important;padding-right:20px !important;}
    .h1{font-size:34px !important;}
    .btn a{display:block !important;}
    .btn{width:100% !important;}
  }
</style>
</head>
<body style="margin:0;padding:0;background-color:#f6f7f2;font-family:'Bricolage Grotesque',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">

<div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:#f6f7f2;">${escapeHtml(subtitle)}</div>

<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f6f7f2" style="background-color:#f6f7f2;">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;font-family:'Bricolage Grotesque','Segoe UI',Helvetica,Arial,sans-serif;">
  <tr><td style="padding:0 8px 20px;border-bottom:1px solid #e1e4dd;">
    <table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr>
      <td width="64" style="vertical-align:middle;">
        <a href="${siteUrl()}" target="_blank"><img src="${emailLogoUrl()}" alt="BM2 Sipware logo" width="64" height="64" style="display:block;width:64px;height:64px;border:0;border-radius:14px;"></a>
      </td>
      <td style="vertical-align:middle;padding-left:14px;">
        <div style="font-size:22px;font-weight:800;color:#17202b;">BM2 Sipware</div>
        <div style="font-size:14px;font-weight:600;color:#2a7a5c;margin-top:2px;">New Era of Gifting</div>
      </td>
    </tr></table>
  </td></tr>
  <tr><td style="padding:28px 8px 24px;">
    <h1 class="h1" style="margin:0 0 12px;font-size:44px;line-height:1.05;letter-spacing:-1px;font-weight:800;color:#17202b;font-family:'Bricolage Grotesque','Segoe UI',Helvetica,Arial,sans-serif;">${escapeHtml(title)}</h1>
    <p style="margin:0;font-size:16px;line-height:1.7;color:#66707c;">${escapeHtml(subtitle)}</p>
  </td></tr>
  <tr><td style="padding:0 8px;">
    ${bodyHtml}
  </td></tr>
  <tr><td style="padding:24px 8px 0;font-size:14px;line-height:1.7;color:#66707c;">
    ${footerNote || 'Have any questions or need help? Reply to this email or write to <a href="mailto:support@bm2group.in" style="color:#243b8f;font-weight:600;">support@bm2group.in</a>.'}
  </td></tr>
  <tr><td style="padding-top:24px;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td bgcolor="#17202b" style="background-color:#17202b;border-radius:20px;padding:24px 28px;font-size:13px;line-height:2.1;color:#aab3bf;">
      <a href="${siteUrl()}/shop" style="color:#ffffff;text-decoration:none;font-weight:600;margin-right:18px;">Shop</a>
      <a href="${siteUrl()}/custom-print" style="color:#ffffff;text-decoration:none;font-weight:600;margin-right:18px;">Custom</a>
      <a href="${siteUrl()}/account" style="color:#ffffff;text-decoration:none;font-weight:600;">My account</a><br>
      BM2 Sipware, BM2 Group, India<br>A new era of gifting.
    </td></tr></table>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

export const verificationMail = (code, purpose = 'signup') => {
  const isReset = purpose === 'reset';
  const title = isReset ? 'Reset Your Password' : 'Verify Your Email Address';
  const subtitle = isReset
    ? 'Use the 6-digit verification code below to reset your BM2 Sipware password.'
    : 'Use the 6-digit verification code below to verify your email address.';

  const codeStr = String(code || '').trim();

  const bodyHtml = `
    <div style="background:#fafbfd;border:1px solid #e6ebf5;border-radius:16px;padding:24px;text-align:center;margin:8px 0;">
      <div style="font-size:13px;font-weight:700;color:#64748b;margin-bottom:12px;text-transform:uppercase;letter-spacing:0.05em;">Your Verification Code</div>
      <div style="display:inline-block;background:#f4f7ff;border:1.5px dashed #3b5bdb;border-radius:12px;padding:12px 28px;text-align:center;margin:4px 0;">
        <span style="font-family:Consolas,Monaco,monospace,'Courier New';font-size:32px;font-weight:800;color:#243c8f;letter-spacing:0.3em;">${escapeHtml(codeStr)}</span>
      </div>
      <div style="font-size:12px;font-weight:600;color:#64748b;margin-top:12px;">
        Expires in 10 minutes &middot; Never share this code with anyone
      </div>
    </div>
    <p style="font-size:14px;color:#66707c;line-height:1.6;margin-top:16px;">Please contact our email support team at <a href="mailto:support@bm2group.in" style="color:#243b8f;font-weight:600;">support@bm2group.in</a> if you have any questions or concerns.</p>
  `;
  const html = wrapTemplate(title, bodyHtml, subtitle);
  const text = `${title}\n\n${subtitle}\n\nYour Verification Code: ${codeStr}\n(Expires in 10 minutes)\n\nBM2 Sipware · support@bm2group.in`;
  return { subject: isReset ? 'Password Reset Code - BM2 Sipware' : 'Your Email Verification Code - BM2 Sipware', html, text };
};

export const welcomeMail = (name) => {
  const safeName = escapeHtml(name || 'there');
  const title = `Welcome to BM2 Sipware, ${safeName}!`;
  const subtitle = 'Make every occasion special with meaningful gifts and memorable moments.';
  const bodyHtml = `
    <p style="font-size:15px;line-height:1.7;color:#334155;margin:0 0 24px;">
      <b>BM2 Sipware</b> brings you creative, vibrant designs that turn everyday products into meaningful gifts and memorable moments.
    </p>
    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
      <tr>
        <td align="center" bgcolor="#f59e0b" style="background-color:#f59e0b;border-radius:10px;">
          <a href="${siteUrl()}/shop" target="_blank" style="display:inline-block;padding:13px 26px;font-size:15px;font-weight:700;color:#1b317a;text-decoration:none;">Explore the Shop →</a>
        </td>
      </tr>
    </table>
  `;
  const html = wrapTemplate(title, bodyHtml, subtitle);
  const text = `Welcome to BM2 Sipware, ${name || 'there'}!\n\nMake every occasion special. Explore our collection at ${siteUrl()}/shop`;
  return { subject: 'Welcome to BM2 Sipware!', html, text };
};

export const orderMail = (o, orderUrlOverride) => {
  const orderLink = orderUrlOverride || `${siteUrl()}/order/${o.id}${o.access_token ? `?token=${o.access_token}` : ''}`;
  const title = `Order #${escapeHtml(o.number || '')} Confirmed!`;
  const subtitle = `Thanks, ${escapeHtml(o.name || 'there')}. We're carefully preparing your Sipware items.`;

  const itemsRows = (o.items || [])
    .map(
      (i) =>
        `<tr>
          <td style="padding:10px 14px;border-bottom:1px solid #e1e4dd;font-size:14px;color:#334155;">${escapeHtml(i.name)} × ${i.qty}</td>
          <td align="right" style="padding:10px 14px;border-bottom:1px solid #e1e4dd;font-weight:700;font-size:14px;color:#0f172a;">${formatInr((i.price || 0) * i.qty)}</td>
        </tr>`
    )
    .join('');

  const subtotalVal = o.subtotal || (o.items || []).reduce((acc, i) => acc + (i.price || 0) * (i.qty || 1), 0);
  const originalSubtotal = (o.items || []).reduce((acc, i) => acc + (Number(i.printed_price || i.original_price || i.price || 0)) * (i.qty || 1), 0);
  const totalItemSavings = Math.max(0, originalSubtotal - subtotalVal);
  const saleTitleStr = escapeHtml(o.sale_title || 'Christmas Special');

  const bodyHtml = `
    <p style="font-size:16px;line-height:1.7;color:#66707c;margin:0 0 20px;">Your order has been placed successfully and is being prepared with care.</p>
    <div style="font-size:16px;font-weight:800;color:#17202b;margin-bottom:12px;">Order summary</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border:1px solid #e1e4dd;border-radius:12px;border-collapse:separate;margin-bottom:24px;">
      <tr>
        <td style="padding:13px 18px;font-size:14px;color:#66707c;border-bottom:1px solid #e1e4dd;">Order number</td>
        <td align="right" style="padding:13px 18px;font-size:14px;font-weight:600;color:#17202b;border-bottom:1px solid #e1e4dd;">#${escapeHtml(o.number)}</td>
      </tr>
      <tr>
        <td style="padding:13px 18px;font-size:14px;color:#66707c;border-bottom:1px solid #e1e4dd;">Item Total (MRP)</td>
        <td align="right" style="padding:13px 18px;font-size:14px;font-weight:600;color:#17202b;border-bottom:1px solid #e1e4dd;">${formatInr(originalSubtotal)}</td>
      </tr>
      ${totalItemSavings > 0 ? `<tr><td style="padding:13px 18px;font-size:14px;color:#059669;border-bottom:1px solid #e1e4dd;">${saleTitleStr}</td><td align="right" style="padding:13px 18px;font-size:14px;color:#059669;border-bottom:1px solid #e1e4dd;">−${formatInr(totalItemSavings)}</td></tr>` : ''}
      ${itemsRows}
      ${o.discount > 0 ? `<tr><td style="padding:13px 18px;font-size:14px;color:#059669;border-bottom:1px solid #e1e4dd;">Discount${o.coupon ? ` (${escapeHtml(o.coupon)})` : ''}</td><td align="right" style="padding:13px 18px;font-size:14px;color:#059669;border-bottom:1px solid #e1e4dd;">−${formatInr(o.discount)}</td></tr>` : ''}
      ${o.prepaid_discount > 0 ? `<tr><td style="padding:13px 18px;font-size:14px;color:#059669;border-bottom:1px solid #e1e4dd;">Prepaid Discount</td><td align="right" style="padding:13px 18px;font-size:14px;color:#059669;border-bottom:1px solid #e1e4dd;">−${formatInr(o.prepaid_discount)}</td></tr>` : ''}
      ${(o.payment_mode === 'cod' || Number(o.cod_fee || 0) > 0) ? `<tr><td style="padding:13px 18px;font-size:14px;color:#d97706;border-bottom:1px solid #e1e4dd;">COD Convenience Charge</td><td align="right" style="padding:13px 18px;font-size:14px;font-weight:700;color:#d97706;border-bottom:1px solid #e1e4dd;">+${formatInr(o.cod_fee || 50)}</td></tr>` : ''}

      <tr>
        <td style="padding:13px 18px;font-size:14px;color:#66707c;border-bottom:1px solid #e1e4dd;">Delivery Fee</td>
        <td align="right" style="padding:13px 18px;font-size:14px;border-bottom:1px solid #e1e4dd;">${Number(o.delivery_fee || 0) === 0 ? `<s style="color:#94a3b8;margin-right:6px;">₹30</s><span style="color:#059669;font-weight:750;">FREE</span>` : formatInr(o.delivery_fee)}</td>
      </tr>
      <tr>
        <td style="padding:13px 18px;font-size:14px;color:#66707c;border-bottom:1px solid #e1e4dd;">Handling Charge</td>
        <td align="right" style="padding:13px 18px;font-size:14px;border-bottom:1px solid #e1e4dd;">${Number(o.handling_fee || 0) === 0 ? `<s style="color:#94a3b8;margin-right:6px;">₹20</s><span style="color:#059669;font-weight:750;">FREE</span>` : formatInr(o.handling_fee)}</td>
      </tr>
      <tr>
        <td bgcolor="#f6f7f2" style="padding:15px 18px;font-size:15px;font-weight:800;color:#17202b;background-color:#f6f7f2;border-radius:0 0 0 12px;">Total Amount (${o.payment_mode === 'cod' ? 'Pay on Delivery' : 'Paid Online'})</td>
        <td align="right" bgcolor="#f6f7f2" style="padding:15px 18px;font-size:17px;font-weight:800;color:#17202b;background-color:#f6f7f2;border-radius:0 0 12px 0;">${formatInr(o.total)}</td>
      </tr>
    </table>
    <table role="presentation" class="btn" cellspacing="0" cellpadding="0" border="0">
      <tr>
        <td align="center" bgcolor="#243b8f" style="background-color:#243b8f;border-radius:30px;">
          <a href="${orderLink}" target="_blank" style="display:inline-block;padding:15px 30px;font-size:15px;font-weight:800;color:#ffffff;text-decoration:none;">Track your order &rarr;</a>
        </td>
      </tr>
    </table>
  `;
  const footerNote = 'Something damaged, missing or not received? Reply to this email or write to <a href="mailto:support@bm2group.in" style="color:#243b8f;font-weight:600;">support@bm2group.in</a> with your order number.';
  const html = wrapTemplate(title, bodyHtml, subtitle, footerNote);
  const text = `Thanks, ${o.name}. Order #${o.number} is confirmed!\nTotal: ${formatInr(o.total)}\nTrack your order: ${orderLink}`;
  return { subject: `Order #${o.number} Confirmed - BM2 Sipware`, html, text };
};

export const paymentFailedMail = (o, reason = '') => {
  const orderLink = `${siteUrl()}/order/${o.id}${o.access_token ? `?token=${o.access_token}` : ''}`;
  const title = `Complete Payment for Order #${o.number}`;
  const subtitle = `Your payment of ${formatInr(o.total)} is pending.`;
  const bodyHtml = `
    <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 16px;">Hi ${escapeHtml(o.name)},</p>
    <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 16px;">Your payment for order <b>#${escapeHtml(o.number)}</b> (${formatInr(o.total)}) was not completed or the payment window was closed.</p>
    <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 20px;">Don&apos;t worry! Your order details have been saved. If any money was deducted, it will be automatically refunded by your bank within 5–7 business days.</p>
    <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 24px;">You can easily complete your payment anytime using the button below:</p>
    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
      <tr>
        <td align="center" bgcolor="#243b8f" style="background-color:#243b8f;border-radius:30px;">
          <a href="${orderLink}" target="_blank" style="display:inline-block;padding:15px 32px;font-size:15px;font-weight:800;color:#ffffff;text-decoration:none;">Complete Payment Now &rarr;</a>
        </td>
      </tr>
    </table>
  `;
  const html = wrapTemplate(title, bodyHtml, subtitle);
  const text = `Payment pending for Order #${o.number}.\nComplete your payment: ${orderLink}`;
  return { subject: `Action Required: Complete Payment for Order #${o.number} - BM2 Sipware`, html, text };
};

export const shippingUpdateMail = (o) => {
  const orderLink = `${siteUrl()}/order/${o.id}${o.access_token ? `?token=${o.access_token}` : ''}`;
  const title = `Order #${o.number} has shipped!`;
  const subtitle = `Great news, ${o.name}! Your order is on its way.`;
  const bodyHtml = `
    <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 24px;">Your BM2 Sipware order has been packed with care and handed over to our shipping partner.</p>
    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
      <tr>
        <td align="center" bgcolor="#f59e0b" style="background-color:#f59e0b;border-radius:10px;">
          <a href="${orderLink}" target="_blank" style="display:inline-block;padding:13px 26px;font-size:15px;font-weight:700;color:#1b317a;text-decoration:none;">View Order & Tracking →</a>
        </td>
      </tr>
    </table>
  `;
  const html = wrapTemplate(title, bodyHtml, subtitle);
  const text = `Your Order #${o.number} has shipped!\nView order and tracking: ${orderLink}`;
  return { subject: `Order #${o.number} shipped - BM2 Sipware`, html, text };
};

export const deliveryMail = (o) => {
  const orderLink = `${siteUrl()}/order/${o.id}${o.access_token ? `?token=${o.access_token}` : ''}`;
  const contactLink = `${siteUrl()}/contact`;
  const customerName = escapeHtml(o.name || 'there');
  const orderNumber = escapeHtml(o.number || '');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>Your order has been delivered! - BM2 Sipware</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;600;800&display=swap');
  :root{color-scheme:light only;}
  @media only screen and (max-width:480px){
    .px{padding-left:20px !important;padding-right:20px !important;}
    .h1{font-size:34px !important;}
    .btn-cell{display:block !important;width:100% !important;padding:0 0 12px !important;}
  }
</style>
</head>
<body style="margin:0;padding:0;background-color:#f6f7f2;font-family:'Bricolage Grotesque',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">

<div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:#f6f7f2;">We hope your new drinkware brings a little joy to your everyday moments.</div>

<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f6f7f2" style="background-color:#f6f7f2;">
<tr><td align="center" style="padding:24px 12px;" class="px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;font-family:'Bricolage Grotesque','Segoe UI',Helvetica,Arial,sans-serif;">
  <tr><td style="padding:0 8px 20px;border-bottom:1px solid #e1e4dd;">
    <table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr>
      <td width="64" style="vertical-align:middle;">
        <a href="${siteUrl()}" target="_blank"><img src="${emailLogoUrl()}" alt="BM2 Sipware logo" width="64" height="64" style="display:block;width:64px;height:64px;border:0;border-radius:14px;"></a>
      </td>
      <td style="vertical-align:middle;padding-left:14px;">
        <div style="font-size:22px;font-weight:800;color:#17202b;">BM2 Sipware</div>
        <div style="font-size:14px;font-weight:600;color:#2a7a5c;margin-top:2px;">New Era of Gifting</div>
      </td>
    </tr></table>
  </td></tr>
  <tr><td style="padding:28px 8px 20px;">
    <h1 class="h1" style="margin:0 0 12px;font-size:44px;line-height:1.05;letter-spacing:-1px;font-weight:800;color:#17202b;font-family:'Bricolage Grotesque','Segoe UI',Helvetica,Arial,sans-serif;">Your order has been delivered!</h1>
    <p style="margin:0;font-size:16px;line-height:1.7;color:#66707c;">Hi ${customerName}! Your order <b>#${orderNumber}</b> has reached its destination. We hope your new drinkware brings a little joy to your everyday moments.</p>
  </td></tr>
  <tr><td style="padding:0 8px;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
      <tr>
        <td class="btn-cell" width="50%" style="width:50%;padding-right:6px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr>
            <td align="center" bgcolor="#243b8f" style="background-color:#243b8f;border:2px solid #243b8f;border-radius:30px;">
              <a href="${orderLink}" target="_blank" style="display:block;padding:14px 12px;font-size:15px;line-height:20px;font-weight:800;color:#ffffff;text-decoration:none;">View order details</a>
            </td>
          </tr></table>
        </td>
        <td class="btn-cell" width="50%" style="width:50%;padding-left:6px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr>
            <td align="center" bgcolor="#f6f7f2" style="background-color:#f6f7f2;border:2px solid #243b8f;border-radius:30px;">
              <a href="${contactLink}" target="_blank" style="display:block;padding:14px 12px;font-size:15px;line-height:20px;font-weight:800;color:#243b8f;text-decoration:none;">Contact support</a>
            </td>
          </tr></table>
        </td>
      </tr>
    </table>
  </td></tr>
  <tr><td style="padding:24px 8px 0;font-size:14px;line-height:1.7;color:#66707c;">
    Something damaged, missing or not received? Reply to this email or write to
    <a href="mailto:support@bm2group.in?subject=Order%20%23${orderNumber}" style="color:#243b8f;font-weight:600;">support@bm2group.in</a> with your order number.
  </td></tr>
  <tr><td style="padding-top:24px;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td bgcolor="#17202b" style="background-color:#17202b;border-radius:20px;padding:24px 28px;font-size:13px;line-height:2.1;color:#aab3bf;">
      <a href="${siteUrl()}/shop" style="color:#ffffff;text-decoration:none;font-weight:600;margin-right:18px;">Shop</a>
      <a href="${siteUrl()}/custom-print" style="color:#ffffff;text-decoration:none;font-weight:600;margin-right:18px;">Custom</a>
      <a href="${siteUrl()}/account" style="color:#ffffff;text-decoration:none;font-weight:600;">My account</a><br>
      BM2 Sipware, BM2 Group, India<br>You received this email because of order #${orderNumber}.
    </td></tr></table>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  const text = `Your order #${o.number} has been delivered!\nHi ${o.name || 'there'}! Your order #${o.number} has reached its destination. We hope your new drinkware brings a little joy to your everyday moments.\n\nView order details: ${orderLink}\nContact support: ${contactLink}\n\nSomething damaged or missing? Reply to support@bm2group.in`;
  return { subject: `Order #${o.number} delivered - BM2 Sipware`, html, text };
};

export const refundMail = (o, refundAmount) => {
  const amt = refundAmount ?? o.total;
  const orderLink = `${siteUrl()}/order/${o.id}${o.access_token ? `?token=${o.access_token}` : ''}`;
  const title = `Refund Initiated for Order #${o.number}`;
  const subtitle = `A refund of ${formatInr(amt)} has been initiated.`;
  const bodyHtml = `
    <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 16px;">Hi ${escapeHtml(o.name)}, a refund of <b>${formatInr(amt)}</b> has been initiated for your order <b>#${escapeHtml(o.number)}</b>.</p>
    <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 24px;">Depending on your bank or payment method, the amount typically reflects within 5–7 working days.</p>
    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
      <tr>
        <td align="center" bgcolor="#f59e0b" style="background-color:#f59e0b;border-radius:10px;">
          <a href="${orderLink}" target="_blank" style="display:inline-block;padding:13px 26px;font-size:15px;font-weight:700;color:#1b317a;text-decoration:none;">View Order Details →</a>
        </td>
      </tr>
    </table>
  `;
  const html = wrapTemplate(title, bodyHtml, subtitle);
  const text = `Refund of ${formatInr(amt)} initiated for Order #${o.number}. Details: ${orderLink}`;
  return { subject: `Refund processed for Order #${o.number} - BM2 Sipware`, html, text };
};

export const customPrintMail = (co) => {
  const accountLink = `${siteUrl()}/account?tab=custom-orders`;
  const title = 'Custom Print Request Received!';
  const subtitle = `Thank you for your custom request for ${co.product_type}.`;
  const bodyHtml = `
    <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 16px;">Hi ${escapeHtml(co.name)}, thank you for submitting your custom print request for <b>${escapeHtml(co.product_type)}</b> (Qty: ${co.quantity || 1}).</p>
    <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 16px;">Estimated Quote: <b>${formatInr(co.quoted_price)}</b></p>
    ${co.msg_note ? `<p style="background:#f8fafc;padding:14px;border-radius:10px;font-size:14px;color:#334155;border:1px solid #e2e8f0;margin-bottom:16px;"><b>Note:</b> ${escapeHtml(co.msg_note)}</p>` : ''}
    <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 24px;">Our design team will review your request and prepare design previews. We&apos;ll notify you by email as soon as they&apos;re ready.</p>
    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
      <tr>
        <td align="center" bgcolor="#f59e0b" style="background-color:#f59e0b;border-radius:10px;">
          <a href="${accountLink}" target="_blank" style="display:inline-block;padding:13px 26px;font-size:15px;font-weight:700;color:#1b317a;text-decoration:none;">View Custom Orders →</a>
        </td>
      </tr>
    </table>
  `;
  const html = wrapTemplate(title, bodyHtml, subtitle);
  const text = `Custom Print Request Received for ${co.product_type}.\nView status: ${accountLink}`;
  return { subject: 'Custom Print Request Received - BM2 Sipware', html, text };
};

export const proofsReadyMail = (order) => {
  const accountLink = `${siteUrl()}/account?tab=custom-orders`;
  const title = 'Your Design Previews Are Ready!';
  const subtitle = `We've prepared design proofs for your custom print request.`;
  const bodyHtml = `
    <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 16px;">Hi ${escapeHtml(order.name)},</p>
    <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 16px;">We've prepared design previews for your custom print request for <b>${escapeHtml(order.product_type)}</b>.</p>
    <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 24px;">Please log in to your account and visit the <b>Custom Orders</b> tab to review and approve your design.</p>
    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
      <tr>
        <td align="center" bgcolor="#f59e0b" style="background-color:#f59e0b;border-radius:10px;">
          <a href="${accountLink}" target="_blank" style="display:inline-block;padding:13px 26px;font-size:15px;font-weight:700;color:#1b317a;text-decoration:none;">Review &amp; Approve Design →</a>
        </td>
      </tr>
    </table>
  `;
  const html = wrapTemplate(title, bodyHtml, subtitle);
  const text = `Your Design Previews Are Ready!\nReview & approve at: ${accountLink}`;
  return { subject: 'Your Custom Design Previews Are Ready - BM2 Sipware', html, text };
};

export const processingMail = (order, qikinkOrderId) => {
  const orderRef = order.number || order.id || 'Order';
  const trackLink = order.id ? `${siteUrl()}/order/${order.id}` : `${siteUrl()}/account?tab=custom-orders`;
  const title = 'Order Processing & Printing! 🎨';
  const subtitle = `Your order #${orderRef} is confirmed and in production.`;
  const bodyHtml = `
    <p style="font-size:16px;line-height:1.7;color:#66707c;margin:0 0 16px;">Hi ${escapeHtml(order.name || order.customer?.name || 'Customer')},</p>
    <p style="font-size:16px;line-height:1.7;color:#66707c;margin:0 0 24px;">Great news! Your order <b>#${escapeHtml(orderRef)}</b> is now confirmed and actively processing in production. Your item is being prepared with care.</p>
    <table role="presentation" class="btn" cellspacing="0" cellpadding="0" border="0">
      <tr>
        <td align="center" bgcolor="#243b8f" style="background-color:#243b8f;border-radius:30px;">
          <a href="${trackLink}" target="_blank" style="display:inline-block;padding:15px 30px;font-size:15px;font-weight:800;color:#ffffff;text-decoration:none;">Track Your Order Status &rarr;</a>
        </td>
      </tr>
    </table>
  `;
  const html = wrapTemplate(title, bodyHtml, subtitle);
  const text = `Your Order #${orderRef} is Now Processing!\nTrack status: ${trackLink}`;
  return { subject: `Your Order #${orderRef} is Now Processing - BM2 Sipware`, html, text };
};

export const adminReplyMail = ({ name, message, imageUrl, customerRequest }) => {
  const title = 'Update Regarding Your Request';
  const subtitle = 'New message from BM2 Sipware Support Team.';
  const bodyHtml = `
    <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 16px;">Hi ${escapeHtml(name || 'Valued Customer')},</p>
    ${customerRequest ? `
      <div style="background:#f1f5f9;padding:14px 18px;border-radius:12px;border-left:4px solid #243c8f;margin:14px 0;font-size:0.9rem;color:#475569;">
        <b style="color:#1e293b;display:block;margin-bottom:4px;">Your Request:</b>
        &ldquo;${escapeHtml(customerRequest)}&rdquo;
      </div>
    ` : ''}
    <div style="background:#f8fafc;padding:20px;border-radius:14px;border:1px solid #e2e8f0;margin:16px 0;line-height:1.6;color:#334155;">
      ${escapeHtml(message).replace(/\n/g, '<br>')}
    </div>
    ${imageUrl ? `
      <div style="text-align:center;margin:20px 0;">
        <p style="font-size:0.84rem;font-weight:700;color:#475569;margin-bottom:8px;">Design Preview Attached:</p>
        <img src="${escapeHtml(imageUrl)}" alt="Design Preview" style="max-width:100%;max-height:280px;border-radius:12px;border:1px solid #e2e8f0;object-fit:contain;" />
      </div>
    ` : ''}
    <p style="margin-top:24px;font-size:0.9rem;color:#475569;">
      Best regards,<br>
      <strong style="color:#16202b;">BM2 Sipware Support Team</strong>
    </p>
  `;
  const html = wrapTemplate(title, bodyHtml, subtitle);
  const text = `Hi ${name || 'Valued Customer'},\n\n${message}\n\nBM2 Sipware Support Team`;
  return { html, text };
};

export const orderStatusUpdateMail = (order, newStatus) => {
  const orderRef = order.id || order.number || 'Order';
  const trackLink = order.id ? `${siteUrl()}/order/${order.id}` : `${siteUrl()}/account`;
  const statusDisplay = String(newStatus || order.status || 'Updated').toUpperCase();
  const title = `Order Status: ${statusDisplay}`;
  const subtitle = `Your order #${orderRef} status has been updated.`;
  const bodyHtml = `
    <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 16px;">Hi ${escapeHtml(order.name || order.customer?.name || 'Customer')},</p>
    <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 24px;">The status of your order <b>#${escapeHtml(orderRef)}</b> has been updated to: <b style="color:#243c8f;text-transform:uppercase;">${escapeHtml(newStatus)}</b>.</p>
    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
      <tr>
        <td align="center" bgcolor="#f59e0b" style="background-color:#f59e0b;border-radius:10px;">
          <a href="${trackLink}" target="_blank" style="display:inline-block;padding:13px 26px;font-size:15px;font-weight:700;color:#1b317a;text-decoration:none;">View Order Details →</a>
        </td>
      </tr>
    </table>
  `;
  const html = wrapTemplate(title, bodyHtml, subtitle);
  const text = `Order #${orderRef} status updated to ${newStatus}.\nTrack status: ${trackLink}`;
  return { subject: `Order #${orderRef} Status Update: ${statusDisplay} - BM2 Sipware`, html, text };
};

export const changesRequestedMail = (co) => {
  const accountLink = `${siteUrl()}/account?tab=custom-orders`;
  const title = 'Design Change Request Received';
  const subtitle = 'We have received your revision feedback.';
  const bodyHtml = `
    <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 16px;">Hi ${escapeHtml(co.name)},</p>
    <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 16px;">We have received your revision feedback for your custom print request (<b>${escapeHtml(co.product_type)}</b>):</p>
    <div style="background:#f8fafc;padding:16px;border-radius:12px;border:1px solid #e2e8f0;margin:16px 0;font-style:italic;color:#334155;">
      &ldquo;${escapeHtml(co.user_feedback || 'No specific notes provided')}&rdquo;
    </div>
    <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 24px;">Our design team will review your requested changes and update your design proofs shortly.</p>
    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
      <tr>
        <td align="center" bgcolor="#f59e0b" style="background-color:#f59e0b;border-radius:10px;">
          <a href="${accountLink}" target="_blank" style="display:inline-block;padding:13px 26px;font-size:15px;font-weight:700;color:#1b317a;text-decoration:none;">View Custom Orders →</a>
        </td>
      </tr>
    </table>
  `;
  const html = wrapTemplate(title, bodyHtml, subtitle);
  const text = `Design Change Request Received for ${co.product_type}.\nView status: ${accountLink}`;
  return { subject: 'Design Change Request Received - BM2 Sipware', html, text };
};

export const privateProductReadyMail = (order) => {
  const accountLink = `${siteUrl()}/account?tab=custom-orders`;
  const title = 'Your Custom Product is Live & Ready to Order! 🎨🛍️';
  const subtitle = `Your private custom ${order.product_type || 'product'} is now available in Your Private Shop.`;
  const bodyHtml = `
    <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 16px;">Hi ${escapeHtml(order.name || 'Customer')},</p>
    <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 16px;">Great news! Our design and production team has processed your approved design and created your <b>Private Custom Product</b> (<b>${escapeHtml(order.product_type || 'Drinkware')}</b>).</p>
    <div style="background:#f8fafc;padding:16px 20px;border-radius:14px;border:1px solid #e2e8f0;margin:16px 0;font-size:14px;color:#1e293b;line-height:1.6;">
      <b style="color:#243c8f;display:block;margin-bottom:4px;">📍 Navigation Path:</b>
      Go to <b>Account &rarr; Custom &rarr; Products</b> (under <b>&ldquo;Your Private Shop&rdquo;</b>).
    </div>
    <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 20px;">It is now active and ready for instant 1-click checkout!</p>
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-top:20px;margin-bottom:24px;">
      <tr>
        <td align="center" bgcolor="#f59e0b" style="background-color:#f59e0b;border-radius:10px;">
          <a href="${accountLink}" target="_blank" style="display:inline-block;padding:14px 28px;font-size:16px;font-weight:800;color:#1b317a;text-decoration:none;">🛒 Order Now in Your Account &rarr;</a>
        </td>
      </tr>
    </table>
  `;
  const html = wrapTemplate(title, bodyHtml, subtitle);
  const text = `Hi ${order.name},\nYour Custom Product is Live & Ready to Order!\nNavigation Path: Account -> Custom -> Products (under "Your Private Shop")\nOrder now at: ${accountLink}`;
  return { subject: 'Your Custom Product is Ready to Order! 🎨🛍️ - BM2 Sipware', html, text };
};
