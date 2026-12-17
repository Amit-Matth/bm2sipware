'use client';

import {useState, useEffect, useRef} from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/components/CartProvider';
import Loading from '../loading';

const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
const TYPOS = { 'gmial.com':'gmail.com','gmai.com':'gmail.com','gmail.con':'gmail.com','gamil.com':'gmail.com','gmail.co':'gmail.com','yahho.com':'yahoo.com','yaho.com':'yahoo.com','hotmial.com':'hotmail.com','outlok.com':'outlook.com' };

function validateField(name, value, mode) {
  const v = value.trim();
  if (name === 'name') {
    if (mode !== 'signup') return '';
    if (!v) return 'Please enter your full name (at least 4 characters).';
    if (v.length < 4) return 'Please enter your full name (at least 4 characters).';
    if (v.length > 40) return 'Name can be 40 characters at most.';
    if (!/^[A-Za-z][A-Za-z .'-]*$/.test(v)) return 'Use letters only.';
  }
  if (name === 'email') {
    if (!v) return 'Please enter your email.';
    if (/\s/.test(value)) return 'Email cannot contain spaces.';
    if (!v.includes('@')) return 'Email must include "@".';
    if (!EMAIL_RE.test(v)) return 'Enter a valid email like name@example.com.';
    const dom = v.split('@')[1].toLowerCase();
    if (TYPOS[dom]) return `Did you mean ${v.split('@')[0]}@${TYPOS[dom]}?`;
  }
  if (name === 'password') {
    if (mode === 'forgot') return '';
    if (!value) return 'Please enter your password.';
    if (value.length < 8) return 'Use at least 8 characters.';
    if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) return 'Include at least one letter and one number.';
  }
  return '';
}

const Icon = {
  user: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>,
  mail: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 7l9 6 9-6"/></svg>,
  lock: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="11" width="16" height="10" rx="3"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>,
};

function AuthField({ label, icon, error, children, extra }) {
  return (
    <div className="ac-fgroup">
      <label className="ac-label">{label}</label>
      <div className={'ac-field' + (error ? ' has-err' : '')}>
        <span className="ac-ic">{icon}</span>
        {children}
        {extra}
      </div>
      <div className="ac-err" role="alert">{error}</div>
    </div>
  );
}

function IconMail({size = 18, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 7l9 6 9-6"/>
    </svg>
  );
}

function IconUser({size = 18, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>
    </svg>
  );
}

function IconShoppingBag({size = 18, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
      <line x1="3" y1="6" x2="21" y2="6"></line>
      <path d="M16 10a4 4 0 0 1-8 0"></path>
    </svg>
  );
}

function IconPackage({size = 18, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line>
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
      <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
      <line x1="12" y1="22.08" x2="12" y2="12"></line>
    </svg>
  );
}

function IconMessage({size = 18, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    </svg>
  );
}

function IconSparkles({size = 18, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path>
    </svg>
  );
}

function IconMapPin({size = 18, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
      <circle cx="12" cy="10" r="3"></circle>
    </svg>
  );
}

function IconLogOut({size = 18, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
      <polyline points="16 17 21 12 16 7"></polyline>
      <line x1="21" y1="12" x2="9" y2="12"></line>
    </svg>
  );
}

function IconArrowRight({size = 16, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12"></line>
      <polyline points="12 5 19 12 12 19"></polyline>
    </svg>
  );
}

function IconPlus({size = 16, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  );
}

function IconEdit({size = 18, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
    </svg>
  );
}

function IconTrash({size = 16, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    </svg>
  );
}

function IconCheck({size = 16, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function IconRefresh({size = 16, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 2v6h-6" />
      <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
      <path d="M3 22v-6h6" />
      <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
    </svg>
  );
}

function IconClock({size = 16, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

const loginCss = `
.ac-page{position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;overflow-y:auto;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:24px var(--page-gutter,16px);box-sizing:border-box;background:#F6F6F3;z-index:40}
.ac-orb{display:none}

/* ===== animated page background ===== */
.ac-bg{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden}
.ac-bg::before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(36,60,143,.09) 1.2px,transparent 1.4px);background-size:28px 28px;-webkit-mask-image:radial-gradient(ellipse at center,#000 30%,transparent 80%);mask-image:radial-gradient(ellipse at center,#000 30%,transparent 80%)}
.ac-blob{position:absolute;border-radius:42% 58% 55% 45%/48% 42% 58% 52%;filter:blur(8px);animation:acMorph 14s ease-in-out infinite}
.ac-blob.b1{width:560px;height:560px;left:-140px;top:-120px;background:radial-gradient(circle at 35% 30%,var(--sage,#cfdad0),transparent 72%);opacity:.8}
.ac-blob.b2{width:620px;height:620px;right:-180px;bottom:-200px;background:radial-gradient(circle at 60% 40%,rgba(59,91,219,.22),transparent 70%);animation-duration:18s;animation-direction:reverse}
.ac-blob.b3{width:380px;height:380px;right:12%;top:-120px;background:radial-gradient(circle,rgba(207,218,208,.9),transparent 70%);animation-duration:16s}
@keyframes acMorph{0%,100%{border-radius:42% 58% 55% 45%/48% 42% 58% 52%;transform:translate(0,0) rotate(0)}50%{border-radius:58% 42% 45% 55%/55% 58% 42% 45%;transform:translate(26px,-20px) rotate(14deg)}}
.ac-ring{position:absolute;left:50%;top:50%;border-radius:50%;transform:translate(-50%,-50%)}
.ac-ring.r1{width:min(1280px,120vw);height:min(1280px,120vw);border:2px dashed rgba(143,170,150,.45);animation:acSpinBg 90s linear infinite}
.ac-ring.r2{width:min(1000px,96vw);height:min(1000px,96vw);border:2px dotted rgba(36,60,143,.18);animation:acSpinBg 120s linear infinite reverse}
@keyframes acSpinBg{to{transform:translate(-50%,-50%) rotate(360deg)}}
.ac-float{position:absolute;opacity:.9;filter:drop-shadow(0 14px 16px rgba(0,0,0,.12))}
.ac-float.mug{width:92px;left:4%;bottom:12%;animation:acBobL 6s ease-in-out infinite}
.ac-float.bottle{width:78px;right:4%;top:14%;animation:acBobR 7s ease-in-out infinite}
.ac-float.mug2{width:60px;right:7%;bottom:9%;opacity:.55;animation:acBobL 8s ease-in-out 1s infinite}
@keyframes acBobL{0%,100%{transform:translateY(0) rotate(-8deg)}50%{transform:translateY(-18px) rotate(-2deg)}}
@keyframes acBobR{0%,100%{transform:translateY(0) rotate(8deg)}50%{transform:translateY(-22px) rotate(2deg)}}
.ac-spark{position:absolute;animation:acTwinkle 3.4s ease-in-out infinite}
@keyframes acTwinkle{0%,100%{transform:scale(.6) rotate(0);opacity:.35}50%{transform:scale(1.2) rotate(45deg);opacity:1}}
.ac-bub{position:absolute;bottom:-30px;border-radius:50%;border:2px solid rgba(143,170,150,.7);background:rgba(255,255,255,.4);animation:acRiseBub 12s ease-in infinite}
@keyframes acRiseBub{0%{transform:translateY(0) scale(.6);opacity:0}15%{opacity:.9}100%{transform:translateY(-105vh) scale(1.15);opacity:0}}
@media(max-width:900px){.ac-float{display:none}.ac-ring.r2{display:none}}
@media(prefers-reduced-motion:reduce){.ac-bg *{animation:none!important}}

/* ===== one clean split shell ===== */
.ac-stage{position:relative;z-index:1;width:100%;max-width:1000px;min-height:580px;height:auto;margin:auto 0;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);border-radius:32px;background:#fff;border:1px solid #e8ebe6;box-shadow:0 18px 50px rgba(22,32,43,.08),0 2px 6px rgba(22,32,43,.04);overflow:hidden;animation:acRise .7s cubic-bezier(.22,1,.36,1) both}
@keyframes acRise{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}

/* ---- art side ---- */
.ac-art-wrap{position:relative;height:100%;min-height:580px;padding:0;overflow:hidden;background:#cfdad0}
.ac-art{position:absolute;inset:0;height:100%;border-radius:0;overflow:hidden;background:#cfdad0}
.ac-pan{position:absolute;inset:0;width:100%;height:100%}
.ac-pan img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;animation:acZoom 18s ease-in-out infinite alternate}
@keyframes acZoom{from{transform:scale(1.02)}to{transform:scale(1.07)}}
.ac-art::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,23,42,.4) 0%,transparent 30%,rgba(15,23,42,.14) 100%);pointer-events:none}
.ac-sweep{position:absolute;top:0;bottom:0;left:-60%;width:45%;z-index:1;background:linear-gradient(100deg,transparent,rgba(255,255,255,.32),transparent);transform:skewX(-18deg);animation:acSweepImg .9s ease both;pointer-events:none}
@keyframes acSweepImg{to{left:130%}}
.ac-brand{position:absolute;z-index:2;top:30px;left:34px;color:#fff;animation:acFadeDown .8s .3s both}
.ac-brand b{display:block;font-size:1.6rem;font-weight:800;letter-spacing:-.03em;line-height:1;text-shadow:0 4px 18px rgba(0,0,0,.35)}
.ac-brand::after{content:"";display:block;margin-top:10px;width:46px;height:4px;border-radius:4px;background:linear-gradient(90deg,#fff,rgba(255,255,255,.2));animation:acGrow 1s .6s both}
@keyframes acFadeDown{from{opacity:0;transform:translateY(-14px)}to{opacity:1;transform:none}}
@keyframes acGrow{from{width:0}to{width:46px}}

/* floating print / mug / spark background icons */
.ac-float-item{position:absolute;z-index:2;pointer-events:none}
.ac-float-item.mug{width:48px;right:36px;bottom:54px;animation:acBobItem 5s ease-in-out infinite;opacity:0.85}
.ac-float-item.spark{top:38%;right:26%;animation:acTwinkle 3s ease-in-out infinite}
@keyframes acBobItem{0%,100%{transform:translateY(0) rotate(-6deg)}50%{transform:translateY(-12px) rotate(4deg)}}
@keyframes acTwinkle{0%,100%{transform:scale(0.6);opacity:0.4}50%{transform:scale(1.2);opacity:0.9}}

/* ---- form side ---- */
.ac-card{position:relative;display:flex;flex-direction:column;justify-content:center;box-sizing:border-box;padding:28px 36px;min-height:580px;height:auto;max-height:90vh;overflow-y:auto;background:radial-gradient(circle at 100% 0%,rgba(207,218,208,.4) 0,transparent 38%),#fff}
.ac-head{min-height:unset;margin-bottom:12px}

/* heading: same style as the homepage hero */
.ac-card h1{font-size:clamp(1.5rem,2.3vw,2rem);font-weight:800;line-height:1.1;letter-spacing:-.035em;margin:0 0 2px;color:var(--ink);white-space:nowrap}
.ac-card h1 .grad{display:inline-block;background:linear-gradient(100deg,var(--ink) 0%,#2f8f6b 45%,var(--ink) 90%);background-size:220% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:acShine 5s linear infinite}
@keyframes acShine{to{background-position:220% center}}
.ac-card .ac-sub-text{color:var(--mute);font-size:.9rem;margin:0;line-height:1.45}
.ac-swap{animation:acSwap .35s cubic-bezier(.2,.8,.2,1) both}
@keyframes acSwap{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.ac-link-btn{background:none;border:0;padding:0;color:var(--blue);font-size:.82rem;font-weight:700;cursor:pointer;transition:opacity .2s ease}
.ac-link-btn:hover{opacity:.78;text-decoration:underline}

/* tabs */
.ac-tabs{position:relative;display:grid;grid-template-columns:1fr 1fr;background:rgba(36,60,143,.06);padding:4px;border-radius:99px;margin:2px 0 8px;border:1px solid rgba(36,60,143,.1);height:44px;box-sizing:border-box}
.ac-pill{position:absolute;top:4px;bottom:4px;left:4px;width:calc(50% - 4px);border-radius:99px;background:#fff;box-shadow:0 3px 10px rgba(36,60,143,.14);transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.ac-tabs.signup .ac-pill{transform:translateX(100%)}
.ac-tab{position:relative;z-index:1;border:0;background:transparent;border-radius:99px;font-weight:700;cursor:pointer;transition:color .25s ease}
.ac-back{height:44px;display:flex;align-items:center;margin:2px 0 8px}

/* form */
.ac-form{display:flex;flex-direction:column;gap:6px;min-height:0}
.ac-collapse{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows .35s cubic-bezier(.2,.8,.2,1),opacity .3s ease}
.ac-collapse.open{grid-template-rows:1fr;opacity:1}
.ac-collapse > div{overflow:hidden;min-height:0}
.ac-label{display:block;font-size:.82rem;font-weight:700;margin-bottom:3px;color:var(--ink)}
.ac-lrow{display:flex;align-items:center;justify-content:space-between}
.ac-lrow em{font-style:normal;font-size:.72rem;font-weight:700;color:var(--mute)}
.ac-field{position:relative}
.ac-field .ac-ic{position:absolute;left:16px;top:50%;transform:translateY(-50%);color:var(--mute);display:flex;pointer-events:none;transition:color .25s ease;z-index:2}
.ac-card input.ac-input{width:100%!important;box-sizing:border-box!important;height:46px!important;padding:0 44px!important;border-radius:99px!important;border:1.5px solid #dfe5ea!important;background:#fff!important;font-size:.92rem!important;color:var(--ink)!important;outline:none!important;transition:border-color .25s ease,box-shadow .25s ease!important}
.ac-card input.ac-input::placeholder{color:var(--mute);opacity:.8}
.ac-card input.ac-input:focus{border-color:#3b5bdb!important;box-shadow:0 0 0 4px rgba(59,91,219,.12)!important}
.ac-field:focus-within .ac-ic{color:#3b5bdb}
.ac-field.has-err .ac-ic{color:#dc2626}
.ac-card .ac-field.has-err input.ac-input{border-color:#dfe5ea!important;box-shadow:none!important}
.ac-eye{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:34px;height:34px;border:0;background:transparent;border-radius:50%;display:grid;place-items:center;color:var(--mute);cursor:pointer;z-index:2}
.ac-eye:hover{background:rgba(36,60,143,.08);color:var(--ink)}
.ac-err{min-height:14px;padding:2px 0 0 14px;font-size:.74rem;font-weight:600;color:#dc2626;line-height:1.2}
.ac-forgot-row{display:flex;justify-content:flex-end;margin:-2px 0 2px}
.ac-msg{display:flex;align-items:flex-start;gap:8px;font-size:.82rem;font-weight:600;margin:4px 0 10px 0;padding:9px 12px;border-radius:12px;line-height:1.4;word-break:break-word;box-sizing:border-box;animation:acRise .3s cubic-bezier(.22,1,.36,1) both}
.ac-foot{margin-top:10px}
.ac-card .ac-submit{position:relative;overflow:hidden;width:100%;height:48px;border-radius:99px;font-size:.95rem;font-weight:700;color:#fff;border:0;cursor:pointer;background:linear-gradient(135deg,#4c6ef5 0%,#243c8f 55%,#172a6b 100%);box-shadow:0 10px 22px rgba(36,60,143,.24);transition:transform .2s ease,box-shadow .2s ease,opacity .2s ease}
.ac-card .ac-submit::after{content:"";position:absolute;top:0;bottom:0;left:-60%;width:40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.38),transparent);transform:skewX(-20deg);transition:left .6s ease}
.ac-card .ac-submit:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 14px 26px rgba(36,60,143,.3)}
.ac-card .ac-submit:hover:not(:disabled)::after{left:130%}
.ac-card .ac-submit:disabled{opacity:.55;cursor:not-allowed;box-shadow:none;transform:none}
.ac-switch-text{text-align:center;font-size:.88rem;color:var(--mute);margin-top:14px}
.ac-switch-btn{background:none;border:0;padding:0;color:var(--blue);font-weight:700;cursor:pointer;margin-left:4px}
.ac-switch-btn:hover{text-decoration:underline}

.ac-rise{animation:acRise2 .55s cubic-bezier(.22,1,.36,1) both}
@keyframes acRise2{from{opacity:0;transform:translateX(18px)}to{opacity:1;transform:none}}

/* Account Header Card */
.ac-header-card{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:16px;padding:20px 24px;margin-bottom:22px;border-radius:22px;background:#ffffff;border:1px solid var(--line,#e2e8f0);box-shadow:0 6px 24px rgba(22,32,43,0.04)}
.ac-header-user{display:flex;align-items:center;gap:16px;min-width:0;flex:1}
.ac-header-info{min-width:0;flex:1}
.ac-header-email{color:var(--mute,#64748b);font-size:0.88rem;margin:0;display:flex;align-items:center;gap:6px;word-break:break-all;overflow-wrap:anywhere}
.ac-signout-wrap{flex-shrink:0}
.ac-signout-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:10px 20px;border:1.5px solid var(--line,#e2e8f0);border-radius:99px;background:var(--bg,#f8fafc);color:var(--ink,#0f172a);font-weight:700;font-size:0.88rem;cursor:pointer;transition:all 0.2s ease;box-shadow:none}
.ac-signout-btn:hover{background:#fef2f2;border-color:#fecaca;color:#dc2626}

@media (max-width: 640px) {
  .ac-header-card{flex-direction:column;align-items:stretch;padding:18px;gap:14px}
  .ac-signout-wrap{width:100%}
  .ac-signout-btn{width:100%;height:44px}
  .ac-order-box { padding: 18px !important; border-radius: 20px !important; }
  .ac-order-footer { flex-direction: column !important; align-items: stretch !important; gap: 12px !important; text-align: center !important; }
  .ac-order-footer .btn { width: 100% !important; justify-content: center !important; box-sizing: border-box !important; text-align: center !important; }
  .ac-custom-status { flex-direction: column !important; align-items: stretch !important; text-align: center !important; gap: 12px !important; }
  .ac-custom-status .btn, .ac-custom-status button { width: 100% !important; justify-content: center !important; text-align: center !important; box-sizing: border-box !important; }
  .ac-approval-card { padding: 20px !important; border-radius: 20px !important; max-height: 90vh !important; overflow-y: auto !important; box-sizing: border-box !important; width: 100% !important; }
  .ac-approval-actions { flex-direction: column !important; align-items: stretch !important; gap: 10px !important; }
  .ac-approval-actions .btn, .ac-approval-actions button { width: 100% !important; justify-content: center !important; text-align: center !important; box-sizing: border-box !important; }
}

/* Account Dashboard Nav Tabs */
.ac-nav-tabs-desktop{display:flex;align-items:center;gap:10px;margin-bottom:20px;overflow-x:auto;padding:8px 4px;margin-top:-4px}
.ac-nav-btn{display:inline-flex;align-items:center;gap:8px;padding:12px 20px;border-radius:99px;border:1.5px solid var(--line,#e2e8f0);background:#fff;color:var(--ink,#0f172a);font-size:.9rem;font-weight:700;cursor:pointer;white-space:nowrap;transition:all .2s ease;box-shadow:none}
.ac-nav-btn:hover{border-color:var(--blue,#243c8f);color:var(--blue,#243c8f);background:rgba(36,60,143,.04);transform:translateY(-1px);box-shadow:none}
.ac-nav-btn.active{background:var(--blue,#243c8f);border-color:var(--blue,#243c8f);color:#fff;box-shadow:none}

/* Mobile Custom Dropdown Selector (<= 725px) */
.ac-nav-tabs-mobile{display:none;position:relative;margin-bottom:20px;width:100%}
.ac-tab-dropdown-trigger{display:flex;align-items:center;justify-content:space-between;width:100%;padding:12px 18px;border-radius:18px;border:1.5px solid var(--blue,#243c8f);background:#fff;color:var(--ink,#0f172a);font-size:0.95rem;font-weight:700;cursor:pointer;box-sizing:border-box;box-shadow:0 4px 16px rgba(36,60,143,0.08);transition:all 0.2s ease}
.ac-tab-dropdown-trigger:hover,.ac-tab-dropdown-trigger.is-open{background:#f8fafc;box-shadow:0 6px 20px rgba(36,60,143,0.12)}
.ac-tab-dropdown-backdrop{position:fixed;inset:0;z-index:49;background:transparent}
.ac-tab-dropdown-menu{position:absolute;top:calc(100% + 8px);left:0;right:0;z-index:50;background:#ffffff;border:1.5px solid var(--line,#e2e8f0);border-radius:20px;box-shadow:0 14px 36px rgba(15,23,42,0.14);padding:6px;box-sizing:border-box;animation:acRise .25s ease both}
.ac-tab-dropdown-item{display:flex;align-items:center;justify-content:space-between;width:100%;padding:12px 16px;border-radius:14px;border:0;background:transparent;color:var(--ink,#0f172a);font-size:0.92rem;font-weight:700;cursor:pointer;box-sizing:border-box;transition:all 0.2s ease;text-align:left}
.ac-tab-dropdown-item:hover{background:#f1f5f9;color:var(--blue,#243c8f)}
.ac-tab-dropdown-item.is-active{background:rgba(36,60,143,0.08);color:var(--blue,#243c8f)}

@media (max-width: 725px) {
  .ac-nav-tabs-desktop{display:none!important}
  .ac-nav-tabs-mobile{display:block!important}
}

/* ===== mobile ===== */
@media (max-width:900px){
  .ac-page{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:flex-start!important;padding:16px 12px 28px!important;box-sizing:border-box!important;background:#F6F6F3!important;overflow-y:auto!important;z-index:40!important}
  .ac-stage{height:auto!important;min-height:auto!important;max-height:none!important;border-radius:24px!important;grid-template-columns:1fr!important;width:100%!important;max-width:420px!important;margin:auto 0!important;background:#fff!important;overflow:hidden!important;box-shadow:0 14px 40px rgba(22,32,43,.1)!important}
  .ac-art-wrap{height:auto!important;min-height:190px!important;max-height:240px!important;aspect-ratio:16 / 9!important;position:relative!important;overflow:hidden!important;background:#cfdad0!important}
  .ac-art{position:absolute!important;inset:0!important;background:#cfdad0!important}
  .ac-pan{position:absolute!important;inset:0!important;width:100%!important;height:100%!important}
  .ac-pan img{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;object-fit:contain!important;object-position:center center!important;background:#cfdad0!important}
  .ac-card{padding:20px 18px 24px!important;min-height:auto!important;height:auto!important;max-height:none!important;justify-content:flex-start!important;overflow:visible!important;background:#fff!important}
  .ac-head{margin-bottom:8px!important}
  .ac-card h1{font-size:1.55rem!important;white-space:normal!important}
  .ac-foot{margin-top:10px!important}
  .ac-card input.ac-input{height:44px!important;font-size:0.9rem!important}
  .ac-card .ac-submit{height:46px!important;font-size:0.95rem!important}
  .ac-switch-text{margin-top:12px!important;font-size:0.84rem!important}
}
@media (prefers-reduced-motion:reduce){.ac-stage *,.ac-stage{animation:none!important}}
`;

export default function Account() {
  const router = useRouter();
  const cart = useCart();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState('login'); // 'login', 'signup', or 'forgot'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [orderFeedback, setOrderFeedback] = useState({});
  const [feedbackInputOpen, setFeedbackInputOpen] = useState({});

  const [approvalModalOrder, setApprovalModalOrder] = useState(null);
  const [selectedPreviewImg, setSelectedPreviewImg] = useState('');
  const [modalSuccessMessage, setModalSuccessMessage] = useState('');
  const [isSubmittingStatus, setIsSubmittingStatus] = useState(false);

  const handleUpdateCustomOrderStatus = async (orderId, newStatus, feedback = '', previewImg = '') => {
    setIsSubmittingStatus(true);
    try {
      const res = await fetch('/api/custom-orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status: newStatus, user_feedback: feedback, selected_preview: previewImg })
      });
      const data = await res.json();
      if (res.ok) {
        load();
        if (newStatus === 'order_placed') {
          setModalSuccessMessage("Your order is placed successfully! Our team will check the thing again and ensure your preferred design, and then take it for processing & shipping.");
        } else {
          setFeedbackInputOpen(prev => ({ ...prev, [orderId]: false }));
          if (newStatus === 'changes_requested') {
            setMsg('Change request submitted successfully!');
          }
        }
      } else {
        setMsg(data.error || 'Failed to update order status');
      }
    } catch (e) {
      console.error(e);
      setMsg('An error occurred');
    } finally {
      setIsSubmittingStatus(false);
    }
  };

  const handleConfirmAndCheckout = async () => {
    if (!approvalModalOrder) return;
    setIsSubmittingStatus(true);
    try {
      const co = approvalModalOrder;
      const previewImg = selectedPreviewImg || co.proof_images?.[0] || co.design_img_url;

      await fetch('/api/custom-orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: co._id, status: 'approved', selected_preview: previewImg })
      });

      const itemToBuy = {
        id: co._id,
        slug: 'custom-print',
        name: `${co.product_type || 'Custom Drinkware'} (Approved Design)`,
        title: `${co.product_type || 'Custom Drinkware'} (Approved Design)`,
        price: Number(co.quoted_price || 308) / Math.max(1, Number(co.quantity || 1)),
        original_price: Number(co.quoted_price || 308) / Math.max(1, Number(co.quantity || 1)),
        image: previewImg,
        cover_img: previewImg,
        images: [previewImg],
        qikink_sku: 'UMCM-Wh-11oz',
        custom_order_id: co._id,
        design_url: previewImg
      };

      if (cart && typeof cart.buyNow === 'function') {
        cart.buyNow(itemToBuy, Number(co.quantity || 1));
      } else {
        sessionStorage.setItem('buy_now_item', JSON.stringify({ ...itemToBuy, qty: Number(co.quantity || 1), cartKey: `buynow-${co._id}` }));
      }

      if (co.gift_packaging) {
        localStorage.setItem('giftPackaging', 'true');
      }

      setApprovalModalOrder(null);
      router.push('/checkout?mode=buynow');
    } catch (e) {
      console.error(e);
      setMsg('Could not proceed to checkout. Please try again.');
    } finally {
      setIsSubmittingStatus(false);
    }
  };

  // Validation states
  const [vals, setVals] = useState({ name: '', email: '', password: '' });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [showPw, setShowPw] = useState(false);

  // reset errors every time the mode changes
  useEffect(() => {
    setTouched({});
    setSubmitted(false);
    setShowPw(false);
  }, [mode]);

  // Auto-hide notification message after 5 seconds
  useEffect(() => {
    if (!msg) return;
    const timer = setTimeout(() => {
      setMsg('');
    }, 5000);
    return () => clearTimeout(timer);
  }, [msg]);

  const errs = {
    name: validateField('name', vals.name, mode),
    email: validateField('email', vals.email, mode),
    password: validateField('password', vals.password, mode),
  };
  const setV = (k) => (e) => setVals((s) => ({ ...s, [k]: e.target.value }));
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));

  // empty field: error only after pressing the button
  // filled field: error after leaving the field
  const showErr = (k) => {
    const empty = !vals[k];
    if (empty) return submitted ? errs[k] : '';
    return touched[k] || submitted ? errs[k] : '';
  };

  // Email verification state for signup & password reset
  const [verificationCodeSent, setVerificationCodeSent] = useState(false);
  const [enteredCode, setEnteredCode] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const [verificationToken, setVerificationToken] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const verificationTokenRef = useRef('');

  const isSubmitDisabled = (() => {
    if (submitting) return true;
    const curEmail = vals.email.trim();
    const curName = vals.name.trim();
    const curPassword = vals.password;
    const curCode = enteredCode.trim();

    if (mode === 'login') {
      return !curEmail || !curPassword || Boolean(errs.email || errs.password);
    }
    if (mode === 'signup') {
      if (!termsAccepted) return true;
      if (!verificationCodeSent) {
        return !curName || !curEmail || Boolean(errs.name || errs.email);
      }
      if (!isVerified) {
        return !curCode;
      }
      return !curPassword || Boolean(errs.password);
    }
    if (mode === 'forgot') {
      if (!verificationCodeSent) {
        return !curEmail || Boolean(errs.email);
      }
      if (!isVerified) {
        return !curCode;
      }
      return !curPassword || Boolean(errs.password);
    }
    return false;
  })();

  const submitButtonText = (() => {
    if (submitting) return 'Please wait...';
    if (mode === 'login') return 'Sign In';
    if (mode === 'signup') {
      if (!verificationCodeSent) return 'Send Verification Code';
      if (!isVerified) return 'Verify Code';
      return 'Create Account';
    }
    if (mode === 'forgot') {
      if (!verificationCodeSent) return 'Send Reset Code';
      if (!isVerified) return 'Verify Code';
      return 'Reset Password';
    }
    return 'Submit';
  })();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    if (isSubmitDisabled) return;
    await submit(e);
  };

  // Authenticated tab & editing state
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'queries' | 'custom-orders' | 'personal' | 'addresses'
  const [navDropdownOpen, setNavDropdownOpen] = useState(false);

  const ACCOUNT_TABS = [
    { id: 'orders', label: 'Orders & History', Icon: IconPackage },
    { id: 'queries', label: 'My Queries', Icon: IconMessage },
    { id: 'custom-orders', label: 'Custom Orders', Icon: IconSparkles },
    { id: 'personal', label: 'Personal Information', Icon: IconUser },
    { id: 'addresses', label: 'Manage Addresses', Icon: IconMapPin },
  ];
  const activeTabObj = ACCOUNT_TABS.find((t) => t.id === activeTab) || ACCOUNT_TABS[0];
  const ActiveTabIcon = activeTabObj.Icon;
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [savingPersonal, setSavingPersonal] = useState(false);
  const [personalMsg, setPersonalMsg] = useState('');
  const [isEditingPersonal, setIsEditingPersonal] = useState(false);

  // Address State
  const [addresses, setAddresses] = useState([]);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [editingAddrId, setEditingAddrId] = useState(null);
  const [newTag, setNewTag] = useState('');
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('');
  const [newPincode, setNewPincode] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [savingAddr, setSavingAddr] = useState(false);

  const queryTypeLabels = {
    'any_feedback': 'Any Feedback',
    'order_issues': 'Order Issues',
    'other_enquiries': 'Other Enquiries'
  };

  const load = async () => {
    try {
      const r = await fetch('/api/users/me');
      const d = await r.json();
      if (d.user) {
        setUser(d.user);
        setEditName(d.user.name || '');
        setEditPhone(d.user.phone || '');
        setAddresses(d.user.addresses || []);
      } else {
        setUser(null);
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('bm2-auth-change'));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      if (tabParam && ['orders', 'queries', 'custom-orders', 'personal', 'addresses'].includes(tabParam)) {
        setActiveTab(tabParam);
      }
    }
  }, []);

  const switchAuthMode = (nextMode) => {
    setMode(nextMode);
    setTermsAccepted(false);
    setMsg('');
    setVerificationCodeSent(false);
    setEnteredCode('');
    setIsVerified(false);
    setVerificationToken('');
    setTouched({});
    setShowPw(false);
    if (nextMode === 'forgot') setPassword('');
  };

  const handleGetCode = async () => {
    const curEmail = vals.email.trim();
    const curName = vals.name.trim();

    if (mode === 'signup' && !termsAccepted) {
      setMsg('Please accept the Terms & Conditions and Privacy Policy to continue.');
      return;
    }
    if (mode === 'signup' && (!curName || curName.length < 4)) {
      setMsg('Please enter your full name first (at least 4 characters).');
      return;
    }
    if (!curEmail) {
      setMsg('Please enter your email address first.');
      return;
    }
    const purpose = mode === 'forgot' ? 'reset' : 'signup';
    setMsg('Sending verification code to your email...');
    try {
      const res = await fetch('/api/users/send-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: curEmail, purpose })
      });
      const data = await res.json();
      if (res.ok) {
        setVerificationCodeSent(true);
        setSubmitted(false);
        setMsg(`Verification code sent to ${curEmail}. Please check your inbox.`);
      } else {
        setMsg(data.error || 'Failed to send verification code.');
      }
    } catch (err) {
      setMsg('An error occurred while sending verification code.');
    }
  };

  const handleVerifyCode = async () => {
    const curEmail = vals.email.trim();
    if (!enteredCode || enteredCode.length !== 6) {
      setMsg('Please enter the 6-digit verification code.');
      return;
    }
    const purpose = mode === 'forgot' ? 'reset' : 'signup';
    try {
      const res = await fetch('/api/users/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: curEmail, code: enteredCode, purpose })
      });
      const data = await res.json();
      if (res.ok && data.verified) {
        setIsVerified(true);
        setSubmitted(false);
        const tkn = data.verificationToken || '';
        verificationTokenRef.current = tkn;
        setVerificationToken(tkn);
        setMsg(
          mode === 'forgot'
            ? 'Email verified! Enter your new password below.'
            : 'Email verified successfully! You can now create your account.'
        );
      } else {
        setMsg(data.error || 'Invalid verification code.');
      }
    } catch (err) {
      setMsg('An error occurred during verification.');
    }
  };

  const submit = async (e) => {
    setSubmitting(true);
    setMsg('');

    const curEmail = vals.email.trim();
    const curPassword = vals.password;
    const curName = vals.name.trim();
    const activeToken = verificationTokenRef.current || verificationToken;

    try {
      if (mode !== 'login' && !verificationCodeSent) {
        setSubmitting(false);
        await handleGetCode();
        return;
      }

      if (mode !== 'login' && !isVerified) {
        setSubmitting(false);
        await handleVerifyCode();
        return;
      }

      if (mode === 'forgot') {
        const r = await fetch('/api/users/reset-password', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({email: curEmail, newPassword: curPassword, verificationToken: activeToken})
        });
        const d = await r.json();
        if (!r.ok) {
          setMsg(d.error || 'Failed to reset password.');
          setSubmitting(false);
          return;
        }
        switchAuthMode('login');
        setMsg('Password reset successfully! Please sign in with your new password.');
        setSubmitting(false);
        return;
      }

      if (mode === 'signup') {
        const r = await fetch('/api/users', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({name: curName, email: curEmail, password: curPassword, verificationToken: activeToken, termsAccepted: true})
        });
        const d = await r.json();
        if (!r.ok) {
          setMsg(d.error || 'Signup failed');
          setSubmitting(false);
          return;
        }
        const loginRes = await fetch('/api/users/login', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({email: curEmail, password: curPassword})
        });
        if (loginRes.ok) {
          try { localStorage.setItem('bm2_logged_in', 'true'); } catch {}
          await load();
          const returnTo = new URLSearchParams(window.location.search).get('return');
          if (returnTo && returnTo.startsWith('/')) {
            window.location.href = returnTo;
            return;
          }
        } else {
          setMode('login');
          setMsg('Signup successful! Please login with your credentials.');
        }
        setSubmitting(false);
        return;
      }

      const r = await fetch('/api/users/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email: curEmail, password: curPassword})
      });
      const d = await r.json();
      if (!r.ok) {
        if (d.code === 'USER_NOT_FOUND') {
          setMsg("We couldn't find an account with this email. Please enter your name and sign up.");
          setMode('signup');
        } else {
          setMsg(d.error || 'Invalid email or password');
        }
        setSubmitting(false);
        return;
      }
      try { localStorage.setItem('bm2_logged_in', 'true'); } catch {}
      await load();
      const returnTo = new URLSearchParams(window.location.search).get('return');
      if (returnTo && returnTo.startsWith('/')) {
        window.location.href = returnTo;
      }
    } catch (err) {
      setMsg('An error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const logout = async () => {
    await fetch('/api/users/login', { method: 'DELETE' });
    try { localStorage.removeItem('bm2_logged_in'); } catch {}
    setUser(null);
    setEmail('');
    setPassword('');
    setName('');
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('bm2-auth-change'));
    }
  };

  const savePersonalInfo = async (e) => {
    e.preventDefault();
    setSavingPersonal(true);
    setPersonalMsg('');
    try {
      const r = await fetch('/api/users/me', {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({name: editName, phone: editPhone})
      });
      const d = await r.json();
      if (r.ok && d.user) {
        setUser(d.user);
        setEditName(d.user.name || '');
        setEditPhone(d.user.phone || '');
        setPersonalMsg('Personal information updated successfully!');
        setIsEditingPersonal(false);
        setTimeout(() => setPersonalMsg(''), 4000);
      } else {
        setPersonalMsg(d.error || 'Failed to update personal info.');
      }
    } catch (err) {
      setPersonalMsg('An error occurred while saving.');
    } finally {
      setSavingPersonal(false);
    }
  };

  const saveAddress = async (e) => {
    e.preventDefault();
    setSavingAddr(true);
    try {
      let updatedList = [...addresses];
      const payload = {
        tag: newTag,
        street: newStreet,
        city: newCity,
        state: newState,
        pincode: newPincode,
        phone: newPhone,
        isDefault: isDefault || addresses.length === 0
      };

      if (isDefault) {
        updatedList = updatedList.map(a => ({...a, isDefault: false}));
      }

      if (editingAddrId) {
        updatedList = updatedList.map(a => a.id === editingAddrId ? {...payload, id: editingAddrId} : a);
      } else {
        const newAddr = {...payload, id: 'addr_' + Date.now()};
        updatedList.push(newAddr);
      }

      const r = await fetch('/api/users/me', {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({addresses: updatedList})
      });
      const d = await r.json();
      if (r.ok && d.user) {
        setUser(d.user);
        setAddresses(d.user.addresses || []);
        setShowAddrForm(false);
        setEditingAddrId(null);
        setNewTag('');
        setNewStreet('');
        setNewCity('');
        setNewState('');
        setNewPincode('');
        setNewPhone('');
        setIsDefault(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingAddr(false);
    }
  };

  const deleteAddress = async (addrId) => {
    try {
      const updatedList = addresses.filter(a => a.id !== addrId);
      setAddresses(updatedList);
      setUser(prev => ({...prev, addresses: updatedList}));

      const r = await fetch('/api/users/me', {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({addresses: updatedList})
      });
      const d = await r.json();
      if (r.ok && d.user) {
        setUser(d.user);
        setAddresses(d.user.addresses || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startEditAddress = (a) => {
    setEditingAddrId(a.id);
    setNewTag(a.tag || '');
    setNewStreet(a.street || '');
    setNewCity(a.city || '');
    setNewState(a.state || '');
    setNewPincode(a.pincode || '');
    setNewPhone(a.phone || '');
    setIsDefault(!!a.isDefault);
    setShowAddrForm(true);
  };

  if (loading) {
    return <Loading />;
  }

  // Unauthenticated: Floating card over art
  if (!user) {
    const lowerMsg = (msg || '').toLowerCase();
    const isOk = lowerMsg.includes('success') || lowerMsg.includes('sent') || lowerMsg.includes('sending') || lowerMsg.includes('verified') || lowerMsg.includes('please check');
    const nameOpen = mode === 'signup';
    const passOpen = mode === 'login' || isVerified;
    return (
      <div className="ac-page">
        <style>{loginCss}</style>

        <div className="ac-bg" aria-hidden="true">
          <span className="ac-blob b1" />
          <span className="ac-blob b2" />
          <span className="ac-blob b3" />
        </div>

        <div className="ac-stage">
          {/* LEFT: art */}
          <div className="ac-art-wrap">
            <div className="ac-art">
              <picture className="ac-pan">
                <source media="(max-width: 900px)" srcSet="https://ik.imagekit.io/bm2sipware/login-art-phones.png" />
                <img src="https://ik.imagekit.io/bm2sipware/login-art.png" alt="BM2 Sipware Login Art" />
              </picture>
            </div>
          </div>

          {/* RIGHT: card */}
          <div className="ac-card">
            <div className="ac-head">
              <div key={mode} className="ac-swap">
                <h1>
                  {mode === 'login' ? <>Welcome <span className="grad">Back</span></>
                   : mode === 'signup' ? <>Create <span className="grad">Account</span></>
                   : <>Reset <span className="grad">Password</span></>}
                </h1>
              </div>
            </div>

            <form className="ac-form" onSubmit={handleSubmit} noValidate>
              {mode !== 'login' && isVerified ? (
                <div className="ac-rise" style={{animationDelay: '.05s'}}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 18px',
                    borderRadius: '16px',
                    background: '#f0fdf4',
                    border: '1.5px solid #bbf7d0',
                    marginBottom: '4px'
                  }}>
                    <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                      <div style={{
                        width: '34px',
                        height: '34px',
                        borderRadius: '50%',
                        background: '#10b981',
                        color: '#fff',
                        display: 'grid',
                        placeItems: 'center',
                        fontWeight: 800,
                        fontSize: '0.85rem',
                        flexShrink: 0
                      }}>
                        ✓
                      </div>
                      <div>
                        <div style={{fontSize: '0.86rem', fontWeight: 800, color: '#15803d'}}>
                          {vals.name ? `${vals.name} · Verified` : 'Email Verified'}
                        </div>
                        <div style={{fontSize: '0.78rem', color: '#166534', opacity: 0.9}}>
                          {vals.email}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setIsVerified(false); setVerificationCodeSent(false); setEnteredCode(''); }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#15803d',
                        fontSize: '0.76rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4
                      }}
                      title="Edit"
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                      Edit
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Name (signup only) */}
                  <div className={'ac-collapse' + (nameOpen ? ' open' : '')}>
                    <div>
                      <div key={mode} className="ac-rise" style={{animationDelay: '.05s'}}>
                        <AuthField label="Full name" icon={Icon.user} error={showErr('name')}>
                          <input className="ac-input" type="text" autoComplete="name" placeholder="Your name" maxLength={40}
                            value={vals.name} onChange={setV('name')} onBlur={blur('name')} tabIndex={nameOpen ? 0 : -1} />
                        </AuthField>
                      </div>
                    </div>
                  </div>

                  {/* Email field */}
                  <div key={'e' + mode} className="ac-rise" style={{animationDelay: '.1s'}}>
                    <AuthField label="Email" icon={Icon.mail} error={showErr('email')}>
                      <input className="ac-input" type="email" autoComplete="email" placeholder="name@example.com" maxLength={80}
                        value={vals.email} onChange={setV('email')} onBlur={blur('email')} />
                    </AuthField>
                  </div>

                  {/* Separate Verification Code Field */}
                  {mode !== 'login' && verificationCodeSent && !isVerified && (
                    <div key="vcode" className="ac-rise" style={{animationDelay: '.12s'}}>
                      <AuthField
                        label={
                          <span style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%'}}>
                            <span>Verification Code</span>
                            <button
                              type="button"
                              onClick={handleGetCode}
                              style={{background: 'none', border: 'none', padding: 0, color: 'var(--blue)', fontWeight: 700, cursor: 'pointer', fontSize: '0.78rem'}}
                            >
                              Resend Code
                            </button>
                          </span>
                        }
                        icon={Icon.lock}
                        error={showErr('code')}
                      >
                        <input className="ac-input" type="text" placeholder="Enter 6-digit code" maxLength={6}
                          value={enteredCode}
                          onChange={e => setEnteredCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          onPaste={e => {
                            e.preventDefault();
                            const paste = (e.clipboardData || window.clipboardData).getData('text');
                            setEnteredCode(paste.replace(/\D/g, '').slice(0, 6));
                          }}
                        />
                      </AuthField>
                    </div>
                  )}
                </>
              )}

              {/* Password */}
              <div className={'ac-collapse' + (passOpen ? ' open' : '')}>
                <div>
                  <div key={'p' + mode} className="ac-rise" style={{animationDelay: '.16s'}}>
                    <AuthField
                      label={mode === 'signup' ? 'Create Password' : mode === 'forgot' ? 'New Password' : 'Password'}
                      icon={Icon.lock}
                      error={showErr('password')}
                      extra={
                        <button type="button" className="ac-eye" onClick={() => setShowPw((s) => !s)} aria-label={showPw ? 'Hide password' : 'Show password'} tabIndex={passOpen ? 0 : -1}>
                          {showPw
                            ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3l18 18M10.6 10.6a3 3 0 0 0 4.2 4.2M9.9 5.2A10.6 10.6 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 3.9M6.1 6.1A17 17 0 0 0 2 12s4 7 10 7a9.7 9.7 0 0 0 4-.9"/></svg>
                            : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>}
                        </button>
                      }
                    >
                      <input className="ac-input" type={showPw ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                        placeholder="At least 8 characters (letters & numbers)" maxLength={128}
                        value={vals.password} onChange={setV('password')} onBlur={blur('password')} tabIndex={passOpen ? 0 : -1} />
                    </AuthField>
                  </div>
                </div>
              </div>

              {/* forgot link row */}
              <div className="ac-forgot-row">
                {mode === 'login' && (
                  <button type="button" className="ac-link-btn" onClick={() => {
                    const curEmail = vals.email.trim();
                    if (!curEmail) {
                      setMsg('Please enter your email address first.');
                      return;
                    }
                    switchAuthMode('forgot');
                  }}>Forgot password?</button>
                )}
              </div>

              {/* Terms & Privacy Policy Checkbox (signup only) */}
              {mode === 'signup' && (
                <div key="terms" className="ac-rise" style={{ animationDelay: '.18s', margin: '6px 0 4px' }}>
                  <label
                    htmlFor="ac-terms-check"
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '10px',
                      cursor: 'pointer',
                      userSelect: 'none',
                      fontSize: '0.84rem',
                      color: 'var(--mute, #64748b)',
                      lineHeight: '1.45',
                    }}
                  >
                    <input
                      type="checkbox"
                      id="ac-terms-check"
                      checked={termsAccepted}
                      onChange={(e) => {
                        setTermsAccepted(e.target.checked);
                        if (e.target.checked && msg === 'Please accept the Terms & Conditions and Privacy Policy to continue.') {
                          setMsg('');
                        }
                      }}
                      style={{
                        marginTop: '2px',
                        width: '18px',
                        height: '18px',
                        accentColor: 'var(--blue, #243c8f)',
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    />
                    <span>
                      I agree to the{' '}
                      <a
                        href="/policy/terms"
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        style={{ color: 'var(--blue, #243c8f)', fontWeight: 700, textDecoration: 'underline' }}
                      >
                        Terms &amp; Conditions
                      </a>{' '}
                      and acknowledge the{' '}
                      <a
                        href="/policy/privacy"
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        style={{ color: 'var(--blue, #243c8f)', fontWeight: 700, textDecoration: 'underline' }}
                      >
                        Privacy Policy
                      </a>.
                    </span>
                  </label>
                </div>
              )}

              {/* message + button pinned to bottom */}
              <div key={'f' + mode} className="ac-foot ac-rise" style={{animationDelay: '.22s'}}>
                {msg ? (
                  <div
                    className="ac-msg"
                    style={{
                      color: isOk ? '#15803d' : '#b91c1c',
                      background: isOk ? '#f0fdf4' : '#fef2f2',
                      border: isOk ? '1px solid #bbf7d0' : '1px solid #fecaca',
                    }}
                  >
                    {isOk ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#15803d" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{flexShrink: 0, marginTop: '2px'}}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#b91c1c" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{flexShrink: 0, marginTop: '2px'}}><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                    )}
                    <span style={{flex: 1}}>{msg}</span>
                  </div>
                ) : null}
                <button type="submit" disabled={isSubmitDisabled} className="ac-submit">
                  {submitButtonText}
                </button>
                <div className="ac-switch-text">
                  {mode === 'login' ? (
                    <>Don&apos;t have an account? <button type="button" className="ac-switch-btn" onClick={() => switchAuthMode('signup')}>Sign Up</button></>
                  ) : mode === 'signup' ? (
                    <>Already have an account? <button type="button" className="ac-switch-btn" onClick={() => switchAuthMode('login')}>Sign In</button></>
                  ) : (
                    <>Remembered your password? <button type="button" className="ac-switch-btn" onClick={() => switchAuthMode('login')}>Sign In</button></>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated: Account Dashboard
  return (
    <div className="wrap" style={{maxWidth: 1100, padding: '24px 20px 80px'}}>
      <style>{loginCss}</style>

      {/* Account Section Header */}
      <div className="ac-header-card">
        {/* Profile Avatar & Info */}
        <div className="ac-header-user">
          <div style={{
            width: 54,
            height: 54,
            background: 'linear-gradient(135deg, var(--blue) 0%, #172a6b 100%)',
            color: '#fff',
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            fontSize: '1.35rem',
            fontWeight: 800,
            boxShadow: '0 6px 18px rgba(36, 60, 143, 0.22)',
            flexShrink: 0
          }}>
            {(user.name || user.email || 'U')[0].toUpperCase()}
          </div>
          <div className="ac-header-info">
            <div style={{
              fontSize: '0.72rem',
              fontWeight: 800,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--blue)',
              marginBottom: 2
            }}>
              My Account
            </div>
            <h1 style={{fontSize: '1.45rem', fontWeight: 800, margin: '0 0 2px', color: 'var(--ink)', letterSpacing: '-.02em', lineHeight: 1.2}}>
              {user.name || 'Valued Customer'}
            </h1>
            <p className="ac-header-email">
              <IconMail size={14} color="var(--mute)" /> {user.email}
            </p>
          </div>
        </div>

        {/* Sign Out Button */}
        <div className="ac-signout-wrap">
          <button
            onClick={logout}
            className="ac-signout-btn"
          >
            <IconLogOut size={16} /> Sign Out
          </button>
        </div>
      </div>

      {/* Account Navigation Tabs */}
      {/* Desktop Tabs (> 725px) */}
      <div className="ac-nav-tabs-desktop">
        {ACCOUNT_TABS.map((tab) => {
          const TabIcon = tab.Icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              className={'ac-nav-btn' + (isActive ? ' active' : '')}
              onClick={() => setActiveTab(tab.id)}
            >
              <TabIcon size={18} /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* Mobile Custom Dropdown Selector (<= 725px) */}
      <div className="ac-nav-tabs-mobile">
        <button
          type="button"
          className={'ac-tab-dropdown-trigger' + (navDropdownOpen ? ' is-open' : '')}
          onClick={() => setNavDropdownOpen(!navDropdownOpen)}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
            <ActiveTabIcon size={18} color="var(--blue, #243c8f)" />
            <span>{activeTabObj.label}</span>
          </div>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--ink, #0f172a)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              transform: navDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.25s ease'
            }}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        {navDropdownOpen && (
          <>
            <div className="ac-tab-dropdown-backdrop" onClick={() => setNavDropdownOpen(false)} />
            <div className="ac-tab-dropdown-menu">
              {ACCOUNT_TABS.map((tab) => {
                const TabIcon = tab.Icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    className={'ac-tab-dropdown-item' + (isActive ? ' is-active' : '')}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setNavDropdownOpen(false);
                    }}
                  >
                    <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
                      <TabIcon size={18} color={isActive ? 'var(--blue, #243c8f)' : 'var(--mute)'} />
                      <span>{tab.label}</span>
                    </div>
                    {isActive && (
                      <span style={{color: 'var(--blue, #243c8f)', fontWeight: 800, fontSize: '0.9rem'}}>
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Tab 1: Orders Section */}
      {activeTab === 'orders' && (
        <div>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20}}>
            <h2 style={{fontSize: '1.35rem', fontWeight: 800, color: 'var(--ink)', margin: 0}}>
              Order History &amp; Tracking
            </h2>
            <span style={{
              fontSize: '0.82rem',
              color: 'var(--blue)',
              fontWeight: 700,
              background: 'rgba(36,60,143,0.08)',
              padding: '4px 14px',
              borderRadius: 99
            }}>
              {(user.orders || []).length} {(user.orders || []).length === 1 ? 'Order' : 'Orders'}
            </span>
          </div>

          {(user.orders || []).length === 0 ? (
            <div className="box" style={{padding: '52px 24px', textAlign: 'center', borderRadius: 24}}>
              <div style={{width: 60, height: 60, background: 'var(--bg)', borderRadius: '50%', display: 'grid', placeItems: 'center', margin: '0 auto 16px', color: 'var(--mute)'}}>
                <IconShoppingBag size={26} />
              </div>
              <h3 style={{fontSize: '1.25rem', fontWeight: 700, marginBottom: 8, color: 'var(--ink)'}}>No orders placed yet</h3>
              <p style={{color: 'var(--mute)', marginBottom: 24, fontSize: '0.95rem', maxWidth: '42ch', margin: '0 auto 24px'}}>
                Explore our original art mugs collection or design your own custom sipware today!
              </p>
              <Link href="/shop" className="btn" style={{padding: '12px 32px', borderRadius: 99, fontWeight: 700}}>
                Explore Shop <IconArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div style={{display: 'grid', gap: 20}}>
              {(user.orders || []).map((o, idx) => {
                const dateStr = o.created_at ? new Date(o.created_at).toLocaleDateString('en-IN', {day: 'numeric', month: 'short', year: 'numeric'}) : 'Recent';
                const isPaid = o.payment_status === 'paid' || o.payment_mode === 'cod';
                const isPaymentPendingOrFailed = o.payment_mode === 'online' && (!o.payment_status || o.payment_status === 'pending' || o.payment_status === 'failed');
                const statusLabel = isPaymentPendingOrFailed ? 'Payment Pending' : (o.status || 'placed');
                const statusBg = isPaymentPendingOrFailed ? '#fdecec' : o.status === 'delivered' ? '#edf7ed' : '#e0f2fe';
                const statusColor = isPaymentPendingOrFailed ? '#d93838' : o.status === 'delivered' ? '#1e4620' : '#0369a1';
                return (
                  <div key={o.id || idx} className="box ac-order-box">
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, paddingBottom: 16, borderBottom: '1px solid var(--line)'}}>
                      <div>
                        <div style={{display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4, flexWrap: 'wrap'}}>
                          <span style={{fontWeight: 800, fontSize: '1.05rem', color: 'var(--ink)'}}>Order #{o.number || 'MUG'}</span>
                          <span style={{
                            padding: '2px 10px',
                            borderRadius: 99,
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            background: statusBg,
                            color: statusColor,
                            textTransform: 'uppercase'
                          }}>
                            {statusLabel}
                          </span>
                        </div>
                        <span style={{fontSize: '0.85rem', color: 'var(--mute)'}}>Placed on {dateStr} · {o.payment_mode === 'cod' ? 'COD' : 'Prepaid'}</span>
                      </div>
                      <div style={{textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'center'}}>
                        <div style={{fontWeight: 900, fontSize: '1.18rem', color: 'var(--blue)'}}>{inr(o.total)}</div>
                        <span style={{fontSize: '0.76rem', color: isPaid ? '#2e7d32' : '#d93838', fontWeight: 700, background: isPaid ? '#f0fdf4' : '#fef2f2', padding: '2px 8px', borderRadius: 99, marginTop: 3}}>
                          {o.payment_mode === 'cod' ? 'Pay on Delivery' : o.payment_status}
                        </span>
                      </div>
                    </div>

                    <div style={{paddingTop: 16, paddingBottom: 16, display: 'grid', gap: 12}}>
                      <span style={{fontSize: '0.8rem', fontWeight: 700, color: 'var(--mute)', textTransform: 'uppercase', letterSpacing: '0.05em'}}>Purchased Products</span>
                      {(o.items || []).map((item, iIdx) => (
                        <div key={iIdx} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12}}>
                          <div style={{display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, flex: 1}}>
                            <img
                              src={item.image || item.design_url || item.cover_img || 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=100'}
                              alt={item.name}
                              style={{width: 48, height: 48, objectFit: 'cover', borderRadius: 8, background: '#eee', flexShrink: 0}}
                            />
                            <div style={{minWidth: 0, flex: 1}}>
                              <div style={{fontWeight: 600, fontSize: '0.92rem', color: 'var(--ink)', overflowWrap: 'anywhere'}}>{item.name}</div>
                              <span style={{fontSize: '0.82rem', color: 'var(--mute)'}}>Qty: {item.qty} × {inr(item.price)}</span>
                            </div>
                          </div>
                          <div style={{fontWeight: 700, fontSize: '0.9rem', color: 'var(--ink)', flexShrink: 0, textAlign: 'right'}}>
                            {inr(item.price * item.qty)}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="ac-order-footer" style={{paddingTop: 16, borderTop: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12}}>
                      <span style={{fontSize: '0.85rem', color: 'var(--mute)'}}>
                        Delivery to: <b>{o.address?.city || 'India'}</b> ({o.address?.pincode})
                      </span>
                      <Link href={`/order/${o.id}`} className="btn" style={{padding: '10px 22px', fontSize: '0.85rem', borderRadius: 99, fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center'}}>
                        View Tracking &amp; Details →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: My Queries */}
      {activeTab === 'queries' && (
        <div>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20}}>
            <h2 style={{fontSize: '1.35rem', fontWeight: 800, color: 'var(--ink)', margin: 0}}>
              Submitted Queries &amp; Support
            </h2>
            <span style={{
              fontSize: '0.82rem',
              color: 'var(--blue)',
              fontWeight: 700,
              background: 'rgba(36,60,143,0.08)',
              padding: '4px 14px',
              borderRadius: 99
            }}>
              {(user.queries || []).length} {(user.queries || []).length === 1 ? 'Query' : 'Queries'}
            </span>
          </div>

          {(user.queries || []).length === 0 ? (
            <div className="box" style={{padding: '52px 24px', textAlign: 'center', borderRadius: 24}}>
              <div style={{width: 60, height: 60, background: 'var(--bg)', borderRadius: '50%', display: 'grid', placeItems: 'center', margin: '0 auto 16px', color: 'var(--mute)'}}>
                <IconMessage size={26} />
              </div>
              <h3 style={{fontSize: '1.25rem', fontWeight: 700, marginBottom: 8, color: 'var(--ink)'}}>No queries submitted yet</h3>
              <p style={{color: 'var(--mute)', marginBottom: 24, fontSize: '0.95rem', maxWidth: '42ch', margin: '0 auto 24px'}}>
                Have questions, order issues, or feedback? Reach out to our support team anytime!
              </p>
              <Link href="/contact" className="btn" style={{padding: '12px 32px', borderRadius: 99, fontWeight: 700}}>
                Contact Support <IconArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div style={{display: 'grid', gap: 20}}>
              {(user.queries || []).map((q, idx) => {
                const dateStr = q.created_at ? new Date(q.created_at).toLocaleDateString('en-IN', {day: 'numeric', month: 'short', year: 'numeric'}) : 'Recent';
                return (
                  <div key={q._id || idx} className="box" style={{padding: 24, borderRadius: 24, border: '1px solid var(--line)'}}>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, paddingBottom: 14, borderBottom: '1px solid var(--line)'}}>
                      <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: 99,
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          background: 'rgba(36,60,143,0.08)',
                          color: 'var(--blue)',
                          textTransform: 'uppercase'
                        }}>
                          {queryTypeLabels[q.type] || q.type}
                        </span>
                        {q.order_id && (
                          <span style={{fontSize: '0.85rem', fontWeight: 600, color: 'var(--ink)'}}>
                            Order ID: #{q.order_id}
                          </span>
                        )}
                      </div>
                      <span style={{fontSize: '0.85rem', color: 'var(--mute)'}}>Submitted on {dateStr}</span>
                    </div>
                    <div style={{paddingTop: 16}}>
                      <p style={{fontSize: '0.98rem', color: 'var(--ink)', lineHeight: 1.6, margin: 0}}>
                        {q.message}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Custom Orders */}
      {activeTab === 'custom-orders' && (
        <div>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20}}>
            <h2 style={{fontSize: '1.35rem', fontWeight: 800, color: 'var(--ink)', margin: 0}}>
              My Custom Orders &amp; Designs
            </h2>
            <span style={{
              fontSize: '0.82rem',
              color: 'var(--blue)',
              fontWeight: 700,
              background: 'rgba(36,60,143,0.08)',
              padding: '4px 14px',
              borderRadius: 99
            }}>
              {(user.customOrders || []).length} {(user.customOrders || []).length === 1 ? 'Custom Order' : 'Custom Orders'}
            </span>
          </div>

          {(user.customOrders || []).length === 0 ? (
            <div className="box" style={{padding: '52px 24px', textAlign: 'center', borderRadius: 24}}>
              <div style={{width: 60, height: 60, background: 'var(--bg)', borderRadius: '50%', display: 'grid', placeItems: 'center', margin: '0 auto 16px', color: 'var(--mute)'}}>
                <IconSparkles size={26} />
              </div>
              <h3 style={{fontSize: '1.25rem', fontWeight: 700, marginBottom: 8, color: 'var(--ink)'}}>No custom orders created yet</h3>
              <p style={{color: 'var(--mute)', marginBottom: 24, fontSize: '0.95rem', maxWidth: '42ch', margin: '0 auto 24px'}}>
                Create personalized mugs and custom artwork sipware with our custom studio!
              </p>
              <Link href="/custom-print" className="btn" style={{padding: '12px 32px', borderRadius: 99, fontWeight: 700}}>
                Create Custom Order <IconArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div style={{display: 'grid', gap: 20}}>
              {(user.customOrders || []).map((co, idx) => {
                const dateStr = co.created_at ? new Date(co.created_at).toLocaleDateString('en-IN', {day: 'numeric', month: 'short', year: 'numeric'}) : 'Recent';
                const status = co.status || 'pending_review';
                const statusMap = {
                  pending_review: { bg: '#fef3c7', col: '#d97706', text: '⏳ Pending Review' },
                  proof_sent: { bg: '#ede9fe', col: '#7c3aed', text: '🎨 Proof Ready - Review & Approve' },
                  order_placed: { bg: '#dcfce7', col: '#16a34a', text: '🎉 Order Placed' },
                  approved: { bg: '#dcfce7', col: '#16a34a', text: '✓ Design Approved' },
                  changes_requested: { bg: '#fee2e2', col: '#dc2626', text: '🔄 Changes Requested' }
                };
                const stInfo = statusMap[status] || statusMap.pending_review;
                const isFeedbackOpen = feedbackInputOpen[co._id];

                return (
                  <div key={co._id || idx} className="box" style={{padding: 24, borderRadius: 24, border: '1px solid var(--line)'}}>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, paddingBottom: 16, borderBottom: '1px solid var(--line)'}}>
                      <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
                        {co.design_img_url ? (
                          <a href={co.design_img_url} target="_blank" rel="noopener noreferrer" title="View full design">
                            <img
                              src={co.design_img_url}
                              alt="Custom Design"
                              style={{width: 56, height: 56, objectFit: 'cover', borderRadius: 12, background: '#eee', border: '1px solid var(--line)'}}
                            />
                          </a>
                        ) : (
                          <div style={{width: 56, height: 56, background: 'var(--bg)', borderRadius: 12, display: 'grid', placeItems: 'center', color: 'var(--mute)'}}>
                            <IconSparkles size={22} />
                          </div>
                        )}
                        <div>
                          <div style={{fontWeight: 800, fontSize: '1.05rem', color: 'var(--ink)'}}>{co.product_type || 'Custom Ceramic Mug'}</div>
                          <span style={{fontSize: '0.85rem', color: 'var(--mute)'}}>Created on {dateStr} · Qty: {co.quantity || 1}</span>
                        </div>
                      </div>
                      <div style={{textAlign: 'right'}}>
                        <div style={{fontWeight: 800, fontSize: '1.1rem', color: 'var(--ink)'}}>{inr(co.quoted_price)}</div>
                        <span style={{fontSize: '0.8rem', color: co.gift_packaging ? '#2e7d32' : 'var(--mute)', fontWeight: 600}}>
                          {co.gift_packaging ? '🎁 Gift Packaging Included' : 'Standard Packaging'}
                        </span>
                      </div>
                    </div>

                    {co.msg_note && (
                      <div style={{paddingTop: 16, fontSize: '0.94rem', color: 'var(--ink)'}}>
                        <b style={{color: 'var(--mute)', fontSize: '0.84rem', textTransform: 'uppercase', display: 'block', marginBottom: 4}}>Additional Note Provided:</b>
                        {co.msg_note}
                      </div>
                    )}

                    {co.user_feedback && (
                      <div style={{marginTop: 12, padding: '10px 14px', borderRadius: 12, background: '#fef2f2', fontSize: '0.9rem', color: '#991b1b'}}>
                        <b>Your Revision Feedback:</b> {co.user_feedback}
                      </div>
                    )}

                    {status === 'processing' ? (
                      <div style={{marginTop: 14, padding: '14px 20px', borderRadius: 14, background: '#eff6ff', border: '1px solid #bfdbfe', color: '#1e40af', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', lineHeight: 1.5}}>
                        <div style={{display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 260}}>
                          <div style={{width: 36, height: 36, borderRadius: '50%', background: '#dbeafe', flexShrink: 0, display: 'grid', placeItems: 'center'}}>
                            <IconPackage size={18} color="#1e40af" />
                          </div>
                          <div style={{flex: 1}}>
                            <b>Order Processing &amp; Printing!</b> {co.qikink_order_id ? `Linked Qikink ID: ${co.qikink_order_id}. ` : ''}Your order is currently being printed and prepared for dispatch.
                          </div>
                        </div>
                        {co.order_id ? (
                          <Link href={`/order/${co.order_id}`} className="btn" style={{padding: '8px 18px', borderRadius: 99, fontSize: '0.84rem', fontWeight: 700, whiteSpace: 'nowrap'}}>
                            Track Order ↗
                          </Link>
                        ) : (
                          <button type="button" onClick={() => setActiveTab('orders')} className="btn" style={{padding: '8px 18px', borderRadius: 99, fontSize: '0.84rem', fontWeight: 700, whiteSpace: 'nowrap'}}>
                            Track Order ↗
                          </button>
                        )}
                      </div>
                    ) : (status === 'order_placed' || Boolean(co.order_id)) ? (
                      <div style={{marginTop: 14, padding: '14px 20px', borderRadius: 14, background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', lineHeight: 1.5}}>
                        <div style={{display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 260}}>
                          <div style={{width: 36, height: 36, borderRadius: '50%', background: '#dcfce7', flexShrink: 0, display: 'grid', placeItems: 'center'}}>
                            <IconPackage size={18} color="#166534" />
                          </div>
                          <div style={{flex: 1}}>
                            <b>Order Confirmed!</b> We&apos;re carefully preparing your Sipware and getting it ready for dispatch.
                          </div>
                        </div>
                        {co.order_id ? (
                          <Link href={`/order/${co.order_id}`} className="btn" style={{padding: '8px 18px', borderRadius: 99, fontSize: '0.84rem', fontWeight: 700, whiteSpace: 'nowrap'}}>
                            Track Order ↗
                          </Link>
                        ) : (
                          <button type="button" onClick={() => setActiveTab('orders')} className="btn" style={{padding: '8px 18px', borderRadius: 99, fontSize: '0.84rem', fontWeight: 700, whiteSpace: 'nowrap'}}>
                            Track Order ↗
                          </button>
                        )}
                      </div>
                    ) : (
                      <>
                        {status === 'pending_review' && (
                          <div style={{marginTop: 14, padding: '14px 20px', borderRadius: 14, background: '#fef9c3', border: '1px solid #fef08a', color: '#854d0e', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 12, lineHeight: 1.5}}>
                            <div style={{width: 36, height: 36, borderRadius: '50%', background: '#fef08a', flexShrink: 0, display: 'grid', placeItems: 'center'}}>
                              <IconClock size={18} color="#854d0e" />
                            </div>
                            <div style={{flex: 1}}>
                              <b>Waiting for Admin Proofs:</b> Our design team is preparing your preview proofs (Center, Left, Right angles). Once sent to your email, action buttons will be enabled.
                            </div>
                          </div>
                        )}

                        <div className="ac-custom-status" style={{marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--line)', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', flexWrap: 'wrap', gap: 12}}>
                          <div style={{display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap'}}>
                            <button
                              type="button"
                              disabled={status === 'pending_review'}
                              title={status === 'pending_review' ? 'Waiting for admin proofs confirmation' : ''}
                              onClick={() => {
                                if (status === 'pending_review') return;
                                setApprovalModalOrder(co);
                                setSelectedPreviewImg(co.proof_images?.[0] || co.design_img_url || '');
                              }}
                              className="btn"
                              style={{
                                padding: '10px 20px',
                                borderRadius: 99,
                                fontSize: '0.86rem',
                                background: status === 'pending_review' ? '#94a3b8' : '#16a34a',
                                color: '#fff',
                                border: 0,
                                fontWeight: 700,
                                cursor: status === 'pending_review' ? 'not-allowed' : 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 8,
                                opacity: status === 'pending_review' ? 0.65 : 1
                              }}
                            >
                              <IconCheck size={16} color="#fff" /> Approve Design &amp; Place Order
                            </button>
                            <button
                              type="button"
                              disabled={status === 'pending_review'}
                              title={status === 'pending_review' ? 'Waiting for admin proofs confirmation' : ''}
                              onClick={() => {
                                if (status === 'pending_review') return;
                                setFeedbackInputOpen(prev => ({ ...prev, [co._id]: !isFeedbackOpen }));
                              }}
                              style={{
                                padding: '10px 20px',
                                borderRadius: 99,
                                fontSize: '0.86rem',
                                background: '#f1f5f9',
                                color: status === 'pending_review' ? '#94a3b8' : '#334155',
                                border: '1px solid var(--line)',
                                fontWeight: 700,
                                cursor: status === 'pending_review' ? 'not-allowed' : 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 8,
                                opacity: status === 'pending_review' ? 0.65 : 1
                              }}
                            >
                              <IconRefresh size={16} color={status === 'pending_review' ? '#94a3b8' : '#334155'} /> {isFeedbackOpen ? 'Cancel' : 'Request Changes'}
                            </button>
                          </div>
                        </div>
                      </>
                    )}

                    {isFeedbackOpen && (
                      <div style={{marginTop: 14, padding: 14, borderRadius: 14, background: '#f8fafc', border: '1px solid var(--line)', display: 'grid', gap: 10}}>
                        <label style={{fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink)'}}>What changes would you like in your design?</label>
                        <textarea
                          rows={2}
                          value={orderFeedback[co._id] || ''}
                          onChange={e => setOrderFeedback({ ...orderFeedback, [co._id]: e.target.value })}
                          placeholder="E.g. Please make the text slightly larger or center the logo..."
                          style={{width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--line)', fontSize: '0.9rem'}}
                        />
                        <div style={{textAlign: 'right'}}>
                          <button
                            type="button"
                            onClick={() => handleUpdateCustomOrderStatus(co._id, 'changes_requested', orderFeedback[co._id] || '')}
                            className="btn"
                            style={{padding: '8px 20px', borderRadius: 99, fontSize: '0.84rem', fontWeight: 700}}
                          >
                            Submit Change Request
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {approvalModalOrder && (
            <div style={{position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(4px)', zIndex: 9999, display: 'grid', placeItems: 'center', padding: 16, boxSizing: 'border-box'}}>
              <div className="box ac-approval-card" style={{maxWidth: 500, width: '100%', padding: 28, borderRadius: 24, background: '#fff', display: 'grid', gap: 16, boxSizing: 'border-box'}}>
                {modalSuccessMessage ? (
                  <div style={{textAlign: 'center', padding: '12px 0', display: 'grid', gap: 14, justifyItems: 'center'}}>
                    <div style={{width: 60, height: 60, borderRadius: '50%', background: '#dcfce7', color: '#16a34a', display: 'grid', placeItems: 'center'}}>
                      <IconPackage size={30} />
                    </div>
                    <h3 style={{margin: 0, fontSize: '1.25rem', fontWeight: 800, color: 'var(--ink)'}}>Order Placed Successfully!</h3>
                    <p style={{color: 'var(--mute)', fontSize: '0.94rem', lineHeight: 1.55, margin: 0, maxWidth: 420}}>
                      {modalSuccessMessage}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setApprovalModalOrder(null);
                        setModalSuccessMessage('');
                      }}
                      className="btn"
                      style={{padding: '10px 32px', borderRadius: 99, fontWeight: 700, marginTop: 6}}
                    >
                      Done / View Custom Orders
                    </button>
                  </div>
                ) : (
                  <>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                      <h3 style={{margin: 0, fontSize: '1.2rem', fontWeight: 800}}>Select Preferred Design Preview &amp; Approve</h3>
                      <button type="button" onClick={() => setApprovalModalOrder(null)} style={{background: '#f1f5f9', border: 0, width: 32, height: 32, borderRadius: '50%', cursor: 'pointer', fontWeight: 700}}>✕</button>
                    </div>
                    <p style={{color: 'var(--mute)', fontSize: '0.9rem', margin: 0}}>
                      Choose your preferred preview angle/image for <b>{approvalModalOrder.product_type}</b> before confirming your order:
                    </p>

                    <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(95px, 1fr))', gap: 12}}>
                      {(approvalModalOrder.proof_images && approvalModalOrder.proof_images.length > 0 ? approvalModalOrder.proof_images : [approvalModalOrder.design_img_url]).map((imgUrl, i) => (
                        <div
                          key={i}
                          onClick={() => setSelectedPreviewImg(imgUrl)}
                          style={{
                            border: selectedPreviewImg === imgUrl ? '2px solid var(--blue)' : '2px solid var(--line)',
                            borderRadius: 12,
                            overflow: 'hidden',
                            cursor: 'pointer',
                            background: '#f8fafc',
                            padding: 4,
                            textAlign: 'center'
                          }}
                        >
                          <img src={imgUrl} alt={`Preview ${i+1}`} style={{width: '100%', height: 85, objectFit: 'cover', borderRadius: 8}} />
                          <span style={{fontSize: '0.74rem', fontWeight: 700, color: 'var(--ink)'}}>Option {i+1}</span>
                        </div>
                      ))}
                    </div>

                    <div className="ac-approval-actions" style={{display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10, flexWrap: 'wrap'}}>
                      <button type="button" onClick={() => setApprovalModalOrder(null)} style={{padding: '10px 20px', borderRadius: 99, background: '#f1f5f9', border: 0, fontWeight: 700, cursor: 'pointer'}}>Cancel</button>
                      <button
                        type="button"
                        disabled={isSubmittingStatus}
                        onClick={handleConfirmAndCheckout}
                        className="btn"
                        style={{padding: '10px 24px', borderRadius: 99, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 8, opacity: isSubmittingStatus ? 0.7 : 1}}
                      >
                        <span>{isSubmittingStatus ? 'Proceeding...' : 'Confirm & Proceed to Checkout'}</span>
                        <IconArrowRight size={16} color="#fff" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Personal Information */}
      {activeTab === 'personal' && (
        <div className="box" style={{padding: '32px 36px', borderRadius: 24, width: '100%'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12}}>
            <div>
              <h2 style={{fontSize: '1.35rem', fontWeight: 800, marginBottom: 6, color: 'var(--ink)'}}>
                Personal Information
              </h2>
              <p style={{color: 'var(--mute)', fontSize: '0.92rem', margin: 0}}>
                Update your account details and contact information.
              </p>
            </div>
            {!isEditingPersonal && (
              <button
                type="button"
                onClick={() => setIsEditingPersonal(true)}
                className="btn"
                style={{display: 'inline-flex', alignItems: 'center', gap: 8, padding: '11px 22px', borderRadius: 99, fontWeight: 700, fontSize: '0.9rem'}}
              >
                <IconEdit size={16} color="#fff" /> Edit Details
              </button>
            )}
          </div>

          <form onSubmit={savePersonalInfo} style={{display: 'grid', gap: 18}}>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 18}}>
              <div>
                <label style={{display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: 6, color: 'var(--ink)'}}>
                  Full Name
                </label>
                <input
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  disabled={!isEditingPersonal}
                  required
                  placeholder="Your Full Name"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '13px 16px',
                    borderRadius: 12,
                    border: '1px solid var(--line)',
                    fontSize: '0.96rem',
                    background: isEditingPersonal ? '#fff' : 'var(--bg)',
                    color: isEditingPersonal ? 'var(--ink)' : 'var(--mute)',
                    cursor: isEditingPersonal ? 'text' : 'not-allowed'
                  }}
                />
              </div>

              <div>
                <label style={{display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: 6, color: 'var(--ink)'}}>
                  Phone Number
                </label>
                <input
                  value={editPhone}
                  onChange={e => setEditPhone(e.target.value)}
                  disabled={!isEditingPersonal}
                  placeholder="+91 98765 43210"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '13px 16px',
                    borderRadius: 12,
                    border: '1px solid var(--line)',
                    fontSize: '0.96rem',
                    background: isEditingPersonal ? '#fff' : 'var(--bg)',
                    color: isEditingPersonal ? 'var(--ink)' : 'var(--mute)',
                    cursor: isEditingPersonal ? 'text' : 'not-allowed'
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: 6, color: 'var(--ink)'}}>
                Email Address
              </label>
              <input
                value={user.email}
                disabled
                style={{width: '100%', boxSizing: 'border-box', padding: '13px 16px', borderRadius: 12, border: '1px solid var(--line)', background: 'var(--bg)', color: 'var(--mute)', fontSize: '0.96rem', cursor: 'not-allowed'}}
              />
              <span style={{fontSize: '0.78rem', color: 'var(--mute)', marginTop: 4, display: 'block'}}>
                Email address is linked to your account and cannot be changed directly.
              </span>
            </div>

            {personalMsg && (
              <div style={{
                padding: '12px 16px',
                borderRadius: 12,
                fontSize: '0.9rem',
                fontWeight: 600,
                background: personalMsg.includes('success') ? '#edf7ed' : '#fdf4f4',
                color: personalMsg.includes('success') ? '#1e4620' : '#b3261e'
              }}>
                {personalMsg}
              </div>
            )}

            {isEditingPersonal && (
              <div style={{display: 'flex', justifyContent: 'flex-end', gap: 12}}>
                <button
                  type="button"
                  onClick={() => {
                    setEditName(user.name || '');
                    setEditPhone(user.phone || '');
                    setIsEditingPersonal(false);
                    setPersonalMsg('');
                  }}
                  className="btn ghost"
                  style={{padding: '12px 24px', borderRadius: 99, fontWeight: 700, fontSize: '0.9rem'}}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPersonal}
                  className="btn"
                  style={{padding: '12px 28px', borderRadius: 99, fontWeight: 700, fontSize: '0.9rem'}}
                >
                  {savingPersonal ? 'Saving...' : 'Save Personal Details'}
                </button>
              </div>
            )}
          </form>
        </div>
      )}

      {/* Tab 5: Manage Addresses */}
      {activeTab === 'addresses' && (
        <div>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12}}>
            <div>
              <h2 style={{fontSize: '1.35rem', fontWeight: 800, color: 'var(--ink)', margin: 0}}>
                Shipping Addresses
              </h2>
              <p style={{color: 'var(--mute)', fontSize: '0.92rem', margin: '4px 0 0'}}>
                Manage your saved delivery locations for fast checkout.
              </p>
            </div>

            {!showAddrForm && (
              <button
                onClick={() => {
                  setEditingAddrId(null);
                  setNewTag('');
                  setNewStreet('');
                  setNewCity('');
                  setNewState('');
                  setNewPincode('');
                  setNewPhone('');
                  setIsDefault(false);
                  setShowAddrForm(true);
                }}
                className="btn"
                style={{display: 'inline-flex', alignItems: 'center', gap: 8, padding: '11px 22px', borderRadius: 99, fontWeight: 700, fontSize: '0.9rem'}}
              >
                <IconPlus size={16} /> Add New Address
              </button>
            )}
          </div>

          {/* Add / Edit Address Form */}
          {showAddrForm && (
            <div className="box" style={{padding: '32px 28px', borderRadius: 24, marginBottom: 28, width: '100%'}}>
              <h3 style={{fontSize: '1.15rem', fontWeight: 800, marginBottom: 18, color: 'var(--ink)'}}>
                {editingAddrId ? 'Edit Shipping Address' : 'Add Shipping Address'}
              </h3>

              <form onSubmit={saveAddress} style={{display: 'grid', gap: 16}}>
                <div>
                  <label style={{display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 5, color: 'var(--ink)'}}>
                    Address Name Tag (Mandatory)
                  </label>
                  <input
                    required
                    autoComplete="off"
                    name="address_tag"
                    placeholder="e.g. Home, Office, Home PG"
                    value={newTag}
                    onChange={e => setNewTag(e.target.value)}
                    style={{width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--line)'}}
                  />
                </div>

                <div>
                  <label style={{display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 5, color: 'var(--ink)'}}>
                    Street Address &amp; House/Flat No.
                  </label>
                  <input
                    required
                    autoComplete="street-address"
                    placeholder="e.g. Flat 302, Green Valley Apartments, MG Road"
                    value={newStreet}
                    onChange={e => setNewStreet(e.target.value)}
                    style={{width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--line)'}}
                  />
                </div>

                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14}} className="f2">
                  <div>
                    <label style={{display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 5, color: 'var(--ink)'}}>City</label>
                    <input
                      required
                      autoComplete="address-level2"
                      placeholder="e.g. Mumbai"
                      value={newCity}
                      onChange={e => setNewCity(e.target.value)}
                      style={{width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--line)'}}
                    />
                  </div>
                  <div>
                    <label style={{display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 5, color: 'var(--ink)'}}>State</label>
                    <input
                      required
                      autoComplete="address-level1"
                      placeholder="e.g. Maharashtra"
                      value={newState}
                      onChange={e => setNewState(e.target.value)}
                      style={{width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--line)'}}
                    />
                  </div>
                </div>

                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14}} className="f2">
                  <div>
                    <label style={{display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 5, color: 'var(--ink)'}}>Pincode</label>
                    <input
                      required
                      autoComplete="postal-code"
                      placeholder="e.g. 400001"
                      value={newPincode}
                      onChange={e => setNewPincode(e.target.value)}
                      style={{width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--line)'}}
                    />
                  </div>
                  <div>
                    <label style={{display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 5, color: 'var(--ink)'}}>Phone</label>
                    <input
                      required
                      autoComplete="tel"
                      placeholder="+91 98765 43210"
                      value={newPhone}
                      onChange={e => setNewPhone(e.target.value)}
                      style={{width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--line)'}}
                    />
                  </div>
                </div>

                <div style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 4}}>
                  <input
                    type="checkbox"
                    id="defAddr"
                    checked={isDefault}
                    onChange={e => setIsDefault(e.target.checked)}
                    style={{width: 18, height: 18, cursor: 'pointer'}}
                  />
                  <label htmlFor="defAddr" style={{fontSize: '0.9rem', fontWeight: 600, color: 'var(--ink)', cursor: 'pointer'}}>
                    Set as default shipping address
                  </label>
                </div>

                <div style={{display: 'flex', gap: 12, marginTop: 10}}>
                  <button type="submit" disabled={savingAddr} className="btn" style={{padding: '12px 28px', borderRadius: 99, fontWeight: 700}}>
                    {savingAddr ? 'Saving...' : (editingAddrId ? 'Update Address' : 'Save Address')}
                  </button>
                  <button type="button" onClick={() => { setShowAddrForm(false); setEditingAddrId(null); }} className="btn ghost" style={{padding: '12px 24px', borderRadius: 99, fontWeight: 600}}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* List of Saved Addresses (Hidden while adding/editing form is open) */}
          {!showAddrForm && (
            addresses.length === 0 ? (
              <div className="box" style={{padding: '48px 24px', textAlign: 'center', borderRadius: 24}}>
                <div style={{width: 56, height: 56, background: 'var(--bg)', borderRadius: '50%', display: 'grid', placeItems: 'center', margin: '0 auto 16px', color: 'var(--mute)'}}>
                  <IconMapPin size={24} />
                </div>
                <h3 style={{fontSize: '1.2rem', fontWeight: 700, marginBottom: 8, color: 'var(--ink)'}}>No addresses saved yet</h3>
                <p style={{color: 'var(--mute)', marginBottom: 20, fontSize: '0.95rem'}}>
                  Add your shipping address for quicker checkout on future orders.
                </p>
                <button
                  onClick={() => {
                    setEditingAddrId(null);
                    setNewTag('');
                    setNewStreet('');
                    setNewCity('');
                    setNewState('');
                    setNewPincode('');
                    setNewPhone('');
                    setIsDefault(false);
                    setShowAddrForm(true);
                  }}
                  className="btn"
                  style={{padding: '12px 26px', borderRadius: 99, fontWeight: 700}}
                >
                  + Add Address
                </button>
              </div>
            ) : (
              <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20}}>
                {addresses.map((a, idx) => (
                  <div key={a.id || idx} className="box" style={{padding: 24, borderRadius: 24, border: '1px solid var(--line)', position: 'relative'}}>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12}}>
                      <div style={{display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap'}}>
                        <b style={{fontSize: '1.05rem', color: 'var(--ink)'}}>{a.tag || `Address #${idx + 1}`}</b>
                        {a.isDefault && (
                          <span style={{fontSize: '0.75rem', fontWeight: 700, background: 'rgba(36,60,143,0.1)', color: 'var(--blue)', padding: '2px 10px', borderRadius: 99}}>
                            DEFAULT
                          </span>
                        )}
                      </div>
                      <div style={{display: 'flex', gap: 10, alignItems: 'center'}}>
                        <button
                          onClick={() => startEditAddress(a)}
                          style={{background: 'none', border: 'none', color: 'var(--blue)', cursor: 'pointer', padding: 4}}
                          title="Edit Address"
                        >
                          <IconEdit size={18} />
                        </button>
                        <button
                          onClick={() => deleteAddress(a.id)}
                          style={{background: 'none', border: 'none', color: '#b3261e', cursor: 'pointer', padding: 4}}
                          title="Delete Address"
                        >
                          <IconTrash size={18} />
                        </button>
                      </div>
                    </div>

                    <p style={{fontSize: '0.95rem', color: 'var(--ink)', lineHeight: 1.5, margin: '0 0 10px'}}>
                      {a.street}
                    </p>
                    <p style={{fontSize: '0.88rem', color: 'var(--mute)', margin: '0 0 6px'}}>
                      {a.city}, {a.state} - <b>{a.pincode}</b>
                    </p>
                    {a.phone && (
                      <p style={{fontSize: '0.85rem', color: 'var(--mute)', margin: 0}}>
                        Phone: {a.phone}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
