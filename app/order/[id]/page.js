import { one, col, now, inr } from '@/lib/db';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Img } from '@/components/ProductCard';
import { isAdmin } from '@/lib/admin';
import { getAuthUser, verifyOrderToken } from '@/lib/auth';
import { getQikinkOrderStatus } from '@/lib/qikink';
import { deliveryMail, sendMail } from '@/lib/mail';
import RetryPaymentButton from '@/components/RetryPaymentButton';
import OrderPoller from '@/components/OrderPoller';
import SetPasswordCard from '@/components/SetPasswordCard';

export const dynamic = 'force-dynamic';

/* ---------- Style tokens ---------- */
const card = {
  background: '#fff',
  border: '1px solid rgba(15, 23, 42, 0.06)',
  borderRadius: 24,
  boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px -12px rgba(15,23,42,0.10)',
};

const sectionTitle = {
  fontSize: '1.05rem',
  fontWeight: 800,
  letterSpacing: '-0.01em',
  marginBottom: 20,
  display: 'flex',
  alignItems: 'center',
  gap: 10,
};

const titleBar = {
  display: 'inline-block',
  width: 4,
  height: 18,
  borderRadius: 99,
  background: 'var(--blue)',
};

const iconBadge = {
  width: 34,
  height: 34,
  borderRadius: 11,
  background: 'color-mix(in srgb, var(--blue) 10%, #fff)',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
};

const cardTitle = {
  fontSize: '0.98rem',
  fontWeight: 800,
  marginBottom: 16,
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  letterSpacing: '-0.01em',
};

const chip = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  padding: '5px 12px',
  borderRadius: 99,
  background: '#f8fafc',
  border: '1px solid rgba(15,23,42,0.06)',
  color: 'var(--ink)',
  fontWeight: 600,
};

const ghostBtn = {
  display: 'inline-block',
  padding: '13px 28px',
  borderRadius: 99,
  textDecoration: 'none',
  fontWeight: 700,
  fontSize: '0.92rem',
  color: 'var(--ink)',
  background: '#fff',
  border: '1px solid rgba(15,23,42,0.1)',
  boxShadow: '0 8px 20px -12px rgba(15,23,42,0.25)',
};

/* ---------- Copy per status ---------- */
const HEADLINE = {
  placed: 'Order Placed Successfully!',
  processing: "We're Getting Your Order Ready!",
  shipped: 'Order Has Been Dispatched!',
  delivered: 'Order Delivered',
};

const SUBLINE = {
  placed: 'We have received your order and lined it up for preparation.',
  processing: "Your order is confirmed! We're carefully preparing your Sipware and getting it ready for dispatch.",
  shipped: 'Your package has been dispatched and is on its way to you via our courier partner.',
  delivered: 'Your order has reached you. Enjoy your sipware!',
};

const STEP_INFO = [
  { title: 'Placed', desc: 'We have received your order and lined it up for preparation.' },
  { title: 'Processing', desc: "Your order is confirmed! We're carefully preparing your Sipware and getting it ready for dispatch." },
  { title: 'Dispatched', desc: 'Your package has been packed and handed over to our courier partner for delivery.' },
  { title: 'Delivered', desc: 'Your order has reached your delivery address.' },
];

