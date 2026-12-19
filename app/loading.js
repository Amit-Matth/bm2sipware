'use client';

// BM2 Sipware loading screen (clean ring + logo version)

import { useEffect, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

// >>> BM2 logo path (inside /public) <<<
const LOGO_SRC = 'https://ik.imagekit.io/bm2sipware/favicon.png?updatedAt=1797226787503';

const MESSAGES = [
  'Printing your vibe…',
  'Wrapping it with love…',
  'Choosing the best colours…',
  'Almost ready…'
];

export default function Loading() {
  const [mounted, setMounted] = useState(false);
  const [msg, setMsg] = useState(0);
  const [pct, setPct] = useState(6);
  const [logoOk, setLogoOk] = useState(true);

  if (typeof document !== 'undefined') {
    document.body.classList.add('is-page-loading');
  }

  useIsomorphicLayoutEffect(() => {
    setMounted(true);
    document.body.classList.add('is-page-loading');
    return () => {
      document.body.classList.remove('is-page-loading');
    };
  }, []);

  // rotate messages
  useEffect(() => {
    if (!mounted) return;
    const t = setInterval(() => setMsg((m) => (m + 1) % MESSAGES.length), 2000);
    return () => clearInterval(t);
  }, [mounted]);

  // fake progress: fast at first, slows down, waits at 92%
  useEffect(() => {
    if (!mounted) return;
    const t = setInterval(() => {
      setPct((p) => {
        if (p >= 92) return p;
        const step = Math.max(0.4, (92 - p) * 0.07);
        return Math.min(92, p + step);
      });
    }, 120);
    return () => clearInterval(t);
  }, [mounted]);

  const content = (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 999999,
        background: 'var(--bg, #F6F6F3)',
        display: 'grid',
        placeItems: 'center',
        padding: '40px 20px',
        overflow: 'hidden'
      }}
    >
      <style suppressHydrationWarning>{`
        .hdr, .ftr, header, footer, nav { display: none !important; opacity: 0 !important; visibility: hidden !important; }
        main, .page-transition { position: relative !important; z-index: 1000000 !important; }

        .ld-bg{position:absolute;inset:0;pointer-events:none}
        .ld-bg::before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(36,60,143,.09) 1.2px,transparent 1.4px);background-size:28px 28px;-webkit-mask-image:radial-gradient(circle at center,#000 10%,transparent 65%);mask-image:radial-gradient(circle at center,#000 10%,transparent 65%)}

        .ld-wrap{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:30px;opacity:0;animation:ldIn .35s ease-out .15s forwards}
        @keyframes ldIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}

        .ld-stage{position:relative;width:170px;height:170px;display:grid;place-items:center}
        .ld-glow{position:absolute;width:150%;height:150%;border-radius:50%;background:radial-gradient(circle,rgba(207,218,208,.95) 0%,rgba(207,218,208,.35) 45%,transparent 70%);animation:ldPulse 3.2s ease-in-out infinite}
        @keyframes ldPulse{0%,100%{transform:scale(.88);opacity:.7}50%{transform:scale(1.08);opacity:1}}

        .ld-ring{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
        .ld-track{fill:none;stroke:rgba(36,60,143,.1);stroke-width:4}
        .ld-arc{fill:none;stroke:url(#ldGrad);stroke-width:4;stroke-linecap:round;stroke-dasharray:339.3;stroke-dashoffset:339.3;animation:ldDraw 2.6s cubic-bezier(.65,0,.35,1) infinite}
        @keyframes ldDraw{0%{stroke-dashoffset:339.3}55%{stroke-dashoffset:0}100%{stroke-dashoffset:-339.3}}

        .ld-orbit{position:absolute;inset:-16px;border-radius:50%;border:1.5px dashed rgba(143,170,150,.6);animation:ldSpin 14s linear infinite}
        @keyframes ldSpin{to{transform:rotate(360deg)}}

        .ld-logo{position:relative;width:92px;height:92px;border-radius:50%;background:#fff;display:grid;place-items:center;box-shadow:0 14px 34px rgba(36,60,143,.18),0 0 0 1px rgba(36,60,143,.06);animation:ldFloat 3.2s ease-in-out infinite}
        .ld-logo img{width:60px;height:60px;object-fit:contain;display:block}
        .ld-logo b{font-size:1.5rem;font-weight:800;letter-spacing:-.04em;color:#243c8f}
        @keyframes ldFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}

        .ld-info{display:flex;flex-direction:column;align-items:center;gap:10px;min-height:56px}
        .ld-msg{margin:0;font-size:1.02rem;font-weight:700;letter-spacing:-.01em;color:#16202b;animation:ldSwap .45s cubic-bezier(.2,.8,.2,1) both}
        @keyframes ldSwap{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
        .ld-meta{display:flex;align-items:center;gap:10px;font-size:.78rem;font-weight:700;color:#64748b}
        .ld-dots{display:inline-flex;gap:4px}
        .ld-dots i{width:6px;height:6px;border-radius:50%;background:#243c8f;animation:ldBounce 1.2s ease-in-out infinite}
        .ld-dots i:nth-child(2){animation-delay:.15s}
        .ld-dots i:nth-child(3){animation-delay:.3s}
        @keyframes ldBounce{0%,80%,100%{transform:translateY(0);opacity:.35}40%{transform:translateY(-5px);opacity:1}}

        @media (prefers-reduced-motion:reduce){
          .ld-wrap{opacity:1;animation:none}
          .ld-glow,.ld-orbit,.ld-logo,.ld-dots i,.ld-msg{animation:none}
          .ld-arc{animation:none;stroke-dashoffset:0}
        }
      `}</style>

      <div className="ld-bg" aria-hidden="true" />

      <div className="ld-wrap">
        <div className="ld-stage" aria-hidden="true">
          <span className="ld-glow" />
          <span className="ld-orbit" />

          <svg className="ld-ring" viewBox="0 0 120 120">
            <defs>
              <linearGradient id="ldGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#3b5bdb" />
                <stop offset="100%" stopColor="#243c8f" />
              </linearGradient>
            </defs>
            <circle className="ld-track" cx="60" cy="60" r="54" />
            <circle className="ld-arc" cx="60" cy="60" r="54" />
          </svg>

          <div className="ld-logo">
            {logoOk ? (
              <img src={LOGO_SRC} alt="" fetchPriority="high" loading="eager" onError={() => setLogoOk(false)} />
            ) : (
              <b>BM2</b>
            )}
          </div>
        </div>

        <div className="ld-info">
          <p key={msg} className="ld-msg">{MESSAGES[msg]}</p>
          <div className="ld-meta">
            <span className="ld-dots"><i /><i /><i /></span>
            <span>{Math.round(pct)}%</span>
          </div>
        </div>
      </div>
    </div>
  );

  if (!mounted) {
    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 999999,
          background: 'var(--bg, #F6F6F3)'
        }}
      >
        <style suppressHydrationWarning>{`
          .hdr, .ftr, header, footer, nav { display: none !important; opacity: 0 !important; visibility: hidden !important; }
          main, .page-transition { position: relative !important; z-index: 1000000 !important; }
        `}</style>
      </div>
    );
  }

  return createPortal(content, document.body);
}