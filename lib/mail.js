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
  } catch {
    // Do not throw if DB logging fails
  }
}

/**
 * Notify website owner (amitmatth121@gmail.com) via Nodemailer (or Resend fallback)
 * whenever Resend fails or a critical website error occurs.
 */
export async function sendAdminAlert(subject, details, extra = {}) {
  const alertTo = DEFAULT_ALERT_EMAIL;
  const fullSubject = `[BM2 Sipware Alert] ${subject}`;
  const detailText =
    typeof details === 'string' ? details : JSON.stringify(details, null, 2);
  const extraText = Object.keys(extra || {}).length
    ? '\n\nContext:\n' + JSON.stringify(extra, null, 2)
    : '';
  const text = `${subject}\n\n${detailText}${extraText}\n\nTimestamp: ${now()}`;
  const html = `
    <div style="font-family:sans-serif;max-width:620px;margin:0 auto;padding:24px;background:#fff8f8;border:1px solid #fecaca;border-radius:12px;color:#1e293b;">
      <h2 style="margin-top:0;color:#b91c1c;">BM2 Sipware Website Alert</h2>
      <p style="font-weight:700;margin-bottom:12px;">${escapeHtml(subject)}</p>
      <pre style="white-space:pre-wrap;background:#fff;padding:14px;border-radius:8px;border:1px solid #e2e8f0;font-size:13px;">${escapeHtml(detailText + extraText)}</pre>
      <p style="font-size:12px;color:#64748b;margin-bottom:0;">Time: ${escapeHtml(now())}</p>
    </div>`;

  // Prefer Nodemailer for admin alerts (especially when Resend failed), fallback to Resend if SMTP isn't configured
  let res = await sendViaNodemailer({
    from: DEFAULT_FROM,
    to: alertTo,
    subject: fullSubject,
    html,
    text,
  });

  if (!res.ok && !extra?._skipResend) {
    res = await sendViaResend({
      from: DEFAULT_FROM,
      to: alertTo,
      subject: fullSubject,
      html,
      text,
    });
  }

  if (!res.ok) {
    console.error('[BM2 Alert Delivery Failed]', fullSubject, res.error);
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

/**
 * Send transactional email using the email provider set in Admin Global Configs
 * (Resend or Nodemailer), with automatic fallback to the other provider.
 */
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

      // Notify amitmatth121@gmail.com about the primary failure
      if (!options._isAlert) {
        sendAdminAlert(
          `Primary Email Failed (${subject})`,
          `Primary provider (${primaryName}) failed to send email to ${recipient}.\nError: ${primaryRes.error}\nFallback provider (${secondaryName}) status: ${secondaryRes.ok ? 'SENT' : 'FAILED (' + secondaryRes.error + ')'}`,
          { recipient, subject, _skipResend: true }
        ).catch(() => {});
      }
    }
  }

  if (primaryRes.ok) {
    await logEmailAttempt({
      to: recipient,
      subject,
      status: 'sent',
      provider: primaryName,
      message_id: primaryRes.id,
    });
    return {
      ok: true,
      provider: primaryName,
      id: primaryRes.id,
      fallbackUsed: false,
    };
  }

  if (secondaryRes.ok) {
    await logEmailAttempt({
      to: recipient,
      subject,
      status: 'sent_fallback',
      provider: secondaryName,
      primary_error: primaryRes.error,
      message_id: secondaryRes.id,
    });
    return {
      ok: true,
      provider: secondaryName,
      id: secondaryRes.id,
      fallbackUsed: true,
      primaryError: primaryRes.error,
    };
  }

  const combinedError = `${primaryName}: ${primaryRes.error}; ${secondaryName}: ${secondaryRes.error}`;
  console.error(`All email providers failed for "${subject}" to ${recipient}:`, combinedError);
  await logEmailAttempt({
    to: recipient,
    subject,
    status: 'failed',
    provider: 'none',
    error: combinedError,
  });

  return {
    ok: false,
    provider: 'none',
    error: combinedError,
  };
}