/* ---------- Animations ---------- */
const ANIM_CSS = `
@keyframes omRise { from { opacity: 0; transform: translateY(22px) scale(.98); } to { opacity: 1; transform: none; } }
@keyframes omDraw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: var(--to, 0); } }
@keyframes omFlow { to { stroke-dashoffset: -28; } }
@keyframes omPop { 0% { transform: translate(-50%,-50%) scale(0); } 70% { transform: translate(-50%,-50%) scale(1.18); } 100% { transform: translate(-50%,-50%) scale(1); } }
@keyframes omPulse { 0% { transform: scale(1); opacity: .55; } 100% { transform: scale(2.1); opacity: 0; } }
@keyframes omFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-14px); } }
@keyframes omRing { from { transform: scale(.4); opacity: 0; } to { transform: scale(1); opacity: 1; } }
@keyframes omShine { from { transform: translateX(-120%) skewX(-20deg); } to { transform: translateX(320%) skewX(-20deg); } }

.om-rise { opacity: 0; animation: omRise .7s cubic-bezier(.2,.8,.2,1) forwards; }
.om-card { transition: transform .35s cubic-bezier(.2,.8,.2,1), box-shadow .35s ease; will-change: transform; }
.om-card:hover { transform: translateY(-6px); box-shadow: 0 2px 4px rgba(15,23,42,.05), 0 24px 48px -16px rgba(15,23,42,.22) !important; }
.om-row { transition: transform .3s cubic-bezier(.2,.8,.2,1), background .3s ease, box-shadow .3s ease; }
.om-row:hover { transform: translateX(6px); background: #fff !important; box-shadow: 0 10px 26px -14px rgba(15,23,42,.3); }
.om-row img { transition: transform .4s cubic-bezier(.2,.8,.2,1); }
.om-row:hover img { transform: scale(1.08) rotate(-2deg); }
.om-ring { animation: omRing .6s cubic-bezier(.2,.8,.2,1) .15s both; }
.om-float { animation: omFloat 6s ease-in-out infinite; }
.om-path-draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: omDraw 1.6s cubic-bezier(.4,0,.2,1) .4s forwards; }
.om-path-flow { stroke-dasharray: 8 6; animation: omFlow 1.2s linear infinite; }
.om-node { animation: omPop .55s cubic-bezier(.2,.8,.2,1) both; }
.om-pulse { position: absolute; inset: 0; border-radius: 50%; background: var(--blue); animation: omPulse 1.8s ease-out infinite; }
.om-btn { position: relative; overflow: hidden; transition: transform .25s ease, box-shadow .25s ease; }
.om-btn:hover { transform: translateY(-3px); }
.om-btn::after { content: ''; position: absolute; top: 0; bottom: 0; width: 40%; left: 0; background: linear-gradient(90deg, transparent, rgba(255,255,255,.45), transparent); transform: translateX(-120%) skewX(-20deg); }
.om-btn:hover::after { animation: omShine .8s ease; }

/* ----- Banner scene animations (one scene per order status) ----- */
@keyframes sFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-2px); } }
@keyframes sDraw { 0%,15% { stroke-dashoffset: 1; } 50%,85% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: 1; } }
@keyframes sTwinkle { 0%,100% { opacity: .2; transform: scale(.6); } 50% { opacity: 1; transform: scale(1.3); } }
@keyframes sFill { 0% { transform: translateY(28px); } 70%,100% { transform: translateY(0); } }
@keyframes sSteam { 0% { opacity: 0; transform: translateY(4px); } 40% { opacity: .9; } 100% { opacity: 0; transform: translateY(-5px); } }
@keyframes sRoad { to { stroke-dashoffset: 16; } }
@keyframes sBob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-1.2px); } }
@keyframes sSpin { to { transform: rotate(360deg); } }
@keyframes sSpinBack { to { transform: rotate(-360deg); } }
@keyframes sSpeed { 0% { opacity: 0; transform: translateX(6px); } 30% { opacity: .9; } 100% { opacity: 0; transform: translateX(-8px); } }
@keyframes sDrop { 0% { transform: translateY(-14px); opacity: 0; } 25%,100% { transform: translateY(0); opacity: 1; } }
@keyframes sPop { 0%,22% { transform: scale(0); } 38% { transform: scale(1.25); } 48%,100% { transform: scale(1); } }
@keyframes sShake { 0%,60%,100% { transform: rotate(0); } 66% { transform: rotate(-7deg); } 72% { transform: rotate(7deg); } 78% { transform: rotate(-5deg); } 84% { transform: rotate(4deg); } 90% { transform: rotate(0); } }

.s-float { animation: sFloat 3s ease-in-out infinite; }
.s-check { stroke-dasharray: 1; stroke-dashoffset: 1; animation: sDraw 2.6s ease-in-out infinite; }
.s-twinkle { transform-box: fill-box; transform-origin: center; animation: sTwinkle 2s ease-in-out infinite; }
.s-twinkle.t2 { animation-delay: .6s; }
.s-twinkle.t3 { animation-delay: 1.2s; }
.s-fill { animation: sFill 2.8s ease-in-out infinite; }
.s-steam { opacity: 0; animation: sSteam 2.4s ease-in-out infinite; }
.s-steam.s2 { animation-delay: .5s; }
.s-steam.s3 { animation-delay: 1s; }
.s-road { animation: sRoad .5s linear infinite; }
.s-bob { animation: sBob .6s ease-in-out infinite; }
.s-spin { transform-box: fill-box; transform-origin: center; animation: sSpin .7s linear infinite; }
.s-spin-back { transform-box: fill-box; transform-origin: center; animation: sSpinBack 4s linear infinite; }
.s-speed { opacity: 0; animation: sSpeed 1s linear infinite; }
.s-speed.sp2 { animation-delay: .4s; }
.s-drop { animation: sDrop 3s cubic-bezier(.3,1.4,.5,1) infinite; }
.s-pop { transform-box: fill-box; transform-origin: center; animation: sPop 3s ease-out infinite; }
.s-shake { transform-box: fill-box; transform-origin: 50% 90%; animation: sShake 2.6s ease-in-out infinite; }

@media (prefers-reduced-motion: reduce) {
  .om-rise, .om-ring, .om-node { animation: none !important; opacity: 1 !important; transform: none; }
  .om-node { transform: translate(-50%,-50%) !important; }
  .om-path-draw { animation: none !important; stroke-dashoffset: 0 !important; }
  .om-path-flow, .om-pulse, .om-float { animation: none !important; }
  [class^="s-"], [class*=" s-"] { animation: none !important; }
  .s-check { stroke-dashoffset: 0 !important; }
  .s-steam { opacity: .8 !important; }
  .s-fill { transform: none !important; }
}
`;

