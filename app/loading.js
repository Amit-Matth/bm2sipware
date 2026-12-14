'use client';

// BM2 Sipware loading screen
// Alternates strictly between MUG (0) and BOTTLE (1).
// - If load is short (< 4.4s): next page is ALWAYS the opposite product.
// - If load is long (> 4.4s): automatically flips to the other product live on screen.

import { useEffect, useRef, useState } from 'react';

// >>> Put your BM2 logo path here (inside /public) <<<
const LOGO_SRC = '/favicon.png';

const BLANK = '#eceef4';
const CYCLE_MS = 4400; // 4.4 seconds per animation
const STORAGE_KEY = 'bm2-loader-last-shown';

const MUG_BODY = 'M-45 -102 H45 V-12 a12 12 0 0 1 -12 12 H-33 a12 12 0 0 1 -12 -12 Z';
const BOTTLE_BODY =
  'M-8 -148 h16 v12 c0 8 22 12 22 26 v100 a10 10 0 0 1 -10 10 H-20 a10 10 0 0 1 -10 -10 V-110 c0 -14 22 -18 22 -26 z';

const STROKE = { stroke: '#243c8f', strokeWidth: 4, strokeLinecap: 'round', strokeLinejoin: 'round' };

// Only 2 products: 0 = Mug, 1 = Bottle
const PRODUCTS = [
  {
    key: 'mug',
    s: 1.3,
    cx: 177,
    half: 45,
    body: MUG_BODY,
    w: 90,
    top: -102,
    cy: -52,
    r: 26,
    outline: (
      <g>
        <path d="M-45 -102 V-12 a12 12 0 0 0 12 12 H33 a12 12 0 0 0 12 -12 V-102" {...STROKE} />
        <path d="M-50 -102 H50" {...STROKE} strokeWidth="5" />
        <path d="M45 -82 h12 a20 20 0 0 1 0 40 h-12" {...STROKE} />
      </g>
    )
  },
  {
    key: 'bottle',
    s: 1.1,
    cx: 190,
    half: 30,
    body: BOTTLE_BODY,
    w: 60,
    top: -100,
    cy: -50,
    r: 21,
    outline: (
      <g>
        <path d={BOTTLE_BODY} {...STROKE} />
        <rect x="-11" y="-158" width="22" height="10" rx="4" fill="#243c8f" />
      </g>
    )
  }
];

function Print({ w, top, cy, r }) {
  const left = -w / 2;
  const lr = r - 5;
  return (
    <g>
      <rect x={left} y={top} width={w} height={-top} fill="#7b6dff" opacity="0.16" />
      <rect x={left} y={top} width={w} height="10" fill="#2f4bb8" />
      <rect x={left} y="-10" width={w} height="10" fill="#2f4bb8" />
      <circle cx="0" cy={cy} r={r} fill="#ffffff" />
      <circle cx="0" cy={cy} r={r} stroke="#7b6dff" strokeWidth="3" />
      <image
        href={LOGO_SRC}
        x={-lr}
        y={cy - lr}
        width={lr * 2}
        height={lr * 2}
        preserveAspectRatio="xMidYMid meet"
      />
    </g>
  );
}

function Item({ p }) {
  const x0 = p.cx - p.half * p.s;
  const sweep = p.half * 2 * p.s;

  return (
    <g className="sip-item">
      <g transform={`translate(${p.cx} 214) scale(${p.s})`}>
        <g className="sip-pop">
          <defs>
            <clipPath id="sipClip">
              <path d={p.body} />
            </clipPath>
          </defs>

          <path d={p.body} fill={BLANK} />

          <g clipPath="url(#sipClip)">
            <Print w={p.w} top={p.top} cy={p.cy} r={p.r} />
            <g className="sip-cover" style={{ '--cdx': `${p.half * 2}px` }}>
              <rect x={-p.half} y="-175" width={p.half * 2 + 14} height="185" fill={BLANK} />
            </g>
          </g>

          {p.outline}
        </g>
      </g>

      <g transform={`translate(${x0} 0)`}>
        <g className="sip-head" style={{ '--dx': `${sweep}px` }}>
          <line x1="0" y1="34" x2="0" y2="214" stroke="#7b6dff" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
          <rect x="-9" y="14" width="18" height="16" rx="5" fill="#243c8f" />
          <rect x="-4" y="28" width="8" height="6" rx="2" fill="#7b6dff" />
        </g>
      </g>
    </g>
  );
}