/* ==================== Email Templates (HTML + Plain Text) ==================== */

const wrapTemplate = (title, bodyHtml) => `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;max-width:580px;margin:0 auto;padding:16px 8px;background:#f4f6f2;color:#16202b;box-sizing:border-box;">
    <div style="background:#ffffff;border-radius:24px;overflow:hidden;border:1px solid #e2e6de;box-shadow:0 18px 45px rgba(22,32,43,0.08);max-width:100%;box-sizing:border-box;">
      <!-- Branded Header -->
      <div style="background:linear-gradient(135deg,#243c8f 0%,#172a6b 100%);padding:18px 20px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
          <tr>
            <td style="vertical-align:middle;width:48px;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td bgcolor="#ffffff" width="44" height="44" style="background-color:#ffffff; border-radius:50%; width:44px; height:44px; text-align:center; vertical-align:middle; overflow:hidden; box-shadow:0 4px 12px rgba(0,0,0,0.2);">
                    <a href="${siteUrl()}" target="_blank" style="display:block; width:44px; height:44px;">
                      <img src="${emailLogoUrl()}" alt="BM2 Sipware" width="44" height="44" style="display:block; width:44px; height:44px; border-radius:50%; object-fit:cover; border:0; outline:none;" />
                    </a>
                  </td>
                </tr>
              </table>
            </td>
            <td style="vertical-align:middle;padding-left:12px;">
              <a href="${siteUrl()}" target="_blank" style="text-decoration:none;">
                <div style="font-size:16px;font-weight:800;color:#ffffff;letter-spacing:-0.01em;line-height:1.2;">BM2 Sipware</div>
                <div style="font-size:10px;font-weight:700;color:#c7d7fe;letter-spacing:0.08em;text-transform:uppercase;margin-top:2px;">A NewEraOfGifting</div>
              </a>
            </td>
          </tr>
        </table>
      </div>

      <!-- Email Body -->
      <div style="padding:22px 18px 20px;box-sizing:border-box;">
        <h2 style="margin:0 0 12px;color:#16202b;font-size:20px;font-weight:800;letter-spacing:-0.02em;line-height:1.25;">${escapeHtml(title)}</h2>
        ${bodyHtml}
      </div>

      <!-- Branded Footer -->
      <div style="background:#f8f9f6;padding:18px 20px;border-top:1px solid #e5e7eb;box-sizing:border-box;">
        <div style="margin-bottom:10px;font-size:12px;font-weight:700;">
          <a href="${siteUrl()}/shop" style="color:#243c8f;text-decoration:none;margin-right:12px;">Shop Collection</a>
          <a href="${siteUrl()}/custom-print" style="color:#243c8f;text-decoration:none;margin-right:12px;">Custom Print</a>
          <a href="${siteUrl()}/account" style="color:#243c8f;text-decoration:none;">My Account</a>
        </div>
        <p style="font-size:12px;color:#64748b;line-height:1.6;margin:0;">
          Need help? Reply to this email or write to <a href="mailto:support@bm2group.in" style="color:#243c8f;font-weight:600;text-decoration:none;">support@bm2group.in</a>.<br/>
          <strong style="color:#16202b;">BM2 Sipware</strong> &middot; A NewEraOfGifting &middot; BM2 Group, India
        </p>
      </div>
    </div>
  </div>`;