const rise = (n) => ({ animationDelay: `${n * 0.09}s` });

const PATH_D = 'M100,62 C200,62 200,38 300,38 C400,38 400,62 500,62 C600,62 600,38 700,38';
const NODES = [[100, 62], [300, 38], [500, 62], [700, 38]];

/* ---------- Banner scenes (animated SVG, one per status) ---------- */
const sceneProps = {
  viewBox: '0 0 64 64',
  width: 58,
  height: 58,
  fill: 'none',
  stroke: '#2e7d32',
  strokeWidth: 2.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  style: { display: 'block', overflow: 'visible' },
  'aria-hidden': true,
};

// Placed: receipt, check draws itself
function PlacedScene() {
  return (
    <svg {...sceneProps}>
      <g className="s-float">
        <rect x="14" y="10" width="36" height="46" rx="6" fill="#f1f8f2" />
        <path d="M25 10V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2" fill="#a5d6a7" />
        <path d="M22 25h20M22 32h13" stroke="#a5d6a7" />
        <path className="s-check" d="M23 45l6 6 12-12" pathLength="1" />
      </g>
      <circle className="s-twinkle t1" cx="9" cy="16" r="1.8" fill="#a5d6a7" stroke="none" />
      <circle className="s-twinkle t2" cx="56" cy="22" r="1.8" fill="#a5d6a7" stroke="none" />
    </svg>
  );
}

// Processing: mug fills up (being printed) with steam
function ProcessingScene() {
  return (
    <svg {...sceneProps}>
      <defs>
        <clipPath id="om-mug-clip">
          <path d="M16 28h26v16a10 10 0 0 1-10 10h-6a10 10 0 0 1-10-10z" />
        </clipPath>
      </defs>
      <path className="s-steam s1" d="M24 22c-3-3 2-5-1-9" stroke="#81b585" />
      <path className="s-steam s2" d="M31 22c-3-3 2-5-1-9" stroke="#81b585" />
      <path className="s-steam s3" d="M38 22c-3-3 2-5-1-9" stroke="#81b585" />
      <path d="M16 28h26v16a10 10 0 0 1-10 10h-6a10 10 0 0 1-10-10z" fill="#f1f8f2" stroke="none" />
      <g clipPath="url(#om-mug-clip)">
        <rect className="s-fill" x="14" y="28" width="30" height="28" fill="#a5d6a7" stroke="none" />
      </g>
      <path d="M16 28h26v16a10 10 0 0 1-10 10h-6a10 10 0 0 1-10-10z" />
      <path d="M42 33h3a6 6 0 0 1 0 12h-3" />
    </svg>
  );
}

// Shipped: truck driving, wheels spinning, road moving
function ShippedScene() {
  return (
    <svg {...sceneProps}>
      <path className="s-road" d="M-4 56h72" stroke="#a5d6a7" strokeDasharray="8 8" />
      <path className="s-speed sp1" d="M6 26h-6" stroke="#a5d6a7" />
      <path className="s-speed sp2" d="M8 34h-8" stroke="#a5d6a7" />
      <g className="s-bob">
        <rect x="9" y="21" width="30" height="24" rx="3" fill="#f1f8f2" />
        <path d="M39 29h9l7 7v9H39z" fill="#f1f8f2" />
        <path d="M45 29v7h10" />
        <path d="M15 28h12M15 34h7" stroke="#a5d6a7" />
        <g className="s-spin">
          <circle cx="19" cy="48" r="5" fill="#fff" />
          <path d="M19 44v8M15 48h8" strokeWidth="1.8" />
        </g>
        <g className="s-spin">
          <circle cx="47" cy="48" r="5" fill="#fff" />
          <path d="M47 44v8M43 48h8" strokeWidth="1.8" />
        </g>
      </g>
    </svg>
  );
}

// Delivered: box drops in, green check pops, sparkles
function DeliveredScene() {
  return (
    <svg {...sceneProps}>
      <g className="s-drop">
        <rect x="12" y="26" width="38" height="28" rx="4" fill="#f1f8f2" />
        <path d="M12 36h38" />
        <rect x="28" y="26" width="6" height="10" fill="#a5d6a7" />
      </g>
      <g className="s-pop">
        <circle cx="48" cy="18" r="11" fill="#2e7d32" stroke="none" />
        <path d="M43 18l4 4 7-8" stroke="#fff" />
      </g>
      <circle className="s-twinkle t1" cx="10" cy="14" r="1.8" fill="#2e7d32" stroke="none" />
      <circle className="s-twinkle t2" cx="24" cy="8" r="1.4" fill="#a5d6a7" stroke="none" />
      <circle className="s-twinkle t3" cx="58" cy="40" r="1.8" fill="#a5d6a7" stroke="none" />
    </svg>
  );
}

// Failed payment: alert triangle that shakes
function FailedScene() {
  return (
    <svg {...sceneProps} stroke="#d93838">
      <g className="s-shake">
        <path d="M29 10L5 51a4 4 0 0 0 3.5 6h47A4 4 0 0 0 59 51L35 10a4 4 0 0 0-6 0z" fill="#fff5f5" />
        <path d="M32 24v14" />
        <path d="M32 46h.01" strokeWidth="3.5" />
      </g>
    </svg>
  );
}

