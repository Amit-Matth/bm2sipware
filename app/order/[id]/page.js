import { one, inr } from '@/lib/db';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Img } from '@/components/ProductCard';
import { isAdmin } from '@/lib/admin';
import { getAuthUser, verifyOrderToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';

/* ---------- Style tokens (only styling, no text changes) ---------- */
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


const ANIM_CSS = `
@keyframes omRise { from { opacity: 0; transform: translateY(22px) scale(.98); } to { opacity: 1; transform: none; } }
@keyframes omDraw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: var(--to, 0); } }
@keyframes omFlow { to { stroke-dashoffset: -28; } }
@keyframes omPop { 0% { transform: translate(-50%,-50%) scale(0); } 70% { transform: translate(-50%,-50%) scale(1.18); } 100% { transform: translate(-50%,-50%) scale(1); } }
@keyframes omPulse { 0% { transform: scale(1); opacity: .55; } 100% { transform: scale(2.1); opacity: 0; } }
@keyframes omFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-14px); } }
@keyframes omTick { to { stroke-dashoffset: 0; } }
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
.om-tick { stroke-dasharray: 1; stroke-dashoffset: 1; animation: omTick .7s ease .5s forwards; }
.om-tick2 { stroke-dasharray: 1; stroke-dashoffset: 1; animation: omTick .4s ease 1s forwards; }
.om-float { animation: omFloat 6s ease-in-out infinite; }
.om-path-draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: omDraw 1.6s cubic-bezier(.4,0,.2,1) .4s forwards; }
.om-path-flow { stroke-dasharray: 8 6; animation: omFlow 1.2s linear infinite; }
.om-node { animation: omPop .55s cubic-bezier(.2,.8,.2,1) both; }
.om-pulse { position: absolute; inset: 0; border-radius: 50%; background: var(--blue); animation: omPulse 1.8s ease-out infinite; }
.om-btn { position: relative; overflow: hidden; transition: transform .25s ease, box-shadow .25s ease; }
.om-btn:hover { transform: translateY(-3px); }
.om-btn::after { content: ''; position: absolute; top: 0; bottom: 0; width: 40%; left: 0; background: linear-gradient(90deg, transparent, rgba(255,255,255,.45), transparent); transform: translateX(-120%) skewX(-20deg); }
.om-btn:hover::after { animation: omShine .8s ease; }
@media (prefers-reduced-motion: reduce) {
  .om-rise, .om-ring, .om-node { animation: none !important; opacity: 1 !important; transform: none; }
  .om-node { transform: translate(-50%,-50%) !important; }
  .om-tick, .om-tick2, .om-path-draw { animation: none !important; stroke-dashoffset: 0 !important; }
  .om-path-flow, .om-pulse, .om-float { animation: none !important; }
}
`;

const rise = (n) => ({ animationDelay: `${n * 0.09}s` });

const PATH_D = 'M100,62 C200,62 200,38 300,38 C400,38 400,62 500,62 C600,62 600,38 700,38';
const NODES = [[100, 62], [300, 38], [500, 62], [700, 38]];

function IconCheckCircle({ size = 44, color = '#2e7d32' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block' }}>
      <path className="om-tick" pathLength="1" d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
      <polyline className="om-tick2" pathLength="1" points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
  );
}

function IconAlertTriangle({ size = 44, color = '#d93838' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block' }}>
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
      <line x1="12" y1="9" x2="12" y2="13"></line>
      <line x1="12" y1="17" x2="12.01" y2="17"></line>
    </svg>
  );
}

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

export default async function Order({ params, searchParams }) {
  const o = await one('orders', { id: params.id });
  if (!o) notFound();

  const token = typeof searchParams?.token === 'string' ? searchParams.token : '';
  const hasValidToken =
    !!token && (verifyOrderToken(token, o.id) || (o.access_token && token === o.access_token));
  const authUser = await getAuthUser();
  const isOwner =
    !!authUser &&
    (authUser.email === o.email || (o.user_id && authUser._id === String(o.user_id)));
  const adminOk = isAdmin();

  if (!hasValidToken && !isOwner && !adminOk) {
    return (
      <div className="wrap" style={{ padding: '72px 16px', maxWidth: 560, textAlign: 'center' }}>
        <div className="box" style={{ ...card, padding: '44px 36px', borderRadius: 28 }}>
          <h1 style={{ fontSize: '1.7rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 12 }}>Sign in to view this order</h1>
          <p style={{ color: 'var(--mute)', marginBottom: 28, lineHeight: 1.7, fontSize: '0.95rem' }}>
            For your privacy, order details are protected. Please sign in with the email used on this order or open the tracking link from your confirmation email.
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

  const isFailed = o.payment_status === 'failed';
  const isRefunded = o.payment_status === 'refunded';
  const isPaid = o.payment_status === 'paid' || o.payment_mode === 'cod';

  const statuses = ['placed', 'processing', 'shipped', 'delivered'];
  const currentStatusIdx = statuses.indexOf(o.status) !== -1 ? statuses.indexOf(o.status) : 0;

  const bad = isFailed || isRefunded;
  const iconColor = isFailed ? '#d93838' : isRefunded ? '#b45309' : '#2e7d32';

  return (
    <div className="wrap" style={{ padding: '24px 16px 64px', maxWidth: 1100 }}>
      <style dangerouslySetInnerHTML={{ __html: ANIM_CSS }} />
      {/* Header Banner */}
      <div className="om-rise" style={{
        position: 'relative',
        overflow: 'hidden',
        background: bad
          ? 'linear-gradient(135deg, #fff5f5 0%, #fdeaea 100%)'
          : 'linear-gradient(135deg, #e3ece4 0%, #d0dbd1 55%, #c4d3c6 100%)',
        border: `1px solid ${bad ? '#f5c6cb' : 'rgba(46,125,50,0.15)'}`,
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
          <div className="om-ring" style={{
            width: 84,
            height: 84,
            margin: '0 auto 18px',
            borderRadius: '50%',
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 0 0 8px ${iconColor}1a, 0 12px 28px -10px ${iconColor}66`,
          }}>
            {isFailed ? <IconAlertTriangle /> : <IconCheckCircle color={iconColor} />}
          </div>
          <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 12, color: isFailed ? '#d93838' : 'var(--ink)' }}>
            {isFailed ? 'Payment Failed' : isRefunded ? 'Order Refunded' : o.status === 'shipped' ? 'Order Has Shipped!' : o.status === 'delivered' ? 'Order Delivered' : o.status === 'processing' ? 'Order is Processing' : 'Order Placed Successfully!'}
          </h1>
          <p style={{
            color: 'var(--mute)',
            fontSize: '0.98rem',
            lineHeight: 1.7,
            maxWidth: 640,
            margin: '0 auto',
          }}>
            Order reference: <b style={{
              color: 'var(--ink)',
              background: 'rgba(255,255,255,0.75)',
              padding: '3px 12px',
              borderRadius: 99,
              border: '1px solid rgba(15,23,42,0.06)',
              display: 'inline-block',
              margin: '0 2px',
            }}>{o.number}</b> {!isFailed && !isRefunded && (
              o.email_status === 'failed'
                ? `· Confirmation email delivery pending for ${o.email}.`
                : `· A confirmation copy has been sent to ${o.email}.`
            )}
          </p>
        </div>
      </div>

      {/* Order Progress Steps Timeline */}
      {!isFailed && !isRefunded && (
        <div className="box om-card om-rise" style={{ ...card, padding: '30px 32px 34px', marginBottom: 28, ...rise(2) }}>
          <h3 style={sectionTitle}><span style={titleBar} />Order Fulfillment Progress</h3>
          <div style={{ position: 'relative', height: 130, maxWidth: 800, margin: '0 auto 24px' }}>
            <svg viewBox="0 0 800 100" preserveAspectRatio="none" width="100%" height="100" style={{ position: 'absolute', top: 0, left: 0, overflow: 'visible' }}>
              {/* full road (dashed, flowing) */}
              <path className="om-path-flow" d={PATH_D} fill="none" stroke="#cfd8e3" strokeWidth="4" strokeLinecap="round" />
              {/* glow under progress */}
              <path className="om-path-draw" pathLength="1" d={PATH_D} fill="none" stroke="var(--blue)" strokeOpacity=".18" strokeWidth="12" strokeLinecap="round" style={{ '--to': 1 - currentStatusIdx / 3 }} />
              {/* progress */}
              <path className="om-path-draw" pathLength="1" d={PATH_D} fill="none" stroke="var(--blue)" strokeWidth="4" strokeLinecap="round" style={{ '--to': 1 - currentStatusIdx / 3 }} />
            </svg>

            {['Placed', 'Processing', 'Shipped', 'Delivered'].map((step, idx) => {
              const active = idx <= currentStatusIdx;
              const current = idx === currentStatusIdx;
              const x = NODES[idx][0];
              const y = NODES[idx][1];
              return (
                <div key={step}>
                  <div className="om-node" style={{
                    position: 'absolute',
                    left: `${x / 8}%`,
                    top: y,
                    transform: 'translate(-50%,-50%)',
                    animationDelay: `${0.4 + idx * 0.4}s`,
                    width: 42,
                    height: 42,
                  }}>
                    {current && <span className="om-pulse" />}
                    <div style={{
                      position: 'relative',
                      width: 42,
                      height: 42,
                      borderRadius: '50%',
                      background: active ? 'var(--blue)' : '#fff',
                      border: active ? '3px solid #fff' : '2px solid #d5dce6',
                      color: active ? '#fff' : 'var(--mute)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '0.9rem',
                      boxShadow: active ? '0 6px 16px -4px color-mix(in srgb, var(--blue) 60%, transparent)' : 'none',
                    }}>
                      {idx + 1}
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
                  }}>{step}</span>
                </div>
              );
            })}
          </div>

          {/* Detailed explanations for each fulfillment stage */}
          <div style={{
            marginTop: 20,
            paddingTop: 20,
            borderTop: '1px solid rgba(15,23,42,0.06)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 12,
          }}>
            {[
              { title: '1. Placed', desc: 'Order received & registered in our system successfully.' },
              { title: '2. Processing', desc: 'Artwork verified and your sipware is custom-printed & prepared.' },
              { title: '3. Shipped', desc: 'Handed over to courier partner and transit is underway.' },
              { title: '4. Delivered', desc: 'Successfully delivered safely to your delivery address.' },
            ].map((st, i) => {
              const active = i <= currentStatusIdx;
              const current = i === currentStatusIdx;
              return (
                <div key={st.title} style={{
                  padding: '14px 16px',
                  borderRadius: 16,
                  background: current ? 'color-mix(in srgb, var(--blue) 6%, #f8fafc)' : active ? '#f0fdf4' : '#f8fafc',
                  border: `1px solid ${current ? 'color-mix(in srgb, var(--blue) 30%, transparent)' : active ? 'rgba(46,125,50,0.2)' : 'rgba(15,23,42,0.06)'}`,
                }}>
                  <div style={{ fontWeight: 800, fontSize: '0.85rem', color: current ? 'var(--blue)' : active ? '#166534' : 'var(--ink)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                    {st.title} {current && <span style={{ fontSize: '0.7rem', background: 'var(--blue)', color: '#fff', padding: '1px 8px', borderRadius: 99 }}>Current</span>}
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

      {/* Order Items List */}
      <div className="box om-rise" style={{ ...card, padding: '30px 32px', marginBottom: 28, ...rise(4) }}>
        <h3 style={sectionTitle}><span style={titleBar} />Ordered Items</h3>
        <div style={{ display: 'grid', gap: 14 }}>
          {(o.items || []).map((i, n) => (
            <div key={i.id || i.slug} className="om-row om-rise" style={{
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
                  src={i.image || 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=120'}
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
                  }}>Qty: {i.qty}</span>
                </div>
              </div>
              <div style={{ fontWeight: 800, fontSize: '1rem', whiteSpace: 'nowrap' }}>
                {inr(i.price * i.qty)}
              </div>
            </div>
          ))}
        </div>

        {/* Pricing Breakdown */}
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
          <div className="line"><span>Subtotal</span><span>{inr(o.subtotal || 0)}</span></div>
          {o.discount > 0 && <div className="line"><span>Discount{o.coupon ? ` (${o.coupon})` : ''}</span><span style={{ color: 'var(--blue)', fontWeight: 700 }}>−{inr(o.discount)}</span></div>}
          <div className="line"><span>Delivery Fee</span><span>{inr(o.delivery_fee || 0)}</span></div>
          {o.handling_fee > 0 && <div className="line"><span>Handling Charge ({o.payment_mode === 'cod' ? 'COD' : 'Prepaid'})</span><span>{inr(o.handling_fee)}</span></div>}
          {o.gift_packaging && <div className="line"><span>Gift Packaging</span><span>{inr(o.gift_fee || 0)}</span></div>}
          <div className="line tot" style={{ fontSize: '1.3rem', marginTop: 8, paddingTop: 16, borderTop: '1px solid rgba(15,23,42,0.1)', fontWeight: 800, letterSpacing: '-0.02em' }}>
            <span>Total {o.payment_mode === 'cod' ? 'Payable' : 'Paid'}</span>
            <span>{inr(o.total)}</span>
          </div>
        </div>
      </div>

      {/* Payment & Shipping Info Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
        <div className="box om-card om-rise" style={{ ...card, padding: 26, ...rise(6) }}>
          <h4 style={{ fontSize: '0.98rem', fontWeight: 800, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12, letterSpacing: '-0.01em' }}>
            <span style={iconBadge}><IconCreditCard /></span> Payment Details
          </h4>
          <p style={{ fontSize: '0.92rem', color: 'var(--mute)', marginBottom: 8 }}>
            <b style={{ color: 'var(--ink)' }}>Mode:</b> {o.payment_mode === 'cod' ? 'Cash on Delivery (COD)' : 'Prepaid Online'}
          </p>
          <p style={{ fontSize: '0.92rem', color: 'var(--mute)' }}>
            <b style={{ color: 'var(--ink)' }}>Status:</b>{' '}
            <span style={{
              color: isPaid ? '#2e7d32' : '#d93838',
              background: isPaid ? '#e8f5e9' : '#fdecec',
              fontWeight: 700,
              padding: '3px 12px',
              borderRadius: 99,
              display: 'inline-block',
              textTransform: 'capitalize',
            }}>{o.payment_mode === 'cod' ? 'Pay on Delivery' : o.payment_status}</span>
          </p>
        </div>

        <div className="box om-card om-rise" style={{ ...card, padding: 26, ...rise(7) }}>
          <h4 style={{ fontSize: '0.98rem', fontWeight: 800, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12, letterSpacing: '-0.01em' }}>
            <span style={iconBadge}><IconMapPin /></span> Shipping Address
          </h4>
          <p style={{ fontSize: '0.92rem', color: 'var(--mute)', lineHeight: 1.7 }}>
            <b style={{ color: 'var(--ink)' }}>{o.address?.first_name || o.name}</b><br />
            {o.address?.line1}{o.address?.line2 ? `, ${o.address.line2}` : ''}<br />
            {o.address?.city}, {o.address?.state} — {o.address?.pincode}<br />
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 8, padding: '5px 12px', borderRadius: 99, background: '#f8fafc', border: '1px solid rgba(15,23,42,0.06)', color: 'var(--ink)', fontWeight: 600 }}>
              <IconPhone /> {o.phone}
            </span>
          </p>
        </div>
      </div>

      {/* Tracking info if available */}
      {o.tracking_url && (
        <div className="om-rise" style={{ marginTop: 32, textAlign: 'center', ...rise(8) }}>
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
              fontWeight: 700,
              boxShadow: '0 12px 28px -10px color-mix(in srgb, var(--blue) 60%, transparent)',
            }}
          >
            Track Shipment ↗
          </a>
        </div>
      )}
    </div>
  );
}
