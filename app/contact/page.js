'use client';

import { useState, useEffect } from 'react';
import Loading from '@/app/loading';

const FAQ = [
  ['How long does delivery take?', 'Standard orders typically arrive within 5 to 8 working days. For remote or pin codes serviced by India Post, delivery may take 3 to 15 working days.'],
  ['Do you support Cash on Delivery (COD)?', 'Yes! You can choose Cash on Delivery at checkout (a small COD fee applies). Prepaid orders receive priority processing and special discounts.'],
  ['What are the shipping charges?', 'Standard shipping is calculated at checkout. If a pin code requires India Post (₹63.7 for 0.5 Kg or ₹127.4 for northeast pin codes), differential costs are managed transparently.'],
  ['How do I track my order?', 'Once your shipping label is generated, you can track your order live from your dashboard. We support multiple statuses from pickup to delivery.'],
  ['What if my mug arrives damaged?', 'If your mug arrives damaged, broken, or misprinted, simply email or message us within 7 days with clear photos or an unboxing video showing the shipping label and damaged item. We will dispatch a 100% free replacement or issue a full refund immediately!'],
  ['Can I cancel or modify my order?', 'Orders can be cancelled within 2 hours of placing them before printing begins in our studio. After printing starts, cancellations are not available.'],
  ['Are BM2 Sipware mugs microwave and dishwasher safe?', 'Yes! All our custom ceramic mugs feature high-definition sublimation prints that are pre-tested and 100% safe for daily microwave and dishwasher use.'],
  ['Do you accept bulk or corporate custom orders?', 'Absolutely! You can submit custom artwork or request bulk pricing for corporate gifting, events, and celebrations directly via our Custom Print page or support email.'],
  ['Can I send a mug directly as a gift to someone?', 'Yes! Enter the recipient\'s address as the shipping address at checkout, and select Custom Gift Packaging for occasion wrapping and a personalized unboxing experience.'],
  ['How are BM2 Sipware mugs packaged for safe delivery?', 'Every mug is encased in multi-layer shockproof bubble wrap and heavy-duty corrugated box packaging to guarantee 100% breakage-free delivery during transit.']
];

