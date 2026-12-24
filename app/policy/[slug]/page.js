"use client";

import {notFound} from 'next/navigation';
import {useState, useEffect, Fragment} from 'react';

const P={
  cancellation:['Cancellation Policy',['Orders can be cancelled within 2 hours of placing them before printing begins. For Cash on Delivery (COD) orders, please ensure availability to avoid RTO return losses. Prepaid orders receive priority processing and special discounts.']]
};

function IconPackage({size=20, color="currentColor"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
      <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
      <line x1="12" y1="22.08" x2="12" y2="12"></line>
    </svg>
  );
}

function IconAlertTriangle({size=20, color="currentColor"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
      <line x1="12" y1="9" x2="12" y2="13"></line>
      <line x1="12" y1="17" x2="12.01" y2="17"></line>
    </svg>
  );
}

function IconClock({size=20, color="currentColor"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"></circle>
      <polyline points="12 6 12 12 16 14"></polyline>
    </svg>
  );
}

function IconClipboard({size=20, color="currentColor"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
      <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
    </svg>
  );
}

function IconRocket({size=20, color="currentColor"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"></path>
      <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"></path>
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 3 0 3 0z"></path>
      <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-3 0-3z"></path>
    </svg>
  );
}

function IconScissors({size=20, color="currentColor"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="6" cy="6" r="3"></circle>
      <circle cx="6" cy="18" r="3"></circle>
      <line x1="20" y1="4" x2="8.12" y2="15.88"></line>
      <line x1="14.47" y1="14.48" x2="20" y2="20"></line>
      <line x1="8.12" y1="8.12" x2="12" y2="12"></line>
    </svg>
  );
}

function IconTruck({size=20, color="currentColor"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="3" width="15" height="13"></rect>
      <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
      <circle cx="5.5" cy="18.5" r="2.5"></circle>
      <circle cx="18.5" cy="18.5" r="2.5"></circle>
    </svg>
  );
}

function IconSearch({size=20, color="currentColor"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"></circle>
      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
  );
}

function IconCheckCircle({size=20, color="currentColor"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
      <polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
  );
}

function IconAward({size=20, color="currentColor"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="7"></circle>
      <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline>
    </svg>
  );
}

function IconBuilding({size=20, color="currentColor"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect>
      <line x1="9" y1="22" x2="9" y2="12"></line>
      <line x1="15" y1="22" x2="15" y2="12"></line>
      <line x1="12" y1="6" x2="12" y2="6.01"></line>
      <line x1="12" y1="10" x2="12" y2="10.01"></line>
      <line x1="8" y1="6" x2="8" y2="6.01"></line>
      <line x1="8" y1="10" x2="8" y2="10.01"></line>
      <line x1="16" y1="6" x2="16" y2="6.01"></line>
      <line x1="16" y1="10" x2="16" y2="10.01"></line>
    </svg>
  );
}

function IconHeadphones({size=20, color="currentColor"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 18v-6a9 9 0 0 1 18 0v6"></path>
      <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path>
    </svg>
  );
}