export const verificationMail = (code, purpose = 'signup') => {
  const isReset = purpose === 'reset';
  const title = isReset ? 'Reset Your Password' : 'Verify Your Email Address';
  const desc = isReset
    ? 'Use the 6-digit verification code below to reset your BM2 Sipware password.'
    : 'Use the 6-digit verification code below to verify your email address for BM2 Sipware.';

  const codeStr = String(code || '').trim();

  const html = wrapTemplate(
    title,
    `<p style="line-height:1.65;color:#334155;font-size:14px;margin:0 0 16px;">${desc}</p>
     <div style="background:#fafbfd;border:1px solid #e6ebf5;border-radius:16px;padding:20px 16px;text-align:center;margin:16px 0;box-sizing:border-box;">
       <div style="display:inline-block;background:#f4f7ff;border:1.5px dashed #3b5bdb;border-radius:12px;padding:12px 24px;text-align:center;margin:4px 0 12px;user-select:all;-webkit-user-select:all;">
         <span style="font-family:Consolas,Monaco,monospace,'Courier New';font-size:28px;font-weight:800;color:#243c8f;letter-spacing:0.3em;display:inline-block;user-select:all;-webkit-user-select:all;">${escapeHtml(codeStr)}</span>
       </div>
       <div style="font-size:12px;font-weight:700;color:#64748b;letter-spacing:0.02em;">
         Expires in 10 minutes &middot; Never share this code with anyone
       </div>
     </div>
     <p style="font-size:13px;color:#64748b;line-height:1.6;margin:14px 0 0;">If you did not request this code, you can safely ignore this email.</p>`
  );
  const text = `${title}\n\n${desc}\n\nYour Verification Code: ${codeStr}\n(Expires in 10 minutes)\n\nIf you did not request this, please ignore this email.\n\nBM2 Sipware · A NewEraOfGifting\nsupport@bm2group.in`;
  return { subject: isReset ? 'Password Reset Code - BM2 Sipware' : 'Your Email Verification Code - BM2 Sipware', html, text };
};

export const welcomeMail = (name) => {
  const safeName = escapeHtml(name || 'there');
  const html = wrapTemplate(
    `Welcome to BM2 Sipware, ${safeName}!`,
    `<p style="line-height:1.6;">Make every occasion special. <b>BM2 Sipware</b> brings you creative, vibrant designs that turn everyday products into meaningful gifts and memorable moments.</p>
     <p style="margin:24px 0;">
       <a href="${siteUrl()}/shop" style="display:inline-block;background:#243c8f;color:#fff;padding:12px 24px;border-radius:99px;text-decoration:none;font-weight:700;">Explore the Shop →</a>
     </p>`
  );
  const text = `Welcome to BM2 Sipware, ${name || 'there'}!\n\nMake every occasion special. BM2 Sipware brings you creative, vibrant designs that turn everyday products into meaningful gifts and memorable moments.\n\nBrowse our collection at ${siteUrl()}/shop`;
  return { subject: 'Welcome to BM2 Sipware!', html, text };
};

export const orderMail = (o, orderUrlOverride) => {
  const orderLink = orderUrlOverride || `${siteUrl()}/order/${o.id}${o.access_token ? `?token=${o.access_token}` : ''}`;
  const itemsRows = (o.items || [])
    .map(
      (i) =>
        `<tr>
          <td style="padding:8px 0;border-bottom:1px solid #f1f5f9;">${escapeHtml(i.name)} × ${i.qty}</td>
          <td style="padding:8px 0;border-bottom:1px solid #f1f5f9;text-align:right;font-weight:700;">${formatInr(i.price * i.qty)}</td>
        </tr>`
    )
    .join('');

  const itemsText = (o.items || [])
    .map((i) => `- ${i.name} x ${i.qty}: ${formatInr(i.price * i.qty)}`)
    .join('\n');

  const html = wrapTemplate(
    `Thanks, ${o.name}. Order ${o.number} is confirmed!`,
    `<p style="line-height:1.6;">Your order is confirmed! We're carefully preparing your Sipware and getting it ready for dispatch.</p>
     <table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px;">
       ${itemsRows}
       ${o.discount > 0 ? `<tr><td style="padding:8px 0;color:#059669;">Discount${o.coupon ? ` (${escapeHtml(o.coupon)})` : ''}</td><td style="padding:8px 0;text-align:right;color:#059669;">−${formatInr(o.discount)}</td></tr>` : ''}
       ${o.gift_fee > 0 ? `<tr><td style="padding:8px 0;">Gift Packaging</td><td style="padding:8px 0;text-align:right;">${formatInr(o.gift_fee)}</td></tr>` : ''}
       <tr>
         <td style="padding:12px 0;font-weight:800;font-size:16px;">Total (${o.payment_mode === 'cod' ? 'Pay on Delivery' : 'Paid Online'})</td>
         <td style="padding:12px 0;text-align:right;font-weight:800;font-size:16px;color:#243c8f;">${formatInr(o.total)}</td>
       </tr>
     </table>
     <p style="margin:24px 0;">
       <a href="${orderLink}" style="display:inline-block;background:#243c8f;color:#fff;padding:12px 24px;border-radius:99px;text-decoration:none;font-weight:700;">Track Your Order →</a>
     </p>`
  );

  const text = `Thanks, ${o.name}. Order ${o.number} is confirmed!\n\nItems:\n${itemsText}\nTotal: ${formatInr(o.total)} (${o.payment_mode === 'cod' ? 'Pay on Delivery' : 'Paid Online'})\n\nTrack your order: ${orderLink}`;
  return { subject: `Order ${o.number} confirmed`, html, text };
};