const css = `
.ct-ticket{position:relative;display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);margin-bottom:24px;filter:drop-shadow(0 28px 40px rgba(36,60,143,.12));border-radius:36px}

/* left: ink-blue panel */
.ct-left{position:relative;border-radius:36px 0 0 36px;padding:48px 40px;display:flex;flex-direction:column;gap:26px;color:#fff;overflow:hidden;
  background:
    radial-gradient(circle at 100% 0%,rgba(207,218,208,.28) 0%,transparent 45%),
    radial-gradient(rgba(255,255,255,.14) 1.2px,transparent 1.4px) 0 0/18px 18px,
    linear-gradient(165deg,var(--blue) 0%,#172a6b 100%)}
.ct-left::after{content:"";position:absolute;right:0;top:26px;bottom:26px;border-right:2px dashed rgba(255,255,255,.45)}
.ct-chip{width:40px;height:40px;border-radius:12px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.28);display:grid;place-items:center;flex-shrink:0;color:#fff}
.ct-left h3{font-size:1.55rem;font-weight:800;letter-spacing:-.025em;color:#fff;margin:0;line-height:1.2}
.ct-left .ct-lead{color:rgba(255,255,255,.86);font-size:.97rem;line-height:1.7;margin:0}
.ct-mail{display:flex;align-items:center;gap:14px;padding:16px 18px;border-radius:20px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.26);backdrop-filter:blur(6px);transition:transform .25s ease,background .25s ease;max-width:100%;box-sizing:border-box}
.ct-mail:hover{transform:translateY(-3px) rotate(-.6deg);background:rgba(255,255,255,.18)}
.ct-mail-ic{width:44px;height:44px;border-radius:14px;background:#fff;color:var(--blue);display:grid;place-items:center;flex-shrink:0;box-shadow:0 6px 16px rgba(0,0,0,.18)}
.ct-mail small{display:block;font-size:.75rem;color:rgba(207,218,208,.95);font-weight:800;letter-spacing:.08em;margin-bottom:3px}
.ct-mail a{color:#fff;font-size:clamp(0.82rem,3.6vw,1.02rem);font-weight:800;text-decoration:none;white-space:nowrap;word-break:normal;overflow-wrap:anywhere;border-bottom:2px solid rgba(255,255,255,.35);transition:border-color .2s ease}
.ct-mail a:hover{border-bottom-color:#fff}
.ct-note{margin-top:auto;font-size:.88rem;line-height:1.6;color:#fff;background:rgba(0,0,0,.18);padding:18px 20px;border-radius:18px;display:flex;gap:12px;align-items:flex-start}
.ct-note svg{flex-shrink:0;margin-top:2px;color:rgba(207,218,208,.95)}

/* right: paper */
.ct-right{position:relative;border-radius:0 36px 36px 0;background:#fff;padding:48px 44px 44px;display:flex;flex-direction:column;gap:22px;border:1px solid rgba(222,223,218,.8);border-left:0}
.ct-right::before,.ct-right::after{content:"";position:absolute;left:-15px;width:30px;height:30px;border-radius:50%;background:var(--bg);z-index:3}
.ct-right::before{top:-15px}.ct-right::after{bottom:-15px}
.ct-head{display:flex;align-items:center;gap:12px;padding-right:84px;min-height:64px}
.ct-head h3{font-size:1.55rem;font-weight:800;letter-spacing:-.025em;color:var(--ink);margin:0}
.ct-head .ct-chip{background:rgba(36,60,143,.08);border-color:transparent;color:var(--blue)}
.ct-stamp{position:absolute;top:30px;right:34px;width:64px;height:76px;transform:rotate(7deg);background:var(--bg);display:grid;place-items:center;color:var(--blue);
  -webkit-mask:radial-gradient(circle 4px at 4px 4px,transparent 98%,#000) -4px -4px/12px 12px;mask:radial-gradient(circle 4px at 4px 4px,transparent 98%,#000) -4px -4px/12px 12px;
  outline:0}
.ct-stamp-in{width:48px;height:60px;border:2px solid var(--blue);border-radius:4px;display:grid;place-items:center;background:rgba(207,218,208,.55)}

.ct-form{display:flex;flex-direction:column;gap:20px}
.ct-right .ct-field{width:100%;box-sizing:border-box;padding:14px 4px;border:0;border-bottom:2px solid var(--line);border-radius:0;background:transparent;font-size:.98rem;color:var(--ink);outline:none;box-shadow:none;transition:border-color .25s ease,box-shadow .25s ease}
.ct-right .ct-field::placeholder{color:var(--mute);opacity:1}
.ct-right .ct-field:focus,.ct-right .ct-field.is-focus,.ct-right .ct-select.open{border-bottom-color:var(--blue);box-shadow:0 10px 14px -12px rgba(36,60,143,.55)}
.ct-right textarea.ct-field{line-height:1.6;padding:14px;resize:vertical;min-height:120px;border:1px solid var(--line);border-radius:14px;background:#fff;border-bottom:1px solid var(--line)}
.ct-right textarea.ct-field:focus,.ct-right textarea.ct-field.is-focus{border-color:var(--blue);box-shadow:0 0 0 3px rgba(36,60,143,0.12)}
.ct-select{display:flex;justify-content:space-between;align-items:center;cursor:pointer;user-select:none}
.ct-caret{transition:transform .25s ease;color:var(--mute)}
.ct-select.open .ct-caret{transform:rotate(180deg);color:var(--blue)}
.ct-menu{position:absolute;top:calc(100% + 10px);left:0;right:0;background:#fff;border-radius:20px;border:1px solid var(--line);box-shadow:0 18px 44px rgba(0,0,0,.14);z-index:50;padding:8px;animation:ctPop .2s cubic-bezier(.16,1,.3,1) both}
.ct-opt{padding:13px 16px;border-radius:12px;font-size:.95rem;font-weight:500;color:var(--ink);cursor:pointer;display:flex;justify-content:space-between;align-items:center;transition:background .2s ease}
.ct-opt:hover{background:var(--bg)}
.ct-opt.sel{font-weight:600;color:var(--blue);background:rgba(36,60,143,.08)}
@keyframes ctPop{from{opacity:0;transform:translateY(-6px) scale(.98)}to{opacity:1;transform:none}}

.ct-right .ct-submit{width:100%;margin-top:4px;padding:16px 24px;border-radius:99px;font-weight:700;font-size:1.02rem;color:#fff;border:0;cursor:pointer;background:linear-gradient(135deg,var(--blue) 0%,#172a6b 100%);box-shadow:0 12px 26px rgba(36,60,143,.3);transition:transform .2s ease,box-shadow .2s ease}
.ct-right .ct-submit:hover{transform:translateY(-3px);box-shadow:0 18px 32px rgba(36,60,143,.36)}
.ct-right .ct-submit.off{background:rgba(36,60,143,.55);opacity:.85;cursor:not-allowed;box-shadow:none;transform:none}
.ct-sent{padding:40px 26px;text-align:center;border-radius:24px;border:2px dashed rgba(36,60,143,.35);background:linear-gradient(135deg,rgba(36,60,143,.03) 0%,rgba(207,218,208,.4) 100%);transform:rotate(-1.2deg)}

/* FAQ */
.ct-faq{display:grid;grid-template-columns:minmax(0,4fr) minmax(0,7fr);gap:64px;margin-top:84px;align-items:start}
.ct-faq-side{position:sticky;top:96px}
.ct-badge{display:inline-flex;align-items:center;gap:8px;padding:6px 16px;border-radius:99px;background:rgba(36,60,143,.08);color:var(--blue);font-size:.82rem;font-weight:700;letter-spacing:.06em;margin-bottom:18px}
.ct-faq-side h2{font-size:clamp(2rem,4.4vw,3.1rem);font-weight:800;letter-spacing:-.04em;line-height:1.05;color:var(--ink);margin:0 0 16px}
.ct-faq-side p{color:var(--mute);font-size:1rem;line-height:1.7;margin:0;max-width:340px}
.ct-list{}
.ct-row{position:relative;cursor:pointer;transition:background .25s ease}
.ct-row:not(:first-child){border-top:1px solid var(--line)}
.ct-row:hover{background:rgba(207,218,208,.28)}
.ct-row.open{background:linear-gradient(90deg,rgba(36,60,143,.07),transparent 70%)}
.ct-row.open::before{content:"";position:absolute;left:0;top:-1px;bottom:0;width:5px;background:var(--blue)}
.ct-q{display:flex;justify-content:space-between;align-items:center;gap:18px;padding:24px 22px}
.ct-q span{font-weight:700;font-size:1.04rem;letter-spacing:-.012em;color:var(--ink);transition:color .2s ease}
.ct-row.open .ct-q span{color:var(--blue)}
.ct-plus{width:34px;height:34px;border-radius:50%;border:2px solid var(--ink);display:grid;place-items:center;flex-shrink:0;color:var(--ink);transition:transform .35s cubic-bezier(.2,.8,.2,1),background .25s ease,color .25s ease,border-color .25s ease}
.ct-row.open .ct-plus{transform:rotate(180deg);background:var(--blue);border-color:var(--blue);color:#fff}
.ct-a{display:grid;grid-template-rows:0fr;transition:grid-template-rows .35s cubic-bezier(.2,.8,.2,1)}
.ct-row.open .ct-a{grid-template-rows:1fr}
.ct-a>div{overflow:hidden}
.ct-a p{color:var(--mute);line-height:1.7;font-size:.96rem;margin:0;padding:0 70px 26px 22px}
.ct-row:focus-visible,.ct-right .ct-field:focus-visible{outline:3px solid var(--blue);outline-offset:2px}

@media (max-width:900px){
  .ct-ticket{grid-template-columns:1fr;overflow:hidden;border-radius:28px}
  .ct-left{border-radius:28px 28px 0 0;padding:36px 22px;gap:22px}
  .ct-left::after{right:20px;left:20px;top:auto;bottom:0;border-right:0;border-bottom:2px dashed rgba(255,255,255,.45)}
  .ct-right{border-radius:0 0 28px 28px;border-left:1px solid rgba(222,223,218,.8);padding:36px 20px 32px}
  .ct-right::before,.ct-right::after{display:none!important}
  .ct-head{padding-right:0;min-height:auto}
  .ct-stamp{display:none!important}
  .ct-faq{grid-template-columns:1fr;gap:32px;margin-top:64px}
  .ct-faq-side{position:static}
  .ct-a p{padding-right:24px}
}
@media (prefers-reduced-motion:reduce){
  .ct-mail,.ct-plus,.ct-a,.ct-row,.ct-right .ct-submit{transition:none}
  .ct-menu{animation:none}
}
`;