// Refunded: coin with a refund arrow circling back
function RefundedScene() {
  return (
    <svg {...sceneProps} stroke="#b45309">
      <circle cx="32" cy="32" r="12" fill="#fef3c7" />
      <path d="M32 26v12M27 30h10M27 34h10" strokeWidth="2" />
      <g className="s-spin-back">
        <path d="M10 32a22 22 0 0 1 38-15" />
        <path d="M49 6v12H37" />
      </g>
    </svg>
  );
}

const SCENES = [PlacedScene, ProcessingScene, ShippedScene, DeliveredScene];

/* ---------- Small icons ---------- */
function IconCreditCard({ size = 18, color = 'var(--blue)' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
      <line x1="1" y1="10" x2="23" y2="10"></line>
    </svg>
  );
}

function IconMapPin({ size = 18, color = 'var(--blue)' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
      <circle cx="12" cy="10" r="3"></circle>
    </svg>
  );
}

function IconPhone({ size = 15, color = 'var(--blue)' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
    </svg>
  );
}

function IconCheck({ size = 18, color = '#fff' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block' }}>
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
  );
}

export default async function Order({ params, searchParams }) {
  const o = await one('orders', { id: params.id });
  if (!o) notFound();

  // Auto-sync with Qikink when customer views order tracking page
  if (
    (o.qikink_sent || (o.qikink_status && !String(o.qikink_status).startsWith('failed') && o.qikink_status !== 'pending_manual_review')) &&
    o.number &&
    o.status !== 'delivered' &&
    o.status !== 'cancelled'
  ) {
    try {
      const qData = await getQikinkOrderStatus(o.number);
      if (qData && qData.status) {
        const qStatus = String(qData.status).toLowerCase();
        const trackingUrl = qData.shipping?.tracking_link || qData.tracking_link || null;
        const nextStatus = qStatus.includes('deliver')
          ? 'delivered'
          : qStatus.includes('ship') || qStatus.includes('dispatch') || qStatus.includes('live') || qStatus.includes('picked') || qStatus.includes('transit')
          ? 'shipped'
          : o.status;

        if (nextStatus !== o.status || (trackingUrl && !o.tracking_url)) {
          const updateFields = {
            qikink_status: qData.status,
            tracking_url: trackingUrl || o.tracking_url || null,
            status: nextStatus,
            qikink_updated_at: now(),
          };
          const ordersCol = await col('orders');
          await ordersCol.updateOne({ id: o.id }, { $set: updateFields });

          o.status = nextStatus;
          o.qikink_status = qData.status;
          if (trackingUrl) o.tracking_url = trackingUrl;

          if (nextStatus === 'delivered' && !o.delivery_email_sent) {
            const mail = deliveryMail(o);
            const mailRes = await sendMail(o.email, mail.subject, mail.html, { text: mail.text });
            if (mailRes.ok) await ordersCol.updateOne({ id: o.id }, { $set: { delivery_email_sent: true } });
          }
        }
      }
    } catch (e) {
      console.error('Order tracking page Qikink sync error:', e);
    }
  }

  const token = typeof searchParams?.token === 'string' ? searchParams.token : '';
  const hasValidToken =
    !!token && (verifyOrderToken(token, o.id) || (o.access_token && token === o.access_token));

  const globalCol = await col('globalConfigs');
  const gc = (await globalCol.findOne({})) || {};
  const genDisc = Number(gc?.gen_discount ?? 0);
  const saleDisc = Number(gc?.sale_discount ?? 0);
  const discountSum = genDisc + saleDisc;

  const getMrp = (item) => {
    const selling = Number(item?.price || 0);
    const savedPrinted = Number(item?.printed_price || 0);
    if (savedPrinted > selling && savedPrinted <= selling + discountSum) {
      return savedPrinted;
    }
    return selling + discountSum;
  };
  const authUser = await getAuthUser();
  const isOwner =
    !!authUser &&
    (authUser.email === o.email || (o.user_id && authUser._id === String(o.user_id)));
  const adminOk = isAdmin();

  if (!hasValidToken && !isOwner && !adminOk) {
    return (
      <div className="wrap" style={{ padding: '72px 16px', maxWidth: 560, textAlign: 'center' }}>
        <style suppressHydrationWarning dangerouslySetInnerHTML={{ __html: ANIM_CSS }} />
        <div className="box" style={{ ...card, padding: '44px 36px', borderRadius: 28 }}>
          <h1 style={{ fontSize: '1.7rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 12 }}>Sign in to view this order</h1>
          <p style={{ color: 'var(--mute)', marginBottom: 28, lineHeight: 1.7, fontSize: '0.95rem' }}>
            Order details are private. Sign in with the email used on this order, or open the tracking link from your confirmation email.
          </p>
          <Link
            href={`/account?return=${encodeURIComponent(`/order/${params.id}`)}`}
            className="btn om-btn"
            style={{
              display: 'inline-block',
              padding: '14px 32px',
              borderRadius: 99,
              textDecoration: 'none',
              fontWeight: 700,
              boxShadow: '0 10px 24px -8px color-mix(in srgb, var(--blue) 55%, transparent)',
            }}
          >
            Sign in to Account &rarr;
          </Link>
        </div>
      </div>
    );
  }

  const isPaymentPendingOrFailed = o.payment_mode === 'online' && (!o.payment_status || o.payment_status === 'pending' || o.payment_status === 'failed');
  const isFailed = o.payment_status === 'failed' || isPaymentPendingOrFailed;
  const isRefunded = o.payment_status === 'refunded';
  const isPaid = o.payment_status === 'paid' || o.payment_mode === 'cod';
  const isCod = o.payment_mode === 'cod';

  const statuses = ['placed', 'processing', 'shipped', 'delivered'];
  const currentStatusIdx = statuses.indexOf(o.status) !== -1 ? statuses.indexOf(o.status) : 0;

  const bad = isFailed || isRefunded;
  const iconColor = isFailed ? '#d93838' : isRefunded ? '#b45309' : '#2e7d32';

  const Scene = isFailed ? FailedScene : isRefunded ? RefundedScene : SCENES[currentStatusIdx];
  const headline = isPaymentPendingOrFailed
    ? 'Payment Pending / Failed'
    : isFailed
    ? 'Payment Failed'
    : isRefunded
    ? 'Order Refunded'
    : HEADLINE[statuses[currentStatusIdx]];
  const subline = isPaymentPendingOrFailed
    ? 'Your online payment was not completed or is pending. Please complete your payment or place a new order.'
    : isFailed
    ? 'We could not confirm your payment for this order. If any amount was deducted, please contact us with your order reference.'
    : isRefunded
    ? 'Your payment for this order has been refunded.'
    : SUBLINE[statuses[currentStatusIdx]];

  const itemCount = (o.items || []).reduce((n, i) => n + (Number(i.qty) || 0), 0);

  return (
    <div className="wrap" style={{ padding: '24px 16px 64px', maxWidth: 1100 }}>
      <OrderPoller />
      <style dangerouslySetInnerHTML={{ __html: ANIM_CSS }} />

      {/* Header Banner */}
      <div className="om-rise" style={{
        position: 'relative',
        overflow: 'hidden',
        background: bad
          ? isFailed
            ? 'linear-gradient(135deg, #fff5f5 0%, #fdeaea 100%)'
            : 'linear-gradient(135deg, #fffbeb 0%, #fdf0d0 100%)'
          : 'linear-gradient(135deg, #e3ece4 0%, #d0dbd1 55%, #c4d3c6 100%)',
        border: `1px solid ${isFailed ? '#f5c6cb' : isRefunded ? '#f3dcae' : 'rgba(46,125,50,0.15)'}`,
        borderRadius: 32,
        padding: '48px 24px 44px',
        marginBottom: 28,
        textAlign: 'center',
        boxShadow: '0 20px 50px -24px rgba(15,23,42,0.22)',
      }}>
        {/* soft decorative glows */}
        <div className="om-float" style={{ position: 'absolute', top: -80, right: -60, width: 240, height: 240, borderRadius: '50%', background: 'rgba(255,255,255,0.45)', filter: 'blur(8px)', pointerEvents: 'none' }} />
        <div className="om-float" style={{ position: 'absolute', bottom: -90, left: -70, width: 220, height: 220, borderRadius: '50%', background: 'rgba(255,255,255,0.3)', filter: 'blur(8px)', pointerEvents: 'none', animationDelay: '-3s' }} />
        {[[12,28,10,0],[86,22,8,-1.5],[22,74,7,-3],[78,70,12,-4.5],[50,12,6,-2]].map(([l,t,sz,d],k) => (
          <span key={k} className="om-float" style={{ position: 'absolute', left: `${l}%`, top: `${t}%`, width: sz, height: sz, borderRadius: '50%', background: `${iconColor}40`, pointerEvents: 'none', animationDelay: `${d}s` }} />
        ))}

        <div style={{ position: 'relative' }}>
          {/* Animated status scene */}
          <div className="om-ring" style={{
            width: 104,
            height: 104,
            margin: '0 auto 20px',
            borderRadius: '50%',
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 0 0 8px ${iconColor}1a, 0 12px 28px -10px ${iconColor}66`,
          }}>
            <Scene />
          </div>

          <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 10, color: isFailed ? '#d93838' : 'var(--ink)' }}>
            {headline}
          </h1>
          <p style={{ color: 'var(--mute)', fontSize: '0.98rem', lineHeight: 1.7, maxWidth: 560, margin: '0 auto 16px' }}>
            {subline}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center', color: 'var(--mute)', fontSize: '0.92rem', marginTop: 4 }}>
            <div>
              Order reference: <b style={{
                color: 'var(--ink)',
                background: 'rgba(255,255,255,0.75)',
                padding: '3px 12px',
                borderRadius: 99,
                border: '1px solid rgba(15,23,42,0.06)',
                display: 'inline-block',
                margin: '0 2px',
              }}>{o.number}</b>
            </div>
            {!isFailed && !isRefunded && (
              <div style={{ fontSize: '0.88rem', color: 'var(--mute)', opacity: 0.9 }}>
                {o.email_status === 'failed'
                  ? `We could not send the confirmation email to ${o.email} yet. We will retry.`
                  : `A confirmation email has been sent to ${o.email}.`}
              </div>
            )}
          </div>
          {o.tracking_url && (o.status === 'shipped' || o.status === 'delivered') && (
            <div style={{ marginTop: 18 }}>
              <a
                href={o.tracking_url}
                target="_blank"
                rel="noreferrer"
                className="btn om-btn"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '12px 28px',
                  borderRadius: 99,
                  textDecoration: 'none',
                  fontWeight: 700,
                  fontSize: '0.92rem',
                  boxShadow: '0 10px 24px -8px color-mix(in srgb, var(--blue) 60%, transparent)',
                }}
              >
                Track Shipment ↗
              </a>
            </div>
          )}
          {isPaymentPendingOrFailed && (
            <RetryPaymentButton orderId={o.id} token={token || o.access_token} amount={o.total} />
          )}
        </div>
      </div>

      {/* Order Progress Timeline */}
      {!isFailed && !isRefunded && (
        <div className="box om-card om-rise" style={{ ...card, padding: '30px 32px 34px', marginBottom: 28, ...rise(2) }}>
          <h3 style={sectionTitle}><span style={titleBar} />Order Progress</h3>
          <div style={{ position: 'relative', height: 130, maxWidth: 800, margin: '0 auto 24px' }}>
            <svg viewBox="0 0 800 100" preserveAspectRatio="none" width="100%" height="100" style={{ position: 'absolute', top: 0, left: 0, overflow: 'visible' }}>
              {/* full road (dashed, flowing) */}
              <path className="om-path-flow" d={PATH_D} fill="none" stroke="#cfd8e3" strokeWidth="4" strokeLinecap="round" />
              {/* glow under progress */}
              <path className="om-path-draw" pathLength="1" d={PATH_D} fill="none" stroke="var(--blue)" strokeOpacity=".18" strokeWidth="12" strokeLinecap="round" style={{ '--to': 1 - currentStatusIdx / 3 }} />
              {/* progress */}
              <path className="om-path-draw" pathLength="1" d={PATH_D} fill="none" stroke="var(--blue)" strokeWidth="4" strokeLinecap="round" style={{ '--to': 1 - currentStatusIdx / 3 }} />
            </svg>

            {STEP_INFO.map((st, idx) => {
              const active = idx <= currentStatusIdx;
              const current = idx === currentStatusIdx;
              const done = idx < currentStatusIdx || (current && idx === 3);
              const isDone = idx < currentStatusIdx || (currentStatusIdx === 3 && idx === 3);
              const x = NODES[idx][0];
              const y = NODES[idx][1];
              return (
                <div key={st.title}>
                  <div className="om-node" style={{
                    position: 'absolute',
                    left: `${x / 8}%`,
                    top: y,
                    transform: 'translate(-50%,-50%)',
                    animationDelay: `${0.4 + idx * 0.4}s`,
                    width: 42,
                    height: 42,
                  }}>
                    {current && !done && <span className="om-pulse" />}
                    <div style={{
                      position: 'relative',
                      width: 42,
                      height: 42,
                      borderRadius: '50%',
                      background: isDone ? '#2e7d32' : active ? 'var(--blue)' : '#fff',
                      border: active ? '3px solid #fff' : '2px solid #d5dce6',
                      color: active ? '#fff' : 'var(--mute)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '0.9rem',
                      boxShadow: isDone
                        ? '0 6px 16px -4px color-mix(in srgb, #2e7d32 60%, transparent)'
                        : active
                        ? '0 6px 16px -4px color-mix(in srgb, var(--blue) 60%, transparent)'
                        : 'none',
                    }}>
                      {done ? <IconCheck size={18} /> : idx + 1}
                    </div>
                  </div>
                  <span style={{
                    position: 'absolute',
                    left: `${x / 8}%`,
                    top: y + 32,
                    transform: 'translateX(-50%)',
                    fontSize: '0.82rem',
                    fontWeight: active ? 700 : 600,
                    color: active ? 'var(--ink)' : 'var(--mute)',
                    whiteSpace: 'nowrap',
                  }}>{st.title}</span>
                </div>
              );
            })}
          </div>

          {/* What each stage means */}
          <div style={{
            marginTop: 20,
            paddingTop: 20,
            borderTop: '1px solid rgba(15,23,42,0.06)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 12,
          }}>
            {STEP_INFO.map((st, i) => {
              const active = i <= currentStatusIdx;
              const current = i === currentStatusIdx;
              const done = i < currentStatusIdx;
              return (
                <div key={st.title} style={{
                  padding: '14px 16px',
                  borderRadius: 16,
                  background: current ? 'color-mix(in srgb, var(--blue) 6%, #f8fafc)' : active ? '#f0fdf4' : '#f8fafc',
                  border: `1px solid ${current ? 'color-mix(in srgb, var(--blue) 30%, transparent)' : active ? 'rgba(46,125,50,0.2)' : 'rgba(15,23,42,0.06)'}`,
                  opacity: active ? 1 : 0.75,
                }}>
                  <div style={{ fontWeight: 800, fontSize: '0.88rem', color: current ? 'var(--blue)' : active ? '#166534' : 'var(--ink)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                    {done && (
                      <span style={{ width: 18, height: 18, borderRadius: '50%', background: '#2e7d32', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <IconCheck size={11} />
                      </span>
                    )}
                    {st.title}
                    {current && <span style={{ fontSize: '0.7rem', background: 'var(--blue)', color: '#fff', padding: '1px 8px', borderRadius: 99, fontWeight: 700 }}>Current</span>}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--mute)', lineHeight: 1.5 }}>
                    {st.desc}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Order Items + Summary */}
      <div className="box om-rise" style={{ ...card, padding: '30px 32px', marginBottom: 28, ...rise(4) }}>
        <h3 style={sectionTitle}>
          <span style={titleBar} />Your Items
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--mute)', background: '#f1f5f9', padding: '2px 10px', borderRadius: 99 }}>
            {itemCount} {itemCount === 1 ? 'item' : 'items'}
          </span>
        </h3>
        <div style={{ display: 'grid', gap: 14 }}>
          {(o.items || []).map((i, n) => (
            <div key={i.id || i.slug || n} className="om-row om-rise" style={{
              ...rise(5 + n),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              padding: 14,
              borderRadius: 18,
              background: '#f8fafc',
              border: '1px solid rgba(15,23,42,0.05)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 0 }}>
                <Img
                  src={i.image || i.design_url || i.cover_img || 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=120'}
                  alt={i.name}
                  style={{ width: 76, height: 76, objectFit: 'cover', borderRadius: 16, background: '#eee', boxShadow: '0 6px 16px -8px rgba(15,23,42,0.35)', flexShrink: 0 }}
                />
                <div style={{ minWidth: 0 }}>
                  <h4 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: 6, letterSpacing: '-0.01em' }}>{i.name}</h4>
                  <span style={{
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: 'var(--mute)',
                    background: '#fff',
                    border: '1px solid rgba(15,23,42,0.08)',
                    padding: '3px 10px',
                    borderRadius: 99,
                    display: 'inline-block',
                  }}>
                    Qty {i.qty}{i.qty > 1 ? ` · ${inr(i.price)} each` : ''}
                  </span>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                {(() => {
                  const mrp = getMrp(i);
                  const selling = Number(i.price || 0);
                  const hasDisc = mrp > selling;
                  return (
                    <div>
                      {hasDisc && <s style={{ color: 'var(--mute)', fontSize: '0.82rem', display: 'block', marginBottom: 2 }}>{inr(mrp * i.qty)}</s>}
                      <div style={{ fontWeight: 800, fontSize: '1rem', whiteSpace: 'nowrap' }}>{inr(selling * i.qty)}</div>
                      {hasDisc && <span style={{ fontSize: '0.72rem', color: '#047857', background: '#ecfdf5', padding: '1px 6px', borderRadius: 99, fontWeight: 700 }}>Save {inr((mrp - selling) * i.qty)}</span>}
                    </div>
                  );
                })()}
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div style={{
          marginTop: 24,
          padding: '20px 22px',
          borderRadius: 18,
          background: '#f8fafc',
          border: '1px dashed rgba(15,23,42,0.12)',
          display: 'grid',
          gap: 10,
          fontSize: '0.92rem',
        }}>
          {(() => {
            const originalSubtotal = (o.items || []).reduce((acc, item) => {
              const mrp = getMrp(item);
              return acc + mrp * (Number(item.qty) || 1);
            }, 0);
            const subtotal = (o.items || []).reduce((acc, item) => acc + Number(item.price || 0) * (Number(item.qty) || 1), 0);
            const offerSavings = Math.max(0, originalSubtotal - subtotal);

            return (
              <>
                {originalSubtotal > 0 && (
                  <div className="line">
                    <span>Item Total (MRP)</span>
                    <span style={{ fontWeight: 600 }}>{inr(originalSubtotal)}</span>
                  </div>
                )}
                {offerSavings > 0 && (
                  <div className="line" style={{ color: '#059669' }}>
                    <span>{o.sale_title || gc?.sale_title || 'Offer discounts'}</span>
                    <span style={{ fontWeight: 700 }}>−{inr(offerSavings)}</span>
                  </div>
                )}
                {o.prepaid_discount > 0 && (
                  <div className="line" style={{ color: '#059669' }}>
                    <span>Prepaid Discount</span>
                    <span style={{ fontWeight: 700 }}>−{inr(o.prepaid_discount)}</span>
                  </div>
                )}
                {(isCod || Number(o.cod_fee || 0) > 0) && (
                  <div className="line" style={{ color: '#d97706' }}>
                    <span>COD Convenience Charge</span>
                    <span style={{ fontWeight: 700 }}>+{inr(o.cod_fee || 50)}</span>
                  </div>
                )}
                {o.discount > 0 && (
                  <div className="line" style={{ color: '#059669' }}>
                    <span>Coupon Discount{o.coupon ? ` (${o.coupon})` : ''}</span>
                    <span style={{ fontWeight: 700 }}>−{inr(o.discount)}</span>
                  </div>
                )}
                <div className="line">
                  <span>Delivery Fee</span>
                  <span style={{ fontWeight: 600, color: Number(o.delivery_fee || 0) === 0 ? '#059669' : 'var(--ink)' }}>
                    {Number(o.delivery_fee || 0) === 0 ? (
                      <>
                        <s style={{ color: 'var(--mute)', marginRight: 6 }}>₹30</s>
                        <span style={{ color: '#059669', fontWeight: 700 }}>FREE</span>
                      </>
                    ) : inr(o.delivery_fee)}
                  </span>
                </div>
                <div className="line">
                  <span>Handling Charge</span>
                  <span style={{ fontWeight: 600, color: Number(o.handling_fee || 0) === 0 ? '#059669' : 'var(--ink)' }}>
                    {Number(o.handling_fee || 0) === 0 ? (
                      <>
                        <s style={{ color: 'var(--mute)', marginRight: 6 }}>₹20</s>
                        <span style={{ color: '#059669', fontWeight: 700 }}>FREE</span>
                      </>
                    ) : inr(o.handling_fee)}
                  </span>
                </div>
              </>
            );
          })()}
          <div className="line tot" style={{ fontSize: '1.3rem', marginTop: 8, paddingTop: 16, borderTop: '1px solid rgba(15,23,42,0.1)', fontWeight: 800, letterSpacing: '-0.02em' }}>
            <span>{isCod ? 'Total to pay on delivery' : 'Total paid'}</span>
            <span>{inr(o.total)}</span>
          </div>
        </div>
      </div>

      <SetPasswordCard />

      {/* Payment & Shipping Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
        <div className="box om-card om-rise" style={{ ...card, padding: 26, ...rise(6) }}>
          <h4 style={cardTitle}>
            <span style={iconBadge}><IconCreditCard /></span> Payment
          </h4>
          <p style={{ fontSize: '0.92rem', color: 'var(--mute)', marginBottom: 10 }}>
            <b style={{ color: 'var(--ink)' }}>Method:</b> {isCod ? 'Cash on Delivery' : 'Paid online'}
          </p>
          <p style={{ fontSize: '0.92rem', color: 'var(--mute)' }}>
            <b style={{ color: 'var(--ink)' }}>Status:</b>{' '}
            <span style={{
              color: isRefunded ? '#b45309' : isPaid ? '#2e7d32' : '#d93838',
              background: isRefunded ? '#fef3c7' : isPaid ? '#e8f5e9' : '#fdecec',
              fontWeight: 700,
              padding: '3px 12px',
              borderRadius: 99,
              display: 'inline-block',
              textTransform: 'capitalize',
            }}>{isCod ? 'Pay on delivery' : o.payment_status}</span>
          </p>
        </div>

        <div className="box om-card om-rise" style={{ ...card, padding: 26, ...rise(7) }}>
          <h4 style={cardTitle}>
            <span style={iconBadge}><IconMapPin /></span> Delivering to
          </h4>
          <p style={{ fontSize: '0.92rem', color: 'var(--mute)', lineHeight: 1.7 }}>
            <b style={{ color: 'var(--ink)' }}>{o.address?.first_name || o.name}</b><br />
            {o.address?.line1}{o.address?.line2 ? `, ${o.address.line2}` : ''}<br />
            {o.address?.city}, {o.address?.state} — {o.address?.pincode}<br />
            <span style={{ ...chip, marginTop: 8 }}>
              <IconPhone /> {o.phone}
            </span>
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="om-rise" style={{ marginTop: 32, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12, ...rise(8) }}>
        {o.tracking_url && (o.status === 'shipped' || o.status === 'delivered') && (
          <a
            href={o.tracking_url}
            target="_blank"
            rel="noreferrer"
            className="btn om-btn"
            style={{
              display: 'inline-block',
              padding: '14px 34px',
              borderRadius: 99,
              textDecoration: 'none',
              fontWeight: '700',
              boxShadow: '0 12px 28px -10px color-mix(in srgb, var(--blue) 60%, transparent)',
            }}
          >
            Track Shipment ↗
          </a>
        )}
        <Link href="/shop" className="om-btn" style={ghostBtn}>Continue Shopping</Link>
        <Link href="/contact" className="om-btn" style={ghostBtn}>Need Help?</Link>
      </div>
    </div>
  );
}