export const paymentFailedMail = (o, reason = '') => {
  const orderLink = `${siteUrl()}/order/${o.id}${o.access_token ? `?token=${o.access_token}` : ''}`;
  const html = wrapTemplate(
    `Payment failed for Order ${o.number}`,
    `<p style="line-height:1.6;">Hi ${escapeHtml(o.name)}, unfortunately your payment for order <b>${escapeHtml(o.number)}</b> (${formatInr(o.total)}) could not be completed.</p>
     ${reason ? `<p style="font-size:13px;color:#b91c1c;">Reason: ${escapeHtml(reason)}</p>` : ''}
     <p style="line-height:1.6;">If any amount was deducted, it will be automatically refunded by your bank/Razorpay within 5–7 business days. You can place a new order anytime from our store.</p>
     <p style="margin:24px 0;">
       <a href="${orderLink}" style="display:inline-block;background:#243c8f;color:#fff;padding:12px 24px;border-radius:99px;text-decoration:none;font-weight:700;">View Order Status →</a>
     </p>`
  );
  const text = `Payment failed for Order ${o.number} (${formatInr(o.total)}).\n${reason ? `Reason: ${reason}\n` : ''}View status: ${orderLink}`;
  return { subject: `Payment failed for Order ${o.number} - BM2 Sipware`, html, text };
};

export const shippingUpdateMail = (o) => {
  const orderLink = `${siteUrl()}/order/${o.id}${o.access_token ? `?token=${o.access_token}` : ''}`;
  const trackUrl = o.tracking_url || orderLink;
  const html = wrapTemplate(
    `Your Order ${o.number} has shipped!`,
    `<p style="line-height:1.6;">Great news, ${escapeHtml(o.name)}! Your BM2 Sipware order <b>${escapeHtml(o.number)}</b> has been shipped and is on its way.</p>
     <p style="margin:24px 0;">
       <a href="${trackUrl}" style="display:inline-block;background:#243c8f;color:#fff;padding:12px 24px;border-radius:99px;text-decoration:none;font-weight:700;">Track Shipment →</a>
     </p>
     <p style="font-size:13px;color:#64748b;">Order summary link: <a href="${orderLink}">${orderLink}</a></p>`
  );
  const text = `Your Order ${o.number} has shipped!\nTrack shipment: ${trackUrl}\nOrder details: ${orderLink}`;
  return { subject: `Order ${o.number} shipped - BM2 Sipware`, html, text };
};

