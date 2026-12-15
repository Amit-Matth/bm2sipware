'use client';

import {useState, useEffect} from 'react';
import Link from 'next/link';
import Loading from '../loading';

const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
const TYPOS = { 'gmial.com':'gmail.com','gmai.com':'gmail.com','gmail.con':'gmail.com','gamil.com':'gmail.com','gmail.co':'gmail.com','yahho.com':'yahoo.com','yaho.com':'yahoo.com','hotmial.com':'hotmail.com','outlok.com':'outlook.com' };

function validateField(name, value, mode) {
  const v = value.trim();
  if (name === 'name') {
    if (mode !== 'signup') return '';
    if (!v) return 'Please enter your name.';
    if (v.length < 2) return 'Name is too short.';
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
    if (value.length > 13) return 'Password can be 13 characters at most.';
    if (mode === 'signup') {
      if (value.length < 6) return 'Use at least 6 characters.';
      if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) return 'Include at least one letter and one number.';
    }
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

const loginCss = `
.ac-page{position:relative;overflow:hidden;width:100%;min-height:100vh;min-height:100svh;display:flex;align-items:center;justify-content:center;padding:32px var(--page-gutter,20px);box-sizing:border-box;background:var(--bg,#F6F6F3)}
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
.ac-stage{position:relative;z-index:1;width:100%;max-width:1040px;height:clamp(620px,calc(100svh - 80px),720px);margin:auto;display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,1fr);border-radius:32px;background:#fff;border:1px solid #e8ebe6;box-shadow:0 18px 50px rgba(22,32,43,.08),0 2px 6px rgba(22,32,43,.04);overflow:hidden;animation:acRise .7s cubic-bezier(.22,1,.36,1) both}
@keyframes acRise{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}

/* ---- art side ---- */
.ac-art-wrap{position:relative;min-height:0;padding:0}
.ac-art{position:absolute;inset:0;border-radius:0;overflow:hidden;background:#cfdad0}
.ac-pan{position:absolute;top:0;bottom:0;left:0;width:116%;transition:transform .9s cubic-bezier(.22,1,.36,1)}
.ac-art.login .ac-pan{transform:translate(0, 12%)}
.ac-art.signup .ac-pan{transform:translate(-13.8%, 12%)}
.ac-art.forgot .ac-pan{transform:translate(-6.9%, 12%)}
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
.ac-card{position:relative;display:flex;flex-direction:column;box-sizing:border-box;padding:36px 44px 30px;min-height:0;background:radial-gradient(circle at 100% 0%,rgba(207,218,208,.4) 0,transparent 38%),#fff}
.ac-head{min-height:112px}

/* heading: same style as the homepage hero */
.ac-card h1{font-size:clamp(2rem,3.2vw,2.7rem);font-weight:800;line-height:1.04;letter-spacing:-.035em;margin:0 0 14px;color:var(--ink)}
.ac-card h1 .grad{display:inline-block;background:linear-gradient(100deg,var(--ink) 0%,#2f8f6b 45%,var(--ink) 90%);background-size:220% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:acShine 5s linear infinite}
@keyframes acShine{to{background-position:220% center}}
.ac-card .ac-sub{color:var(--mute);font-size:1rem;margin:0;line-height:1.6;padding-left:14px;border-left:3px solid var(--sage)}
.ac-swap{animation:acSwap .35s cubic-bezier(.2,.8,.2,1) both}
@keyframes acSwap{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.ac-link-btn{background:none;border:0;padding:0;color:var(--blue);font-size:.82rem;font-weight:700;cursor:pointer;transition:opacity .2s ease}
.ac-link-btn:hover{opacity:.78;text-decoration:underline}

/* tabs */
.ac-tabs{position:relative;display:grid;grid-template-columns:1fr 1fr;background:rgba(36,60,143,.06);padding:5px;border-radius:99px;margin:4px 0 14px;border:1px solid rgba(36,60,143,.1);height:50px;box-sizing:border-box}
.ac-pill{position:absolute;top:5px;bottom:5px;left:5px;width:calc(50% - 5px);border-radius:99px;background:#fff;box-shadow:0 3px 10px rgba(36,60,143,.14);transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.ac-tabs.signup .ac-pill{transform:translateX(100%)}
.ac-tab{position:relative;z-index:1;border:0;background:transparent;border-radius:99px;font-weight:700;cursor:pointer;transition:color .25s ease}
.ac-back{height:50px;display:flex;align-items:center;margin:4px 0 14px}

/* form */
.ac-form{display:flex;flex-direction:column;flex:1;min-height:0}
.ac-collapse{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows .35s cubic-bezier(.2,.8,.2,1),opacity .3s ease}
.ac-collapse.open{grid-template-rows:1fr;opacity:1}
.ac-collapse > div{overflow:hidden;min-height:0}
.ac-label{display:block;font-size:.84rem;font-weight:700;margin-bottom:5px;color:var(--ink)}
.ac-lrow{display:flex;align-items:center;justify-content:space-between}
.ac-lrow em{font-style:normal;font-size:.72rem;font-weight:700;color:var(--mute)}
.ac-field{position:relative}
.ac-field .ac-ic{position:absolute;left:16px;top:50%;transform:translateY(-50%);color:var(--mute);display:flex;pointer-events:none;transition:color .25s ease;z-index:2}
.ac-card input.ac-input{width:100%!important;box-sizing:border-box!important;height:48px!important;padding:0 46px!important;border-radius:99px!important;border:1.5px solid #dfe5ea!important;background:#fff!important;font-size:.95rem!important;color:var(--ink)!important;outline:none!important;transition:border-color .25s ease,box-shadow .25s ease!important}
.ac-card input.ac-input::placeholder{color:var(--mute);opacity:.8}
.ac-card input.ac-input:focus{border-color:#3b5bdb!important;box-shadow:0 0 0 4px rgba(59,91,219,.12)!important}
.ac-field:focus-within .ac-ic{color:#3b5bdb}
.ac-field.has-err .ac-ic{color:#dc2626}
.ac-card .ac-field.has-err input.ac-input{border-color:#dc2626!important;box-shadow:0 0 0 4px rgba(220,38,38,.1)!important}
.ac-eye{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:34px;height:34px;border:0;background:transparent;border-radius:50%;display:grid;place-items:center;color:var(--mute);cursor:pointer;z-index:2}
.ac-eye:hover{background:rgba(36,60,143,.08);color:var(--ink)}
.ac-err{min-height:19px;padding:3px 0 0 16px;font-size:.76rem;font-weight:600;color:#dc2626;line-height:1.3}
.ac-forgot-row{display:flex;justify-content:flex-end;height:22px;margin:0 0 8px}
.ac-msg {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-radius: 12px;
  font-size: 0.85rem;
  font-weight: 500;
  line-height: 1.45;
  margin-bottom: 16px;

  /* Colors */
  background-color: #FEF2F2;      /* Soft Rose/Red */
  color: #991B1B;                 /* Deep Crimson for readability */
  border: 1px solid #FECACA;      /* Subtle border */

  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.06);
  animation: acRise 0.3s ease both;
}
.ac-foot{margin-top:auto}
.ac-card .ac-submit{position:relative;overflow:hidden;width:100%;height:52px;border-radius:99px;font-size:1rem;font-weight:700;color:#fff;border:0;cursor:pointer;background:linear-gradient(135deg,#4c6ef5 0%,#243c8f 55%,#172a6b 100%);box-shadow:0 10px 22px rgba(36,60,143,.24);transition:transform .2s ease,box-shadow .2s ease,opacity .2s ease}
.ac-card .ac-submit::after{content:"";position:absolute;top:0;bottom:0;left:-60%;width:40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.38),transparent);transform:skewX(-20deg);transition:left .6s ease}
.ac-card .ac-submit:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 14px 26px rgba(36,60,143,.3)}
.ac-card .ac-submit:hover:not(:disabled)::after{left:130%}
.ac-card .ac-submit:disabled{opacity:.7;cursor:wait}

.ac-rise{animation:acRise2 .55s cubic-bezier(.22,1,.36,1) both}
@keyframes acRise2{from{opacity:0;transform:translateX(18px)}to{opacity:1;transform:none}}

/* Account Dashboard Nav Tabs */
.ac-nav-tabs{display:flex;align-items:center;gap:10px;margin-bottom:20px;overflow-x:auto;padding:8px 4px;margin-top:-4px}
.ac-nav-btn{display:inline-flex;align-items:center;gap:8px;padding:12px 20px;border-radius:99px;border:1.5px solid var(--line,#e2e8f0);background:#fff;color:var(--ink,#0f172a);font-size:.9rem;font-weight:700;cursor:pointer;white-space:nowrap;transition:all .2s ease;box-shadow:none}
.ac-nav-btn:hover{border-color:var(--blue,#243c8f);color:var(--blue,#243c8f);background:rgba(36,60,143,.04);transform:translateY(-1px);box-shadow:none}
.ac-nav-btn.active{background:var(--blue,#243c8f);border-color:var(--blue,#243c8f);color:#fff;box-shadow:none}

/* ===== mobile ===== */
@media (max-width:900px){
  .ac-page{padding:16px var(--page-gutter,20px) 36px}
  .ac-stage{height:auto;border-radius:26px}
  .ac-art-wrap{height:200px}
  .ac-card{padding:26px 22px 24px;min-height:620px}
  .ac-brand{top:20px;left:22px}
}
@media (prefers-reduced-motion:reduce){.ac-stage *,.ac-stage{animation:none!important}}
`;

export default function Account() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState('login'); // 'login', 'signup', or 'forgot'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    if (errs.name || errs.email || errs.password) return;
    await submit(e);
  };

  // Email verification state for signup & password reset
  const [verificationCodeSent, setVerificationCodeSent] = useState(false);
  const [enteredCode, setEnteredCode] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const [verificationToken, setVerificationToken] = useState('');

  // Authenticated tab & editing state
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'queries' | 'custom-orders' | 'personal' | 'addresses'
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [savingPersonal, setSavingPersonal] = useState(false);
  const [personalMsg, setPersonalMsg] = useState('');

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

    if (mode === 'signup' && !curName) {
      setMsg('Please enter your full name first.');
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
    if (!enteredCode) {
      setMsg('Please enter the verification code.');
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
        setVerificationToken(data.verificationToken || '');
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
    e.preventDefault();
    setSubmitting(true);
    setMsg('');

    const curEmail = vals.email.trim();
    const curPassword = vals.password;
    const curName = vals.name.trim();

    try {
      if (mode === 'forgot') {
        if (!isVerified || !verificationToken) {
          setMsg('Please verify your email with the code first.');
          setSubmitting(false);
          return;
        }
        const r = await fetch('/api/users/reset-password', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({email: curEmail, newPassword: curPassword, verificationToken})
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
        if (!isVerified || !verificationToken) {
          setMsg('Please verify your email address with the code before signing up.');
          setSubmitting(false);
          return;
        }

        const r = await fetch('/api/users', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({name: curName, email: curEmail, password: curPassword, verificationToken})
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
          setMsg("We couldn't find an account with those details. Please sign up.");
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
    const isOk = msg.includes('success');
    const nameOpen = mode === 'signup';
    const passOpen = mode !== 'forgot';
    return (
      <div className="ac-page">
        <style>{loginCss}</style>

        <div className="ac-bg" aria-hidden="true">
          <span className="ac-blob b1" />
          <span className="ac-blob b2" />
          <span className="ac-blob b3" />
          <span className="ac-ring r1" />
          <span className="ac-ring r2" />

          {/* floating mug */}
          <svg className="ac-float mug" viewBox="0 0 100 100" fill="none">
            <path d="M22 34h46v34a16 16 0 0 1-16 16H38a16 16 0 0 1-16-16z" fill="#16202b"/>
            <path d="M68 42h8a10 10 0 0 1 0 22h-8" stroke="#16202b" strokeWidth="7" strokeLinecap="round"/>
            <path d="M22 50h46v10H22z" fill="#cfdad0"/>
            <ellipse cx="45" cy="34" rx="23" ry="5" fill="#cfdad0"/>
            <path d="M34 24c-5-5 5-8 0-13M46 24c-5-5 5-8 0-13M58 24c-5-5 5-8 0-13" stroke="#cfdad0" strokeWidth="3" strokeLinecap="round"/>
          </svg>

          {/* floating bottle */}
          <svg className="ac-float bottle" viewBox="0 0 100 100" fill="none">
            <rect x="40" y="6" width="20" height="12" rx="4" fill="#16202b"/>
            <path d="M42 18h16l6 12v52a8 8 0 0 1-8 8H44a8 8 0 0 1-8-8V30z" fill="#cfdad0" stroke="#16202b" strokeWidth="3" strokeLinejoin="round"/>
            <path d="M36 46h28v22H36z" fill="#16202b" opacity=".85"/>
            <circle cx="50" cy="57" r="5" fill="#cfdad0"/>
          </svg>

          {/* small blue mug */}
          <svg className="ac-float mug2" viewBox="0 0 100 100" fill="none">
            <path d="M22 34h46v34a16 16 0 0 1-16 16H38a16 16 0 0 1-16-16z" fill="#243c8f"/>
            <path d="M68 42h8a10 10 0 0 1 0 22h-8" stroke="#243c8f" strokeWidth="7" strokeLinecap="round"/>
            <path d="M22 50h46v10H22z" fill="#fff" opacity=".85"/>
          </svg>

          {/* sparkles */}
          <svg className="ac-spark" style={{top:'12%',left:'18%'}} width="24" height="24" viewBox="0 0 24 24"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="#9fc3ad"/></svg>
          <svg className="ac-spark" style={{top:'20%',right:'16%',animationDelay:'1s'}} width="16" height="16" viewBox="0 0 24 24"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="#243c8f" opacity=".5"/></svg>
          <svg className="ac-spark" style={{bottom:'18%',left:'30%',animationDelay:'2s'}} width="14" height="14" viewBox="0 0 24 24"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="#9fc3ad"/></svg>
          <svg className="ac-spark" style={{bottom:'26%',right:'24%',animationDelay:'1.5s'}} width="20" height="20" viewBox="0 0 24 24"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="#9fc3ad"/></svg>

          {/* bubbles */}
          <span className="ac-bub" style={{width:16,height:16,left:'12%'}} />
          <span className="ac-bub" style={{width:10,height:10,left:'28%',animationDelay:'3s'}} />
          <span className="ac-bub" style={{width:20,height:20,left:'62%',animationDelay:'6s'}} />
          <span className="ac-bub" style={{width:12,height:12,left:'80%',animationDelay:'9s'}} />
          <span className="ac-bub" style={{width:14,height:14,left:'92%',animationDelay:'4.5s'}} />
        </div>

        <div className="ac-stage">
          {/* LEFT: art */}
          <div className="ac-art-wrap">
            <div className={'ac-art ' + mode}>
              <div className="ac-pan">
                <img src="/login-art.png" alt="BM2 Sipware Login Art" />
              </div>
              <span key={mode} className="ac-sweep" />
              <div className="ac-brand"><b>BM2 Sipware</b></div>

              {/* Floating print/mug/spark background icons */}
              <svg className="ac-float-item mug" viewBox="0 0 100 100" fill="none">
                <path d="M22 34h46v34a16 16 0 0 1-16 16H38a16 16 0 0 1-16-16z" fill="rgba(255,255,255,0.85)"/>
                <path d="M68 42h8a10 10 0 0 1 0 22h-8" stroke="rgba(255,255,255,0.85)" strokeWidth="7" strokeLinecap="round"/>
              </svg>
              <svg className="ac-float-item spark" width="22" height="22" viewBox="0 0 24 24"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="#fff"/></svg>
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
                <p className="ac-sub">
                  {mode === 'login'
                    ? 'Please enter your details to sign in.'
                    : mode === 'signup'
                    ? 'Fill in your info to get started.'
                    : 'Verify your email to set a new password.'}
                </p>
              </div>
            </div>

            {mode === 'forgot' ? (
              <div className="ac-back">
                <button type="button" className="ac-link-btn" onClick={() => switchAuthMode('login')}>&larr; Back to Sign In</button>
              </div>
            ) : (
              <div className={'ac-tabs ' + mode}>
                <span className="ac-pill" aria-hidden="true" />
                <button type="button" className="ac-tab" onClick={() => switchAuthMode('login')} style={{color: mode === 'login' ? 'var(--ink)' : 'var(--mute)'}}>Login</button>
                <button type="button" className="ac-tab" onClick={() => switchAuthMode('signup')} style={{color: mode === 'signup' ? 'var(--ink)' : 'var(--mute)'}}>Sign Up</button>
              </div>
            )}

            <form className="ac-form" onSubmit={handleSubmit} noValidate>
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

              {/* Email */}
              <div key={'e' + mode} className="ac-rise" style={{animationDelay: '.1s'}}>
                <AuthField
                  label="Email"
                  icon={Icon.mail}
                  error={showErr('email')}
                  extra={
                    mode !== 'login' && (
                      isVerified ? (
                        <span style={{position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', fontSize: '0.8rem', fontWeight: 700, color: '#10b981', background: '#ecfdf5', padding: '4px 10px', borderRadius: 99, zIndex: 2}}>
                          Verified ✓
                        </span>
                      ) : verificationCodeSent ? (
                        <div style={{position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)', display: 'flex', gap: 4, alignItems: 'center', zIndex: 2}}>
                          <button
                            type="button"
                            onClick={handleVerifyCode}
                            style={{padding: '6px 10px', borderRadius: 99, border: 'none', background: '#10b981', color: '#fff', fontSize: '0.74rem', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap'}}
                          >
                            Verify
                          </button>
                          <button
                            type="button"
                            onClick={handleGetCode}
                            style={{padding: '6px 8px', borderRadius: 99, border: '1px solid #dfe5ea', background: '#fff', color: 'var(--ink)', fontSize: '0.74rem', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap'}}
                          >
                            Resend
                          </button>
                          <button
                            type="button"
                            onClick={() => { setVerificationCodeSent(false); setEnteredCode(''); }}
                            title="Change Email"
                            style={{width: 28, height: 28, borderRadius: '50%', border: '1px solid #dfe5ea', background: '#fff', color: 'var(--mute)', display: 'grid', placeItems: 'center', cursor: 'pointer', padding: 0}}
                          >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={handleGetCode}
                          style={{
                            position: 'absolute',
                            right: 8,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            padding: '6px 14px',
                            borderRadius: 99,
                            border: 'none',
                            background: 'var(--blue)',
                            color: '#fff',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            zIndex: 2
                          }}
                        >
                          Get Code
                        </button>
                      )
                    )
                  }
                >
                  {verificationCodeSent && !isVerified && mode !== 'login' ? (
                    <input className="ac-input" type="text" placeholder="Enter 4-digit code" maxLength={10}
                      value={enteredCode} onChange={e => setEnteredCode(e.target.value)} />
                  ) : (
                    <input className="ac-input" type="email" autoComplete="email" placeholder="name@example.com" maxLength={80}
                      value={vals.email} onChange={setV('email')} onBlur={blur('email')} disabled={verificationCodeSent} />
                  )}
                </AuthField>
              </div>

              {/* Password */}
              <div className={'ac-collapse' + (passOpen ? ' open' : '')}>
                <div>
                  <div key={'p' + mode} className="ac-rise" style={{animationDelay: '.16s'}}>
                    <AuthField
                      label={<span className="ac-lrow">Password<em>{vals.password.length}/13</em></span>}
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
                        placeholder="6 to 13 characters" maxLength={13}
                        value={vals.password} onChange={setV('password')} onBlur={blur('password')} tabIndex={passOpen ? 0 : -1} />
                    </AuthField>
                  </div>
                </div>
              </div>

              {/* forgot link row */}
              <div className="ac-forgot-row">
                {mode === 'login' && (
                  <button type="button" className="ac-link-btn" onClick={() => switchAuthMode('forgot')}>Forgot password?</button>
                )}
              </div>

              {/* message + button pinned to bottom */}
              <div key={'f' + mode} className="ac-foot ac-rise" style={{animationDelay: '.22s'}}>
                {msg ? (
                  <div className="ac-msg" style={{
                    backgroundColor: isOk ? '#F0FDF4' : '#FEF2F2',
                    color: isOk ? '#166534' : '#991B1B',
                    borderColor: isOk ? '#BBF7D0' : '#FECACA',
                    borderWidth: '1px',
                    borderStyle: 'solid'
                  }}>
                    {isOk ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{flexShrink: 0}}>
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                        <polyline points="22 4 12 14.01 9 11.01"></polyline>
                      </svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{flexShrink: 0}}>
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                      </svg>
                    )}
                    <span>{msg}</span>
                  </div>
                ) : null}
                <button type="submit" disabled={submitting} className="ac-submit">
                  {submitting ? 'Please wait...' : (mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Reset Password')}
                </button>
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
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 16,
        padding: '20px 26px',
        marginBottom: 22,
        borderRadius: 22,
        background: '#ffffff',
        border: '1px solid var(--line)',
        boxShadow: '0 6px 24px rgba(22, 32, 43, 0.04)'
      }}>
        {/* Profile Avatar & Info */}
        <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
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
          <div>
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
            <p style={{color: 'var(--mute)', fontSize: '0.88rem', margin: 0, display: 'flex', alignItems: 'center', gap: 6}}>
              <IconMail size={14} color="var(--mute)" /> {user.email}
            </p>
          </div>
        </div>

        {/* Sign Out Button */}
        <div>
          <button
            onClick={logout}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 20px',
              border: '1px solid var(--line)',
              borderRadius: 99,
              background: 'var(--bg)',
              fontWeight: 700,
              fontSize: '0.88rem',
              cursor: 'pointer',
              color: 'var(--ink)',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--ink)';
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.borderColor = 'var(--ink)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'var(--bg)';
              e.currentTarget.style.color = 'var(--ink)';
              e.currentTarget.style.borderColor = 'var(--line)';
            }}
          >
            <IconLogOut size={16} /> Sign Out
          </button>
        </div>
      </div>

      {/* Account Navigation Tabs */}
      <div className="ac-nav-tabs">
        <button
          className={'ac-nav-btn' + (activeTab === 'orders' ? ' active' : '')}
          onClick={() => setActiveTab('orders')}
        >
          <IconPackage size={18} /> Orders &amp; History
        </button>
        <button
          className={'ac-nav-btn' + (activeTab === 'queries' ? ' active' : '')}
          onClick={() => setActiveTab('queries')}
        >
          <IconMessage size={18} /> My Queries
        </button>
        <button
          className={'ac-nav-btn' + (activeTab === 'custom-orders' ? ' active' : '')}
          onClick={() => setActiveTab('custom-orders')}
        >
          <IconSparkles size={18} /> Custom Orders
        </button>
        <button
          className={'ac-nav-btn' + (activeTab === 'personal' ? ' active' : '')}
          onClick={() => setActiveTab('personal')}
        >
          <IconUser size={18} /> Personal Information
        </button>
        <button
          className={'ac-nav-btn' + (activeTab === 'addresses' ? ' active' : '')}
          onClick={() => setActiveTab('addresses')}
        >
          <IconMapPin size={18} /> Manage Addresses
        </button>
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
                  <div key={o.id || idx} className="box" style={{padding: 24, borderRadius: 24, border: '1px solid var(--line)'}}>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, paddingBottom: 16, borderBottom: '1px solid var(--line)'}}>
                      <div>
                        <div style={{display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4}}>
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
                      <div style={{textAlign: 'right'}}>
                        <div style={{fontWeight: 800, fontSize: '1.1rem', color: 'var(--ink)'}}>{inr(o.total)}</div>
                        <span style={{fontSize: '0.8rem', color: isPaid ? '#2e7d32' : '#d93838', fontWeight: 600}}>
                          {o.payment_mode === 'cod' ? 'Pay on Delivery' : o.payment_status}
                        </span>
                      </div>
                    </div>

                    <div style={{paddingTop: 16, paddingBottom: 16, display: 'grid', gap: 12}}>
                      <span style={{fontSize: '0.8rem', fontWeight: 700, color: 'var(--mute)', textTransform: 'uppercase', letterSpacing: '0.05em'}}>Purchased Products</span>
                      {(o.items || []).map((item, iIdx) => (
                        <div key={iIdx} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14}}>
                          <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
                            <img
                              src={item.image || 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=100'}
                              alt={item.name}
                              style={{width: 48, height: 48, objectFit: 'cover', borderRadius: 8, background: '#eee'}}
                            />
                            <div>
                              <div style={{fontWeight: 600, fontSize: '0.95rem', color: 'var(--ink)'}}>{item.name}</div>
                              <span style={{fontSize: '0.85rem', color: 'var(--mute)'}}>Qty: {item.qty} × {inr(item.price)}</span>
                            </div>
                          </div>
                          <div style={{fontWeight: 600, fontSize: '0.9rem', color: 'var(--ink)'}}>
                            {inr(item.price * item.qty)}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div style={{paddingTop: 16, borderTop: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12}}>
                      <span style={{fontSize: '0.85rem', color: 'var(--mute)'}}>
                        Delivery to: <b>{o.address?.city || 'India'}</b> ({o.address?.pincode})
                      </span>
                      <Link href={`/order/${o.id}`} className="btn" style={{padding: '8px 20px', fontSize: '0.85rem', borderRadius: 99, fontWeight: 700}}>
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
                return (
                  <div key={co._id || idx} className="box" style={{padding: 24, borderRadius: 24, border: '1px solid var(--line)'}}>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, paddingBottom: 16, borderBottom: '1px solid var(--line)'}}>
                      <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
                        {co.design_img_url ? (
                          <img
                            src={co.design_img_url}
                            alt="Custom Design"
                            style={{width: 56, height: 56, objectFit: 'cover', borderRadius: 12, background: '#eee', border: '1px solid var(--line)'}}
                          />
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
                        <b style={{color: 'var(--mute)', fontSize: '0.84rem', textTransform: 'uppercase', display: 'block', marginBottom: 4}}>Custom Note / Instructions:</b>
                        {co.msg_note}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Personal Information */}
      {activeTab === 'personal' && (
        <div className="box" style={{padding: '32px 36px', borderRadius: 24, width: '100%'}}>
          <h2 style={{fontSize: '1.35rem', fontWeight: 800, marginBottom: 6, color: 'var(--ink)'}}>
            Personal Information
          </h2>
          <p style={{color: 'var(--mute)', fontSize: '0.92rem', marginBottom: 24}}>
            Update your account details and contact information.
          </p>

          <form onSubmit={savePersonalInfo} style={{display: 'grid', gap: 18}}>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 18}}>
              <div>
                <label style={{display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: 6, color: 'var(--ink)'}}>
                  Full Name
                </label>
                <input
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  required
                  placeholder="Your Full Name"
                  style={{width: '100%', boxSizing: 'border-box', padding: '13px 16px', borderRadius: 12, border: '1px solid var(--line)', fontSize: '0.96rem'}}
                />
              </div>

              <div>
                <label style={{display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: 6, color: 'var(--ink)'}}>
                  Phone Number
                </label>
                <input
                  value={editPhone}
                  onChange={e => setEditPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  style={{width: '100%', boxSizing: 'border-box', padding: '13px 16px', borderRadius: 12, border: '1px solid var(--line)', fontSize: '0.96rem'}}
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

            <div style={{display: 'flex', justifyContent: 'flex-end'}}>
              <button
                type="submit"
                disabled={savingPersonal}
                className="btn"
                style={{padding: '14px 32px', borderRadius: 99, fontWeight: 700, fontSize: '0.96rem'}}
              >
                {savingPersonal ? 'Saving...' : 'Save Personal Details'}
              </button>
            </div>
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
            <div className="box" style={{padding: '32px 28px', borderRadius: 24, marginBottom: 28, maxWidth: 640}}>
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