export default function Policy({params}){
  const {slug}=params;
  const [giftPackingCharge, setGiftPackingCharge] = useState(47.2);
  const [openShipping, setOpenShipping] = useState({0: true});
  const toggleShipping = (idx) => setOpenShipping(prev => ({...prev, [idx]: !prev[idx]}));

  useEffect(() => {
    if (slug === 'shipping') {
      fetch('/api/globalConfigs')
        .then(r => r.json())
        .then(data => {
          if (data && data.gift_packing_charge !== undefined) {
            setGiftPackingCharge(data.gift_packing_charge);
          }
        })
        .catch(() => {});
    }
  }, [slug]);

  if (slug === 'returns') {
    const css = `
.rp{position:relative;max-width:1180px;margin:0 auto;padding:clamp(20px,4vw,40px) clamp(12px,3vw,20px) 80px;isolation:isolate;overflow-x:clip}
.rp *,.rp *::before,.rp *::after{box-sizing:border-box}
.rp h1,.rp h2,.rp h3,.rp p,.rp ul,.rp ol{margin:0;padding:0}
.rp ul,.rp ol{list-style:none}
.rp a{text-decoration:none}

@keyframes rpUp{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
@keyframes rpFloat{0%,100%{transform:translateY(0) rotate(-8deg)}50%{transform:translateY(-10px) rotate(-4deg)}}
@keyframes rpBar{to{background-position:200% 0}}
@keyframes rpPulse{0%{box-shadow:0 0 0 0 rgba(255,255,255,.55)}70%{box-shadow:0 0 0 12px rgba(255,255,255,0)}100%{box-shadow:0 0 0 0 rgba(255,255,255,0)}}
.rp-in{opacity:0;animation:rpUp .6s cubic-bezier(.2,.8,.2,1) forwards;animation-delay:calc(var(--d,0)*70ms)}

/* ---------- hero ---------- */
.rp-hero{position:relative;overflow:hidden;border-radius:40px;padding:68px 56px;margin-bottom:28px;color:#fff;
  background:
    radial-gradient(rgba(255,255,255,.13) 1.2px,transparent 1.4px) 0 0/20px 20px,
    linear-gradient(140deg,#172a6b 0%,var(--blue,#243c8f) 65%,#3a56c4 100%);
  box-shadow:0 34px 64px rgba(36,60,143,.22);animation:rpUp .8s cubic-bezier(.2,.8,.2,1) both}
.rp-hero::after{content:"";position:absolute;right:-90px;bottom:-110px;width:380px;height:380px;border-radius:50%;border:2px solid rgba(255,255,255,.18);box-shadow:0 0 0 38px rgba(255,255,255,.05),0 0 0 80px rgba(255,255,255,.03)}
.rp-mark{position:absolute;right:48px;top:36px;opacity:.12;transform:rotate(8deg);pointer-events:none}
.rp-hero h1{position:relative;z-index:1;font-size:clamp(2.6rem,6vw,4.8rem);font-weight:800;letter-spacing:-.045em;line-height:1.02;color:#fff;margin:0 0 24px}
.rp-date{position:relative;z-index:1;display:inline-flex;align-items:center;justify-content:center;margin-top:16px;padding:8px 22px;border-radius:999px;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.35);backdrop-filter:blur(8px);color:#fff;font-size:.88rem;font-weight:700;white-space:nowrap;width:fit-content;max-width:100%;box-sizing:border-box}

/* ---------- main layout ---------- */
.rp-main{display:grid;gap:26px;margin-top:32px;min-width:0}
.rp-card{position:relative;scroll-margin-top:96px;border-radius:30px;background:#fff;padding:clamp(20px,3.5vw,34px);
  border:1px solid var(--line,#e2e8f0);box-shadow:0 18px 40px -30px rgba(36,60,143,.4);overflow:hidden}
.rp-card::before{content:"";position:absolute;inset:0 0 auto 0;height:4px;background:linear-gradient(90deg,#ff7a59,#ffb347,#6a5cff,#ff7a59);background-size:200% 100%;animation:rpBar 7s linear infinite}

.rp-head{display:flex;align-items:center;gap:14px;margin-bottom:18px}
.rp-ico{flex:0 0 48px;width:48px;height:48px;border-radius:16px;display:grid;place-items:center;color:#fff;transform:rotate(-6deg);
  background:linear-gradient(135deg,var(--a,#ff7a59),var(--b,#6a5cff));box-shadow:0 14px 24px -12px var(--a,#ff7a59)}
.rp-head h2{flex:1;min-width:0;font-size:clamp(1.15rem,2.6vw,1.5rem);font-weight:800;letter-spacing:-.02em;line-height:1.25;word-break:break-word;color:var(--ink)}
.rp-p{line-height:1.75;color:var(--ink)}

/* overview */
.rp-over{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:22px;align-items:stretch}
.rp-ticket{position:relative;display:flex;align-items:center;padding:22px 22px 22px 30px;border-radius:22px;
  background:linear-gradient(135deg,rgba(36,60,143,.08),rgba(106,92,255,.08));border:2px dashed rgba(36,60,143,.35)}
.rp-ticket::before,.rp-ticket::after{content:"";position:absolute;left:-12px;width:22px;height:22px;border-radius:50%;background:var(--bg,#f6f7f4);border:1px solid var(--line,#e2e8f0)}
.rp-ticket::before{top:-11px}.rp-ticket::after{bottom:-11px}
.rp-ticket p{line-height:1.7;color:var(--blue);font-weight:700}

/* tiles */
.rp-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px}
.rp-tile{position:relative;padding:22px 20px 20px;border-radius:22px;background:var(--bg,#f6f7f4);border:1px solid var(--line,#e2e8f0);
  transition:transform .3s cubic-bezier(.2,.8,.2,1),box-shadow .3s,background .3s}
.rp-tile::before{content:"";position:absolute;left:20px;top:0;width:44px;height:4px;border-radius:0 0 6px 6px;background:var(--c,var(--blue))}
.rp-tile:hover{transform:translateY(-6px);background:#fff;box-shadow:0 24px 40px -26px rgba(36,60,143,.55)}
.rp-tile h3{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:1.05rem;font-weight:800;color:var(--ink);margin-bottom:8px}
.rp-tile h3 svg{flex:0 0 auto}
.rp-tile p{font-size:.9rem;color:var(--mute);line-height:1.65}
.rp-tile ul{display:grid;gap:10px;font-size:.9rem;color:var(--ink);line-height:1.6}
.rp-tile ol{display:grid;gap:10px;font-size:.9rem;color:var(--ink);line-height:1.6;counter-reset:rpo}
.rp-tile ol li{display:flex;align-items:flex-start;gap:12px;counter-increment:rpo}
.rp-tile ol li::before{content:counter(rpo);flex-shrink:0;width:22px;height:22px;margin-top:2px;border-radius:8px;display:grid;place-items:center;
  background:var(--blue);color:#fff;font-size:.72rem;font-weight:800}

.rp-tile ul li{position:relative;padding-left:26px}
.rp-tile ul li::before{content:"";position:absolute;left:0;top:.5em;width:14px;height:14px;border-radius:5px;background:linear-gradient(135deg,#ff7a59,#6a5cff);transform:rotate(12deg)}
.rp-tile ul li::after{content:"";position:absolute;left:4px;top:calc(.5em + 3px);width:6px;height:3px;border-left:2px solid #fff;border-bottom:2px solid #fff;transform:rotate(-45deg)}
.rp-note{margin-top:12px;padding:11px 13px;border-radius:12px;background:#fff;border:1px dashed #c7cde4;font-size:.84rem;color:var(--mute);line-height:1.6}
.rp-lead{line-height:1.75;color:var(--ink);margin-bottom:22px}

.rp-list{display:grid;gap:14px;margin:0;padding:20px 22px!important;border-radius:20px;background:var(--bg,#f6f7f4);border:1px solid var(--line,#e2e8f0);list-style:none}
.rp-list li{position:relative;margin:0!important;padding:0 0 0 32px!important;min-height:22px;line-height:1.7;color:var(--ink);list-style:none}
.rp-list li::before{content:"";position:absolute;left:0;top:3px;width:20px;height:20px;border-radius:7px;background:linear-gradient(135deg,#ff7a59,#6a5cff);transform:rotate(0)}
.rp-list li::after{content:"";position:absolute;left:5px;top:8px;width:10px;height:5px;border-left:2px solid #fff;border-bottom:2px solid #fff;transform:rotate(-45deg)}

.rp-tag{display:inline-block;font-size:.7rem;font-weight:800;letter-spacing:.1em;padding:4px 10px;border-radius:999px;background:#fff;border:1px solid var(--line,#e2e8f0)}

/* timeline */
.rp-tl{position:relative;display:grid;gap:14px;margin-top:6px;padding-left:4px}
.rp-tl::before{content:"";position:absolute;left:25px;top:26px;bottom:26px;width:3px;border-radius:3px;background:linear-gradient(#ff7a59,#6a5cff,#2ee6a6)}
.rp-step{position:relative;display:grid;grid-template-columns:44px minmax(0,1fr);gap:16px;align-items:start}
.rp-node{position:relative;z-index:1;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:#fff;color:var(--blue);
  font-size:.8rem;font-weight:800;border:3px solid var(--blue);box-shadow:0 0 0 5px #fff}
.rp-step.hl .rp-node{background:linear-gradient(135deg,#ff7a59,#6a5cff);color:#fff;border-color:#fff;animation:rpPulse 2.2s infinite;box-shadow:0 0 0 5px #fff,0 10px 20px -8px #6a5cff}
.rp-sbox{position:relative;display:flex;align-items:flex-start;gap:14px;padding:16px 18px;padding-right:96px;border-radius:20px;background:var(--bg,#f6f7f4);
  border:1px solid var(--line,#e2e8f0);transition:transform .3s cubic-bezier(.2,.8,.2,1),box-shadow .3s}
.rp-sbox:hover{transform:translateX(6px);box-shadow:0 18px 32px -24px rgba(36,60,143,.6)}
.rp-step.hl .rp-sbox{background:linear-gradient(135deg,rgba(255,122,89,.1),rgba(106,92,255,.1));border-color:var(--blue)}
.rp-sico{flex:0 0 40px;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:#fff;border:1px solid var(--line,#e2e8f0)}
.rp-sbox h3{font-size:1.02rem;font-weight:800;color:var(--ink);margin-bottom:3px}
.rp-sbox p{font-size:.88rem;color:var(--mute);line-height:1.55}
.rp-step.hl .rp-sbox p{color:var(--blue);font-weight:700}
.rp-spill{position:absolute;top:12px;right:12px;font-size:.7rem;font-weight:800;letter-spacing:.06em;color:var(--mute);background:#fff;padding:3px 9px;border-radius:999px;border:1px solid var(--line,#e2e8f0)}

/* contact */
.rp-contact{position:relative;scroll-margin-top:96px;border-radius:30px;padding:clamp(22px,4vw,38px);color:#fff;overflow:hidden;
  background:radial-gradient(500px 240px at 100% 0%,rgba(255,122,89,.35),transparent 60%),linear-gradient(135deg,#0f1a4d,var(--blue,#243c8f));
  box-shadow:0 36px 70px -36px rgba(36,60,143,.8)}
.rp-contact .rp-head h2{color:#fff}
.rp-contact .rp-p{color:rgba(255,255,255,.85)}
.rp-contact .rp-p b{color:#fff}
.rp-rows{display:grid;gap:0;margin-top:18px;border-radius:20px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(8px);overflow:hidden}
.rp-row{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding:16px 20px}
.rp-row+.rp-row{border-top:1px solid rgba(255,255,255,.15)}
.rp-row span{color:rgba(255,255,255,.65)}
.rp-row b{text-align:right;word-break:break-word;color:#fff}
.rp-mail{color:#fff;font-weight:700;word-break:break-all;border-bottom:2px solid #ffb347}
.rp-btn{position:relative;overflow:hidden;display:inline-block;background:#fff;color:var(--blue,#243c8f);padding:10px 18px;border-radius:999px;font-size:.88rem;font-weight:800;
  transition:transform .2s,box-shadow .25s}
.rp-btn:hover{transform:translateY(-3px);box-shadow:0 16px 26px -12px rgba(0,0,0,.6)}

@media(max-width:900px){
  .rp-over{grid-template-columns:minmax(0,1fr)}
  .rp-stamp{display:none}
}
@media(max-width:520px){
  .rp-hero{border-radius:26px}
  .rp-card,.rp-contact{border-radius:24px}
  .rp-sbox{padding-right:18px;padding-top:46px}
  .rp-spill{top:12px;left:18px;right:auto}
  .rp-step{grid-template-columns:36px minmax(0,1fr);gap:10px}
  .rp-node{width:36px;height:36px;font-size:.72rem}
  .rp-tl::before{left:21px}
  .rp-row b{text-align:left}
}
@media(prefers-reduced-motion:reduce){.rp *,.rp *::before{animation:none!important;opacity:1!important;transform:none!important}}
`;

    const steps = [
      {step: '01', title: 'Customer Submits Claim', desc: 'Includes video & photo proof within 7 days of delivery.', icon: <IconClipboard size={20} color="var(--blue)" />},
      {step: '02', title: 'Claim Inspection & Approval', desc: 'Reviewed and approved within 24–48 hours by support.', icon: <IconSearch size={20} color="var(--blue)" />},
      {step: '03', title: 'Courier Pickup / Replacement Dispatch', desc: 'Item picked up or fresh print initiated immediately.', icon: <IconTruck size={20} color="var(--blue)" />},
      {step: '04', title: 'Quality Verification', desc: 'Returned item received & checked at our facility.', icon: <IconCheckCircle size={20} color="var(--blue)" />},
      {step: '05', title: 'Resolution Issued', desc: 'Replacement Shipped (2-3 days) OR Refund Granted (2-3 days).', icon: <IconAward size={20} color="var(--blue)" />, highlight: true}
    ];

    const Head = ({icon, a, b, children}) => (
      <div className="rp-head">
        <span className="rp-ico" style={{'--a': a, '--b': b}}>{icon}</span>
        <h2>{children}</h2>
      </div>
    );

    return (
      <div className="rp">
        <style dangerouslySetInnerHTML={{__html: css}}/>

        {/* Hero */}
        <div className="rp-hero rp-in">
          <div className="rp-mark" aria-hidden="true"><IconPackage size={300} color="#fff" /></div>
          <h1>Refund &amp; Return <span className="grad">Policy<svg viewBox="0 0 100 14" preserveAspectRatio="none" fill="none"><path d="M2 9 Q 15 1, 28 8 T 54 8 T 80 7 T 98 5" stroke="var(--sage)" strokeWidth="4" strokeLinecap="round"/></svg></span></h1>
          <div className="rp-date">Last Updated: November 11, 2026</div>
        </div>

        <div className="rp-main">
          {/* Overview */}
          <div className="rp-card rp-in" id="rp-0" style={{'--d': 3}}>
            <Head icon={<IconPackage size={24} color="#fff" />} a="#ff7a59" b="#ffb347">Small-Batch Custom Craftsmanship</Head>
            <div className="rp-over">
              <p className="rp-p">
                At <b>BM2 Sipware</b>, every product is printed on demand with small-batch precision. Because our products are custom-made specifically for your order, <b>we do not offer returns, exchanges, or refunds for change of mind or incorrect item selection.</b>
              </p>
              <div className="rp-ticket">
                <p>However, if your order arrives damaged, defective, or gets lost during transit, we are fully committed to making it right.</p>
              </div>
            </div>
          </div>

          {/* Section 1 */}
          <div className="rp-card rp-in" id="rp-1" style={{'--d': 4}}>
            <Head icon={<IconAlertTriangle size={24} color="#fff" />} a="#ff4d6d" b="#ff9a6b">1. Damaged or Defective Products</Head>
            <p className="rp-lead">
              Despite strict quality checks, products can occasionally be damaged in transit due to courier mishandling. If you receive a misprinted, chipped, or damaged item:
            </p>
            <div className="rp-tiles">
              <div className="rp-tile" style={{'--c': '#ff7a59'}}>
                <h3><IconClock size={18} color="var(--blue)" /> Timeframe</h3>
                <p>You must submit a replacement or refund request within <b>7 days</b> of delivery. Requests submitted after 7 days will incur standard reprinting and reshipping charges.</p>
              </div>
              <div className="rp-tile" style={{'--c': '#6a5cff'}}>
                <h3><IconClipboard size={18} color="var(--blue)" /> Required Proof of Defect</h3>
                <p style={{marginBottom: 10}}>We make it easy and hassle-free to claim a replacement or refund. Simply provide:</p>
                <ul>
                  <li>Clear photos of the damaged/defective product and original packaging showing the shipping label, OR</li>
                  <li>A short unboxing video showing the shipping label and the item being opened.</li>
                </ul>
                <div className="rp-note">
                  <i>Note: Providing clear photos or an unboxing video helps our support team verify your claim instantly and dispatch your 100% free replacement without any delay!</i>
                </div>
              </div>
              <div className="rp-tile" style={{'--c': '#2ee6a6'}}>
                <h3><IconRocket size={18} color="var(--blue)" /> Resolution</h3>
                <ul>
                  <li><b>Replacements:</b> Once approved, a replacement item will be printed and dispatched within <b>2–3 business days</b>.</li>
                  <li><b>Refunds:</b> Approved refunds will be processed to your original payment method or issued as store credit within <b>2–3 business days</b>.</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Section 2 */}
          <div className="rp-card rp-in" id="rp-2" style={{'--d': 5}}>
            <Head icon={<IconScissors size={24} color="#fff" />} a="#6a5cff" b="#3aa0ff">2. Careful Unboxing Requirement</Head>
            <p className="rp-lead">
              Please handle your parcel with care when opening it. Damages caused by scissors, knives, or sharp instruments during unboxing are not eligible for replacement or refund unless:
            </p>
            <ul className="rp-list">
              <li>A complete, unedited unboxing video clearly shows the damage occurring prior to opening.</li>
              <li>Photos of the outer courier packaging/cover are provided.</li>
            </ul>
          </div>

          {/* Section 3 */}
          <div className="rp-card rp-in" id="rp-3" style={{'--d': 6}}>
            <Head icon={<IconTruck size={24} color="#fff" />} a="#14b87a" b="#2ee6a6">3. Package Damage at Time of Delivery</Head>
            <p className="rp-lead">
              If the parcel appears visibly crushed, torn, or damaged upon delivery:
            </p>
            <ul className="rp-list">
              <li>Request the courier delivery agent to add a formal remark noting the package damage in their handheld terminal or delivery sheet before signing.</li>
              <li>Take photos of the outer box before opening it to expedite your replacement claim with courier partners.</li>
            </ul>
          </div>

          {/* Section 4 */}
          <div className="rp-card rp-in" id="rp-4" style={{'--d': 7}}>
            <Head icon={<IconClock size={24} color="#fff" />} a="#f5a623" b="#ff7a59">4. Lost in Transit &amp; Shipping Delays</Head>
            <div className="rp-tiles">
              <div className="rp-tile" style={{'--c': '#ff4d6d'}}>
                <h3><IconPackage size={18} color="var(--blue)" /> A. Lost Shipments</h3>
                <p>If a package is officially confirmed as &quot;Lost in Transit&quot; by our logistics partners, BM2 Sipware will immediately issue a full replacement or refund.</p>
              </div>
              <div className="rp-tile" style={{'--c': '#ffb347'}}>
                <h3><IconClock size={18} color="var(--blue)" /> B. Delivery Delays</h3>
                <p style={{marginBottom: 10}}>If a shipment has not had a delivery attempt made within <b>15 days</b> (Air) or <b>20 days</b> (Surface), you may choose to:</p>
                <ol>
                  <li>Have a replacement produced and shipped at no extra charge.</li>
                  <li>Receive a full refund for the affected order.</li>
                </ol>
              </div>
            </div>
          </div>

          {/* Section 5: Workflow timeline */}
          <div className="rp-card rp-in" id="rp-5" style={{'--d': 8}}>
            <Head icon={<IconCheckCircle size={24} color="#fff" />} a="#6a5cff" b="#ff7a59">5. Return &amp; Replacement Workflow</Head>
            <p className="rp-lead">
              When a legitimate return or replacement claim is submitted, here is how the process works:
            </p>
            <div className="rp-tl">
              {steps.map((s, idx) => (
                <div key={idx} className={`rp-step ${s.highlight ? 'hl' : ''}`}>
                  <span className="rp-node">{s.step}</span>
                  <div className="rp-sbox">
                    <span className="rp-sico">{s.icon}</span>
                    <div style={{minWidth: 0}}>
                      <h3>{s.title}</h3>
                      <p>{s.desc}</p>
                    </div>
                    <span className="rp-spill">STEP {s.step}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 6 */}
          <div className="rp-card rp-in" id="rp-6" style={{'--d': 9}}>
            <Head icon={<IconBuilding size={24} color="#fff" />} a="#1e2a78" b="#6a5cff">6. Important Return Considerations</Head>
            <div className="rp-tiles">
              <div className="rp-tile" style={{'--c': '#243c8f'}}>
                <span className="rp-tag" style={{color: 'var(--blue)'}}>LOGISTICS POLICY</span>
                <h3 style={{margin: '10px 0 6px'}}>Custom Return Address</h3>
                <p>All returns are handled directly through our centralized fulfillment infrastructure. Custom or third-party return addresses are not supported by logistics partners.</p>
              </div>
              <div className="rp-tile" style={{'--c': '#b3261e'}}>
                <span className="rp-tag" style={{color: '#b3261e'}}>SHIPPING REQUIREMENT</span>
                <h3 style={{margin: '10px 0 6px'}}>Address Accuracy</h3>
                <p>Ensure your full shipping address and contact number are accurate at checkout. Packages lost or misdirected due to incorrect buyer address details are not eligible for free reshipping or refunds.</p>
              </div>
            </div>
          </div>

          {/* Section 7: Contact */}
          <div className="rp-contact rp-in" id="rp-7" style={{'--d': 10}}>
            <Head icon={<IconHeadphones size={24} color="#fff" />} a="#ff7a59" b="#6a5cff">7. How to File a Claim</Head>
            <p className="rp-p">
              To report an issue with your order, please contact our support team with your <b>Order ID</b>, <b>Unboxing Video</b>, and <b>Photos</b>:
            </p>
            <div className="rp-rows">
              <div className="rp-row">
                <span>Brand</span>
                <b>BM2 Sipware (A Unit of BM2 Group)</b>
              </div>
              <div className="rp-row">
                <span>Support Email</span>
                <a className="rp-mail" href="mailto:support@bm2group.in">support@bm2group.in</a>
              </div>
              <div className="rp-row">
                <span>Help Desk</span>
                <a className="rp-btn" href="/contact">Visit Contact Page &rarr;</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'shipping') {
    const STATUSES = [
      ['Pickup Scheduled', 'An order for which the Pickup Request has been generated and sent to the courier company is marked with the status \'Pickup Scheduled\'.'],
      ['Pickup error', 'This status indicates that there was an error during the pickup process. The courier company was unable to collect the package from the sender\'s location.'],
      ['Out for Pick Up', 'The courier has been dispatched to collect the package from the sender\'s location. This means the pickup is in progress.'],
      ['Pickup Exception', 'An exception occurred during the pickup process. This could be due to various reasons such as incorrect address, package not ready, or other logistical issues.'],
      ['Pickup Rescheduled', 'The pickup has been rescheduled to a different date or time. This usually happens when the original pickup time was not convenient or there were issues with the initial pickup attempt.'],
      ['Order Picked Up', 'The package has been successfully collected from the sender\'s location by the courier company and is now in their possession.'],
      ['In-transit', 'The package is currently being transported from the pickup location to the destination. It\'s on its way through the courier\'s network.'],
      ['Out for Delivery', 'The package has reached the destination city and is out for final delivery to the recipient\'s address.'],
      ['Undelivered 1st/2nd/3rd Attempt', 'The delivery attempt was unsuccessful. This could be due to recipient not available, incorrect address, or other delivery issues. Multiple attempts will be made before returning the package.'],
      ['Delivered', 'The package has been successfully delivered to the recipient. The delivery process is complete.']
    ];

    const PARTNERS = [
      '/partner-4.avif',
      '/partner-3-55fc5e.avif',
      '/partner-1-422cf3.avif',
      '/partner-6.avif',
      '/partner-5.avif',
      '/partner-2-c40cda.avif'
    ];

    return (
      <div className="ship-root">
        {/* ── HERO ── */}
        <header className="hero">
          <div className="hero-glow" />
          <div className="hero-left">
            <div className="hero-badge">
              <IconTruck size={14} color="var(--blue,#243c8f)" />
              <span>Shipping &amp; Logistics</span>
            </div>
            <h1 className="hero-title">Shipping <span className="grad">Policy<svg viewBox="0 0 100 14" preserveAspectRatio="none" fill="none"><path d="M2 9 Q 15 1, 28 8 T 54 8 T 80 7 T 98 5" stroke="var(--sage)" strokeWidth="4" strokeLinecap="round"/></svg></span></h1>
            <div className="hero-divider">
              <i style={{width:44}} />
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--blue,#243c8f)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
              </svg>
              <i style={{width:44}} />
            </div>
          </div>
          <div className="hero-right">
            <div className="hero-disc" />
            <div className="hero-chip c1"><IconPackage size={26} color="var(--blue,#243c8f)" /></div>
            <div className="hero-chip c2"><IconSearch size={26} color="var(--blue,#243c8f)" /></div>
            <div className="hero-art">
              <IconTruck size={96} color="var(--blue,#243c8f)" />
            </div>
          </div>
        </header>

        <div className="hero-story">
          <p>Trusted national and regional couriers deliver your orders across India with multiple service levels, end-to-end tracking, and COD support.</p>
        </div>

        {/* ── PACKAGING OPTIONS ── */}
        <section className="pk">
          <div className="pk-head">
            <div className="pk-ico"><IconPackage size={24} color="#fff" /></div>
            <h2 className="pk-title">Packaging Options</h2>
            <span className="pk-line" />
          </div>

          {/* Box Packaging */}
          <article className="pk-item default-package">
            <div className="pk-visual">
              <div className="pk-ring" />
              <div className="pk-disc" />
              <span className="pk-tag">DEFAULT PACKAGING</span>
              <img src="/box-packaging.png" alt="Box Packaging" className="pk-img" />
            </div>
            <div className="pk-info">
              <span className="pk-price">₹18 / product (Included in Price)</span>
              <h3 className="pk-name">Box Packaging</h3>
              <span className="pk-index" aria-hidden="true">01</span>
              <p className="pk-desc">
                Our default standard packaging. Ensures maximum safety during transit with 3-ply eco-friendly corrugated boxes designed to prevent damage.
              </p>
              <ul className="pk-feats">
                <li>3-ply sturdy corrugated construction</li>
                <li>Eco-friendly &amp; sustainable material</li>
                <li>Volumetric weight boxes (500g, 1000g, 1500g)</li>
              </ul>
              <div className="pk-why">
                <b>Why box packing?</b>
                <p>Vital for safe delivery, reduces transit damage, and protects your items.</p>
              </div>
            </div>
          </article>

          {/* Gift Packaging */}
          <article className="pk-item alt">
            <div className="pk-visual">
              <div className="pk-ring" />
              <div className="pk-disc" />
              <span className="pk-tag">CUSTOM UPGRADE</span>
              <img src="/gift-packaging.png" alt="Gift Packaging" className="pk-img" />
            </div>
            <div className="pk-info">
              <span className="pk-price">₹{Math.round(Number(giftPackingCharge) || 47)} / product (Incl. GST)</span>
              <h3 className="pk-name">Gift Packaging</h3>
              <span className="pk-index" aria-hidden="true">02</span>
              <p className="pk-desc">
                Custom gift wrapping available for an extra charge. Perfect for birthdays, anniversaries, celebrations, and special occasions.
              </p>
              <ul className="pk-feats">
                <li>Vibrant, premium festival &amp; occasion wrappers</li>
                <li>Products individually gift-wrapped with care</li>
                <li>Adds a personal and thoughtful touch</li>
              </ul>
              <div className="pk-why">
                <b>Why gift packaging?</b>
                <p>Presents products beautifully, creating an unforgettable unboxing moment.</p>
              </div>
            </div>
          </article>
        </section>

        {/* ── SHIPPING FLOW ── */}
        <section className="sec">
          <div className="sec-head">
            <div className="sec-ico"><IconTruck size={22} color="#fff" /></div>
            <h2 className="sec-title">Shipping Flow</h2>
            <p className="sec-sub">
              Efficient and transparent shipping process to ensure your orders reach you on time.
            </p>
          </div>

          <div className="sec-body">
            <div className="flow">
              <div className="flow-line" />

              <div className="flow-step">
                <div className="flow-node"><IconClock size={24} color="var(--blue, #243c8f)" /></div>
                <small className="flow-tag">Step 1</small>
                <h3 className="flow-name">Studio Production</h3>
                <p className="flow-desc">Orders are printed &amp; quality checked within 1-3 business days.</p>
              </div>

              <div className="flow-step">
                <div className="flow-node"><IconPackage size={24} color="var(--blue, #243c8f)" /></div>
                <small className="flow-tag">Step 2</small>
                <h3 className="flow-name">Delivery</h3>
                <p className="flow-desc">Standard courier delivery takes 4-7 business days across India (5-8 business days total delivery time; up to 15 days for remote India Post pin codes).</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── SHIPPING PARTNERS ── */}
        <section className="sec">
          <div className="sec-head">
            <div className="sec-ico"><IconBuilding size={22} color="#fff" /></div>
            <h2 className="sec-title">Shipping Partners</h2>
            <p className="sec-sub">
              Trusted national and regional couriers deliver your orders across India with multiple service levels, end-to-end tracking, and COD support.
            </p>
          </div>

          <div className="sec-body">
            <div className="wall">
              {PARTNERS.map((src, idx) => (
                <div key={idx} className="wall-cell">
                  <img src={src} alt={`Shipping Partner ${idx + 1}`} />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── INDIA POST ── */}
        <section className="sec">
          <div className="sec-head">
            <div className="sec-ico"><IconClock size={22} color="#fff" /></div>
            <h2 className="sec-title">India Post Shipping &amp; Tracking</h2>
          </div>

          <div className="sec-body">
            <ul className="notice">
              <li>We ship through India Post if your pin code isn&apos;t serviced by other couriers.</li>
              <li>India Post delivery timeline varies from <b>3-15 working days</b>.</li>
              <li>India Post courier does not provide end-to-end tracking details.</li>
              <li>You cannot claim for lost/undelivered/POD for India Post orders.</li>
            </ul>
          </div>
        </section>

        {/* ── SHIPPING STATUS ── */}
        <section className="sec last">
          <div className="sec-head">
            <div className="sec-ico"><IconCheckCircle size={22} color="#fff" /></div>
            <h2 className="sec-title">Shipping Status</h2>
            <p className="sec-sub">
              After the shipping label is generated, you can track your order from the dashboard. Click on any status below to learn more:
            </p>
          </div>

          <div className="sec-body">
            <div className="status">
              <div className="status-rail" />
              {STATUSES.map(([title, desc], idx) => {
                const isOpen = !!openShipping[idx];
                return (
                  <div key={title} className={`srow ${isOpen ? 'open' : ''}`}>
                    <span className="sdot" />
                    <button type="button" className="shead" onClick={() => toggleShipping(idx)}>
                      <span className="stitle">{title}</span>
                      <span className="chev">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="6 9 12 15 18 9"></polyline>
                        </svg>
                      </span>
                    </button>
                    <div className="sbody">
                      <div className="sbody-in">
                        <p>{desc}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <style suppressHydrationWarning jsx>{`
          .ship-root {
            max-width: var(--page-width, 1180px);
            margin: 0 auto;
            padding: 36px var(--page-gutter, 20px) 72px;
            color: var(--ink, #0f172a);
            position: relative;
          }

          /* HERO */
          .hero {
            position: relative;
            display: grid;
            grid-template-columns: minmax(0,1.15fr) minmax(0,.85fr);
            gap: 24px;
            align-items: center;
            padding: 24px 0 0;
          }
          .hero-glow {
            position: absolute;
            top: -6%;
            left: 50%;
            transform: translateX(-50%);
            width: 100vw;
            max-width: none;
            height: 420px;
            background: radial-gradient(circle at 70% 30%, rgba(36,60,143,.08) 0%, rgba(207,218,208,.28) 50%, transparent 75%);
            pointer-events: none;
            z-index: 0;
          }
          .hero-left { position: relative; z-index: 1; padding: 20px 0; }
          .hero-badge {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 8px 20px;
            background: #fff;
            border-radius: 99px;
            border: 1px solid var(--line,#e2e8f0);
            font-size: .88rem;
            font-weight: 700;
            color: var(--blue,#243c8f);
            margin-bottom: 24px;
            box-shadow: 0 4px 14px rgba(0,0,0,.03);
            letter-spacing: .01em;
          }
          .hero-title {
            font-size: clamp(2.8rem,7vw,5.4rem);
            font-weight: 800;
            letter-spacing: -.045em;
            line-height: 1.02;
            color: var(--ink,#0f172a);
            margin: 0 0 28px;
          }
          .hero-divider {
            display: flex;
            align-items: center;
            gap: 12px;
            opacity: .7;
          }
          .hero-divider i { display: block; height: 1px; background: var(--line,#e2e8f0); }
          .hero-right {
            position: relative;
            display: grid;
            place-items: center;
            min-height: 320px;
            z-index: 1;
          }
          .hero-disc {
            position: absolute;
            width: 86%;
            aspect-ratio: 1;
            border-radius: 50%;
            background: radial-gradient(circle at 35% 30%, #fff 0%, rgba(207,218,208,.75) 70%);
            border: 1px solid var(--line,#e2e8f0);
            box-shadow: 0 30px 70px rgba(36,60,143,.08);
          }
          .hero-art {
            position: relative;
            z-index: 1;
            display: flex;
            align-items: center;
            justify-content: center;
            filter: drop-shadow(0 18px 24px rgba(36,60,143,.18));
          }
          .hero-chip {
            position: absolute;
            z-index: 2;
            width: 56px;
            height: 56px;
            border-radius: 18px;
            background: #fff;
            border: 1px solid var(--line,#e2e8f0);
            display: grid;
            place-items: center;
            box-shadow: 0 10px 24px rgba(0,0,0,.07);
          }
          .hero-chip.c1 { top: 8%; right: 6%; transform: rotate(8deg); }
          .hero-chip.c2 { bottom: 10%; left: 2%; transform: rotate(-8deg); }
          .hero-story {
            position: relative;
            z-index: 2;
            margin: 20px 0 0;
            max-width: 820px;
            background: #fff;
            border: 1px solid var(--line,#e2e8f0);
            border-left: 6px solid var(--blue,#243c8f);
            border-radius: 10px 32px 32px 10px;
            padding: 28px 32px;
            box-shadow: 0 24px 56px rgba(0,0,0,.05);
          }
          .hero-story p {
            font-size: 1.1rem;
            color: var(--ink,#0f172a);
            opacity: .92;
            margin: 0;
            line-height: 1.85;
            font-weight: 400;
          }

          /* SECTION = sticky head left + body right */
          .sec {
            display: grid;
            grid-template-columns: 290px 1fr;
            gap: 60px;
            padding: 56px 0;
            border-top: 1px solid var(--line, #e2e8f0);
          }
          .sec.last { padding-bottom: 0; }
          .sec-head { position: sticky; top: 96px; align-self: start; }
          .sec-ico {
            width: 46px;
            height: 46px;
            border-radius: 14px;
            background: var(--blue, #243c8f);
            display: grid;
            place-items: center;
            margin-bottom: 18px;
            box-shadow: 0 6px 16px rgba(36,60,143,0.25);
          }
          .sec-title {
            font-size: 1.55rem;
            font-weight: 900;
            letter-spacing: -0.025em;
            line-height: 1.2;
            margin: 0 0 12px;
          }
          .sec-sub {
            color: var(--mute, #64748b);
            font-size: 0.97rem;
            line-height: 1.7;
            margin: 0;
          }
          .sec-body { min-width: 0; }

          /* PACKAGING */
          .pk { padding: 56px 0 24px; border-top: 1px solid var(--line, #e2e8f0); overflow-x: clip; }
          .pk-head { display: flex; align-items: center; gap: 16px; margin-bottom: 40px; }
          .pk-ico {
            width: 50px;
            height: 50px;
            border-radius: 16px;
            background: var(--blue, #243c8f);
            display: grid;
            place-items: center;
            box-shadow: 0 8px 20px rgba(36,60,143,0.28);
            flex-shrink: 0;
          }
          .pk-title {
            margin: 0;
            font-size: clamp(1.8rem, 3.5vw, 2.6rem);
            font-weight: 900;
            letter-spacing: -0.035em;
            white-space: nowrap;
          }
          .pk-line { flex: 1; height: 2px; background: linear-gradient(90deg, var(--blue, #243c8f), transparent); opacity: 0.35; }
          .pk-item {
            position: relative;
            display: grid;
            grid-template-columns: 1fr 1.1fr;
            gap: 36px;
            align-items: center;
            padding: 32px 0;
            min-width: 0;
          }
          .pk-item + .pk-item { border-top: 1px dashed #cbd5e1; }
          .pk-item.alt { padding-bottom: 80px; }
          .pk-item.default-package .pk-visual { order: 2; }
          .pk-item.alt .pk-visual { order: 0; }
          .pk-index {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 42px;
            height: 28px;
            margin: -4px 0 14px;
            border-radius: 8px;
            background: var(--blue, #243c8f);
            color: #fff;
            font-size: 0.8rem;
            font-weight: 800;
            letter-spacing: 0.08em;
          }
          .pk-item.alt .pk-index { background: var(--ink, #0f172a); }
          .pk-visual { position: relative; min-height: 360px; display: grid; place-items: center; }
          .pk-disc {
            position: absolute;
            width: min(360px, 90%);
            aspect-ratio: 1;
            max-width: 90%;
            border-radius: 20px;
            background: radial-gradient(circle at 35% 30%, #ffffff 8%, #e8edf8 60%, #d6dff3 100%);
            box-shadow: inset 0 -12px 30px rgba(36,60,143,0.08), 0 20px 40px -16px rgba(36,60,143,0.18);
          }
          .pk-ring { display: none; }
          @keyframes pkSpin { to { transform: rotate(360deg); } }
          .pk-img {
            position: relative;
            width: 100%;
            max-width: 250px;
            object-fit: contain;
            filter: drop-shadow(0 20px 22px rgba(15,23,42,0.22));
            animation: pkBob 5s ease-in-out infinite;
          }
          @keyframes pkBob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
          .pk-tag {
            position: absolute;
            top: 8px;
            left: 50%;
            transform: translateX(-50%);
            z-index: 3;
            white-space: nowrap;
            padding: 7px 16px;
            border-radius: 99px;
            background: var(--blue, #243c8f);
            color: #fff;
            font-size: 0.7rem;
            font-weight: 800;
            letter-spacing: 0.14em;
            box-shadow: 0 8px 18px rgba(36,60,143,0.3);
          }
          .pk-item.alt .pk-tag { background: var(--ink, #0f172a); box-shadow: 0 8px 18px rgba(15,23,42,0.3); }
          .pk-info { position: relative; z-index: 1; min-width: 0; }
          .pk-price {
            display: inline-block;
            padding: 8px 16px;
            border: 2px dashed var(--blue, #243c8f);
            border-radius: 12px;
            color: var(--blue, #243c8f);
            background: rgba(36,60,143,0.05);
            font-size: 0.88rem;
            font-weight: 800;
            transform: rotate(-1.5deg);
            margin-bottom: 18px;
          }
          .pk-item.alt .pk-price { border-color: var(--ink, #0f172a); color: var(--ink, #0f172a); background: rgba(15,23,42,0.05); }
          .pk-name {
            margin: 0 0 14px;
            font-size: clamp(2rem, 4vw, 2.8rem);
            font-weight: 900;
            letter-spacing: -0.04em;
            line-height: 1.05;
          }
          .pk-desc { margin: 0 0 22px; color: var(--mute, #64748b); font-size: 0.98rem; line-height: 1.75; }
          .pk-feats { list-style: none; margin: 0 0 24px; padding: 0; display: grid; gap: 10px; }
          .pk-feats li {
            position: relative;
            padding: 12px 16px 12px 48px;
            border-radius: 14px;
            background: var(--bg, #f8fafc);
            border: 1px solid var(--line, #e2e8f0);
            font-size: 0.92rem;
            font-weight: 600;
            color: var(--ink, #1e293b);
            transition: transform 0.25s ease, border-color 0.25s ease, background 0.25s ease;
          }
          .pk-feats li:hover { transform: translateX(6px); border-color: var(--blue, #243c8f); background: #fff; }
          .pk-feats li::before {
            content: '';
            position: absolute;
            left: 14px;
            top: 50%;
            width: 22px;
            height: 22px;
            margin-top: -11px;
            border-radius: 50%;
            background: var(--blue, #243c8f) url("data:image/svg+xml,%3Csvg xmlns='http:%2F%2Fwww.w3.org%2F2000%2Fsvg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='5 12 10 17 19 7'/%3E%3C/svg%3E") center / 12px no-repeat;
          }
          .pk-item.alt .pk-feats li:hover { border-color: var(--ink, #0f172a); }
          .pk-item.alt .pk-feats li::before { background-color: var(--ink, #0f172a); }
          .pk-why {
            padding: 18px 22px;
            border-radius: 18px;
            background: linear-gradient(135deg, var(--blue, #243c8f), #3b5bdb);
            color: #fff;
            box-shadow: 0 14px 30px rgba(36,60,143,0.25);
          }
          .pk-item.alt .pk-why { background: linear-gradient(135deg, #0f172a, #334155); box-shadow: 0 14px 30px rgba(15,23,42,0.25); }
          .pk-why b { display: block; font-size: 0.9rem; margin-bottom: 4px; letter-spacing: 0.01em; }
          .pk-why p { margin: 0; font-size: 0.88rem; line-height: 1.55; color: rgba(255,255,255,0.85); }

          /* FLOW */
          .flow {
            position: relative;
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 40px;
            padding-top: 6px;
          }
          /* path line: runs from node 1 to node 2 only */
          .flow-line {
            position: absolute;
            top: 35px;
            left: 29px;
            right: calc(50% - 49px);
            height: 0;
            border-top: 2px dashed var(--blue, #243c8f);
            opacity: 0.45;
          }
          .flow-step { position: relative; z-index: 1; }
          .flow-node {
            width: 58px;
            height: 58px;
            border-radius: 50%;
            background: #fff;
            border: 2px solid var(--blue, #243c8f);
            display: grid;
            place-items: center;
            margin-bottom: 20px;
            box-shadow: 0 0 0 8px #fff, 0 8px 20px rgba(36,60,143,0.15);
          }
          .flow-tag {
            display: block;
            font-size: 0.72rem;
            font-weight: 800;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            color: var(--blue, #243c8f);
            margin-bottom: 8px;
          }
          .flow-name { font-size: 1.5rem; font-weight: 900; letter-spacing: -0.02em; margin: 0 0 8px; }
          .flow-desc { margin: 0; color: var(--mute, #64748b); font-size: 0.97rem; line-height: 1.65; max-width: 320px; }

          /* PARTNER WALL */
          .wall {
            display: grid;
            width: 100%;
            min-width: 0;
            grid-template-columns: repeat(3, 1fr);
            gap: 1px;
            background: var(--line, #e2e8f0);
            border-top: 1px solid var(--line, #e2e8f0);
            border-bottom: 1px solid var(--line, #e2e8f0);
          }
          .wall-cell {
            min-width: 0;
            height: 108px;
            overflow: hidden;
            background: #fff;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 12px 16px;
            box-sizing: border-box;
            transition: background 0.25s ease;
          }
          .wall-cell:hover { background: var(--bg, #f8fafc); }
          .wall-cell img {
            max-width: 100%;
            max-height: 100%;
            width: auto;
            height: auto;
            object-fit: contain;
            filter: grayscale(1);
            opacity: 0.75;
            transition: filter 0.3s ease, opacity 0.3s ease, transform 0.3s ease;
          }
          .wall-cell:hover img { filter: grayscale(0); opacity: 1; transform: scale(1.06); }

          /* INDIA POST */
          .notice {
            list-style: none;
            margin: 0;
            padding: 8px 32px;
            display: grid;
            grid-template-columns: 1fr 1fr;
            column-gap: 44px;
            background: linear-gradient(90deg, rgba(36,60,143,0.06), rgba(36,60,143,0.01));
            border-left: 4px solid var(--blue, #243c8f);
          }
          .notice li {
            position: relative;
            padding: 22px 0 22px 26px;
            font-size: 0.97rem;
            line-height: 1.7;
            color: var(--ink, #1e293b);
            border-bottom: 1px solid rgba(36,60,143,0.12);
          }
          .notice li:nth-last-child(-n+2) { border-bottom: none; }
          .notice li::before {
            content: '';
            position: absolute;
            left: 0;
            top: 31px;
            width: 10px;
            height: 10px;
            border-radius: 50%;
            background: var(--blue, #243c8f);
            box-shadow: 0 0 0 4px rgba(36,60,143,0.14);
          }

          /* STATUS TIMELINE */
          .status { position: relative; padding-left: 38px; }
          .status-rail {
            position: absolute;
            left: 6px;
            top: 26px;
            bottom: 26px;
            width: 2px;
            background: linear-gradient(180deg, var(--blue, #243c8f) 0%, #cbd5e1 100%);
          }
          .srow { position: relative; border-bottom: 1px solid var(--line, #e2e8f0); }
          .status-rail + .srow { border-top: 1px solid var(--line, #e2e8f0); }
          .sdot {
            position: absolute;
            left: -38px;
            top: 26px;
            width: 14px;
            height: 14px;
            border-radius: 50%;
            background: #fff;
            border: 2.5px solid var(--blue, #243c8f);
            transition: all 0.25s ease;
            z-index: 2;
          }
          .srow.open .sdot {
            background: var(--blue, #243c8f);
            box-shadow: 0 0 0 5px rgba(36,60,143,0.16);
          }
          .shead {
            width: 100%;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            padding: 22px 6px;
            background: transparent;
            border: none;
            cursor: pointer;
            text-align: left;
            font: inherit;
            color: inherit;
            transition: padding-left 0.25s ease, background 0.25s ease;
          }
          .shead:hover { padding-left: 14px; background: linear-gradient(90deg, rgba(36,60,143,0.04), transparent 70%); }
          .stitle {
            font-weight: 700;
            font-size: 1.05rem;
            color: var(--ink, #0f172a);
            transition: color 0.2s ease;
          }
          .srow.open .stitle { color: var(--blue, #243c8f); }
          .chev {
            flex-shrink: 0;
            width: 32px;
            height: 32px;
            border-radius: 50%;
            display: grid;
            place-items: center;
            background: rgba(0,0,0,0.04);
            color: var(--mute, #64748b);
            transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), background 0.2s ease, color 0.2s ease;
          }
          .srow.open .chev {
            transform: rotate(180deg);
            background: rgba(36,60,143,0.1);
            color: var(--blue, #243c8f);
          }
          .sbody {
            display: grid;
            grid-template-rows: 0fr;
            transition: grid-template-rows 0.35s cubic-bezier(0.16, 1, 0.3, 1);
          }
          .srow.open .sbody { grid-template-rows: 1fr; }
          .sbody-in { overflow: hidden; }
          .sbody-in p {
            margin: 0;
            padding: 0 48px 24px 6px;
            color: var(--mute, #64748b);
            font-size: 0.96rem;
            line-height: 1.7;
            opacity: 0;
            transition: opacity 0.3s ease;
          }
          .srow.open .sbody-in p { opacity: 1; }

          /* TABLET */
          @media (max-width: 980px) {
            .sec { grid-template-columns: 1fr; gap: 28px; padding: 44px 0; }
            .sec-head { position: static; }
            .sec-sub { max-width: 560px; }
            .pk-item { gap: 36px; }
          }

          /* MOBILE */
          @media (max-width: 720px) {
            .hero { grid-template-columns: 1fr; gap: 16px; text-align: center; }
            .hero-left { display: flex; flex-direction: column; align-items: center; }
            .hero-badge { margin: 0 auto 12px; }
            .hero-title { font-size: clamp(2rem, 8vw, 2.6rem); margin-bottom: 12px; }
            .hero-divider { display: none !important; }
            .hero-right { min-height: 180px; max-height: 200px; order: -1; margin-bottom: 8px; }
            .hero-disc { width: 170px; }
            .hero-chip { width: 44px; height: 44px; border-radius: 14px; }
            .hero-chip svg { width: 20px !important; height: 20px !important; }
            .hero-art svg { width: 54px !important; height: 54px !important; }
            .hero-story { padding: 18px 20px; margin-top: 12px; border-radius: 16px; border-left-width: 4px; text-align: left; }
            .hero-story p { font-size: 0.94rem; line-height: 1.65; }

            .pk { padding: 36px 0 16px; }
            .pk-head { flex-wrap: wrap; gap: 12px; margin-bottom: 24px; }
            .pk-ico { width: 42px; height: 42px; border-radius: 12px; }
            .pk-ico svg { width: 20px !important; height: 20px !important; }
            .pk-title { font-size: 1.55rem; white-space: normal; }
            .pk-line { display: none; }
            .pk-item { grid-template-columns: 1fr; gap: 20px; padding: 24px 0; }
            .pk-item.alt { padding-bottom: 36px; }
            .pk-item.default-package .pk-visual, .pk-item.alt .pk-visual { order: 0; }
            .pk-visual { position: relative !important; width: 100% !important; min-height: 220px !important; height: 220px !important; display: flex !important; align-items: center !important; justify-content: center !important; margin: 0 0 12px 0 !important; }
            .pk-disc { position: absolute !important; width: 210px !important; height: 210px !important; border-radius: 20px !important; }
            .pk-img { position: relative !important; z-index: 2 !important; width: 170px !important; max-width: 170px !important; height: auto !important; object-fit: contain !important; }
            .pk-tag { position: absolute !important; top: 0 !important; left: 50% !important; transform: translateX(-50%) !important; z-index: 3 !important; }
            .pk-name { font-size: 1.4rem; }
            .pk-desc { font-size: 0.92rem; line-height: 1.6; margin-bottom: 14px; }
            .pk-feats { gap: 10px; margin-bottom: 16px; font-size: 0.88rem; }
            .pk-feats li { padding: 12px 14px 12px 48px !important; position: relative !important; }
            .pk-feats li::before { left: 14px !important; top: 50% !important; margin-top: -11px !important; }
            .pk-why { padding: 14px 16px; border-radius: 14px; }

            .sec { padding: 36px 0; gap: 18px; }
            .sec-ico { width: 40px; height: 40px; border-radius: 12px; margin-bottom: 12px; }
            .sec-ico svg { width: 18px !important; height: 18px !important; }
            .sec-title { font-size: 1.35rem; margin-bottom: 8px; }
            .sec-sub { font-size: 0.9rem; line-height: 1.6; }

            .flow {
              position: relative !important;
              display: flex !important;
              flex-direction: column !important;
              gap: 32px !important;
              padding-top: 6px !important;
            }
            .flow-line {
              position: absolute !important;
              top: 24px !important;
              bottom: 24px !important;
              left: 23px !important;
              right: auto !important;
              width: 0 !important;
              height: auto !important;
              border-top: none !important;
              border-left: 2px dashed var(--blue, #243c8f) !important;
              opacity: 0.45 !important;
              z-index: 0 !important;
            }
            .flow-step {
              position: relative !important;
              z-index: 1 !important;
              padding-left: 64px !important;
            }
            .flow-node {
              position: absolute !important;
              left: 0 !important;
              top: 0 !important;
              width: 48px !important;
              height: 48px !important;
              margin-bottom: 0 !important;
              box-shadow: 0 0 0 6px #fff, 0 6px 16px rgba(36,60,143,0.15) !important;
            }
            .flow-node svg { width: 20px !important; height: 20px !important; }
            .flow-tag { margin-top: 4px !important; }
            .flow-name { font-size: 1.25rem !important; margin: 0 0 6px !important; }
            .flow-desc { max-width: 100% !important; }

            .wall { grid-template-columns: repeat(3, 1fr); }
            .wall-cell { height: 76px; padding: 8px 10px; box-sizing: border-box; }

            .notice { grid-template-columns: 1fr; padding: 4px 16px; border-left-width: 3px; }
            .notice li { padding: 16px 0 16px 22px; font-size: 0.9rem; line-height: 1.6; }
            .notice li::before { top: 22px; width: 8px; height: 8px; }
            .notice li:nth-last-child(-n+2) { border-bottom: 1px solid rgba(36,60,143,0.12); }
            .notice li:last-child { border-bottom: none; }
            .sbody-in p { padding-right: 6px; font-size: 0.9rem; }
          }
        `}</style>
      </div>
    );
  }

  if (slug === 'privacy') {
    return (
      <div className="wrap" style={{maxWidth: 1180, padding: '56px 20px 96px'}}>
        <style suppressHydrationWarning>{`
/* top block: title rail + first two sections */
.pv-grid{display:grid;grid-template-columns:minmax(0,340px) minmax(0,1fr);gap:64px;align-items:stretch;margin-bottom:28px}
.pv-side{position:relative;display:flex;flex-direction:column}
.pv-top{position:relative}
.pv-side h1{font-size:clamp(2.6rem,5.2vw,4.2rem);font-weight:800;letter-spacing:-.045em;line-height:1.02;color:var(--ink);margin:0 0 22px}
.pv-date{display:inline-flex;align-items:center;gap:10px;padding:10px 18px;border-radius:99px;background:#fff;border:1px solid var(--line);box-shadow:0 6px 18px rgba(0,0,0,.04);margin:0 0 32px}
.pv-date::before{content:"";width:9px;height:9px;border-radius:50%;background:var(--blue);box-shadow:0 0 0 4px rgba(36,60,143,.15)}
.pv-date b{color:var(--ink);font-size:.92rem}
.pv-shield{position:relative;width:100%;max-width:300px;aspect-ratio:1;border-radius:46% 54% 50% 50% / 52% 46% 54% 48%;background:radial-gradient(circle at 30% 25%,#fff 0%,rgba(207,218,208,.8) 75%);border:1px solid var(--line);display:grid;place-items:center;box-shadow:0 26px 50px rgba(36,60,143,.1);margin-bottom:8px}
.pv-shield::after{content:"";position:absolute;inset:14px;border-radius:inherit;border:2px dashed rgba(36,60,143,.25)}
.pv-shield svg{position:relative;z-index:1;filter:drop-shadow(0 12px 16px rgba(36,60,143,.22))}

/* the line: straight spine beside the cards, then a curve that swings to the left edge */
.pv-spine{position:absolute;left:431px;top:28px;bottom:0;width:2px;background:repeating-linear-gradient(to bottom,var(--blue) 0 7px,transparent 7px 14px);opacity:.4;transform-origin:top;animation:pvLine 1.3s cubic-bezier(.2,.8,.2,1) both}
.pv-curve{position:relative;flex:1;min-height:240px}
.pv-curve svg{position:absolute;left:0;top:0;width:460px;height:100%;overflow:visible;animation:pvFade 1s .5s ease both}

/* timeline */
.pv-tl{position:relative}
.pv-tl::before{content:"";position:absolute;left:27px;top:28px;bottom:28px;width:2px;background:repeating-linear-gradient(to bottom,var(--blue) 0 7px,transparent 7px 14px);opacity:.4;transform-origin:top;animation:pvLine 1.3s cubic-bezier(.2,.8,.2,1) both}
.pv-tl.a::before{display:none}
.pv-tl.b::before{top:-28px}
@keyframes pvLine{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes pvFade{from{opacity:0}to{opacity:1}}
@keyframes pvIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
.pv-item{position:relative;padding-left:88px;margin-bottom:28px;animation:pvIn .7s cubic-bezier(.2,.8,.2,1) both}
.pv-item:nth-child(1){animation-delay:.1s}.pv-item:nth-child(2){animation-delay:.2s}.pv-item:nth-child(3){animation-delay:.3s}
.pv-item:nth-child(4){animation-delay:.4s}
.pv-item:last-child{margin-bottom:0}
.pv-node{position:absolute;left:0;top:0;width:56px;height:56px;border-radius:18px;background:#fff;border:1px solid var(--line);display:grid;place-items:center;box-shadow:0 0 0 8px var(--bg),0 8px 20px rgba(36,60,143,.1);z-index:1}
.pv-node.dark{background:var(--ink);border-color:var(--ink)}
.pv-card{background:#fff;border:1px solid var(--line);border-radius:10px 32px 32px 32px;padding:34px 36px;box-shadow:0 18px 44px rgba(0,0,0,.035);overflow:hidden}
.pv-card.sage{background:linear-gradient(150deg,rgba(207,218,208,.6) 0%,#fff 75%)}
.pv-card h2{font-size:clamp(1.2rem,2.6vw,1.6rem);font-weight:800;letter-spacing:-.025em;line-height:1.25;color:var(--ink);margin:0 0 16px;word-break:break-word}
.pv-card p{line-height:1.75;color:var(--ink);margin:0;font-size:1.02rem}
.pv-tl.b .pv-card p{max-width:none}

/* section 2 tiles */
.pv-tiles{display:grid;grid-template-columns:1fr;gap:16px;margin-top:22px}
.pv-tile{position:relative;background:var(--bg);border:1px solid var(--line);border-radius:22px;padding:30px 22px 22px}
.pv-tile::before{content:"";position:absolute;left:22px;top:-1px;width:44px;height:5px;border-radius:0 0 6px 6px;background:var(--blue)}
.pv-tile h3{font-size:1.05rem;font-weight:700;color:var(--ink);margin:0 0 10px;line-height:1.3}
.pv-tile p{font-size:.9rem;color:var(--mute);line-height:1.65;margin:0}

/* section 3 list */
.pv-list{list-style:none;padding:0;margin:0;display:grid;gap:12px}
.pv-list li{position:relative;padding:16px 20px 16px 58px;background:var(--bg);border:1px solid var(--line);border-radius:18px;line-height:1.7;color:var(--ink)}
.pv-list li::before{content:"";position:absolute;left:18px;top:17px;width:26px;height:26px;border-radius:50%;background:var(--blue)}
.pv-list li::after{content:"";position:absolute;left:27px;top:24px;width:7px;height:12px;border:solid #fff;border-width:0 2.5px 2.5px 0;transform:rotate(45deg) scale(.8)}

/* section 6 */
.pv-card.dark{background:var(--ink);border-color:var(--ink);box-shadow:0 30px 60px rgba(22,32,43,.22)}
.pv-card.dark h2{color:#fff}
.pv-card.dark p{color:rgba(255,255,255,.86);margin-bottom:22px}
.pv-rows{display:grid;gap:12px;width:100%}
.pv-row{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding:18px 22px;border-radius:20px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16)}
.pv-row span{color:rgba(255,255,255,.7)}
.pv-row a.pv-mail{color:#fff;font-weight:700;word-break:break-all;border-bottom:2px solid rgba(255,255,255,.35);transition:border-color .2s ease}
.pv-row a.pv-mail:hover{border-bottom-color:#fff}
.pv-row a.pv-btn{background:#fff;color:var(--ink);padding:9px 20px;border-radius:99px;font-size:.88rem;font-weight:700;text-decoration:none;transition:transform .2s ease,background .2s ease}
.pv-row a.pv-btn:hover{transform:translateY(-2px);background:var(--bg)}
.pv-card a:focus-visible{outline:3px solid var(--blue);outline-offset:3px;border-radius:6px}
.pv-card.dark a:focus-visible{outline-color:#fff}

@media (max-width:960px){
  .pv-grid{grid-template-columns:1fr;gap:36px}
  .pv-shield,.pv-spine,.pv-curve{display:none}
  .pv-date{margin-bottom:0}
  .pv-tl.a::before{display:block;bottom:-28px}
}
@media (max-width:640px){
  .pv-tl::before{left:16px}
  .pv-item{padding-left:46px}
  .pv-node{width:34px;height:34px;border-radius:12px;box-shadow:0 0 0 4px var(--bg),0 4px 12px rgba(36,60,143,.1)}
  .pv-node svg{width:18px!important;height:18px!important}
  .pv-card{padding:20px 16px;border-radius:8px 22px 22px 22px}
  .pv-tile{padding:20px 16px 16px}
  .pv-tile::before{left:16px;width:36px}
  .pv-list li{padding:14px 14px 14px 44px}
  .pv-list li::before{left:14px;top:15px;width:20px;height:20px}
  .pv-list li::after{left:20px;top:19px;width:4px;height:9px}
}
@media (prefers-reduced-motion:reduce){
  .pv-tl::before,.pv-spine,.pv-item,.pv-curve svg{animation:none}
  .pv-row a{transition:none}
}
        `}</style>

        {/* Top block: title rail + sections 1 and 2 */}
        <div className="pv-grid">
          <div className="pv-side">
            <div className="pv-top">
              <h1>Privacy <span className="grad">Policy<svg viewBox="0 0 100 14" preserveAspectRatio="none" fill="none"><path d="M2 9 Q 15 1, 28 8 T 54 8 T 80 7 T 98 5" stroke="var(--sage)" strokeWidth="4" strokeLinecap="round"/></svg></span></h1>
              <div className="pv-date">Last Updated: November 11, 2026</div>
              <div className="pv-shield" aria-hidden="true">
                <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="#fff"></path>
                  <polyline points="9 12 11 14 15 10"></polyline>
                </svg>
              </div>
              <span className="pv-spine" aria-hidden="true" />
            </div>

            {/* The line leaves the cards and swings to the left edge */}
            <div className="pv-curve" aria-hidden="true">
              <svg viewBox="0 0 460 100" preserveAspectRatio="none">
                <path d="M431 0 C431 62, 27 38, 27 100" fill="none" stroke="var(--blue)" strokeWidth="2" strokeDasharray="7 7" opacity=".4" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
          </div>

          <div className="pv-tl a">
            {/* Section 1 */}
            <div className="pv-item">
              <div className="pv-node"><IconClipboard size={24} color="var(--blue)" /></div>
              <div className="pv-card">
                <h2>1. Introduction &amp; Overview</h2>
                <p>
                  Welcome to <b>BM2 Sipware</b> (<a href="https://sipware.bm2group.in" target="_blank" rel="noopener noreferrer" style={{color: 'var(--blue)', fontWeight: 600}}>sipware.bm2group.in</a>), operated under <b>BM2 Group</b> (<a href="https://bm2group.in" target="_blank" rel="noopener noreferrer" style={{color: 'var(--blue)', fontWeight: 600}}>bm2group.in</a>). We respect your privacy and are committed to protecting your personal data. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website or purchase our products.
                </p>
              </div>
            </div>

            {/* Section 2 */}
            <div className="pv-item">
              <div className="pv-node"><IconBuilding size={24} color="var(--blue)" /></div>
              <div className="pv-card">
                <h2>2. Information We Collect</h2>
                <div className="pv-tiles">
                  <div className="pv-tile">
                    <h3>A. Personal Identification Information</h3>
                    <p>
                      When you create an account, place an order, or contact support, we collect your name, email address, phone number, shipping address, and billing details.
                    </p>
                  </div>
                  <div className="pv-tile">
                    <h3>B. Transaction &amp; Payment Data</h3>
                    <p>
                      Payment transactions are processed securely through RBI-compliant third-party payment gateways. We do not store your full credit card numbers or UPI banking passwords on our servers.
                    </p>
                  </div>
                  <div className="pv-tile">
                    <h3>C. Technical &amp; Usage Data</h3>
                    <p>
                      We automatically collect standard browser and device information, IP address, pages visited, and timestamps to optimize platform performance and security.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom block: full width, line now runs along the left edge */}
        <div className="pv-tl b">
          {/* Section 3 */}
          <div className="pv-item">
            <div className="pv-node"><IconPackage size={24} color="var(--blue)" /></div>
            <div className="pv-card">
              <h2>3. How We Use Your Information</h2>
              <ul className="pv-list">
                <li><b>Order Fulfillment:</b> To process, print on demand, package, and ship your ceramic sipware orders via logistics partners.</li>
                <li><b>Customer Support:</b> To respond to inquiries, process replacements or claims, and verify unboxing videos.</li>
                <li><b>Platform Improvements:</b> To analyze site traffic, prevent fraudulent transactions, and enhance user experience.</li>
              </ul>
            </div>
          </div>

          {/* Section 4 */}
          <div className="pv-item">
            <div className="pv-node"><IconTruck size={24} color="var(--blue)" /></div>
            <div className="pv-card">
              <h2>4. Third-Party Fulfillment &amp; Sharing</h2>
              <p>
                We share necessary shipping and order details with our print-on-demand fulfillment partners (such as <b>Qikink</b>) and courier delivery services strictly to manufacture and deliver your products. We do not sell, trade, or rent your personal data to external advertisers.
              </p>
            </div>
          </div>

          {/* Section 5 */}
          <div className="pv-item">
            <div className="pv-node"><IconCheckCircle size={24} color="var(--blue)" /></div>
            <div className="pv-card sage">
              <h2>5. Data Security</h2>
              <p>
                We implement robust administrative, technical, and physical security measures to safeguard your personal information against unauthorized access, alteration, disclosure, or destruction.
              </p>
            </div>
          </div>

          {/* Section 6 */}
          <div className="pv-item">
            <div className="pv-node dark"><IconAward size={24} color="#fff" /></div>
            <div className="pv-card dark">
              <h2>6. Your Rights &amp; Contact</h2>
              <p>
                You have the right to request access to, correction of, or deletion of your personal data. For privacy inquiries or support, please reach out to us:
              </p>
              <div className="pv-rows">
                <div className="pv-row">
                  <span>Support Email</span>
                  <a className="pv-mail" href="mailto:support@bm2group.in">support@bm2group.in</a>
                </div>
                <div className="pv-row">
                  <span>Help Desk</span>
                  <a className="pv-btn" href="/contact">
                    Visit Contact Page &rarr;
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'terms') {
    // Layout helper: one clause row (heading rail on the left, content on the right)
    const Row = ({icon, num, title, tint, children}) => (
      <section className={'tm-row' + (tint ? ' tint' : '')}>
        <div className="tm-head">
          <div className="tm-chip">{icon}</div>
          <h2>
            <span className="tm-n">{num}</span>
            {title}
          </h2>
        </div>
        <div className="tm-body">{children}</div>
      </section>
    );

    return (
      <div className="wrap" style={{maxWidth: 1180, padding: '56px 20px 96px'}}>
        <style suppressHydrationWarning>{`
/* hero band */
.tm-hero{position:relative;overflow:hidden;border-radius:40px;padding:68px 56px;margin-bottom:28px;color:#fff;
  background:
    radial-gradient(rgba(255,255,255,.13) 1.2px,transparent 1.4px) 0 0/20px 20px,
    linear-gradient(140deg,#172a6b 0%,var(--blue) 65%,#3a56c4 100%);
  box-shadow:0 34px 64px rgba(36,60,143,.22);animation:tmIn .8s cubic-bezier(.2,.8,.2,1) both}
.tm-hero::after{content:"";position:absolute;right:-90px;bottom:-110px;width:380px;height:380px;border-radius:50%;border:2px solid rgba(255,255,255,.18);box-shadow:0 0 0 38px rgba(255,255,255,.05),0 0 0 80px rgba(255,255,255,.03)}
.tm-mark{position:absolute;right:48px;top:36px;opacity:.12;transform:rotate(8deg);pointer-events:none}
.tm-hero h1{position:relative;z-index:1;font-size:clamp(2.6rem,6vw,4.8rem);font-weight:800;letter-spacing:-.045em;line-height:1.02;color:#fff;margin:0 0 24px}
.tm-date{position:relative;z-index:1;display:inline-flex;align-items:center;justify-content:center;margin-top:16px;padding:8px 22px;border-radius:999px;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.35);backdrop-filter:blur(8px);color:#fff;font-size:.88rem;font-weight:700;white-space:nowrap;width:fit-content;max-width:100%;box-sizing:border-box}
@keyframes tmIn{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}

/* clause rows */
.tm-row{display:grid;grid-template-columns:minmax(0,320px) minmax(0,1fr);gap:48px;padding:38px 36px;border-top:none;border-radius:28px;margin-bottom:16px;border:1px solid var(--line);background:#fff;transition:transform .25s ease,box-shadow .25s ease}
.tm-row:nth-child(even){background:rgba(207,218,208,0.22)}
.tm-row:hover{box-shadow:0 14px 36px rgba(0,0,0,0.035)}
.tm-head{position:sticky;top:92px;align-self:start}
.tm-chip{width:52px;height:52px;border-radius:16px;background:#fff;border:1px solid var(--line);display:grid;place-items:center;box-shadow:0 8px 20px rgba(36,60,143,.1);margin-bottom:18px;transform:rotate(-5deg)}
.tm-head h2{font-size:clamp(1.25rem,2.4vw,1.65rem);font-weight:800;letter-spacing:-.025em;line-height:1.2;color:var(--ink);margin:0;word-break:break-word}
.tm-n{display:block;font-size:clamp(3rem,5vw,4.2rem);font-weight:800;letter-spacing:-.06em;line-height:1;margin-bottom:8px;color:transparent;-webkit-text-stroke:1.8px var(--blue)}

.tm-body{max-width:780px}
.tm-body p{line-height:1.8;color:var(--ink);font-size:1.03rem;margin:0 0 14px}
.tm-body p:last-child{margin-bottom:0}
.tm-body ul,.tm-body ol{margin:0;padding-left:22px;line-height:1.85;color:var(--ink);font-size:1.01rem}
.tm-body li{margin-bottom:10px;padding-left:4px}
.tm-body li:last-child{margin-bottom:0}
.tm-body li::marker{color:var(--blue);font-weight:800}
.tm-body p + ul,.tm-body p + ol{margin-top:4px}
.tm-body a{color:var(--blue);font-weight:600;text-underline-offset:3px}
.tm-body a:focus-visible{outline:3px solid var(--blue);outline-offset:3px;border-radius:4px}

/* A / B / C sub-clauses */
.tm-sub{position:relative;padding:4px 0 4px 26px;margin-bottom:30px;border-left:3px solid var(--line)}
.tm-sub:last-child{margin-bottom:0}
.tm-sub::before{content:"";position:absolute;left:-3px;top:0;width:3px;height:34px;background:var(--blue)}
.tm-sub h3{font-size:1.1rem;font-weight:800;letter-spacing:-.015em;color:var(--ink);margin:0 0 10px;line-height:1.35}
.tm-sub p{font-size:.96rem;color:var(--mute);line-height:1.75}
.tm-sub ul,.tm-sub ol{font-size:.96rem}

@media (max-width:900px){
  .tm-hero{padding:44px 28px;border-radius:32px}
  .tm-row{grid-template-columns:1fr;gap:20px;padding:26px 22px}
  .tm-row.tint{margin:6px 0;padding:26px 22px;border-radius:26px}
  .tm-head{position:static;display:flex;align-items:center;gap:14px}
  .tm-chip{width:44px;height:44px;margin:0;flex-shrink:0}
  .tm-chip svg{width:20px!important;height:20px!important}
  .tm-n{display:inline;margin:0 8px 0 0;font-size:1.35rem;-webkit-text-stroke:0;color:var(--blue)}
  .tm-head h2{font-size:1.25rem!important;line-height:1.3!important}
}
@media (max-width:560px){
  .tm-hero{padding:36px 20px;border-radius:26px}
  .tm-mark{display:none}
  .tm-row{padding:22px 16px;border-radius:22px;margin-bottom:14px}
  .tm-body p{font-size:0.96rem;line-height:1.7;margin-bottom:12px}
  .tm-body ul,.tm-body ol{padding-left:18px;font-size:0.94rem;line-height:1.75}
  .tm-sub{padding-left:14px;margin-bottom:20px}
  .tm-sub h3{font-size:1rem}
}
@media (prefers-reduced-motion:reduce){.tm-hero{animation:none}}
        `}</style>

        {/* Hero */}
        <div className="tm-hero">
          <div className="tm-mark" aria-hidden="true"><IconClipboard size={300} color="#fff" /></div>
          <h1>Terms of <span className="grad">Service<svg viewBox="0 0 100 14" preserveAspectRatio="none" fill="none"><path d="M2 9 Q 15 1, 28 8 T 54 8 T 80 7 T 98 5" stroke="var(--sage)" strokeWidth="4" strokeLinecap="round"/></svg></span></h1>
          <div className="tm-date">Last Updated: November 11, 2026</div>
        </div>

        <Row icon={<IconClipboard size={24} color="var(--blue)" />} num="1." title="Introduction & Acceptance">
          <p>
            Welcome to <b>BM2 Sipware</b> (<a href="https://sipware.bm2group.in" target="_blank" rel="noopener noreferrer" style={{color: 'var(--blue)', fontWeight: 600}}>sipware.bm2group.in</a>), an e-commerce brand operating under <b>BM2 Group</b> (<a href="https://bm2group.in" target="_blank" rel="noopener noreferrer" style={{color: 'var(--blue)', fontWeight: 600}}>bm2group.in</a>). These Terms of Service (&quot;Terms&quot;) govern your access to and use of our website, product catalog, customer portal, and order fulfillment services (collectively, the &quot;Services&quot;).
          </p>
          <p>
            By browsing our website, registering an account, or placing an order, you agree to be bound by these Terms and our Privacy Policy. If you do not agree with any part of these terms, please refrain from using our website or placing orders.
          </p>
        </Row>

        <Row icon={<IconBuilding size={24} color="var(--blue)" />} num="2." title="Brand Ecosystem & Operations">
          <p>
            BM2 Sipware operates proudly under the <b>BM2 Group</b> umbrella, guided by our core philosophy to <i>Think Beyond Business</i>.
          </p>
          <p>
            Our physical sipware products (including ceramic mugs and drinkware) feature original vector illustrations and artwork. Production, printing, and physical fulfillment are executed in partnership with print-on-demand fulfillment providers, including <b>Qikink</b>, to deliver freshly printed, small-batch products with zero inventory waste.
          </p>
        </Row>

        <Row icon={<IconHeadphones size={24} color="var(--blue)" />} num="3." title="Eligibility & Account Responsibilities">
          <div className="tm-sub">
            <h3>A. Age &amp; Legal Capacity</h3>
            <ul>
              <li>You must be at least <b>18 years of age</b> to create an account or purchase products independently.</li>
              <li>Individuals between the ages of 13 and 17 may only use our Services under the direct supervision and consent of a parent or legal guardian who agrees to be bound by these Terms.</li>
              <li>Children under the age of 13 are not permitted to use our website or submit personal information.</li>
            </ul>
          </div>
          <div className="tm-sub">
            <h3>B. Account Security</h3>
            <p>
              When creating an account, you agree to provide accurate, complete, and current information. You are solely responsible for maintaining the confidentiality of your account credentials and password. You agree to notify BM2 Sipware immediately of any unauthorized use or security breach involving your account.
            </p>
          </div>
        </Row>

        <Row icon={<IconPackage size={24} color="var(--blue)" />} num="4." title="Product Descriptions, Printing & Color Disclaimer">
          <div className="tm-sub">
            <h3>A. Custom Print-on-Demand Process</h3>
            <p>
              Each product is printed on demand after an order is placed. While we make every effort to display colors, design placements, and product details with high accuracy:
            </p>
            <ul>
              <li>Slight variations in color shade, print saturation, or visual alignment may occur due to screen display settings and the physical sublimation process on curved ceramic surfaces.</li>
              <li>Product capacity sizes (e.g., standard 11 oz / 325 ml and 25 oz / 750 ml) are approximate standard manufacturing dimensions.</li>
            </ul>
          </div>
          <div className="tm-sub">
            <h3>B. Quality &amp; Safety Guarantee</h3>
            <p>
              All designs are pre-tested on real ceramic surfaces prior to public release to ensure microwave and dishwasher durability under normal usage conditions.
            </p>
          </div>
        </Row>

        <Row icon={<IconAward size={24} color="var(--blue)" />} num="5." title="Pricing, Taxes & Payment Terms">
          <ul>
            <li><b>Pricing:</b> All prices listed on <a href="https://sipware.bm2group.in" target="_blank" rel="noopener noreferrer" style={{color: 'var(--blue)', fontWeight: 600}}>sipware.bm2group.in</a> are displayed in Indian Rupees (INR) and are inclusive or exclusive of applicable Goods and Services Tax (GST) as specified during checkout.</li>
            <li><b>Price Modifications:</b> BM2 Sipware reserves the right to update product pricing, shipping fees, or promotional discounts at any time without prior notice.</li>
            <li><b>Payment Processing:</b> We accept Cash on Delivery (COD) as well as online prepaid payment methods including UPI, Credit/Debit Cards, Net Banking, and digital wallets via secure, RBI-compliant payment gateways. For online prepaid orders, payment is completed at checkout. For Cash on Delivery (COD) orders, payment is collected in cash by the courier delivery partner upon delivery.</li>
          </ul>
        </Row>

        <Row icon={<IconTruck size={24} color="var(--blue)" />} num="6." title="Shipping & Delivery Policy">
          <ul>
            <li><b>Production &amp; Fulfillment Time:</b> Print-on-demand studio production and quality inspection take <b>1 to 3 business days</b> prior to dispatch.</li>
            <li><b>Domestic Courier Delivery:</b> Deliveries across India via standard courier partners (Delhivery, Blue Dart, Xpressbees, etc.) typically take <b>4 to 7 business days</b> after dispatch (total standard delivery timeline: <b>5 to 8 business days</b>, up to 9 business days max).</li>
            <li><b>India Post (Remote Pin Codes):</b> For remote pin codes serviced via India Post, delivery timeline ranges between <b>3 to 15 working days</b>.</li>
            <li><b>Delivery Delays &amp; Address Accuracy:</b> BM2 Sipware is not responsible for shipping delays caused by incorrect delivery addresses provided at checkout, weather events, natural disasters, or unexpected logistics carrier disruptions.</li>
            <li><b>Re-shipment Fees:</b> If a package is returned to us due to an incorrect address or uncollected delivery attempt, the buyer will be responsible for the cost of re-shipping the order.</li>
          </ul>
        </Row>

        <Row tint icon={<IconAlertTriangle size={24} color="var(--blue)" />} num="7." title="Cancellations, Returns & Refunds">
          <div className="tm-sub">
            <h3>A. Order Cancellations</h3>
            <p>
              Because our items are printed on demand immediately upon order confirmation, orders cannot be canceled or modified once production has begun.
            </p>
          </div>
          <div className="tm-sub">
            <h3>B. Return &amp; Replacement Policy</h3>
            <p>
              Due to the custom nature of print-on-demand ceramics, <b>we do not accept returns or exchanges for change of mind or incorrect size selection</b>.
            </p>
          </div>
          <div className="tm-sub">
            <h3>C. Defective or Damaged Shipments</h3>
            <p>
              If your order arrives broken, physically damaged during transit, or exhibits a clear manufacturing print defect:
            </p>
            <ol>
              <li>Contact our support team within <b>7 days of delivery</b> at <a href="mailto:support@bm2group.in" style={{color: 'var(--blue)', fontWeight: 600}}>support@bm2group.in</a>.</li>
              <li>Provide your order number along with clear photographs or a short unboxing video showing the shipping label and the damaged/defective item.</li>
              <li>Upon verification, BM2 Sipware will issue a replacement at no additional charge or process a full refund/store credit immediately.</li>
            </ol>
          </div>
        </Row>

        <Row icon={<IconAward size={24} color="var(--blue)" />} num="8." title="Intellectual Property Rights">
          <p>
            All original artwork, illustrations, graphics, logos, website designs, text, and media published on <a href="https://sipware.bm2group.in" target="_blank" rel="noopener noreferrer" style={{color: 'var(--blue)', fontWeight: 600}}>sipware.bm2group.in</a> are the exclusive intellectual property of <b>BM2 Group (<a href="https://bm2group.in" target="_blank" rel="noopener noreferrer" style={{color: 'var(--blue)', fontWeight: 600}}>bm2group.in</a>) / BM2 Sipware</b>.
          </p>
          <p>
            You may not copy, reproduce, distribute, modify, create derivative works from, or commercially exploit any content or designs from our store without explicit prior written authorization from BM2 Group.
          </p>
        </Row>

        <Row icon={<IconAlertTriangle size={24} color="var(--blue)" />} num="9." title="Prohibited Conduct">
          <p>When using our website and services, you agree not to:</p>
          <ul>
            <li>Violate any applicable local, national, or international laws or regulations.</li>
            <li>Attempt to gain unauthorized access to our website servers, user databases, or connected systems.</li>
            <li>Use automated scrapers, bots, or data-gathering tools on our platform.</li>
            <li>Submit false, misleading, or fraudulent contact and payment details.</li>
          </ul>
        </Row>

        <Row icon={<IconClipboard size={24} color="var(--blue)" />} num="10." title="Limitation of Liability">
          <p>To the maximum extent permitted by applicable Indian law:</p>
          <ul>
            <li>BM2 Sipware and BM2 Group provide all products and services on an &quot;as is&quot; and &quot;as available&quot; basis without express or implied warranties of any kind beyond our standard defect replacement commitment.</li>
            <li>In no event shall BM2 Sipware, BM2 Group, its founder, or affiliates be liable for any indirect, incidental, special, or consequential damages resulting from your use of the website or purchased products.</li>
            <li>BM2 Sipware&apos;s total liability for any claim arising out of an order shall not exceed the total amount paid by you for that specific order.</li>
          </ul>
        </Row>

        <Row icon={<IconCheckCircle size={24} color="var(--blue)" />} num="11." title="Indemnification">
          <p>
            You agree to defend, indemnify, and hold harmless BM2 Sipware, BM2 Group, its team, and operating partners from and against any claims, liabilities, damages, losses, or expenses (including legal fees) arising from your violation of these Terms or misuse of our website.
          </p>
        </Row>

        <Row icon={<IconBuilding size={24} color="var(--blue)" />} num="12." title="Governing Law & Dispute Resolution">
          <ul>
            <li><b>Governing Law:</b> These Terms shall be governed by and construed in accordance with the laws of India.</li>
            <li><b>Jurisdiction:</b> Any legal action, dispute, or proceeding arising out of or relating to these Terms or your use of BM2 Sipware shall be subject to the exclusive jurisdiction of the competent courts in Haryana, India.</li>
          </ul>
        </Row>
      </div>
    );
  }

  const p=P[slug];
  if(!p)notFound();
  return <div className="wrap" style={{maxWidth: 1050, padding: '56px 20px'}}><h1 style={{fontSize:'2.4rem'}}>{p[0]}</h1>{p[1].map((text,i)=><p key={i}>{text}</p>)}<p><i>BM2 Sipware Customer Support &amp; Policy Guidance.</i></p></div>;
}