export const deliveryMail = (o) => {
  const orderLink = `${siteUrl()}/order/${o.id}${o.access_token ? `?token=${o.access_token}` : ''}`;
  const html = wrapTemplate(
    `Your Order ${o.number} has been delivered!`,
    `<p style="line-height:1.6;">Hi ${escapeHtml(o.name)}, your order <b>${escapeHtml(o.number)}</b> has been marked as delivered. We hope you love your drinkware!</p>
     <p style="margin:24px 0;">
       <a href="${orderLink}" style="display:inline-block;background:#243c8f;color:#fff;padding:12px 24px;border-radius:99px;text-decoration:none;font-weight:700;">View Order Details →</a>
     </p>`
  );
  const text = `Your Order ${o.number} has been delivered! View details: ${orderLink}`;
  return { subject: `Order ${o.number} delivered - BM2 Sipware`, html, text };
};

export const refundMail = (o, refundAmount) => {
  const amt = refundAmount ?? o.total;
  const orderLink = `${siteUrl()}/order/${o.id}${o.access_token ? `?token=${o.access_token}` : ''}`;
  const html = wrapTemplate(
    `Refund initiated for Order ${o.number}`,
    `<p style="line-height:1.6;">Hi ${escapeHtml(o.name)}, a refund of <b>${formatInr(amt)}</b> has been initiated for your order <b>${escapeHtml(o.number)}</b>.</p>
     <p style="line-height:1.6;">Depending on your bank or UPI provider, the amount typically reflects within 5–7 working days.</p>
     <p style="margin:24px 0;">
       <a href="${orderLink}" style="display:inline-block;background:#243c8f;color:#fff;padding:12px 24px;border-radius:99px;text-decoration:none;font-weight:700;">View Order Details →</a>
     </p>`
  );
  const text = `Refund of ${formatInr(amt)} initiated for Order ${o.number}. It usually reflects within 5-7 working days. Details: ${orderLink}`;
  return { subject: `Refund processed for Order ${o.number} - BM2 Sipware`, html, text };
};

export const customPrintMail = (co) => {
  const accountLink = `${siteUrl()}/account?tab=custom-orders`;
  const html = wrapTemplate(
    'Custom Print Request Received!',
    `<p style="line-height:1.6;">Hi ${escapeHtml(co.name)}, thank you for submitting your custom print request for <b>${escapeHtml(co.product_type)}</b> (Qty: ${co.quantity || 1}).</p>
     <p style="line-height:1.6;">Estimated Quote: <b>${formatInr(co.quoted_price)}</b>${co.gift_packaging ? ' (includes Gift Packaging)' : ''}.</p>
     ${co.msg_note ? `<p style="background:#f8fafc;padding:12px;border-radius:8px;font-size:14px;"><b>Note:</b> ${escapeHtml(co.msg_note)}</p>` : ''}
     <p style="line-height:1.6;">Our design team will review your request and prepare design previews. We&apos;ll notify you by email as soon as they&apos;re ready. You can also check your request status anytime from the Custom Orders section of your account.</p>
     <p style="line-height:1.6;">Once your previews are ready, you can review them, choose your preferred design, and proceed with placing your order directly from your account page.</p>
     <p style="margin:24px 0;">
       <a href="${accountLink}" style="display:inline-block;background:#243c8f;color:#fff;padding:12px 24px;border-radius:99px;text-decoration:none;font-weight:700;">View Custom Orders →</a>
     </p>`
  );
  const text = `Custom Print Request Received!\nHi ${co.name}, thank you for submitting your custom print request for ${co.product_type} (Qty: ${co.quantity || 1}).\nEstimated Quote: ${formatInr(co.quoted_price)}.\n\nOur design team will review your request and prepare design previews. We'll notify you by email as soon as they're ready. You can also check your request status anytime from the Custom Orders section of your account.\n\nOnce your previews are ready, you can review them, choose your preferred design, and proceed with placing your order directly from your account page.\n\nView status: ${accountLink}`;
  return { subject: 'Custom Print Request Received - BM2 Sipware', html, text };
};