export default function Contact() {
  const [user, setUser] = useState(null);
  const [sent, setSent] = useState(false);
  const [type, setType] = useState('any_feedback');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [orderId, setOrderId] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [openFaq, setOpenFaq] = useState({});
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [focusedInput, setFocusedInput] = useState(null);

  const [submitting, setSubmitting] = useState(false);

  const toggleFaq = (idx) => setOpenFaq((prev) => ({ ...prev, [idx]: !prev[idx] }));

  const typeLabels = {
    'any_feedback': 'Any Feedback',
    'order_issues': 'Order Issues',
    'other_enquiries': 'Other Enquiries'
  };

  useEffect(() => {
    fetch('/api/users/me')
      .then((r) => r.json())
      .then((d) => {
        if (d.user) {
          setUser(d.user);
          setName(d.user.name);
          setEmail(d.user.email);
        }
      });
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!user) return;
    setErrorMsg('');

    const trimmedOrderId = String(orderId || '').trim();
    if (trimmedOrderId) {
      const userOrders = Array.isArray(user.orders) ? user.orders : [];
      const isValidOrder = userOrders.some(
        o => String(o.number || '').toLowerCase() === trimmedOrderId.toLowerCase() ||
             String(o.id || '').toLowerCase() === trimmedOrderId.toLowerCase()
      );
      if (!isValidOrder && userOrders.length > 0) {
        setErrorMsg('Invalid Order ID. Please enter one of your actual Order IDs from your account.');
        return;
      }
    }

    if (type === 'order_issues' && !trimmedOrderId) {
      setErrorMsg('Please provide your Order ID for order-related issues.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/queries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, name, email, message, order_id: trimmedOrderId })
      });
      const data = await res.json();
      if (res.ok) {
        setSent(true);
      } else {
        setErrorMsg(data.error || 'Failed to submit message.');
      }
    } catch (err) {
      setErrorMsg('An error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitting) {
    return <Loading />;
  }

  return (
    <div style={{ position: 'relative', overflow: 'hidden' }}>
      <style dangerouslySetInnerHTML={{__html: css}} />

      {/* Background Decorative Ambient Blur Orbs */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '-10%',
          left: '15%',
          width: 450,
          height: 450,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(36, 60, 143, 0.08) 0%, rgba(36, 60, 143, 0) 70%)',
          pointerEvents: 'none',
          zIndex: 0
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '35%',
          right: '-5%',
          width: 400,
          height: 400,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(207, 218, 208, 0.35) 0%, rgba(207, 218, 208, 0) 70%)',
          pointerEvents: 'none',
          zIndex: 0
        }}
      />

      <div className="wrap" style={{ maxWidth: 1100, padding: '48px 20px 96px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
        {/* Top Section: one ticket, support details + send message */}
        <div className="ct-ticket">
          {/* Left Support Panel */}
          <div className="ct-left">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, minHeight: 64, marginBottom: 8 }}>
                <div className="ct-chip" style={{ width: 44, height: 44, borderRadius: 14, flexShrink: 0 }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                </div>
                <h1 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.3rem)', fontWeight: 800, color: '#fff', margin: 0, lineHeight: 1.15 }}>
                  Get in{' '}
                  <span style={{ position: 'relative', display: 'inline-block' }}>
                    Touch
                    <svg viewBox="0 0 100 14" preserveAspectRatio="none" fill="none" style={{ position: 'absolute', left: 0, bottom: -4, width: '100%', height: '8px' }}>
                      <path d="M2 9 Q 15 1, 28 8 T 54 8 T 80 7 T 98 5" stroke="var(--sage)" strokeWidth="4" strokeLinecap="round"/>
                    </svg>
                  </span>
                </h1>
              </div>

              <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--sage)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 18, paddingLeft: 58 }}>
                SUPPORT, FEEDBACK &amp; ENQUIRIES
              </div>

              <p className="ct-lead">
                We're here to help! Whether you have feedback to share, need assistance with an order, want to report a website issue, or have any other questions, feel free to reach out to us.
              </p>
            </div>

            {/* Email Us Box */}
            <div className="ct-mail">
              <div className="ct-mail-ic">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
              </div>
              <div>
                <small>EMAIL US DIRECTLY</small>
                <a href="mailto:support@bm2group.in">support@bm2group.in</a>
              </div>
            </div>

            {/* Note Box */}
            <div className="ct-note">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              <div>
                <b style={{ fontWeight: 700 }}>For order-related issues:</b> Please include your Order ID and relevant details so our team can assist you faster.
              </div>
            </div>
          </div>

          {/* Right Send Message Panel */}
          <div className="ct-right">
            <div className="ct-stamp" aria-hidden="true">
              <div className="ct-stamp-in">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
                  <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
                  <line x1="6" y1="1" x2="6" y2="4" />
                  <line x1="10" y1="1" x2="10" y2="4" />
                  <line x1="14" y1="1" x2="14" y2="4" />
                </svg>
              </div>
            </div>

            <div className="ct-head">
              <div className="ct-chip">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </div>
              <h3>Send a Message</h3>
            </div>

            {sent ? (
              <div className="ct-sent">
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: '50%',
                    background: 'var(--blue)',
                    color: '#fff',
                    display: 'grid',
                    placeItems: 'center',
                    margin: '0 auto 16px',
                    boxShadow: '0 6px 20px rgba(36, 60, 143, 0.3)'
                  }}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <h4 style={{ color: 'var(--blue)', marginBottom: 8, fontSize: '1.15rem', fontWeight: 800 }}>
                  Message Sent Successfully!
                </h4>
                <p style={{ color: 'var(--mute)', fontSize: '0.94rem', lineHeight: 1.55, maxWidth: 360, margin: '0 auto 20px' }}>
                  Thank you. We will review your message and reply within one working day.
                </p>
                <button
                  className="btn ct-submit"
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setType('');
                    setOrderId('');
                    setMessage('');
                  }}
                >
                  Submit New Message
                </button>
              </div>
            ) : (
              <form className="form ct-form" onSubmit={submit}>
                {/* Custom Dropdown */}
                <div style={{ position: 'relative' }}>
                  <select value={type} onChange={() => {}} required style={{ position: 'absolute', opacity: 0, pointerEvents: 'none', height: 0, width: 0 }}>
                    <option value="" disabled></option>
                    <option value="any_feedback">Any Feedback</option>
                    <option value="order_issues">Order Issues</option>
                    <option value="other_enquiries">Other Enquiries</option>
                  </select>

                  <div
                    className={'ct-field ct-select' + (dropdownOpen ? ' open' : '')}
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    style={{ color: type ? 'var(--ink)' : 'var(--mute)' }}
                  >
                    <span style={{ fontWeight: type ? 600 : 400 }}>{type ? typeLabels[type] : '---Select Type---'}</span>
                    <div className="ct-caret">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </div>
                  </div>

                  {dropdownOpen && (
                    <div className="ct-menu">
                      {[
                        { val: 'any_feedback', label: 'Any Feedback' },
                        { val: 'order_issues', label: 'Order Issues' },
                        { val: 'other_enquiries', label: 'Other Enquiries' }
                      ].map((opt) => (
                        <div
                          key={opt.val}
                          className={'ct-opt' + (type === opt.val ? ' sel' : '')}
                          onClick={() => {
                            setType(opt.val);
                            setDropdownOpen(false);
                          }}
                        >
                          <span>{opt.label}</span>
                          {type === opt.val && (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <input
                  className={'ct-field' + (focusedInput === 'orderId' ? ' is-focus' : '')}
                  placeholder={type === 'order_issues' ? 'Enter Order ID (Required)' : 'Order ID (Optional)'}
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  onFocus={() => setFocusedInput('orderId')}
                  onBlur={() => setFocusedInput(null)}
                />

                <textarea
                  className={'ct-field' + (focusedInput === 'message' ? ' is-focus' : '')}
                  required
                  rows={3}
                  placeholder="How can we help you today?"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onFocus={() => setFocusedInput('message')}
                  onBlur={() => setFocusedInput(null)}
                />

                {errorMsg && (
                  <div style={{ padding: '10px 14px', borderRadius: 10, background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', fontSize: '0.88rem', fontWeight: 600 }}>
                    {errorMsg}
                  </div>
                )}

                {user ? (
                  <button className="btn ct-submit" type="submit">
                    Submit
                  </button>
                ) : (
                  <button className="btn ct-submit off" type="button" disabled>
                    Login to Submit
                  </button>
                )}
              </form>
            )}
          </div>
        </div>

        {/* Bottom Section: Frequently Asked Questions */}
        <div className="ct-faq">
          <div className="ct-faq-side">
            <div className="ct-badge">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              FAQ
            </div>
            <h2>Frequently Asked Questions</h2>
            <p>Everything you need to know about ordering, shipping, and returns.</p>
          </div>

          <div className="ct-list">
            {FAQ.map(([q, a], idx) => {
              const isOpen = !!openFaq[idx];
              return (
                <div
                  key={q}
                  className={'ct-row' + (isOpen ? ' open' : '')}
                  role="button"
                  tabIndex={0}
                  aria-expanded={isOpen}
                  onClick={() => toggleFaq(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleFaq(idx);
                    }
                  }}
                >
                  <div className="ct-q">
                    <span>{q}</span>
                    <div className="ct-plus">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </div>
                  </div>
                  <div className="ct-a">
                    <div>
                      <p>{a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