export default function Loading() {
  const [idx, setIdx] = useState(-1);
  const initialized = useRef(false);

  useEffect(() => {
    // Hide Header (Navbar) and Footer while loading.js progress is active
    document.body.classList.add('is-page-loading');
    return () => {
      document.body.classList.remove('is-page-loading');
    };
  }, []);

  useEffect(() => {
    // Prevent React 18 StrictMode from firing twice and canceling the toggle
    if (initialized.current) return;
    initialized.current = true;

    let nextItem = 0;
    try {
      const lastShown = window.localStorage.getItem(STORAGE_KEY);
      // If Mug (0) was last shown, show Bottle (1). If Bottle (1) was last shown, show Mug (0).
      if (lastShown === '0') {
        nextItem = 1;
      } else {
        nextItem = 0;
      }
      // Immediately remember what is showing right now
      window.localStorage.setItem(STORAGE_KEY, String(nextItem));
    } catch (e) {
      nextItem = 0;
    }

    setIdx(nextItem);

    // If page loading continues past 4.4 seconds, switch live on screen
    const interval = setInterval(() => {
      setIdx((prev) => {
        const switched = prev === 0 ? 1 : 0;
        try {
          // Keep localStorage up to date with whatever is actively playing
          window.localStorage.setItem(STORAGE_KEY, String(switched));
        } catch (e) {}
        return switched;
      });
    }, CYCLE_MS);

    return () => clearInterval(interval);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        background: 'var(--bg, #F6F6F3)',
        display: 'grid',
        placeItems: 'center',
        padding: '40px 20px'
      }}
    >
      <style>{`
        .sip-wrap {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 14px;
          opacity: 0;
          animation: sipFadeIn 0.2s ease-out 0.15s forwards;
        }
        @keyframes sipFadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .sip-scene {
          width: min(400px, 92vw);
          height: auto;
          overflow: visible;
        }

        .sip-item { animation: sipItem 4.4s ease-in-out forwards; }
        .sip-head { opacity: 0; animation: sipHead 4.4s linear forwards; }
        .sip-cover { animation: sipCover 4.4s linear forwards; }
        .sip-pop {
          transform-box: fill-box;
          transform-origin: 50% 100%;
          animation: sipPop 4.4s ease-out forwards;
        }

        @keyframes sipItem {
          0% { opacity: 0; }
          6%, 90% { opacity: 1; }
          100% { opacity: 0; }
        }
        @keyframes sipHead {
          0%, 8% { opacity: 0; transform: translateX(0); }
          10% { opacity: 1; transform: translateX(0); }
          58% { opacity: 1; transform: translateX(var(--dx)); }
          62%, 100% { opacity: 0; transform: translateX(var(--dx)); }
        }
        @keyframes sipCover {
          0%, 10% { transform: translateX(0); }
          58%, 100% { transform: translateX(var(--cdx)); }
        }
        @keyframes sipPop {
          0%, 58% { transform: scale(1); }
          63% { transform: scale(1.045); }
          70%, 100% { transform: scale(1); }
        }

        .sip-text {
          margin: 0;
          font-size: 15px;
          font-weight: 500;
          letter-spacing: 0.02em;
          color: #243c8f;
          opacity: 0.85;
          animation: sipText 1.8s ease-in-out infinite;
        }
        @keyframes sipText {
          0%, 100% { opacity: 0.65; }
          50% { opacity: 1; }
        }

        @media (prefers-reduced-motion: reduce) {
          .sip-wrap { opacity: 1; animation: none; }
          .sip-item, .sip-head, .sip-cover, .sip-pop, .sip-text { animation: none; }
          .sip-head, .sip-cover { display: none; }
        }
      `}</style>

      <div className="sip-wrap">
        <svg
          className="sip-scene"
          viewBox="0 0 380 230"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* gantry frame */}
          <rect x="40" y="214" width="300" height="8" rx="4" fill="#243c8f" opacity="0.14" />
          <path d="M70 22 V214" stroke="#243c8f" strokeWidth="3" strokeLinecap="round" opacity="0.3" />
          <path d="M310 22 V214" stroke="#243c8f" strokeWidth="3" strokeLinecap="round" opacity="0.3" />
          <path d="M64 22 H316" stroke="#243c8f" strokeWidth="4" strokeLinecap="round" opacity="0.5" />

          {idx >= 0 && <Item key={idx} p={PRODUCTS[idx]} />}
        </svg>

        <p className="sip-text">Printing your page…</p>
      </div>
    </div>
  );
}