export const proofsReadyMail = (order) => {
  const accountLink = `${siteUrl()}/account?tab=custom-orders`;
  const html = wrapTemplate(
    'Your Custom Design Previews Are Ready!',
    `<p style="line-height:1.6;color:#334155;margin-bottom:12px;">Hi ${escapeHtml(order.name)},</p>
     <p style="line-height:1.6;color:#334155;margin-bottom:12px;">We've prepared design previews for your custom print request for <b>${escapeHtml(order.product_type)}</b>.</p>
     <p style="line-height:1.6;color:#334155;margin-bottom:12px;">Please log in to your account and visit the <b>Custom Orders</b> tab to view your design previews, choose your preferred angle, and approve your design.</p>
     <p style="line-height:1.6;color:#334155;margin-bottom:20px;">Once approved, we'll move forward with your order.</p>
     <p style="margin:24px 0;">
       <a href="${accountLink}" style="display:inline-block;background:#243c8f;color:#fff;padding:12px 24px;border-radius:99px;text-decoration:none;font-weight:700;">Review &amp; Approve Design →</a>
     </p>`
  );
  const text = `Your Custom Design Previews Are Ready!\nHi ${order.name},\nWe've prepared design previews for your custom print request for ${order.product_type}.\nPlease log in to your account and visit the Custom Orders tab to view your design previews, choose your preferred angle, and approve your design.\nOnce approved, we'll move forward with your order.\n\nLink: ${accountLink}`;
  return { subject: 'Your Custom Design Previews Are Ready - BM2 Sipware', html, text };
};

export const processingMail = (order, qikinkOrderId) => {
  const orderRef = order.number || order.id || 'Order';
  const trackLink = order.id ? `${siteUrl()}/order/${order.id}` : `${siteUrl()}/account?tab=custom-orders`;
  const html = wrapTemplate(
    'Your Order is Now Processing & Printing! 🎨',
    `<p style="line-height:1.6;color:#334155;margin-bottom:12px;">Hi ${escapeHtml(order.name || order.customer?.name || 'Customer')},</p>
     <p style="line-height:1.6;color:#334155;margin-bottom:12px;">Great news! Your order <b>#${escapeHtml(orderRef)}</b> is now confirmed and actively processing in production.</p>
     <p style="line-height:1.6;color:#334155;margin-bottom:20px;">Your item is being prepared with care and will be dispatched shortly.</p>
     <p style="margin:24px 0;">
       <a href="${trackLink}" style="display:inline-block;background:#243c8f;color:#fff;padding:12px 24px;border-radius:99px;text-decoration:none;font-weight:700;">Track Your Order Status →</a>
     </p>`
  );
  const text = `Your Order is Now Processing & Printing!\nHi ${order.name || order.customer?.name || 'Customer'},\nYour order #${orderRef} is confirmed and processing in production.\nTrack status: ${trackLink}`;
  return { subject: `Your Order #${orderRef} is Now Processing - BM2 Sipware`, html, text };
};

export const adminReplyMail = ({ name, message, imageUrl, customerRequest }) => {
  const html = wrapTemplate(
    'Update Regarding Your Request',
    `<p style="line-height:1.6;color:#334155;margin-bottom:12px;">Hi ${escapeHtml(name || 'Valued Customer')},</p>
     ${customerRequest ? `
       <div style="background:#f1f5f9;padding:14px 18px;border-radius:12px;border-left:4px solid #243c8f;margin:14px 0;font-size:0.9rem;color:#475569;">
         <b style="color:#1e293b;display:block;margin-bottom:4px;">Your Revision Request:</b>
         &ldquo;${escapeHtml(customerRequest)}&rdquo;
       </div>
     ` : ''}
     <div style="background:#f8fafc;padding:20px;border-radius:14px;border:1px solid #e2e8f0;margin:16px 0;line-height:1.6;color:#334155;">
       ${escapeHtml(message).replace(/\n/g, '<br>')}
     </div>
     ${imageUrl ? `
       <div style="text-align:center;margin:20px 0;">
         <p style="font-size:0.84rem;font-weight:700;color:#475569;margin-bottom:8px;">Design Preview / Proof Attached:</p>
         <img src="${escapeHtml(imageUrl)}" alt="Design Preview" style="max-width:100%;max-height:280px;border-radius:12px;border:1px solid #e2e8f0;object-fit:contain;" />
       </div>
     ` : ''}
     <p style="margin-top:24px;font-size:0.9rem;color:#475569;">
       Best regards,<br>
       <strong style="color:#16202b;">BM2 Sipware Support Team</strong>
     </p>`
  );
  const text = `Hi ${name || 'Valued Customer'},\n\n${customerRequest ? `Your Request: "${customerRequest}"\n\n` : ''}Admin Response:\n${message}\n\nBest regards,\nBM2 Sipware Support Team`;
  return { html, text };
};

export const orderStatusUpdateMail = (order, newStatus) => {
  const orderRef = order.id || order.number || 'Order';
  const trackLink = order.id ? `${siteUrl()}/order/${order.id}` : `${siteUrl()}/account`;
  const statusDisplay = String(newStatus || order.status || 'Updated').toUpperCase();
  const html = wrapTemplate(
    `Order Status Updated: ${statusDisplay}`,
    `<p style="line-height:1.6;color:#334155;margin-bottom:12px;">Hi ${escapeHtml(order.name || order.customer?.name || 'Customer')},</p>
     <p style="line-height:1.6;color:#334155;margin-bottom:12px;">The status of your order <b>#${escapeHtml(orderRef)}</b> has been updated to: <b style="color:#243c8f;text-transform:uppercase;">${escapeHtml(newStatus)}</b>.</p>
     <p style="line-height:1.6;color:#334155;margin-bottom:20px;">You can view the latest updates and track your order progress anytime.</p>
     <p style="margin:24px 0;">
       <a href="${trackLink}" style="display:inline-block;background:#243c8f;color:#fff;padding:12px 24px;border-radius:99px;text-decoration:none;font-weight:700;">View Order Details →</a>
     </p>`
  );
  const text = `Order Status Updated: ${statusDisplay}\nHi ${order.name || order.customer?.name || 'Customer'},\nYour order #${orderRef} status is now: ${newStatus}.\nTrack status: ${trackLink}`;
  return { subject: `Order #${orderRef} Status Update: ${statusDisplay} - BM2 Sipware`, html, text };
};

export const changesRequestedMail = (co) => {
  const accountLink = `${siteUrl()}/account?tab=custom-orders`;
  const html = wrapTemplate(
    'Design Change Request Received',
    `<p style="line-height:1.6;color:#334155;margin-bottom:12px;">Hi ${escapeHtml(co.name)},</p>
     <p style="line-height:1.6;color:#334155;margin-bottom:12px;">We have received your revision feedback for your custom print request (<b>${escapeHtml(co.product_type)}</b>):</p>
     <div style="background:#f8fafc;padding:16px;border-radius:12px;border:1px solid #e2e8f0;margin:16px 0;font-style:italic;color:#334155;">
       &ldquo;${escapeHtml(co.user_feedback || 'No specific notes provided')}&rdquo;
     </div>
     <p style="line-height:1.6;color:#334155;margin-bottom:20px;">Our design team will review your requested changes and update your design proofs shortly. We will notify you by email when your updated previews are ready.</p>
     <p style="margin:24px 0;">
       <a href="${accountLink}" style="display:inline-block;background:#243c8f;color:#fff;padding:12px 24px;border-radius:99px;text-decoration:none;font-weight:700;">View Custom Orders →</a>
     </p>`
  );
  const text = `Design Change Request Received\nHi ${co.name},\nWe have received your revision feedback for your custom print request (${co.product_type}): "${co.user_feedback}". Our design team will review it and update your proofs shortly.\nLink: ${accountLink}`;
  return { subject: 'Design Change Request Received - BM2 Sipware', html, text };
};
