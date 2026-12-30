'use client';

import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { inr } from '@/lib/format';

const api = (u, m = 'GET', b) =>
  fetch(u, {
    method: m,
    body: b && (b instanceof FormData ? b : JSON.stringify(b))
  }).then(r => r.json());

const urlEndpoint = 'https://ik.imagekit.io/bm2sipware';
const getImgUrl = (src) => {
  if (!src) return '';
  let str = '';
  if (typeof src === 'string') {
    str = src;
  } else if (typeof src === 'object' && src !== null) {
    str = src.url || src.filePath || src.thumbnailUrl || src.src || src.secure_url || src.path || '';
    if (typeof str === 'object' && str !== null) {
      str = str.url || str.filePath || str.src || '';
    }
  }
  str = String(str || '').trim();
  if (!str || str === '[object Object]') return '';
  if (str.startsWith('http://') || str.startsWith('https://') || str.startsWith('data:')) return str;
  if (str.includes('ik.imagekit.io')) return str;
  if (str.startsWith('/')) return `${urlEndpoint}${str}`;
  return `${urlEndpoint}/${str}`;
};

const PRODUCT_HIGHLIGHTS_MAP = {
  'White Ceramic Mug': 'Glossy Finish, Fade Proof Print, Ceramic Mug, Fully White, OEKO-TEX Certified, Premium Quality',
  'Black Ceramic Mug': 'Glossy Finish, Fade Proof Print, Ceramic Mug, Fully Black, OEKO-TEX Certified, Premium Quality',
  'White Enamel Mug': 'Silver Rim, Enamel Coated, Stainless Steel, Dishwasher Safe, OEKO-TEX Certified, Fade Proof Print',
  'Aluminium Sipper Bottle': 'Glossy Finish, Fade Proof Print, Aluminum Bottle, Clip Cap, OEKO-TEX Certified, Eco-Friendly',
  'Steel Bottle': 'Stainless Steel, Engraved, Leak Proof, BPA Free, Eco Friendly, 304 Grade Steel',
  'Stainless Steel Bottle': 'Stainless Steel, Engraved, Leak Proof, BPA Free, Eco Friendly, 304 Grade Steel'
};

const NICHE_METRICS = [
  { name: 'Roots', color: '#10b981', gradient: 'linear-gradient(135deg, #10b981, #059669)', bg: '#ecfdf5', icon: '🌱' },
  { name: 'Wealth', color: '#f59e0b', gradient: 'linear-gradient(135deg, #f59e0b, #d97706)', bg: '#fffbeb', icon: '💰' },
  { name: 'Relationships', color: '#ec4899', gradient: 'linear-gradient(135deg, #ec4899, #db2777)', bg: '#fdf2f8', icon: '❤️' },
  { name: 'Technology', color: '#3b82f6', gradient: 'linear-gradient(135deg, #3b82f6, #2563eb)', bg: '#eff6ff', icon: '⚡' },
  { name: 'Base Products', color: '#8b5cf6', gradient: 'linear-gradient(135deg, #8b5cf6, #7c3aed)', bg: '#f5f3ff', icon: '📦' }
];

/* SVG Icons */
function IconRefresh({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 4v6h-6" />
      <path d="M1 20v-6h6" />
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </svg>
  );
}

function IconDownload({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function IconSearch({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function IconStar({ filled = true, size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? '#f59e0b' : 'none'} stroke={filled ? '#f59e0b' : '#cbd5e1'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

function IconMail({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function IconBag({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

const OV_CSS = `
@keyframes ovFadeUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
@keyframes ovPulse { 0% { box-shadow: 0 0 0 0 rgba(16,185,129,.6); } 70% { box-shadow: 0 0 0 10px rgba(16,185,129,0); } 100% { box-shadow: 0 0 0 0 rgba(16,185,129,0); } }
@keyframes ovFloat { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(18px,-14px) scale(1.08); } }
@keyframes ovDash { to { stroke-dashoffset: -40; } }
.ov-in { animation: ovFadeUp .55s cubic-bezier(.2,.7,.2,1) both; }
.ov-tile { position: relative; overflow: hidden; background: #fff; border: 1px solid #e2e8f0; border-radius: 18px; padding: 20px 22px; cursor: pointer; transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease; }
.ov-tile:hover { transform: translateY(-4px); box-shadow: 0 14px 30px -12px var(--c); border-color: var(--c); }
.ov-tile::before { content: ''; position: absolute; inset: 0 0 auto 0; height: 3px; background: var(--c); opacity: .85; }
.ov-tile::after { content: ''; position: absolute; right: -30px; top: -30px; width: 90px; height: 90px; border-radius: 50%; background: var(--c); opacity: .07; transition: transform .35s ease; }
.ov-tile:hover::after { transform: scale(2.4); }
.ov-ring { transition: stroke-dashoffset 1.1s cubic-bezier(.2,.7,.2,1); }
.ov-niche { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 18px; padding: 18px; display: flex; align-items: center; gap: 16px; transition: transform .25s ease, box-shadow .25s ease; }
.ov-niche:hover { transform: translateY(-3px); box-shadow: 0 12px 26px -14px rgba(15,23,42,.35); }
`;

function CountUp({ value, duration = 900 }) {
  const target = Number(value) || 0;
  const [shown, setShown] = useState(target);
  useEffect(() => {
    let raf, start;
    const from = 0;
    const tick = ts => {
      if (!start) start = ts;
      const p = Math.min(1, (ts - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(Math.round(from + (target - from) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return <>{shown}</>;
}

const KEY = 'adm_live_users_history_v1';
const KEEP = 365 * 864e5;                 // keep 365 days in graph memory
const H = 260, PT = 16, PB = 48, YW = 42, PAD = 14, PPM = 5, GAP = 3 * 60000;

const fT  = t => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const fTs = t => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
const fD  = t => new Date(t).toLocaleDateString([], { day: 'numeric', month: 'short' });
const fDL = t => new Date(t).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const timeAgo = t => {
  if (!t) return 'Just now';
  const diff = Math.floor((Date.now() - t) / 1000);
  if (diff < 60) return 'Just now';
  if (diff < 120) return '1 min ago';
  return `${Math.floor(diff / 60)} mins ago`;
};
const dayStart = (off = 0) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + off); return d.getTime(); };

const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const merge = (a, b) => {
  const m = new Map();
  [...a, ...b].forEach(p => m.set(p.t, p));
  const cut = Date.now() - KEEP;
  return [...m.values()].filter(p => p.t >= cut).sort((x, y) => x.t - y.t);
};

const CSS = `
@keyframes lgDraw { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
@keyframes lgFade { from { opacity: 0 } to { opacity: 1 } }
@keyframes lgRing { 0% { r: 5; opacity: .7 } 100% { r: 18; opacity: 0 } }
.lg-line { stroke-dasharray: 1; animation: lgDraw 1.2s cubic-bezier(.4,0,.2,1) both }
.lg-area { animation: lgFade 1.4s ease .3s both }
.lg-ring { animation: lgRing 1.8s ease-out infinite }
.lg-scroll { overflow-x: auto; scrollbar-width: thin; scrollbar-color: #a7f3d0 transparent }
.lg-chip { border: 1px solid #e2e8f0; background: #fff; color: #64748b; border-radius: 99px;
           padding: 4px 12px; font-size: .74rem; font-weight: 700; cursor: pointer; transition: all .2s }
.lg-chip:hover { border-color: #10b981; color: #059669 }
.lg-chip.on { background: #10b981; border-color: #10b981; color: #fff }
.lg-date { width: auto !important; flex: 0 0 auto; border: 1px solid #e2e8f0; border-radius: 99px;
           padding: 4px 12px; font-size: .74rem; font-weight: 700; color: #64748b;
           background: #fff; cursor: pointer; font-family: inherit; outline: none }
.lg-date:hover { border-color: #10b981 }
.lg-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin-top: 16px }
.lg-stat { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 12px 14px; min-width: 0 }
`;

function RingStat({ percent, color, size = 74, stroke = 8 }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const [p, setP] = useState(percent);
  useEffect(() => { setP(percent); }, [percent]);
  return (
    <svg width={size} height={size} style={{ flexShrink: 0 }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />
      <circle
        className="ov-ring"
        cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (c * p) / 100}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" style={{ fontSize: 15, fontWeight: 900, fill: '#0f172a' }}>
        {percent}%
      </text>
    </svg>
  );
}

function LiveUsersGraph({ value, peakValue, history, onRecord }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [pts, setPts] = useState(() => merge(load(), history || []));
  const [now, setNow] = useState(Date.now());
  const [hover, setHover] = useState(null);
  const [viewT, setViewT] = useState(Date.now());
  const [isLive, setIsLive] = useState(true);
  const [wrapW, setWrapW] = useState(600);
  const scroller = useRef(null);
  const stick = useRef(true);
  const latest = useRef(value);
  const recRef = useRef();

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(pts)); } catch {} }, [pts]);
  useEffect(() => { if (history && history.length) setPts(p => merge(p, history)); }, [history]);

  const record = useCallback(v => {
    const pt = { t: Date.now(), v };
    setPts(p => merge(p, [pt]));
    onRecord && onRecord(pt);
  }, [onRecord]);
  recRef.current = record;

  useEffect(() => { latest.current = value; recRef.current(value); }, [value]);

  useEffect(() => {
    const a = setInterval(() => setNow(Date.now()), 4000);
    const b = setInterval(() => recRef.current(latest.current), 30000);
    return () => { clearInterval(a); clearInterval(b); };
  }, []);

  useEffect(() => {
    if (!scroller.current) return;
    const ro = new ResizeObserver(([e]) => setWrapW(Math.max(260, e.contentRect.width)));
    ro.observe(scroller.current);
    return () => ro.disconnect();
  }, []);

  const data = useMemo(() => [...pts, { t: now, v: value, live: true }], [pts, now, value]);
  const t0 = Math.min(data[0] ? data[0].t : now, now - 15 * 60000);
  const tEnd = now + 60000;
  const spanMin = (tEnd - t0) / 60000;
  const ppm = Math.max(PPM, (wrapW - PAD * 2) / spanMin);
  const cw = Math.max(wrapW, spanMin * ppm + PAD * 2);

  const peak = Math.max(peakValue || 0, ...data.map(p => p.v));
  const step = Math.max(1, Math.ceil(Math.max(4, peak + Math.ceil(peak * 0.25)) / 4));
  const yMax = step * 4;
  const ih = H - PT - PB;
  const X = t => PAD + ((t - t0) / 60000) * ppm;
  const Y = v => PT + ih - (v / yMax) * ih;
  const yTicks = [0, 1, 2, 3, 4].map(i => i * step);

  const segs = useMemo(() => {
    const out = []; let cur = [];
    data.forEach((p, i) => {
      if (i && p.t - data[i - 1].t > GAP) { out.push(cur); cur = []; }
      cur.push([X(p.t), Y(p.v)]);
    });
    out.push(cur);
    return out.map(s => {
      if (s.length < 2) return { s, d: '', a: '' };
      let d = `M ${s[0][0]} ${s[0][1]}`;
      for (let i = 1; i < s.length; i++) {
        const [x0, y0] = s[i - 1], [x1, y1] = s[i], cx = (x0 + x1) / 2;
        d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;
      }
      return { s, d, a: `${d} L ${s[s.length - 1][0]} ${PT + ih} L ${s[0][0]} ${PT + ih} Z` };
    });
  }, [data, ppm, yMax, t0]); // eslint-disable-line

  const xTicks = useMemo(() => {
    const m = [5, 10, 15, 30, 60, 180, 360, 720].find(m => ppm * m >= 78) || 720;
    const ms = m * 60000, out = [];
    for (let t = Math.ceil(t0 / ms) * ms; t <= tEnd; t += ms) out.push(t);
    return out;
  }, [ppm, t0, tEnd]);

  useEffect(() => {
    const el = scroller.current;
    if (el && stick.current) el.scrollLeft = el.scrollWidth;
  }, [cw, now]);

  if (!mounted) {
    return (
      <div className="adm-glass-card ov-in" style={{ padding: 24, animationDelay: '.1s', minHeight: 320, minWidth: 0, maxWidth: '100%' }}>
        <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#64748b' }}>Users Online</div>
        <div style={{ fontSize: '2.6rem', fontWeight: 900, color: '#059669', marginTop: 8 }}>{value}</div>
      </div>
    );
  }

  const onScroll = e => {
    const el = e.currentTarget;
    stick.current = el.scrollLeft + el.clientWidth >= el.scrollWidth - 30;
    setIsLive(stick.current);
    setViewT(t0 + ((el.scrollLeft + el.clientWidth / 2 - PAD) / ppm) * 60000);
  };

  const jump = t => {
    stick.current = false; setIsLive(false);
    scroller.current.scrollTo({ left: Math.max(0, X(t) - 30), behavior: 'smooth' });
  };
  const goLive = () => {
    stick.current = true; setIsLive(true);
    scroller.current.scrollTo({ left: scroller.current.scrollWidth, behavior: 'smooth' });
  };

  const onMove = e => {
    const r = e.currentTarget.getBoundingClientRect();
    const cx = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
    let best = 0, bd = Infinity;
    data.forEach((p, i) => { const dd = Math.abs(X(p.t) - cx); if (dd < bd) { bd = dd; best = i; } });
    setHover(best);
  };

  const hp = hover != null && data[hover] ? { p: data[hover], x: X(data[hover].t), y: Y(data[hover].v) } : null;
  const avg = pts.length ? Math.round(pts.reduce((s, p) => s + p.v, 0) / pts.length) : value;
  const last = data[data.length - 1];

  return (
    <div className="adm-glass-card ov-in" style={{ padding: 24, animationDelay: '.1s', minWidth: 0, maxWidth: '100%' }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#64748b', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#10b981', animation: 'ovPulse 1.8s infinite' }} />
            Users Online
            {peak > 0 && <span style={{ marginLeft: 8, fontSize: '0.75rem', color: '#059669', background: '#d1fae5', padding: '2px 8px', borderRadius: 99 }}>Peak: {peak}</span>}
          </div>
          <div style={{ fontSize: '2.6rem', fontWeight: 900, color: '#059669', letterSpacing: '-0.04em', lineHeight: 1.1 }}>
            <CountUp value={value} />
          </div>
        </div>
        <span style={{ fontSize: '0.74rem', fontWeight: 700, color: isLive ? '#059669' : '#64748b', background: isLive ? '#d1fae5' : '#f1f5f9', padding: '4px 12px', borderRadius: 9999 }}>
          {isLive ? 'LIVE' : fDL(viewT)}
        </span>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
        <button className={`lg-chip ${isLive ? 'on' : ''}`} onClick={goLive}>Live</button>
        <button className="lg-chip" onClick={() => jump(dayStart(0))}>Today</button>
        <button className="lg-chip" onClick={() => jump(dayStart(-1))}>Yesterday</button>
        <input
          type="date"
          className="lg-date"
          onClick={e => e.currentTarget.showPicker?.()}
          onChange={e => {
            if (e.target.value) {
              const [y, m, d] = e.target.value.split('-').map(Number);
              jump(new Date(y, m - 1, d).getTime());
            }
          }}
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-start' }}>
        <svg width={YW} height={H} style={{ flexShrink: 0 }}>
          {yTicks.filter(v => peak === 0 || Math.abs(Y(v) - Y(peak)) > 16).map(v => (
            <text key={v} x={YW - 8} y={Y(v) + 4} textAnchor="end" fontSize="10" fontWeight="700" fill="#94a3b8">{v}</text>
          ))}
          {peak > 0 && (
            <g>
              <rect x={2} y={Y(peak) - 9} width={YW - 6} height={18} rx={9} fill="#fef3c7" />
              <text x={YW / 2 - 1} y={Y(peak) + 4} textAnchor="middle" fontSize="10" fontWeight="800" fill="#d97706">{peak}</text>
            </g>
          )}
        </svg>

        <div ref={scroller} className="lg-scroll" onScroll={onScroll} style={{ flex: 1, minWidth: 0, position: 'relative' }}>
          <div style={{ width: cw, position: 'relative' }}>
            <svg
              width={cw} height={H} style={{ display: 'block', touchAction: 'pan-x' }}
              onMouseMove={onMove} onTouchMove={onMove}
              onMouseLeave={() => setHover(null)} onTouchEnd={() => setHover(null)}
            >
              <defs>
                <linearGradient id="ovArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                </linearGradient>
              </defs>

              {yTicks.map(v => <line key={v} x1={0} x2={cw} y1={Y(v)} y2={Y(v)} stroke="#e2e8f0" strokeDasharray="4 6" />)}

              {xTicks.map(t => {
                const mid = new Date(t).getHours() === 0 && new Date(t).getMinutes() === 0;
                return (
                  <g key={t}>
                    <line x1={X(t)} x2={X(t)} y1={PT} y2={PT + ih} stroke={mid ? '#cbd5e1' : '#f1f5f9'} strokeWidth={mid ? 1.5 : 1} />
                    <text x={X(t)} y={H - 24} textAnchor="middle" fontSize="10" fontWeight="700" fill="#64748b">{fT(t)}</text>
                    <text x={X(t)} y={H - 10} textAnchor="middle" fontSize="9" fontWeight={mid ? 800 : 600} fill={mid ? '#059669' : '#94a3b8'}>{fD(t)}</text>
                  </g>
                );
              })}

              {peak > 0 && <line x1={0} x2={cw} y1={Y(peak)} y2={Y(peak)} stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="6 5" />}

              {segs.map((g, i) => g.d ? (
                <g key={i}>
                  <path className="lg-area" d={g.a} fill="url(#ovArea)" />
                  <path className="lg-line" d={g.d} pathLength="1" fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </g>
              ) : <circle key={i} cx={g.s[0][0]} cy={g.s[0][1]} r="3" fill="#10b981" />)}

              <g>
                <circle className="lg-ring" cx={X(last.t)} cy={Y(last.v)} r="5" fill="none" stroke="#10b981" strokeWidth="2" />
                <circle cx={X(last.t)} cy={Y(last.v)} r="5" fill="#fff" stroke="#10b981" strokeWidth="3" />
              </g>

              {hp && (
                <g>
                  <line x1={hp.x} x2={hp.x} y1={PT} y2={PT + ih} stroke="#10b981" strokeOpacity=".5" strokeDasharray="3 4" />
                  <circle cx={hp.x} cy={hp.y} r="6" fill="#10b981" stroke="#fff" strokeWidth="3" />
                </g>
              )}
            </svg>

            {hp && (
              <div style={{
                position: 'absolute', pointerEvents: 'none',
                left: Math.min(Math.max(hp.x, 70), cw - 70), top: Math.max(hp.y - 12, 0),
                transform: 'translate(-50%, -100%)', background: '#0f172a', color: '#fff',
                padding: '8px 12px', borderRadius: 10, fontSize: '.74rem', whiteSpace: 'nowrap',
                boxShadow: '0 10px 25px rgba(15,23,42,.25)', animation: 'lgFade .15s ease',
              }}>
                <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#34d399' }}>{hp.p.v} users</div>
                <div style={{ fontWeight: 700 }}>{fTs(hp.p.t)}</div>
                <div style={{ color: '#94a3b8' }}>{fDL(hp.p.t)}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="lg-stats">
        {[
          ['Max active', peak, '#d97706'],
          ['Average', avg, '#059669'],
          ['Since', fD(data[0].t) + ', ' + fT(data[0].t), '#0f172a']
        ].map(([l, v, c]) => (
          <div key={l} className="lg-stat">
            <div style={{ fontSize: '.7rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>{l}</div>
            <div style={{ fontSize: '1.15rem', fontWeight: 900, color: c, marginTop: 2 }}>{v}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Panel() {
  const [tab, setTab] = useState('overview');
  const [orders, setO] = useState([]);
  const [prods, setP] = useState([]);
  const [cps, setC] = useState([]);
  const [edit, setE] = useState(null);
  const [resendingId, setResendingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState('all');
  const [previewImg, setPreviewImg] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusDropdownOrderId, setStatusDropdownOrderId] = useState(null);
  const [statusDropdownRect, setStatusDropdownRect] = useState(null);
  const [couponType, setCouponType] = useState('percent');
  const [filterDropdownOpen, setFilterDropdownOpen] = useState(false);
  const [formNiche, setFormNiche] = useState('Roots');
  const [formProductType, setFormProductType] = useState('White Ceramic Mug');
  const [nicheDropdownOpen, setNicheDropdownOpen] = useState(false);
  const [productTypeDropdownOpen, setProductTypeDropdownOpen] = useState(false);
  const [formHighlights, setFormHighlights] = useState([]);
  const [saving, setSaving] = useState(false);
  const [convertingCustomProduct, setConvertingCustomProduct] = useState(false);
  const [editingGlobal, setEditingGlobal] = useState(false);
  const [bulkType, setBulkType] = useState('White Ceramic Mug');
  const [bulkPrice, setBulkPrice] = useState('');
  const [updatingTypePrice, setUpdatingTypePrice] = useState(false);
  const [queries, setQueries] = useState([]);
  const [customOrders, setCustomOrders] = useState([]);
  const [ratingReviews, setRatingReviews] = useState([]);
  const [productSearch, setProductSearch] = useState('');
  const [activeSessions, setActiveSessions] = useState([]);
  const [liveHistory, setLiveHistory] = useState([]);
  const [dailyVisitsMap, setDailyVisitsMap] = useState({});
  const [registeredUsers, setRegisteredUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [userEmailTarget, setUserEmailTarget] = useState(null);
  const [userEmailSubject, setUserEmailSubject] = useState('Message from BM2 Sipware Support');
  const [userEmailMsg, setUserEmailMsg] = useState('');
  const [userEmailImg, setUserEmailImg] = useState('');
  const [sendingUserEmail, setSendingUserEmail] = useState(false);

  useEffect(() => {
    const fetchActiveSessions = () => {
      fetch('/api/active-track', { cache: 'no-store' })
        .then(r => r.json())
        .then(d => {
          if (d && d.sessions) setActiveSessions(d.sessions);
          if (d && Array.isArray(d.history)) setLiveHistory(d.history);
          if (d && d.dailyVisits) setDailyVisitsMap(d.dailyVisits);
        })
        .catch(() => {});
    };
    fetchActiveSessions();
    const interval = setInterval(fetchActiveSessions, 15000);
    return () => clearInterval(interval);
  }, []);

  // Inbox & Queries Tab states
  const [querySubTab, setQuerySubTab] = useState('contacts');
  const [querySearch, setQuerySearch] = useState('');
  const [activeInspectorItem, setActiveInspectorItem] = useState(null);
  const [adminProofs, setAdminProofs] = useState(['', '', '', '']);
  const [manualQikinkId, setManualQikinkId] = useState('');
  const [adminReplySubject, setAdminReplySubject] = useState('Update regarding your request - BM2 Sipware');
  const [adminReplyMsg, setAdminReplyMsg] = useState('');
  const [adminReplyImg, setAdminReplyImg] = useState('');
  const [adminReplyEnableApproval, setAdminReplyEnableApproval] = useState(false);
  const [replying, setReplying] = useState(false);
  const [uploadingProofIndex, setUploadingProofIndex] = useState(null);
  const [sendingProofs, setSendingProofs] = useState(false);
  const [adminNotice, setAdminNotice] = useState({ text: '', type: 'success' });

  useEffect(() => {
    if (!adminNotice.text) return;
    const t = setTimeout(() => setAdminNotice({ text: '', type: 'success' }), 4000);
    return () => clearTimeout(t);
  }, [adminNotice]);

  const notify = (text, type = 'success') => setAdminNotice({ text, type });

  const handleSendUserEmail = async () => {
    if (!userEmailTarget || !userEmailTarget.email) {
      return notify('No recipient email selected.', 'error');
    }
    if (!userEmailMsg.trim()) {
      return notify('Please enter a message.', 'error');
    }
    setSendingUserEmail(true);
    try {
      const res = await api('/api/admin/reply', 'POST', {
        email: userEmailTarget.email,
        name: userEmailTarget.name,
        subject: userEmailSubject || 'Message from BM2 Sipware Support',
        message: userEmailMsg,
        imageUrl: userEmailImg || undefined
      });
      if (res && (res.success || res.ok)) {
        notify(`Email sent successfully to ${userEmailTarget.email}!`);
        setUserEmailTarget(null);
        setUserEmailMsg('');
        setUserEmailImg('');
      } else {
        notify(res?.error || 'Failed to send email.', 'error');
      }
    } catch (err) {
      notify(err?.message || 'Error sending email.', 'error');
    } finally {
      setSendingUserEmail(false);
    }
  };

  useEffect(() => {
    if (activeInspectorItem) {
      if (querySubTab === 'custom') {
        setAdminProofs(activeInspectorItem.proof_images || ['', '', '', '']);
        setManualQikinkId(activeInspectorItem.qikink_order_id || '');
      }
      setAdminReplyMsg('');
      setAdminReplyImg('');
      setAdminReplyEnableApproval(false);
    }
  }, [activeInspectorItem, querySubTab]);

  const [productPage, setProductPage] = useState(1);
  const PRODUCTS_PER_PAGE = 8;

  useEffect(() => {
    setProductPage(1);
  }, [productSearch]);

  const [globalConfig, setGlobalConfig] = useState({
    admin_pwd: '',
    sale_discount: 0,
    gen_discount: 0,
    sale_title: '',
    bulk_discount: 0,
    prepaid_discount: 20,
    cstm_print_fee: 0,
    active_count: 0,
    checkout_visits: 0,
    email_provider: 'resend'
  });
  const [savedGlobalConfig, setSavedGlobalConfig] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [o, p, c, gc, q, co, rr, u] = await Promise.all([
        api('/api/admin/orders'),
        api('/api/admin/products'),
        api('/api/admin/coupons'),
        api('/api/admin/global-configs'),
        api('/api/queries'),
        api('/api/custom-orders'),
        api('/api/rating-reviews'),
        api('/api/admin/users')
      ]);
      setO(o || []);
      setP(p || []);
      setC(c || []);
      setQueries(q || []);
      setCustomOrders(co || []);
      setRatingReviews(rr || []);
      if (Array.isArray(u)) setRegisteredUsers(u);
      if (gc && !gc.error) {
        setGlobalConfig(gc);
        setSavedGlobalConfig(gc);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!previewImg) return;
    const prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setPreviewImg(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [previewImg]);

  const paid = orders.filter(
    o => o.payment_status === 'paid' || (o.payment_mode === 'cod' && o.status === 'delivered')
  );
  const rev = paid.reduce((a, o) => a + (Number(o.total) || 0), 0);

  const successfulCount = orders.filter(
    o => o.qikink_sent || (o.qikink_status && !o.qikink_status.startsWith('failed') && o.qikink_status !== 'pending_manual_review')
  ).length;
  const codCount = orders.filter(o => o.payment_mode === 'cod').length;
  const onlineCount = orders.filter(o => o.payment_mode === 'online').length;
  const failedCount = orders.filter(o => o.qikink_status?.startsWith('failed')).length;

  const filteredOrders = orders.filter(o => {
    const matchesSearch = !search ||
      o.number?.toLowerCase().includes(search.toLowerCase()) ||
      o.name?.toLowerCase().includes(search.toLowerCase()) ||
      o.phone?.includes(search) ||
      o.email?.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;
    if (orderFilter === 'cod') return o.payment_mode === 'cod';
    if (orderFilter === 'online') return o.payment_mode === 'online';
    if (orderFilter === 'success') {
      return o.qikink_sent || (o.qikink_status && !o.qikink_status.startsWith('failed') && o.qikink_status !== 'pending_manual_review');
    }
    if (orderFilter === 'failed') return o.qikink_status?.startsWith('failed');
    return true;
  });

  const exportCSV = () => {
    const headers = ['Order Number', 'Date', 'Customer Name', 'Email', 'Phone', 'Total (INR)', 'Payment Mode', 'Payment Status', 'Fulfillment Status', 'Qikink Status'];
    const rows = orders.map(o => [
      o.number,
      new Date(o.created_at).toLocaleString(),
      `"${o.name}"`,
      o.email,
      o.phone,
      o.total,
      o.payment_mode,
      o.payment_status,
      o.status,
      `"${o.qikink_status || ''}"`
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orders_${Date.now()}.csv`;
    a.click();
  };

  async function save(e) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const r = await api('/api/admin/products', 'POST', new FormData(e.target));
      if (r.error) {
        notify(r.error, 'error');
      } else {
        setE(null);
        load();
      }
    } finally {
      setSaving(false);
    }
  }

  // Filter queries based on querySubTab and querySearch
  const currentQueryData = () => {
    const s = querySearch.toLowerCase();
    if (querySubTab === 'contacts') {
      return queries.filter(q =>
        !s || (q.name || '').toLowerCase().includes(s) || (q.email || '').toLowerCase().includes(s) || (q.message || '').toLowerCase().includes(s)
      );
    }
    if (querySubTab === 'custom') {
      return customOrders.filter(co =>
        !s || (co.name || '').toLowerCase().includes(s) || (co.email || '').toLowerCase().includes(s) || (co.notes || co.details || co.msg_note || '').toLowerCase().includes(s)
      );
    }
    return ratingReviews.filter(rr =>
      !s || (rr.name || rr.user || '').toLowerCase().includes(s) || (rr.comment || rr.review || '').toLowerCase().includes(s)
    );
  };

  return (
    <div className="adm-wrap">
      <style jsx global>{`
        .adm-wrap {
          min-height: 100vh;
          padding: 32px 20px 80px;
          max-width: 1360px;
          margin: 0 auto;
          color: #1e293b;
          animation: admFade 0.3s ease-out;
          overflow-x: hidden;
          box-sizing: border-box;
        }
        .adm-wrap > * { min-width: 0; }

        @keyframes admFade {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }

        .adm-glass-card {
          background: #ffffff;
          border-radius: 18px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02), 0 1px 2px rgba(0, 0, 0, 0.03);
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .adm-glass-card:hover {
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.06);
        }

        .adm-tab-pill {
          padding: 8px 18px;
          border-radius: 9999px;
          font-size: 0.88rem;
          font-weight: 700;
          color: #64748b;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          cursor: pointer;
          transition: all 0.2s ease;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .adm-tab-pill:hover {
          color: #0f172a;
          border-color: #cbd5e1;
          transform: translateY(-1px);
        }
        .adm-tab-pill.active {
          background: #0f172a;
          color: #ffffff;
          border-color: #0f172a;
          box-shadow: 0 4px 14px rgba(15, 23, 42, 0.15);
        }

        .adm-input-modern {
          width: 100%;
          padding: 11px 16px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          font-size: 0.92rem;
          color: #0f172a;
          outline: none;
          box-sizing: border-box;
          transition: all 0.2s ease;
        }
        .adm-input-modern:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
        }

        .adm-table-wrap {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          border-radius: 14px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
        }
        .adm-table-wrap::-webkit-scrollbar {
          height: 8px;
        }
        .adm-table-wrap::-webkit-scrollbar-thumb {
          background: #94a3b8;
          border-radius: 99px;
        }
        .adm-table-wrap::-webkit-scrollbar-track {
          background: #f1f5f9;
        }

        .adm-table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0;
          text-align: left;
        }
        .adm-table th {
          background: #f8fafc;
          padding: 10px 14px;
          font-size: 0.76rem;
          font-weight: 700;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          border-bottom: 1px solid #e2e8f0;
        }
        .adm-table td {
          padding: 10px 14px;
          border-bottom: 1px solid #f1f5f9;
          font-size: 0.86rem;
          color: #334155;
          vertical-align: middle;
        }
        .adm-table tbody tr {
          transition: background-color 0.15s ease;
        }
        .adm-table tbody tr:hover {
          background-color: #f8fafc;
        }

        .adm-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 3px 9px;
          border-radius: 9999px;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.02em;
        }

        .niche-prog-bar {
          height: 8px;
          background: #e2e8f0;
          border-radius: 9999px;
          overflow: hidden;
          position: relative;
        }
        .niche-prog-fill {
          height: 100%;
          border-radius: 9999px;
          transition: width 0.8s cubic-bezier(0.16, 1, 0.3, 1);
        }
      `}</style>

      {adminNotice.text && (
        <div style={{
          position: 'fixed',
          top: 24,
          right: 24,
          zIndex: 99999,
          padding: '12px 20px',
          borderRadius: 14,
          background: adminNotice.type === 'error' ? '#fee2e2' : '#f0fdf4',
          border: `1px solid ${adminNotice.type === 'error' ? '#fca5a5' : '#bbf7d0'}`,
          color: adminNotice.type === 'error' ? '#991b1b' : '#166534',
          fontWeight: 700,
          fontSize: '0.9rem',
          boxShadow: '0 10px 25px -5px rgba(0,0,0,0.15)',
          animation: 'ovFadeUp 0.3s ease both'
        }}>
          {adminNotice.text}
        </div>
      )}

      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 26, flexWrap: 'wrap', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <h1 style={{ margin: 0, fontSize: 'clamp(1.8rem, 4vw, 2.3rem)', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.03em' }}>
            Admin Dashboard
          </h1>
          <button
            className="adm-tab-pill"
            onClick={load}
            disabled={loading}
            style={{ padding: '6px 14px', fontSize: '0.84rem' }}
          >
            <span style={{ display: 'inline-block', transform: loading ? 'rotate(360deg)' : 'none', transition: 'transform 0.6s linear' }}>
              <IconRefresh />
            </span>
            {loading ? 'Syncing…' : 'Sync'}
          </button>
        </div>

        {/* Global Tab Navigation */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', background: '#f1f5f9', padding: 4, borderRadius: 9999, border: '1px solid #e2e8f0' }}>
          <button className={`adm-tab-pill ${tab === 'overview' ? 'active' : ''}`} onClick={() => { setTab('overview'); setE(null); }}>
            Overview
          </button>
          <button className={`adm-tab-pill ${tab === 'orders' ? 'active' : ''}`} onClick={() => { setTab('orders'); setE(null); }}>
            Orders <span style={{ fontSize: '0.72rem', background: tab === 'orders' ? '#334155' : '#cbd5e1', color: tab === 'orders' ? '#fff' : '#334155', padding: '1px 6px', borderRadius: 9999 }}>{orders.length}</span>
          </button>
          <button className={`adm-tab-pill ${tab === 'products' ? 'active' : ''}`} onClick={() => { setTab('products'); setE(null); }}>
            Products <span style={{ fontSize: '0.72rem', background: tab === 'products' ? '#334155' : '#cbd5e1', color: tab === 'products' ? '#fff' : '#334155', padding: '1px 6px', borderRadius: 9999 }}>{prods.length}</span>
          </button>
          <button className={`adm-tab-pill ${tab === 'users' ? 'active' : ''}`} onClick={() => { setTab('users'); setE(null); }}>
            Users <span style={{ fontSize: '0.72rem', background: tab === 'users' ? '#334155' : '#cbd5e1', color: tab === 'users' ? '#fff' : '#334155', padding: '1px 6px', borderRadius: 9999 }}>{registeredUsers.length}</span>
          </button>
          <button className={`adm-tab-pill ${tab === 'queries' ? 'active' : ''}`} onClick={() => { setTab('queries'); setE(null); }}>
            Queries &amp; Custom
            {(queries.length + customOrders.length + ratingReviews.length) > 0 && (
              <span style={{ fontSize: '0.72rem', background: '#ec4899', color: '#fff', padding: '1px 6px', borderRadius: 9999 }}>
                {queries.length + customOrders.length + ratingReviews.length}
              </span>
            )}
          </button>
          <button className={`adm-tab-pill ${tab === 'globalConfigs' ? 'active' : ''}`} onClick={() => { setTab('globalConfigs'); setE(null); }}>
            Global
          </button>
        </div>
      </div>

      {/* OVERVIEW TAB */}
      {tab === 'overview' && (
        <div style={{ display: 'grid', gap: 24, gridTemplateColumns: 'minmax(0, 1fr)' }}>
          <style dangerouslySetInnerHTML={{ __html: OV_CSS }} />

          {/* 1. Financial Overview Banner */}
          <div
            className="adm-glass-card ov-in"
            style={{ position: 'relative', overflow: 'hidden', padding: '30px 32px', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', color: '#ffffff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 20 }}
          >
            {/* animated SVG blobs */}
            <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
              <circle cx="12%" cy="110%" r="120" fill="#38bdf8" opacity="0.14" style={{ animation: 'ovFloat 9s ease-in-out infinite' }} />
              <circle cx="88%" cy="-10%" r="110" fill="#8b5cf6" opacity="0.16" style={{ animation: 'ovFloat 11s ease-in-out infinite reverse' }} />
              <path d="M0 80 Q 150 20 300 70 T 600 60 T 900 70" stroke="#38bdf8" strokeOpacity="0.25" strokeWidth="2" fill="none" strokeDasharray="6 10" style={{ animation: 'ovDash 2.5s linear infinite' }} />
            </svg>

            <div style={{ position: 'relative' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Financial Overview
              </div>
              <div style={{ fontSize: '2.7rem', fontWeight: 900, letterSpacing: '-0.04em', marginTop: 3 }}>
                {inr(rev)}
              </div>
              <div style={{ fontSize: '0.82rem', color: '#38bdf8', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: '#38bdf8', animation: 'ovPulse 1.8s infinite' }} />
                Paid Prepaid + Delivered COD Orders
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', position: 'relative' }}>
              {[
                { label: 'Fulfilled (Qikink)', value: successfulCount },
                { label: 'Total Products', value: prods.length }
              ].map(s => (
                <div key={s.label} style={{ background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(8px)', padding: '14px 22px', borderRadius: 14, border: '1px solid rgba(255,255,255,0.14)' }}>
                  <div style={{ fontSize: '0.74rem', color: '#94a3b8', fontWeight: 600 }}>{s.label}</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: 2 }}><CountUp value={s.value} /></div>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Users Online + live graph */}
          <LiveUsersGraph value={activeSessions.length} peakValue={Math.max(globalConfig.peak_active_count || 0, activeSessions.length)} history={liveHistory} />

          {/* Active Users & Visitors List */}
          <div className="adm-glass-card ov-in" style={{ padding: 24, marginTop: 24, marginBottom: 24, animationDelay: '.15s' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
                Active Visitors & Users ({activeSessions.length})
              </h3>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#10b981', background: '#ecfdf5', padding: '4px 10px', borderRadius: 999 }}>
                Live Real-Time
              </span>
            </div>
            {activeSessions.length === 0 ? (
              <div style={{ color: '#64748b', fontSize: '0.9rem', padding: '12px 0' }}>No active visitors right now.</div>
            ) : (
              <div style={{ display: 'grid', gap: 10 }}>
                {activeSessions.map((sess, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '12px 16px', borderRadius: 12, border: '1px solid #e2e8f0', flexWrap: 'wrap', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#10b981' }} />
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '0.92rem', color: '#0f172a' }}>
                          {sess.name || 'Anonymous Visitor'}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                          {sess.email || 'Guest Session'}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      <div style={{ background: '#eff6ff', color: '#2563eb', padding: '4px 10px', borderRadius: 8, fontSize: '0.82rem', fontWeight: 700 }}>
                        Viewing: {sess.path || '/'}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>
                        Active {timeAgo(sess.lastActive)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Date-Wise Traffic Summary */}
          <div className="adm-glass-card ov-in" style={{ padding: 24, marginBottom: 24, animationDelay: '.18s' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
                📅 Date-Wise Visitor & Traffic Summary
              </h3>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#2563eb', background: '#eff6ff', padding: '4px 10px', borderRadius: 999 }}>
                Historical Logs
              </span>
            </div>
            {liveHistory.length === 0 ? (
              <div style={{ color: '#64748b', fontSize: '0.9rem', padding: '12px 0' }}>No historical logs recorded yet.</div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="adm-table" style={{ width: '100%' }}>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Peak Live Users</th>
                      <th>Unique Daily Visitors</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(
                      liveHistory.reduce((acc, cur) => {
                        const dateObj = new Date(cur.t);
                        const dateStr = dateObj.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
                        const isoDate = dateObj.toISOString().split('T')[0];
                        if (!acc[dateStr]) acc[dateStr] = { maxV: 0, isoDate };
                        if (cur.v > acc[dateStr].maxV) acc[dateStr].maxV = cur.v;
                        return acc;
                      }, {})
                    )
                      .sort((a, b) => new Date(b[0]) - new Date(a[0]))
                      .slice(0, 10)
                      .map(([date, stats]) => {
                        const uniqueCount = dailyVisitsMap[stats.isoDate] || (stats.maxV > 0 ? stats.maxV : 1);
                        return (
                          <tr key={date}>
                            <td style={{ fontWeight: 700, color: '#0f172a' }}>{date}</td>
                            <td>
                              <span style={{ background: '#dcfce7', color: '#15803d', fontSize: '0.8rem', fontWeight: 800, padding: '4px 10px', borderRadius: 99 }}>
                                ⚡ {stats.maxV} live at peak
                              </span>
                            </td>
                            <td>
                              <span style={{ background: '#eff6ff', color: '#2563eb', fontSize: '0.82rem', fontWeight: 800, padding: '4px 12px', borderRadius: 99 }}>
                                👤 {uniqueCount} Unique Visitor{uniqueCount !== 1 ? 's' : ''}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* 3. Niche Breakdown (ring charts) */}
          <div className="adm-glass-card ov-in" style={{ padding: 24, animationDelay: '.2s' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
                Niche Breakdown
              </h3>
              <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#64748b' }}>
                {prods.length} total products
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 14 }}>
              {NICHE_METRICS.map(niche => {
                const count = prods.filter(p => (p.niche || '').trim().toLowerCase() === niche.name.toLowerCase()).length;
                const percentage = prods.length ? Math.round((count / prods.length) * 100) : 0;

                return (
                  <div key={niche.name} className="ov-niche">
                    <RingStat percent={percentage} color={niche.color} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '0.86rem', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span>{niche.icon}</span> {niche.name}
                      </div>
                      <div style={{ marginTop: 6, fontSize: '1.45rem', fontWeight: 900, color: '#0f172a' }}>
                        {count} <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8' }}>products</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4. Metric tiles */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            {[
              { label: 'Total Orders', value: orders.length, color: '#0f172a', action: () => { setTab('orders'); setOrderFilter('all'); } },
              { label: 'Prepaid Orders', value: onlineCount, color: '#2563eb', action: () => { setTab('orders'); setOrderFilter('online'); } },
              { label: 'COD Orders', value: codCount, color: '#d97706', action: () => { setTab('orders'); setOrderFilter('cod'); } },
              { label: 'Cancelled(RTO) Orders', value: orders.filter(o => o.status === 'cancelled' || o.status === 'rto').length, color: '#dc2626', action: () => { setTab('orders'); setOrderFilter('failed'); } },
              { label: 'Custom Orders', value: customOrders.length, color: '#7c3aed', action: () => { setTab('queries'); setQuerySubTab('custom'); } },
              { label: 'Total Queries', value: queries.length, color: '#0891b2', action: () => { setTab('queries'); setQuerySubTab('contacts'); } },
              { label: 'Registered Users', value: registeredUsers.length, color: '#4f46e5', action: () => { setTab('users'); } },
              {
                label: 'Checkout Page Visits',
                value: globalConfig.checkout_visits || 0,
                color: '#e11d48',
                action: async () => {
                  const newVisits = prompt('Enter updated Checkout Page Visits count:', String(globalConfig.checkout_visits || 0));
                  if (newVisits !== null && !isNaN(Number(newVisits))) {
                    const val = Number(newVisits);
                    const updated = { ...globalConfig, checkout_visits: val };
                    setGlobalConfig(updated);
                    const r = await api('/api/admin/global-configs', 'POST', updated);
                    if (r && r.ok) {
                      notify('Checkout Page Visits updated successfully!');
                      setSavedGlobalConfig(updated);
                    } else {
                      notify(r?.error || 'Failed to update visits', 'error');
                    }
                  }
                }
              },
              { label: 'Rating Reviews', value: ratingReviews.length, color: '#d97706', action: () => { setTab('queries'); setQuerySubTab('reviews'); } }
            ].map((card, i) => (
              <div
                key={card.label}
                className="ov-tile ov-in"
                onClick={card.action}
                style={{ '--c': card.color, animationDelay: `${0.25 + i * 0.05}s` }}
              >
                <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>{card.label}</span>
                  <span style={{ fontSize: '0.75rem', opacity: 0.6 }}>↗</span>
                </div>
                <div style={{ fontSize: '2.1rem', fontWeight: 900, marginTop: 8, color: card.color, letterSpacing: '-0.03em' }}>
                  <CountUp value={card.value} />
                </div>
                {(card.label === 'Checkout Page Visits' || card.label === 'Total Orders') && (
                  <div className="niche-prog-bar" style={{ marginTop: 14, height: 6 }}>
                    <div
                      className="niche-prog-fill"
                      style={{
                        width: `${Math.min(100, Math.max(8, (card.value / Math.max(100, orders.length || 1)) * 100))}%`,
                        background: card.color
                      }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ORDERS TAB */}
      {tab === 'orders' && (
        <div style={{ display: 'grid', gap: 16 }}>
          <div className="adm-glass-card" style={{ padding: 14, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: 12, flex: '1 1 340px', alignItems: 'center' }}>
              <div style={{ position: 'relative', width: '100%' }}>
                <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                  <IconSearch />
                </span>
                <input
                  className="adm-input-modern"
                  placeholder="Search orders by number, customer, phone, or email..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  style={{ paddingLeft: 42 }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="adm-tab-pill"
                  onClick={() => setFilterDropdownOpen(!filterDropdownOpen)}
                  style={{ minWidth: 200, justifyContent: 'space-between' }}
                >
                  <span style={{ fontSize: '0.85rem' }}>
                    {orderFilter === 'all' && 'All Orders'}
                    {orderFilter === 'success' && 'Sent to Qikink'}
                    {orderFilter === 'online' && 'Prepaid Only'}
                    {orderFilter === 'cod' && 'Cash on Delivery'}
                    {orderFilter === 'failed' && 'Qikink Failures'}
                  </span>
                  <span>▾</span>
                </button>

                {filterDropdownOpen && (
                  <>
                    <div onClick={() => setFilterDropdownOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 90 }} />
                    <div className="adm-glass-card" style={{ position: 'absolute', top: 'calc(100% + 6px)', right: 0, width: 220, padding: 6, zIndex: 95, display: 'grid', gap: 2 }}>
                      {[
                        { id: 'all', label: 'All Orders' },
                        { id: 'success', label: 'Sent to Qikink' },
                        { id: 'online', label: 'Prepaid Only' },
                        { id: 'cod', label: 'Cash on Delivery' },
                        { id: 'failed', label: 'Qikink Failures' }
                      ].map(opt => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => { setOrderFilter(opt.id); setFilterDropdownOpen(false); }}
                          style={{
                            padding: '8px 12px',
                            borderRadius: 8,
                            border: 0,
                            background: orderFilter === opt.id ? '#f1f5f9' : 'transparent',
                            color: orderFilter === opt.id ? '#0f172a' : '#475569',
                            fontWeight: orderFilter === opt.id ? 700 : 500,
                            fontSize: '0.85rem',
                            textAlign: 'left',
                            cursor: 'pointer'
                          }}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <button className="adm-tab-pill" onClick={exportCSV}>
                <IconDownload /> Export CSV
              </button>
            </div>
          </div>

          <div className="adm-glass-card" style={{ overflow: 'visible' }}>
            <div className="adm-table-wrap">
              <table className="adm-table" style={{ width: '100%', minWidth: 1200 }}>
                <thead>
                  <tr>
                    <th style={{ whiteSpace: 'nowrap' }}>Order</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Customer</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Total</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Payment</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Qikink Status / Tracking</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Status</th>
                    <th style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map(o => (
                    <tr key={o.id}>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: 800, color: '#0f172a' }}>{o.number}</div>
                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                          {o.created_at ? new Date(o.created_at).toLocaleDateString() : 'Recent'}
                        </div>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: 600 }}>{o.name}</div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{o.phone} · {o.email}</div>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}><b style={{ color: '#0f172a' }}>{inr(o.total)}</b></td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                          <span className="adm-badge" style={{ background: o.payment_mode === 'online' ? '#eff6ff' : '#fef3c7', color: o.payment_mode === 'online' ? '#1d4ed8' : '#b45309' }}>
                            {o.payment_mode}
                          </span>
                          <span className="adm-badge" style={{ background: o.payment_status === 'paid' ? '#f0fdf4' : '#f1f5f9', color: o.payment_status === 'paid' ? '#15803d' : '#64748b' }}>
                            {o.payment_status}
                          </span>
                        </div>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: o.qikink_status?.startsWith('failed') ? '#dc2626' : '#16a34a', fontWeight: 700, fontSize: '0.84rem' }} title={o.qikink_status}>
                          {o.qikink_status?.startsWith('failed') ? 'Failed - Send Again' : (o.qikink_status || '-')}
                        </div>
                        {o.tracking_url && (
                          <a href={o.tracking_url} target="_blank" rel="noreferrer" style={{ display: 'block', fontSize: '0.78rem', color: '#2563eb', marginTop: 2, textDecoration: 'none' }}>
                            Track Courier ↗
                          </a>
                        )}
                      </td>
                      <td style={{ position: 'relative', whiteSpace: 'nowrap' }}>
                        <button
                          type="button"
                          className="adm-tab-pill"
                          onClick={(e) => {
                            if (statusDropdownOrderId === o.id) {
                              setStatusDropdownOrderId(null);
                              setStatusDropdownRect(null);
                            } else {
                              const rect = e.currentTarget.getBoundingClientRect();
                              setStatusDropdownRect(rect);
                              setStatusDropdownOrderId(o.id);
                            }
                          }}
                          style={{ padding: '7px 14px', fontSize: '0.84rem', fontWeight: 700, borderRadius: 10, background: '#f8fafc', border: '1px solid #cbd5e1', color: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'space-between', minWidth: '130px', cursor: 'pointer' }}
                        >
                          <span style={{ textTransform: 'capitalize' }}>{o.status}</span>
                          <span>▾</span>
                        </button>
                        {statusDropdownOrderId === o.id && statusDropdownRect && (() => {
                          const dropdownHeight = 220;
                          const spaceBelow = window.innerHeight - statusDropdownRect.bottom;
                          const openUpwards = spaceBelow < dropdownHeight && statusDropdownRect.top > dropdownHeight;
                          const topPos = openUpwards ? statusDropdownRect.top - dropdownHeight - 4 : statusDropdownRect.bottom + 4;
                          return createPortal(
                            <>
                              <div onClick={() => { setStatusDropdownOrderId(null); setStatusDropdownRect(null); }} style={{ position: 'fixed', inset: 0, zIndex: 99999 }} />
                              <div className="adm-glass-card" style={{ position: 'fixed', top: topPos, left: statusDropdownRect.left, width: '150px', maxHeight: dropdownHeight, overflowY: 'auto', padding: 4, zIndex: 100000, display: 'grid', gap: 2, background: '#fff', boxShadow: '0 10px 25px rgba(0,0,0,0.15)' }}>
                                {['placed', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => (
                                  <button
                                    key={s}
                                    type="button"
                                    onClick={async () => {
                                      setStatusDropdownOrderId(null);
                                      setStatusDropdownRect(null);
                                      await api('/api/admin/orders', 'PATCH', { id: o.id, status: s });
                                      load();
                                    }}
                                    style={{ padding: '8px 12px', border: 0, background: o.status === s ? '#f1f5f9' : 'transparent', textAlign: 'left', borderRadius: 8, fontWeight: o.status === s ? 800 : 600, fontSize: '0.84rem', color: o.status === s ? '#0f172a' : '#334155', cursor: 'pointer', textTransform: 'capitalize' }}
                                  >
                                    {s}
                                  </button>
                                ))}
                              </div>
                            </>,
                            document.body
                          );
                        })()}
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end', alignItems: 'center', whiteSpace: 'nowrap' }}>
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(o)}
                            style={{ padding: '5px 8px', borderRadius: 8, fontSize: '0.74rem', fontWeight: 700, background: '#0f172a', color: '#ffffff', border: 0, cursor: 'pointer', whiteSpace: 'nowrap' }}
                          >
                            View Details
                          </button>
                          {(o.payment_mode === 'cod' || o.payment_status === 'pending') && o.payment_status !== 'paid' && (
                            <button
                              type="button"
                              onClick={async () => {
                                await api('/api/admin/orders', 'PATCH', { id: o.id, cod_paid: true });
                                load();
                              }}
                              style={{ padding: '5px 8px', borderRadius: 8, fontSize: '0.74rem', fontWeight: 700, background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', cursor: 'pointer', whiteSpace: 'nowrap' }}
                            >
                              Mark Paid
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={async (e) => {
                              e.stopPropagation();
                              if (confirm(`Are you sure you want to permanently delete order #${o.number}?`)) {
                                const res = await api('/api/admin/orders', 'DELETE', { id: o.id || o._id });
                                if (res && (res.ok || res.success)) {
                                  notify(`Order #${o.number} deleted!`);
                                  load();
                                } else {
                                  notify(res?.error || 'Failed to delete order', 'error');
                                }
                              }
                            }}
                            style={{ padding: '5px 10px', borderRadius: 8, fontSize: '0.76rem', fontWeight: 700, background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', cursor: 'pointer', whiteSpace: 'nowrap' }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!filteredOrders.length && (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '36px 20px', color: '#94a3b8' }}>
                        No orders found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCTS TAB */}
      {tab === 'products' && (
        <div style={{ display: 'grid', gap: 16 }}>
          {!edit && (
            <div className="adm-glass-card" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <button
                className="adm-tab-pill active"
                onClick={() => {
                  setE({});
                  setFormNiche('Roots');
                  setFormProductType('White Ceramic Mug');
                  setFormHighlights((PRODUCT_HIGHLIGHTS_MAP['White Ceramic Mug'] || '').split(',').map(s => s.trim()).filter(Boolean));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                + Add New Product
              </button>

              <div style={{ position: 'relative', width: 280 }}>
                <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                  <IconSearch size={15} />
                </span>
                <input
                  type="search"
                  className="adm-input-modern"
                  value={productSearch}
                  onChange={e => setProductSearch(e.target.value)}
                  placeholder="Search products..."
                  style={{ paddingLeft: 38, fontSize: '0.88rem', padding: '9px 12px 9px 38px' }}
                />
              </div>
            </div>
          )}

          {edit && (
            <form className="adm-glass-card" style={{ padding: 26 }} onSubmit={save} encType="multipart/form-data">
              <input type="hidden" name="id" defaultValue={edit._id || edit.id || ''} />

              <h3 style={{ margin: '0 0 16px', fontSize: '1.25rem', fontWeight: 800 }}>
                {edit.id || edit._id ? 'Edit Product' : 'Add New Product'}
              </h3>

              <div style={{ display: 'grid', gap: 14 }}>
                <input className="adm-input-modern" name="title" required placeholder="Product Title" defaultValue={edit.title || edit.name || ''} />

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#475569', display: 'block', marginBottom: 4 }}>Niche</label>
                    <input type="hidden" name="niche" value={formNiche} />
                    <button
                      type="button"
                      className="adm-input-modern"
                      onClick={() => setNicheDropdownOpen(!nicheDropdownOpen)}
                      style={{ textAlign: 'left', display: 'flex', justifyContent: 'space-between', cursor: 'pointer', fontWeight: 600 }}
                    >
                      <span>{formNiche}</span>
                      <span>▾</span>
                    </button>
                    {nicheDropdownOpen && (
                      <div className="adm-glass-card" style={{ position: 'absolute', width: 220, padding: 4, zIndex: 99, marginTop: 4 }}>
                        {['Roots', 'Wealth', 'Relationships', 'Technology', 'Base Products'].map(n => (
                          <div
                            key={n}
                            onClick={() => { setFormNiche(n); setNicheDropdownOpen(false); }}
                            style={{ padding: '8px 12px', borderRadius: 8, cursor: 'pointer', fontSize: '0.88rem', background: formNiche === n ? '#f1f5f9' : 'transparent', fontWeight: formNiche === n ? 700 : 500 }}
                          >
                            {n}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#475569', display: 'block', marginBottom: 4 }}>Product Type</label>
                    <input type="hidden" name="product_type" value={formProductType} />
                    <button
                      type="button"
                      className="adm-input-modern"
                      onClick={() => setProductTypeDropdownOpen(!productTypeDropdownOpen)}
                      style={{ textAlign: 'left', display: 'flex', justifyContent: 'space-between', cursor: 'pointer', fontWeight: 600 }}
                    >
                      <span>{formProductType}</span>
                      <span>▾</span>
                    </button>
                    {productTypeDropdownOpen && (
                      <div className="adm-glass-card" style={{ position: 'absolute', width: 240, padding: 4, zIndex: 99, marginTop: 4 }}>
                        {['White Ceramic Mug', 'Black Ceramic Mug', 'White Enamel Mug', 'Stainless Steel Bottle', 'Aluminium Sipper Bottle'].map(pt => (
                          <div
                            key={pt}
                            onClick={() => {
                              setFormProductType(pt);
                              const defaultStr = PRODUCT_HIGHLIGHTS_MAP[pt] || '';
                              setFormHighlights(defaultStr ? defaultStr.split(',').map(s => s.trim()).filter(Boolean) : []);
                              setProductTypeDropdownOpen(false);
                            }}
                            style={{ padding: '8px 12px', borderRadius: 8, cursor: 'pointer', fontSize: '0.88rem', background: formProductType === pt ? '#f1f5f9' : 'transparent', fontWeight: formProductType === pt ? 700 : 500 }}
                          >
                            {pt}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
                  <input className="adm-input-modern" name="qikink_sku" required placeholder="Qikink SKU" defaultValue={edit.qikink_sku || ''} />
                  <input className="adm-input-modern" name="printed_price" type="number" step="any" required placeholder="Printed Price ₹" defaultValue={edit.printed_price ?? ''} />
                </div>

                {/* Visibility & Customer Assignment */}
                <div style={{ background: '#f8fafc', padding: 14, borderRadius: 12, border: '1px solid #e2e8f0', display: 'grid', gap: 10 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem', fontWeight: 700, color: '#1e293b', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      name="show_in_shop_checkbox"
                      defaultChecked={edit.show_in_shop !== false}
                      onChange={e => {
                        const hiddenInput = document.getElementById('adm_show_in_shop_input');
                        if (hiddenInput) hiddenInput.value = e.target.checked ? 'true' : 'false';
                      }}
                      style={{ width: 16, height: 16, accentColor: '#243c8f' }}
                    />
                    Show in Public Shop Catalog (Visible to all users)
                  </label>
                  <input type="hidden" id="adm_show_in_shop_input" name="show_in_shop" defaultValue={edit.show_in_shop !== false ? 'true' : 'false'} />
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                    If unchecked, this product will be hidden from the main store catalog and only visible to the assigned user below.
                  </div>
                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569', display: 'block', marginBottom: 4 }}>Assign to Customer Email (Optional for Private Product)</label>
                    <input className="adm-input-modern" name="assigned_user_email" placeholder="customer@example.com" defaultValue={edit.assigned_user_email || ''} style={{ fontSize: '0.84rem' }} />
                  </div>
                </div>

                {/* Media options */}
                <div style={{ background: '#f8fafc', padding: 16, borderRadius: 12, border: '1px solid #e2e8f0', display: 'grid', gap: 12 }}>
                  <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>Images</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <input className="adm-input-modern" name="cover_image_url" placeholder="Cover Image URL" defaultValue={edit.cover_img || edit.cover_image_url || ''} />
                    <input className="adm-input-modern" type="file" name="cover_image_file" accept="image/*" />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <input className="adm-input-modern" name="design_url" placeholder="Design URL" defaultValue={edit.design_img || edit.design_url || ''} />
                    <input className="adm-input-modern" type="file" name="design_file" accept="image/*" />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <input className="adm-input-modern" name="dimensions_url" placeholder="Dimensions URL" defaultValue={edit.dimensions_img || edit.dimensions_url || ''} />
                    <input className="adm-input-modern" type="file" name="dimensions_file" accept="image/*" />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                  <button className="adm-tab-pill active" disabled={saving}>
                    {saving ? 'Saving…' : 'Save Product'}
                  </button>
                  <button type="button" className="adm-tab-pill" disabled={saving} onClick={() => setE(null)}>
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          )}

          {!edit && (() => {
            const filteredProds = prods.filter(p => !productSearch.trim() || (p.title || p.name || '').toLowerCase().includes(productSearch.trim().toLowerCase()));
            const totalPages = Math.ceil(filteredProds.length / PRODUCTS_PER_PAGE) || 1;
            const paginatedProds = filteredProds.slice((productPage - 1) * PRODUCTS_PER_PAGE, productPage * PRODUCTS_PER_PAGE);

            return (
              <div style={{ display: 'grid', gap: 16 }}>
                <div className="adm-glass-card" style={{ overflow: 'visible' }}>
                  <div className="adm-table-wrap">
                    <table className="adm-table" style={{ width: '100%', minWidth: 1100 }}>
                    <thead>
                      <tr>
                        <th style={{ width: 68 }}>Asset</th>
                        <th>Product Details</th>
                        <th>Niche &amp; Blueprint</th>
                        <th>Price</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedProds.map(p => (
                        <tr key={p._id || p.id}>
                          <td>
                            <img
                              src={getImgUrl(p.cover_img || p.cover_image_url || p.images?.[0])}
                              alt={p.title || p.name}
                              onClick={() => setPreviewImg(getImgUrl(p.cover_img || p.cover_image_url || p.images?.[0]))}
                              style={{ width: 42, height: 42, objectFit: 'cover', borderRadius: 8, cursor: 'pointer', border: '1px solid #e2e8f0' }}
                            />
                          </td>
                          <td>
                            <div style={{ fontWeight: 700, color: '#0f172a' }}>{p.title || p.name}</div>
                            <div style={{ fontSize: '0.78rem', color: '#64748b' }}>SKU: {p.qikink_sku || 'N/A'}</div>
                          </td>
                          <td>
                            <span className="adm-badge" style={{ background: '#f1f5f9', color: '#334155' }}>{p.niche || 'Roots'}</span>
                            <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: 2 }}>{p.product_type}</div>
                          </td>
                          <td><b style={{ color: '#0f172a' }}>{inr(p.printed_price ?? p.price ?? 0)}</b></td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: 6 }}>
                              <button
                                type="button"
                                onClick={() => {
                                  setE(p);
                                  setFormNiche(p.niche || 'Roots');
                                  const pt = p.product_type || 'White Ceramic Mug';
                                  setFormProductType(pt);
                                  const existingHighlights = p.specs?.Highlights || p.specs?.Features || PRODUCT_HIGHLIGHTS_MAP[pt] || '';
                                  setFormHighlights(existingHighlights ? existingHighlights.split(',').map(s => s.trim()).filter(Boolean) : []);
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                style={{ padding: '6px 12px', borderRadius: 8, fontSize: '0.8rem', fontWeight: 600, background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe', cursor: 'pointer' }}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  if (confirm('Delete this product?')) {
                                    await api('/api/admin/products', 'DELETE', { id: p._id || p.id });
                                    load();
                                  }
                                }}
                                style={{ padding: '6px 12px', borderRadius: 8, fontSize: '0.8rem', fontWeight: 600, background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', cursor: 'pointer' }}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

                {totalPages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 4px' }}>
                    <span style={{ fontSize: '0.84rem', color: '#64748b' }}>
                      Showing {(productPage - 1) * PRODUCTS_PER_PAGE + 1} - {Math.min(productPage * PRODUCTS_PER_PAGE, filteredProds.length)} of {filteredProds.length}
                    </span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="adm-tab-pill" disabled={productPage === 1} onClick={() => setProductPage(prev => Math.max(prev - 1, 1))}>
                        Prev
                      </button>
                      <button className="adm-tab-pill" disabled={productPage === totalPages} onClick={() => setProductPage(prev => Math.min(prev + 1, totalPages))}>
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* QUERIES & INQUIRIES WORKSPACE (Interactive Master-Detail Inspector) */}
      {tab === 'queries' && (
        <div style={{ display: 'grid', gap: 20 }}>
          {/* Controls Bar */}
          <div className="adm-glass-card" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {[
                { id: 'contacts', label: 'Contact Messages', count: queries.length },
                { id: 'custom', label: 'Custom Orders', count: customOrders.length },
                { id: 'reviews', label: 'Customer Reviews', count: ratingReviews.length }
              ].map(sub => (
                <button
                  key={sub.id}
                  onClick={() => { setQuerySubTab(sub.id); setActiveInspectorItem(null); }}
                  className={`adm-tab-pill ${querySubTab === sub.id ? 'active' : ''}`}
                >
                  <span>{sub.label}</span>
                  <span style={{
                    fontSize: '0.74rem',
                    background: querySubTab === sub.id ? 'rgba(255,255,255,0.25)' : '#e2e8f0',
                    color: querySubTab === sub.id ? '#fff' : '#64748b',
                    padding: '1px 6px',
                    borderRadius: 9999
                  }}>
                    {sub.count}
                  </span>
                </button>
              ))}
            </div>

            <div style={{ position: 'relative', width: 260 }}>
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                <IconSearch size={15} />
              </span>
              <input
                className="adm-input-modern"
                value={querySearch}
                onChange={e => setQuerySearch(e.target.value)}
                placeholder="Search by name or email..."
                style={{ paddingLeft: 38, fontSize: '0.86rem', padding: '9px 12px 9px 38px' }}
              />
            </div>
          </div>

          {/* Interactive Inbox View */}
          <div className="adm-glass-card" style={{ overflow: 'visible' }}>
            <div className="adm-table-wrap">
              <table className="adm-table" style={{ width: '100%', minWidth: 1050 }}>
              <thead>
                <tr>
                  <th style={{ width: 40 }}>#</th>
                  <th>Customer</th>
                  <th>Message</th>
                  <th>Timestamp</th>
                  <th style={{ textAlign: 'right' }}>Inspect</th>
                </tr>
              </thead>
              <tbody>
                {currentQueryData().map((item, idx) => {
                  const name = item.name || item.user || item.customer_name || 'Anonymous';
                  const email = item.email || 'No email';
                  const snippet = item.user_feedback || item.feedback || item.msg_note || item.message || item.query || item.notes || item.comment || item.review || 'No content message provided';
                  const date = item.created_at ? new Date(item.created_at).toLocaleDateString() : 'Recent';

                  return (
                    <tr
                      key={item.id || item._id || idx}
                      onClick={() => setActiveInspectorItem(item)}
                      style={{
                        cursor: 'pointer',
                        background: activeInspectorItem === item ? 'rgba(37, 99, 235, 0.05)' : 'transparent'
                      }}
                    >
                      <td style={{ color: '#94a3b8', fontWeight: 600 }}>{idx + 1}</td>
                      <td>
                        <div style={{ fontWeight: 800, color: '#0f172a' }}>{name}</div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{email} {item.phone ? `· ${item.phone}` : ''}</div>
                      </td>
                      <td>
                        <div style={{ maxWidth: 460, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: '#334155' }}>
                          {querySubTab === 'reviews' && (
                            <span style={{ color: '#f59e0b', marginRight: 6 }}>{'★'.repeat(Number(item.rating || 5))}</span>
                          )}
                          {snippet}
                        </div>
                      </td>
                      <td style={{ fontSize: '0.82rem', color: '#64748b', whiteSpace: 'nowrap' }}>{date}</td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end', alignItems: 'center' }}>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setActiveInspectorItem(item); }}
                            style={{
                              padding: '6px 14px',
                              borderRadius: 10,
                              background: '#0f172a',
                              color: '#fff',
                              fontSize: '0.8rem',
                              fontWeight: 700,
                              border: 0,
                              cursor: 'pointer'
                            }}
                          >
                            View Details ↗
                          </button>
                          <button
                            type="button"
                            onClick={async (e) => {
                              e.stopPropagation();
                              const id = item._id || item.id;
                              const endpoint = querySubTab === 'custom' ? '/api/custom-orders' : (querySubTab === 'reviews' ? '/api/rating-reviews' : '/api/queries');
                              if (confirm(`Are you sure you want to delete this record?`)) {
                                const res = await api(endpoint, 'DELETE', { id });
                                if (res && (res.ok || res.success)) {
                                  notify('Deleted successfully!');
                                  if (activeInspectorItem === item) setActiveInspectorItem(null);
                                  load();
                                } else {
                                  notify(res?.error || 'Failed to delete', 'error');
                                }
                              }
                            }}
                            style={{
                              padding: '6px 10px',
                              borderRadius: 10,
                              background: '#fef2f2',
                              color: '#dc2626',
                              fontSize: '0.78rem',
                              fontWeight: 700,
                              border: '1px solid #fecaca',
                              cursor: 'pointer'
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {!currentQueryData().length && (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '48px 20px', color: '#94a3b8' }}>
                      No entries found for this category.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

          {/* Interactive Slide-Over Inspector Drawer */}
          {activeInspectorItem && (
            <div
              style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(15, 23, 42, 0.4)',
                backdropFilter: 'blur(4px)',
                zIndex: 9999,
                display: 'flex',
                justifyContent: 'flex-end'
              }}
              onClick={() => setActiveInspectorItem(null)}
            >
              <div
                style={{
                  width: '100%',
                  maxWidth: 520,
                  height: '100%',
                  background: '#ffffff',
                  boxShadow: '-8px 0 32px rgba(0, 0, 0, 0.15)',
                  padding: 28,
                  boxSizing: 'border-box',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 20,
                  animation: 'slideInRight 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
                }}
                onClick={e => e.stopPropagation()}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: 16 }}>
                  <div>
                    <span className="adm-badge" style={{ background: '#eff6ff', color: '#2563eb' }}>
                      {querySubTab.toUpperCase()}
                    </span>
                    <h3 style={{ margin: '6px 0 0', fontSize: '1.25rem', fontWeight: 800 }}>Message Details</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveInspectorItem(null)}
                    style={{ background: '#f1f5f9', border: 0, width: 34, height: 34, borderRadius: '50%', cursor: 'pointer', fontWeight: 700 }}
                  >
                    ✕
                  </button>
                </div>

                <div style={{ display: 'grid', gap: 14 }}>
                  {querySubTab === 'reviews' && activeInspectorItem.rating && (
                    <div style={{ background: '#fef3c7', padding: '14px 18px', borderRadius: 14, border: '1px solid #fde68a', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#92400e', textTransform: 'uppercase' }}>Customer Rating</div>
                        <div style={{ fontSize: '1.3rem', color: '#f59e0b', marginTop: 2 }}>
                          {'★'.repeat(Number(activeInspectorItem.rating))}{'☆'.repeat(5 - Number(activeInspectorItem.rating))}
                        </div>
                      </div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#92400e' }}>
                        {activeInspectorItem.rating} / 5
                      </div>
                    </div>
                  )}

                  {querySubTab === 'reviews' && (
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center', background: '#f8fafc', padding: 14, borderRadius: 12, border: '1px solid #e2e8f0' }}>
                      <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#475569', flex: 1 }}>
                        Status: <b style={{ color: activeInspectorItem.approved !== false ? '#16a34a' : '#dc2626' }}>{activeInspectorItem.approved !== false ? 'Approved (Published)' : 'Disapproved (Hidden)'}</b>
                      </span>
                      <button
                        type="button"
                        onClick={async () => {
                          const newStatus = activeInspectorItem.approved === false ? true : false;
                          await api('/api/rating-reviews', 'PATCH', { id: activeInspectorItem._id || activeInspectorItem.id, approved: newStatus });
                          setActiveInspectorItem({...activeInspectorItem, approved: newStatus});
                          load();
                        }}
                        style={{ padding: '6px 14px', borderRadius: 8, fontSize: '0.8rem', fontWeight: 800, background: activeInspectorItem.approved === false ? '#16a34a' : '#dc2626', color: '#fff', border: 0, cursor: 'pointer' }}
                      >
                        {activeInspectorItem.approved === false ? 'Approve' : 'Disapprove'}
                      </button>
                    </div>
                  )}

                  {activeInspectorItem.product_slug && (
                    <div>
                      <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Reviewed Product</label>
                      <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#2563eb', marginTop: 2 }}>
                        {activeInspectorItem.product_slug}
                      </div>
                    </div>
                  )}

                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Customer Name</label>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
                      {activeInspectorItem.name || activeInspectorItem.user || 'Not specified'}
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div>
                      <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Email</label>
                      <div style={{ fontSize: '0.9rem', color: '#0f172a', wordBreak: 'break-all' }}>{activeInspectorItem.email || 'None'}</div>
                    </div>
                    <div>
                      <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Phone</label>
                      <div style={{ fontSize: '0.9rem', color: '#0f172a' }}>{activeInspectorItem.phone || 'None'}</div>
                    </div>
                  </div>

                  {activeInspectorItem.image && (
                    <div>
                      <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: 6, display: 'block' }}>
                        Customer Design
                      </label>
                      <img
                        src={getImgUrl(activeInspectorItem.image)}
                        alt="Artwork Preview"
                        onClick={() => setPreviewImg(getImgUrl(activeInspectorItem.image))}
                        style={{ width: '100%', maxHeight: 220, objectFit: 'contain', background: '#f8fafc', borderRadius: 12, border: '1px solid #e2e8f0', cursor: 'pointer' }}
                      />
                    </div>
                  )}

                  {activeInspectorItem.photos && Array.isArray(activeInspectorItem.photos) && activeInspectorItem.photos.filter(p => Boolean(getImgUrl(p))).length > 0 && (
                    <div>
                      <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: 6, display: 'block' }}>
                        Review Photos ({activeInspectorItem.photos.filter(p => Boolean(getImgUrl(p))).length})
                      </label>
                      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        {activeInspectorItem.photos.map((p, idx) => {
                          const resolvedUrl = getImgUrl(p);
                          if (!resolvedUrl) return null;
                          return (
                            <img
                              key={idx}
                              src={resolvedUrl}
                              alt=""
                              onError={(e) => { e.currentTarget.style.display = 'none'; }}
                              onClick={() => setPreviewImg(resolvedUrl)}
                              style={{ width: 70, height: 70, objectFit: 'cover', borderRadius: 10, border: '1px solid #e2e8f0', cursor: 'pointer' }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {querySubTab === 'custom' && (
                    <div style={{display: 'grid', gap: 14, background: '#f8fafc', padding: 16, borderRadius: 14, border: '1px solid #e2e8f0'}}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <label style={{fontSize: '0.78rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', margin: 0, display: 'flex', alignItems: 'center', gap: 8}}>
                          Design Previews
                          {uploadingProofIndex === 'multi' && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#2563eb', fontSize: '0.75rem', fontWeight: 700 }}>
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ animation: 'spin 1s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></svg>
                              Uploading Multiple...
                            </span>
                          )}
                        </label>
                        <label className="adm-tab-pill active" style={{ cursor: uploadingProofIndex !== null ? 'not-allowed' : 'pointer', margin: 0, padding: '6px 12px', fontSize: '0.78rem', fontWeight: 800, opacity: uploadingProofIndex !== null ? 0.7 : 1 }}>
                          {uploadingProofIndex === 'multi' ? 'Uploading...' : 'Upload Multiple Images'}
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            disabled={uploadingProofIndex !== null}
                            style={{ display: 'none' }}
                            onChange={async (e) => {
                              const files = Array.from(e.target.files || []);
                              if (!files.length) return;
                              setUploadingProofIndex('multi');
                              const next = [...adminProofs];
                              let slot = next.findIndex(p => !p);
                              if (slot === -1) slot = 0;

                              for (const file of files) {
                                if (slot > 3) break;
                                const fd = new FormData();
                                fd.append('file', file);
                                fd.append('folder', '/admin-proofs');
                                try {
                                  const res = await fetch('/api/imagekit/upload', { method: 'POST', body: fd });
                                  const data = await res.json();
                                  if (data.success && data.url) {
                                    next[slot] = data.url;
                                    slot++;
                                  }
                                } catch (err) {
                                  console.error('Multi-upload error:', err);
                                }
                              }
                              setAdminProofs(next);
                              setUploadingProofIndex(null);
                              notify('Successfully uploaded and populated proof images!');
                            }}
                          />
                        </label>
                      </div>
                      {[0, 1, 2, 3].map(i => (
                        <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <input
                            className="adm-input-modern"
                            value={adminProofs[i] || ''}
                            onChange={e => {
                              const next = [...adminProofs];
                              next[i] = e.target.value;
                              setAdminProofs(next);
                            }}
                            placeholder={`Proof Image URL #${i + 1} (or upload)`}
                            style={{ fontSize: '0.84rem', flex: 1 }}
                          />
                          <label className="adm-tab-pill" style={{ cursor: uploadingProofIndex !== null ? 'not-allowed' : 'pointer', whiteSpace: 'nowrap', background: '#e2e8f0', color: '#0f172a', margin: 0, padding: '7px 10px', fontSize: '0.76rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4, opacity: uploadingProofIndex !== null ? 0.7 : 1 }}>
                            {uploadingProofIndex === i ? (
                              <>
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ animation: 'spin 1s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></svg>
                                Uploading...
                              </>
                            ) : 'Upload'}
                            <input
                              type="file"
                              accept="image/*"
                              disabled={uploadingProofIndex !== null}
                              style={{ display: 'none' }}
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                setUploadingProofIndex(i);
                                const fd = new FormData();
                                fd.append('file', file);
                                fd.append('folder', '/admin-proofs');
                                try {
                                  const res = await fetch('/api/imagekit/upload', { method: 'POST', body: fd });
                                  const data = await res.json();
                                  if (data.success && data.url) {
                                    const next = [...adminProofs];
                                    next[i] = data.url;
                                    setAdminProofs(next);
                                    notify(`Proof image #${i + 1} uploaded successfully!`);
                                  } else {
                                    notify(data.error || 'Upload failed', 'error');
                                  }
                                } catch (err) {
                                  notify('Upload error: ' + err.message, 'error');
                                } finally {
                                  setUploadingProofIndex(null);
                                }
                              }}
                            />
                          </label>
                        </div>
                      ))}
                      <button
                        type="button"
                        disabled={sendingProofs}
                        onClick={async () => {
                          setSendingProofs(true);
                          try {
                            const validProofs = adminProofs.filter(Boolean);
                            const res = await api('/api/custom-orders', 'PATCH', {
                              orderId: activeInspectorItem._id || activeInspectorItem.id,
                              status: 'proof_sent',
                              proof_images: validProofs
                            });
                            if (res.success) {
                              notify('Design proofs sent to customer email successfully!');
                              setActiveInspectorItem({ ...activeInspectorItem, status: 'proof_sent', proof_images: validProofs });
                              load();
                            } else {
                              notify(res.error || 'Failed to send proofs', 'error');
                            }
                          } catch (err) {
                            notify('Error: ' + err.message, 'error');
                          } finally {
                            setSendingProofs(false);
                          }
                        }}
                        className="adm-tab-pill active"
                        style={{textAlign: 'center', justifyContent: 'center', padding: '10px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6, opacity: sendingProofs ? 0.7 : 1, cursor: sendingProofs ? 'not-allowed' : 'pointer'}}
                      >
                        {sendingProofs ? (
                          <>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ animation: 'spin 1s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></svg>
                            Sending Proofs to Customer...
                          </>
                        ) : (
                          'Send Proofs to Customer'
                        )}
                      </button>
                    </div>
                  )}

                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                      {querySubTab === 'custom' ? (activeInspectorItem.user_feedback ? 'Customer Revision Feedback & Instructions' : 'Customer Note / Instructions') : querySubTab === 'reviews' ? 'Review Message' : 'Detailed Message'}
                    </label>
                    <div style={{ marginTop: 6, padding: 16, background: '#f8fafc', borderRadius: 12, border: '1px solid #e2e8f0', lineHeight: 1.6, fontSize: '0.92rem', color: '#334155', display: 'grid', gap: 10 }}>
                      {activeInspectorItem.msg_note && (
                        <div><b>Initial Note:</b> {activeInspectorItem.msg_note}</div>
                      )}
                      {activeInspectorItem.user_feedback && (
                        <div style={{ color: '#dc2626' }}><b>Revision Feedback:</b> {activeInspectorItem.user_feedback}</div>
                      )}
                      {!activeInspectorItem.msg_note && !activeInspectorItem.user_feedback && (
                        <div>{activeInspectorItem.message || activeInspectorItem.notes || activeInspectorItem.comment || activeInspectorItem.details || 'No additional note provided.'}</div>
                      )}
                    </div>
                  </div>

                  {querySubTab === 'custom' && (
                    <div style={{ background: '#f0fdf4', padding: 16, borderRadius: 14, border: '1px solid #bbf7d0', display: 'grid', gap: 10 }}>
                      <div style={{ fontWeight: 800, color: '#166534', fontSize: '0.92rem' }}>
                        ✨ Convert to Private Custom Product
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#15803d' }}>
                        Create a private product assigned to this customer so they can buy it directly via standard checkout.
                      </div>
                      {activeInspectorItem.linked_product_id || activeInspectorItem.status === 'ready_to_buy' ? (
                        <div style={{ padding: '10px 14px', background: '#dcfce7', borderRadius: 8, fontSize: '0.84rem', fontWeight: 700, color: '#15803d' }}>
                          ✓ Private Product Created &amp; Linked! Customer status is Ready to Buy.
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={convertingCustomProduct}
                          onClick={async () => {
                            setConvertingCustomProduct(true);
                            try {
                              const previewImg = activeInspectorItem.selected_preview || activeInspectorItem.proof_images?.[0] || activeInspectorItem.design_img_url;
                              const pType = activeInspectorItem.product_type || 'White Ceramic Mug';
                              const defaultSku = {
                                'White Ceramic Mug': 'UMCM-Wh-11oz',
                                'Black Ceramic Mug': 'BMCM-Bk-11oz',
                                'White Enamel Mug': 'WEM-Wh-11oz',
                                'Aluminium Sipper Bottle': 'ALSB-750',
                                'Stainless Steel Bottle': 'STSB-750',
                                'Steel Bottle': 'STSB-750'
                              }[pType] || 'UMCM-Wh-11oz';

                              const title = `Custom ${pType} - ${activeInspectorItem.name || 'Customer'}`;
                              const fd = new FormData();
                              fd.append('title', title);
                              fd.append('product_type', pType);
                              fd.append('printed_price', String(activeInspectorItem.quoted_price || 299));
                              fd.append('qikink_sku', defaultSku);
                              fd.append('cover_image_url', previewImg);
                              fd.append('design_url', activeInspectorItem.design_img_url || previewImg);
                              fd.append('assigned_user_email', activeInspectorItem.email || '');
                              fd.append('custom_order_id', activeInspectorItem._id || activeInspectorItem.id);
                              fd.append('show_in_shop', 'false');

                              const prodRes = await fetch('/api/admin/products', { method: 'POST', body: fd });
                              const prodData = await prodRes.json();
                              const pId = prodData._id;
                              if (pId) {
                                const patchRes = await api('/api/custom-orders', 'PATCH', {
                                  orderId: activeInspectorItem._id || activeInspectorItem.id,
                                  status: 'ready_to_buy',
                                  linked_product_id: pId
                                });
                                if (patchRes.success) {
                                  notify('Private product created! Customer can now buy it in their Account tab.');
                                  load();
                                  setActiveInspectorItem({ ...activeInspectorItem, status: 'ready_to_buy', linked_product_id: pId });
                                }
                              } else {
                                notify(prodData.error || 'Failed to create private product', 'error');
                              }
                            } catch (err) {
                              notify('Error: ' + err.message, 'error');
                            } finally {
                              setConvertingCustomProduct(false);
                            }
                          }}
                          className="adm-tab-pill active"
                          style={{ textAlign: 'center', justifyContent: 'center', padding: '10px 16px', fontWeight: 800, background: '#166534', color: '#ffffff' }}
                        >
                          {convertingCustomProduct ? 'Creating Product...' : '⚡ Create Private Product & Enable Customer Checkout'}
                        </button>
                      )}
                    </div>
                  )}

                  {activeInspectorItem.email && (
                    <div style={{ background: '#f8fafc', padding: 16, borderRadius: 14, border: '1px solid #e2e8f0', display: 'grid', gap: 10 }}>
                      <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>
                        Reply by Email
                      </label>
                      <input
                        className="adm-input-modern"
                        value={adminReplySubject}
                        onChange={e => setAdminReplySubject(e.target.value)}
                        placeholder="Email Subject"
                        style={{ fontSize: '0.84rem' }}
                      />
                      <textarea
                        rows={3}
                        className="adm-input-modern"
                        value={adminReplyMsg}
                        onChange={e => setAdminReplyMsg(e.target.value)}
                        placeholder="Type your response to the customer here..."
                        style={{ fontSize: '0.86rem', resize: 'vertical' }}
                      />
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <input
                          className="adm-input-modern"
                          value={adminReplyImg}
                          onChange={e => setAdminReplyImg(e.target.value)}
                          placeholder="Preview Image URL (optional, or upload)"
                          style={{ fontSize: '0.84rem', flex: 1 }}
                        />
                        <label className="adm-tab-pill" style={{ cursor: 'pointer', whiteSpace: 'nowrap', background: '#e2e8f0', color: '#0f172a', margin: 0, padding: '7px 10px', fontSize: '0.76rem', fontWeight: 700 }}>
                          Upload
                          <input
                            type="file"
                            accept="image/*"
                            style={{ display: 'none' }}
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const fd = new FormData();
                              fd.append('file', file);
                              fd.append('folder', '/admin-replies');
                              try {
                                const res = await fetch('/api/imagekit/upload', { method: 'POST', body: fd });
                                const data = await res.json();
                                if (data.success && data.url) {
                                  setAdminReplyImg(data.url);
                                } else {
                                  notify(data.error || 'Upload failed', 'error');
                                }
                              } catch (err) {
                                notify('Upload error: ' + err.message, 'error');
                              }
                            }}
                          />
                        </label>
                      </div>
                      {querySubTab === 'custom' && (
                        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', fontWeight: 600, color: '#334155', cursor: 'pointer', marginTop: 4 }}>
                          <input
                            type="checkbox"
                            checked={adminReplyEnableApproval}
                            onChange={e => setAdminReplyEnableApproval(e.target.checked)}
                            style={{ width: 16, height: 16, accentColor: '#243c8f' }}
                          />
                          Re-enable customer approval (Set status to Proof Ready)
                        </label>
                      )}
                      <button
                        type="button"
                        disabled={replying}
                        onClick={async () => {
                          if (!activeInspectorItem.email) {
                            notify('No customer email available.', 'error');
                            return;
                          }
                          if (!adminReplyMsg.trim()) {
                            notify('Please enter a reply message.', 'error');
                            return;
                          }
                          setReplying(true);
                          const payload = {
                            email: activeInspectorItem.email,
                            name: activeInspectorItem.name || activeInspectorItem.user || 'Valued Customer',
                            subject: adminReplySubject,
                            message: adminReplyMsg,
                            imageUrl: adminReplyImg
                          };
                          if (querySubTab === 'custom' && adminReplyEnableApproval && activeInspectorItem._id) {
                            payload.orderId = activeInspectorItem._id;
                            payload.updateStatus = 'proof_sent';
                          }
                          try {
                            const res = await api('/api/admin/reply', 'POST', payload);
                            if (res.success) {
                              notify('Email reply sent successfully to customer!');
                              setAdminReplyMsg('');
                              setAdminReplyImg('');
                              setAdminReplyEnableApproval(false);
                              if (querySubTab === 'custom' && adminReplyEnableApproval) {
                                const updated = await api('/api/custom-orders');
                                setCustomOrders(updated || []);
                                const refreshed = (updated || []).find(o => o._id === activeInspectorItem._id);
                                if (refreshed) setActiveInspectorItem(refreshed);
                              }
                            } else {
                              notify(res.error || 'Failed to send email reply', 'error');
                            }
                          } catch (err) {
                            notify('Failed to send: ' + err.message, 'error');
                          } finally {
                            setReplying(false);
                          }
                        }}
                        className="adm-tab-pill active"
                        style={{ textAlign: 'center', justifyContent: 'center', padding: '10px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6, opacity: replying ? 0.7 : 1, cursor: replying ? 'not-allowed' : 'pointer' }}
                      >
                        {replying ? (
                          <>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ animation: 'spin 1s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></svg>
                            Sending Email...
                          </>
                        ) : (
                          <>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                            Send Email to Customer
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                <div style={{ marginTop: 'auto', display: 'flex', gap: 10, paddingTop: 16, borderTop: '1px solid #e2e8f0', justifyContent: 'space-between', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="adm-tab-pill"
                    onClick={() => {
                      navigator.clipboard.writeText(JSON.stringify(activeInspectorItem, null, 2));
                      notify('Details copied to clipboard!');
                    }}
                  >
                    Copy JSON
                  </button>
                  <button
                    type="button"
                    style={{ padding: '8px 14px', borderRadius: 99, background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer' }}
                    onClick={async () => {
                      const id = activeInspectorItem._id || activeInspectorItem.id;
                      const endpoint = querySubTab === 'custom' ? '/api/custom-orders' : (querySubTab === 'reviews' ? '/api/rating-reviews' : '/api/queries');
                      if (confirm(`Are you sure you want to permanently delete this record?`)) {
                        const res = await api(endpoint, 'DELETE', { id });
                        if (res && (res.ok || res.success)) {
                          notify('Deleted successfully!');
                          setActiveInspectorItem(null);
                          load();
                        } else {
                          notify(res?.error || 'Failed to delete', 'error');
                        }
                      }
                    }}
                  >
                    Delete Record
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* GLOBAL SETTINGS TAB */}
      {tab === 'globalConfigs' && (
        <div className="adm-glass-card" style={{ padding: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>Global Settings</h3>
              <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#64748b' }}>
                Fees, sale banner and discounts.
              </p>
            </div>
            {!editingGlobal && (
              <button type="button" className="adm-tab-pill active" onClick={() => { setSavedGlobalConfig(globalConfig); setEditingGlobal(true); }}>
                Edit Settings
              </button>
            )}
          </div>

          {!editingGlobal ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
              {[
                { label: 'Sale Campaign Headline', value: globalConfig.sale_title || 'None active' },
                { label: 'General Discount', value: `₹${globalConfig.gen_discount ?? 0}` },
                { label: 'Sale Discount', value: `₹${globalConfig.sale_discount ?? 0}` },
                { label: 'Bulk Order Discount', value: `₹${globalConfig.bulk_discount ?? 0}` },
                { label: 'Prepaid Discount / COD Fee', value: `₹${globalConfig.prepaid_discount ?? 20}` },
                { label: 'Delivery Fee Status', value: globalConfig.enable_delivery_fee ? `Enabled (₹${globalConfig.delivery_fee_amount || 30})` : 'Disabled (Free / Off)' },
                { label: 'Handling Fee Status', value: globalConfig.enable_handling_fee ? `Enabled (₹${globalConfig.handling_fee_amount || 20})` : 'Disabled (Free / Off)' },
                { label: 'Sale End Time (IST)', value: globalConfig.sale_end_time ? new Date(globalConfig.sale_end_time).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : 'Not set' },
                { label: 'Custom Print Surcharge', value: `₹${globalConfig.cstm_print_fee ?? 0}` },
                { label: 'Primary Email Provider', value: (globalConfig.email_provider || 'resend').toUpperCase() }
              ].map(item => (
                <div key={item.label} style={{ background: '#f8fafc', padding: '16px 18px', borderRadius: 14, border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>{item.label}</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', marginTop: 4 }}>{item.value}</div>
                </div>
              ))}
            </div>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSaving(true);
                try {
                  const r = await api('/api/admin/global-configs', 'POST', globalConfig);
                  if (r && r.ok) {
                    setSavedGlobalConfig(r.config || globalConfig);
                    setEditingGlobal(false);
                  } else {
                    notify(r?.error || 'Failed to update Global Settings', 'error');
                  }
                } finally {
                  setSaving(false);
                }
              }}
              style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}
            >
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block', marginBottom: 4 }}>Sale Title</label>
                <input className="adm-input-modern" required value={globalConfig.sale_title || ''} onChange={e => setGlobalConfig({ ...globalConfig, sale_title: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block', marginBottom: 4 }}>Checkout Page Visits</label>
                <input className="adm-input-modern" type="number" min="0" value={globalConfig.checkout_visits ?? ''} onChange={e => setGlobalConfig({ ...globalConfig, checkout_visits: e.target.value === '' ? '' : Number(e.target.value) })} />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block', marginBottom: 4 }}>General Discount (₹)</label>
                <input className="adm-input-modern" type="number" step="any" value={globalConfig.gen_discount ?? ''} onChange={e => setGlobalConfig({ ...globalConfig, gen_discount: e.target.value === '' ? '' : Number(e.target.value) })} />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block', marginBottom: 4 }}>Sale Discount (₹)</label>
                <input className="adm-input-modern" type="number" step="any" value={globalConfig.sale_discount ?? ''} onChange={e => setGlobalConfig({ ...globalConfig, sale_discount: e.target.value === '' ? '' : Number(e.target.value) })} />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block', marginBottom: 4 }}>Bulk Discount (₹)</label>
                <input className="adm-input-modern" type="number" step="any" value={globalConfig.bulk_discount ?? ''} onChange={e => setGlobalConfig({ ...globalConfig, bulk_discount: e.target.value === '' ? '' : Number(e.target.value) })} />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block', marginBottom: 4 }}>Prepaid Discount / COD Fee (₹)</label>
                <input className="adm-input-modern" type="number" step="any" value={globalConfig.prepaid_discount ?? ''} onChange={e => setGlobalConfig({ ...globalConfig, prepaid_discount: e.target.value === '' ? '' : Number(e.target.value) })} />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block', marginBottom: 4 }}>Custom Print Fee (₹)</label>
                <input className="adm-input-modern" type="number" step="any" value={globalConfig.cstm_print_fee ?? ''} onChange={e => setGlobalConfig({ ...globalConfig, cstm_print_fee: e.target.value === '' ? '' : Number(e.target.value) })} />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block', marginBottom: 4 }}>Enable Delivery Fee</label>
                <select className="adm-input-modern" value={globalConfig.enable_delivery_fee ? 'true' : 'false'} onChange={e => setGlobalConfig({ ...globalConfig, enable_delivery_fee: e.target.value === 'true' })}>
                  <option value="false">Disabled (Free / Off)</option>
                  <option value="true">Enabled (Paid)</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block', marginBottom: 4 }}>Delivery Fee Amount (₹)</label>
                <input className="adm-input-modern" type="number" step="any" value={globalConfig.delivery_fee_amount ?? 30} onChange={e => setGlobalConfig({ ...globalConfig, delivery_fee_amount: e.target.value === '' ? '' : Number(e.target.value) })} />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block', marginBottom: 4 }}>Enable Handling Fee</label>
                <select className="adm-input-modern" value={globalConfig.enable_handling_fee ? 'true' : 'false'} onChange={e => setGlobalConfig({ ...globalConfig, enable_handling_fee: e.target.value === 'true' })}>
                  <option value="false">Disabled (Free / Off)</option>
                  <option value="true">Enabled (Paid)</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block', marginBottom: 4 }}>Handling Fee Amount (₹)</label>
                <input className="adm-input-modern" type="number" step="any" value={globalConfig.handling_fee_amount ?? 20} onChange={e => setGlobalConfig({ ...globalConfig, handling_fee_amount: e.target.value === '' ? '' : Number(e.target.value) })} />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block', marginBottom: 4 }}>Primary Email Provider</label>
                <select className="adm-input-modern" value={globalConfig.email_provider || 'resend'} onChange={e => setGlobalConfig({ ...globalConfig, email_provider: e.target.value })}>
                  <option value="resend">Resend (Default)</option>
                  <option value="nodemailer">Nodemailer (SMTP / Gmail)</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block', marginBottom: 4 }}>Sale End Date & Time (IST)</label>
                <input className="adm-input-modern" type="datetime-local" value={globalConfig.sale_end_time || ''} onChange={e => setGlobalConfig({ ...globalConfig, sale_end_time: e.target.value })} />
              </div>

              <div style={{ gridColumn: '1 / -1', marginTop: 10, display: 'flex', gap: 10 }}>
                <button disabled={saving} className="adm-tab-pill active">
                  {saving ? 'Saving…' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  className="adm-tab-pill"
                  onClick={() => {
                    if (savedGlobalConfig) setGlobalConfig(savedGlobalConfig);
                    setEditingGlobal(false);
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* BULK UPDATE ORIGINAL PRICE BY PRODUCT TYPE */}
          <div style={{ marginTop: 24, background: '#fff', borderRadius: 20, padding: 24, border: '1px solid #e2e8f0', boxShadow: '0 4px 16px rgba(0,0,0,0.03)' }}>
            <h3 style={{ margin: '0 0 6px 0', fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>Bulk Update Original Price by Product Type</h3>
            <p style={{ margin: '0 0 16px 0', fontSize: '0.84rem', color: '#64748b' }}>
              Change original price for all products under a specific product type. Strike price will automatically update based on global discount (₹{(globalConfig.gen_discount || 0) + (globalConfig.sale_discount || 0)}).
            </p>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!bulkPrice || Number(bulkPrice) <= 0) {
                  notify('Please enter a valid original price', 'error');
                  return;
                }
                setUpdatingTypePrice(true);
                try {
                  const res = await api('/api/admin/products/update-type-prices', 'POST', {
                    product_type: bulkType,
                    new_original_price: Number(bulkPrice)
                  });
                  if (res && res.success) {
                    notify(`Successfully updated ${res.modifiedCount} products of type '${bulkType}' to ₹${res.new_original_price}`, 'success');
                    setBulkPrice('');
                    const updated = await api('/api/admin/products');
                    if (Array.isArray(updated)) setP(updated);
                  } else {
                    notify(res?.error || 'Failed to update prices', 'error');
                  }
                } catch (err) {
                  notify(err.message || 'Error updating prices', 'error');
                } finally {
                  setUpdatingTypePrice(false);
                }
              }}
              style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'flex-end' }}
            >
              <div style={{ flex: '1 1 220px' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block', marginBottom: 4 }}>Select Product Type</label>
                <select
                  className="adm-input-modern"
                  value={bulkType}
                  onChange={(e) => setBulkType(e.target.value)}
                >
                  <option value="White Ceramic Mug">White Ceramic Mug</option>
                  <option value="Black Ceramic Mug">Black Ceramic Mug</option>
                  <option value="White Enamel Mug">White Enamel Mug</option>
                  <option value="Aluminium Sipper Bottle">Aluminium Sipper Bottle</option>
                  <option value="Steel Bottle">Steel Bottle</option>
                  <option value="Stainless Steel Bottle">Stainless Steel Bottle</option>
                </select>
              </div>
              <div style={{ flex: '1 1 160px' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block', marginBottom: 4 }}>New Original Price (₹)</label>
                <input
                  className="adm-input-modern"
                  type="number"
                  step="any"
                  placeholder="e.g. 299"
                  required
                  value={bulkPrice}
                  onChange={(e) => setBulkPrice(e.target.value)}
                />
              </div>
              <button
                type="submit"
                disabled={updatingTypePrice}
                className="adm-tab-pill active"
                style={{ height: 42 }}
              >
                {updatingTypePrice ? 'Updating All...' : 'Apply Price to All'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* USERS MANAGEMENT TAB */}
      {tab === 'users' && (
        <div style={{ display: 'grid', gap: 24, gridTemplateColumns: 'minmax(0, 1fr)' }}>
          {/* Quick Metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            <div style={{ background: 'linear-gradient(135deg, #4f46e5, #4338ca)', padding: '20px 22px', borderRadius: 18, color: '#fff' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', opacity: 0.85 }}>Total Users</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, marginTop: 4 }}>{registeredUsers.length}</div>
              <div style={{ fontSize: '0.78rem', opacity: 0.8, marginTop: 4 }}>Registered Accounts</div>
            </div>
            <div style={{ background: 'linear-gradient(135deg, #10b981, #059669)', padding: '20px 22px', borderRadius: 18, color: '#fff' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', opacity: 0.85 }}>Verified Users</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, marginTop: 4 }}>{registeredUsers.filter(u => u.email_verified).length}</div>
              <div style={{ fontSize: '0.78rem', opacity: 0.8, marginTop: 4 }}>Email OTP Verified</div>
            </div>
            <div style={{ background: 'linear-gradient(135deg, #0284c7, #0369a1)', padding: '20px 22px', borderRadius: 18, color: '#fff' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', opacity: 0.85 }}>Active Buyers</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, marginTop: 4 }}>{registeredUsers.filter(u => u.order_count > 0).length}</div>
              <div style={{ fontSize: '0.78rem', opacity: 0.8, marginTop: 4 }}>Has Placed Orders</div>
            </div>
          </div>

          {/* Users Table Card */}
          <div className="adm-glass-card" style={{ padding: 24, overflow: 'visible' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 14 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                  Registered Users ({registeredUsers.length})
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#64748b' }}>
                  View customer profiles, purchase metrics, and send direct emails.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <div style={{ position: 'relative', width: 280 }}>
                  <input
                    type="text"
                    placeholder="Search by name or email..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="adm-input-modern"
                    style={{ width: '100%', paddingLeft: 34, fontSize: '0.86rem' }}
                  />
                  <div style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                    <IconSearch size={15} />
                  </div>
                </div>
              </div>
            </div>

            {registeredUsers.filter(u =>
              !userSearch ||
              u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
              u.email?.toLowerCase().includes(userSearch.toLowerCase())
            ).length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 20px', color: '#64748b' }}>
                No registered users found matching &quot;{userSearch}&quot;.
              </div>
            ) : (
              <div className="adm-table-wrap">
                <table className="adm-table" style={{ width: '100%', minWidth: 1100 }}>
                  <thead>
                    <tr>
                      <th style={{ whiteSpace: 'nowrap' }}>User</th>
                      <th style={{ whiteSpace: 'nowrap' }}>Email</th>
                      <th style={{ whiteSpace: 'nowrap' }}>Live Status</th>
                      <th style={{ whiteSpace: 'nowrap' }}>Active Cart</th>
                      <th style={{ whiteSpace: 'nowrap' }}>Status</th>
                      <th style={{ whiteSpace: 'nowrap' }}>Orders</th>
                      <th style={{ whiteSpace: 'nowrap' }}>Total Spent</th>
                      <th style={{ whiteSpace: 'nowrap' }}>Joined On</th>
                      <th style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registeredUsers
                      .filter(u =>
                        !userSearch ||
                        u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
                        u.email?.toLowerCase().includes(userSearch.toLowerCase())
                      )
                      .map((user) => {
                        const initial = (user.name || user.email || 'U')[0].toUpperCase();
                        const activeSessionForUser = activeSessions.find(s => s.email && user.email && s.email.toLowerCase() === user.email.toLowerCase());
                        return (
                          <tr key={user._id || user.id}>
                            <td style={{ whiteSpace: 'nowrap' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <div style={{
                                  width: 32,
                                  height: 32,
                                  borderRadius: '50%',
                                  background: '#1e293b',
                                  color: '#fff',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontWeight: 800,
                                  fontSize: '0.8rem',
                                  flexShrink: 0
                                }}>
                                  {initial}
                                </div>
                                <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.88rem' }}>{user.name}</div>
                              </div>
                            </td>
                            <td style={{ color: '#475569', fontSize: '0.85rem', whiteSpace: 'nowrap', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' }} title={user.email}>
                              {user.email}
                            </td>
                            <td style={{ whiteSpace: 'nowrap' }}>
                              {activeSessionForUser ? (
                                <span style={{ background: '#ecfdf5', color: '#059669', fontSize: '0.74rem', fontWeight: 800, padding: '4px 10px', borderRadius: 99, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
                                  Online • {activeSessionForUser.path || '/'}
                                </span>
                              ) : (
                                <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Offline</span>
                              )}
                            </td>
                            <td style={{ whiteSpace: 'nowrap' }}>
                              {user.cart && user.cart.length > 0 ? (
                                <span style={{ background: '#eff6ff', color: '#2563eb', fontSize: '0.75rem', fontWeight: 800, padding: '5px 10px', borderRadius: 99, display: 'inline-block', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={user.cart.map(i => `${i.name} (x${i.qty || 1})`).join(', ')}>
                                  🛒 {user.cart.length} item{user.cart.length > 1 ? 's' : ''} ({user.cart.map(i => i.name).join(', ')})
                                </span>
                              ) : (
                                <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Empty</span>
                              )}
                            </td>
                            <td style={{ whiteSpace: 'nowrap' }}>
                              {user.email_verified ? (
                                <span style={{ background: '#dcfce7', color: '#15803d', fontSize: '0.74rem', fontWeight: 700, padding: '3px 9px', borderRadius: 9999 }}>
                                  Verified
                                </span>
                              ) : (
                                <span style={{ background: '#fef3c7', color: '#b45309', fontSize: '0.74rem', fontWeight: 700, padding: '3px 9px', borderRadius: 9999 }}>
                                  Unverified
                                </span>
                              )}
                            </td>
                            <td style={{ fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap' }}>{user.order_count || 0}</td>
                            <td style={{ fontWeight: 800, color: '#10b981', whiteSpace: 'nowrap' }}>{inr(user.total_spend || 0)}</td>
                            <td style={{ color: '#64748b', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                              {user.created_at ? new Date(user.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                            </td>
                            <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                              <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end', alignItems: 'center' }}>
                                <button
                                  type="button"
                                  className="adm-tab-pill active"
                                  style={{ padding: '5px 10px', fontSize: '0.76rem', display: 'inline-flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap' }}
                                  onClick={() => {
                                    setUserEmailTarget(user);
                                    setUserEmailSubject(`Update from BM2 Sipware Support`);
                                    setUserEmailMsg(`Hi ${user.name},\n\nWe are writing to update you regarding your BM2 Sipware account.`);
                                  }}
                                >
                                  <IconMail size={13} /> Send Email
                                </button>
                                {user.order_count > 0 && (
                                  <button
                                    type="button"
                                    className="adm-tab-pill"
                                    style={{ padding: '5px 10px', fontSize: '0.76rem', display: 'inline-flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap' }}
                                    onClick={() => {
                                      setSearch(user.email);
                                      setTab('orders');
                                    }}
                                  >
                                    <IconBag size={13} /> View Orders
                                  </button>
                                )}
                                <button
                                  type="button"
                                  style={{ padding: '5px 10px', fontSize: '0.76rem', background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: 99, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}
                                  onClick={async () => {
                                    if (confirm(`Are you sure you want to delete user account "${user.name}" (${user.email})?`)) {
                                      const res = await api('/api/admin/users', 'DELETE', { id: user._id || user.id });
                                      if (res && (res.ok || res.success)) {
                                        notify(`User ${user.email} deleted!`);
                                        load();
                                      } else {
                                        notify(res?.error || 'Failed to delete user', 'error');
                                      }
                                    }
                                  }}
                                >
                                  Delete User
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Send Direct Email Modal/Drawer */}
          {userEmailTarget && createPortal(
            <div
              style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(15, 23, 42, 0.65)',
                backdropFilter: 'blur(4px)',
                zIndex: 99999,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 16
              }}
              onClick={(e) => {
                if (e.target === e.currentTarget) setUserEmailTarget(null);
              }}
            >
              <div style={{ background: '#fff', borderRadius: 20, padding: 28, maxWidth: 560, width: '100%', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>Send Email to Customer</h3>
                    <p style={{ margin: '3px 0 0', fontSize: '0.84rem', color: '#64748b' }}>
                      Recipient: <b>{userEmailTarget.name}</b> ({userEmailTarget.email})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setUserEmailTarget(null)}
                    style={{ background: 'none', border: 'none', fontSize: '1.4rem', cursor: 'pointer', color: '#94a3b8' }}
                  >
                    &times;
                  </button>
                </div>

                <div style={{ display: 'grid', gap: 14 }}>
                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569', display: 'block', marginBottom: 4 }}>Subject</label>
                    <input
                      type="text"
                      className="adm-input-modern"
                      style={{ width: '100%' }}
                      value={userEmailSubject}
                      onChange={(e) => setUserEmailSubject(e.target.value)}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569', display: 'block', marginBottom: 4 }}>Message Body</label>
                    <textarea
                      className="adm-input-modern"
                      rows={5}
                      style={{ width: '100%', resize: 'vertical' }}
                      value={userEmailMsg}
                      onChange={(e) => setUserEmailMsg(e.target.value)}
                      placeholder="Type your message here..."
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569', display: 'block', marginBottom: 4 }}>Optional Attachment / Image Preview URL</label>
                    <input
                      type="text"
                      className="adm-input-modern"
                      style={{ width: '100%' }}
                      value={userEmailImg}
                      onChange={(e) => setUserEmailImg(e.target.value)}
                      placeholder="https://..."
                    />
                  </div>

                  <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 10 }}>
                    <button
                      type="button"
                      className="adm-tab-pill"
                      onClick={() => setUserEmailTarget(null)}
                      disabled={sendingUserEmail}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="adm-tab-pill active"
                      onClick={handleSendUserEmail}
                      disabled={sendingUserEmail}
                    >
                      {sendingUserEmail ? 'Sending Email...' : 'Send Email Now →'}
                    </button>
                  </div>
                </div>
              </div>
            </div>,
            document.body
          )}
        </div>
      )}

      {/* FULLSCREEN LIGHTBOX MODAL */}
      {previewImg && createPortal(
        <div
          onClick={() => setPreviewImg(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(8px)',
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            cursor: 'zoom-out'
          }}
        >
          <img
            src={getImgUrl(previewImg)}
            alt="Asset Preview"
            onClick={e => e.stopPropagation()}
            style={{
              maxWidth: '92vw',
              maxHeight: '90vh',
              objectFit: 'contain',
              borderRadius: 16,
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
              background: '#fff'
            }}
          />
        </div>,
        document.body
      )}

      {/* Right-Side Order Details Slide-Over Drawer */}
      {selectedOrder && createPortal(
        <div style={{ position: 'fixed', inset: 0, zIndex: 99999, display: 'flex', justifyContent: 'flex-end', background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', animation: 'admFade 0.2s ease' }} onClick={() => setSelectedOrder(null)}>
          <div
            style={{
              width: 'min(520px, 92vw)',
              height: '100vh',
              background: '#ffffff',
              boxShadow: '-20px 0 50px rgba(0,0,0,0.2)',
              display: 'flex',
              flexDirection: 'column',
              animation: 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
              overflowY: 'auto'
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div style={{ padding: '24px 28px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', position: 'sticky', top: 0, zIndex: 2 }}>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Order Details</div>
                <h2 style={{ margin: '2px 0 0', fontSize: '1.4rem', fontWeight: 900, color: '#0f172a' }}>{selectedOrder.number}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                style={{ width: 36, height: 36, borderRadius: '50%', background: '#e2e8f0', border: 0, fontSize: '1.2rem', fontWeight: 800, cursor: 'pointer', display: 'grid', placeItems: 'center', color: '#334155' }}
              >
                &times;
              </button>
            </div>

            {/* Drawer Body */}
            <div style={{ padding: '28px', display: 'grid', gap: 24, flex: 1 }}>
              {/* Order Status & Summary */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div style={{ background: '#f8fafc', padding: 16, borderRadius: 14, border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#64748b' }}>Payment Mode</div>
                  <div style={{ fontSize: '1rem', fontWeight: 800, marginTop: 4, textTransform: 'uppercase', color: '#0f172a' }}>{selectedOrder.payment_mode}</div>
                </div>
                <div style={{ background: '#f8fafc', padding: 16, borderRadius: 14, border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#64748b' }}>Payment Status</div>
                  <div style={{ fontSize: '1rem', fontWeight: 800, marginTop: 4, textTransform: 'uppercase', color: selectedOrder.payment_status === 'paid' ? '#16a34a' : '#d97706' }}>{selectedOrder.payment_status}</div>
                </div>
              </div>

              {/* Order Status Switcher */}
              <div style={{ background: '#f8fafc', padding: 16, borderRadius: 14, border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#64748b', marginBottom: 6 }}>Fulfillment Status</div>
                <select
                  className="adm-input-modern"
                  value={selectedOrder.status || 'placed'}
                  onChange={async (e) => {
                    const newStatus = e.target.value;
                    const res = await api('/api/admin/orders', 'PATCH', { id: selectedOrder.id || selectedOrder._id, status: newStatus });
                    if (res && (res.ok || res.success)) {
                      notify(`Order status updated to ${newStatus}!`);
                      setSelectedOrder({ ...selectedOrder, status: newStatus });
                      load();
                    } else {
                      notify(res?.error || 'Failed to update status', 'error');
                    }
                  }}
                  style={{ width: '100%', fontWeight: 800, textTransform: 'capitalize', fontSize: '0.92rem', padding: '10px 14px' }}
                >
                  {['placed', 'processing', 'shipped', 'delivered', 'cancelled', 'rto'].map(s => (
                    <option key={s} value={s}>{s.toUpperCase()}</option>
                  ))}
                </select>
              </div>

              {/* Customer & Shipping */}
              <div style={{ background: '#f8fafc', padding: 20, borderRadius: 16, border: '1px solid #e2e8f0', display: 'grid', gap: 10 }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Customer &amp; Shipping Info</div>
                <div style={{ fontSize: '0.92rem', color: '#334155' }}><b>Name:</b> {selectedOrder.name}</div>
                <div style={{ fontSize: '0.92rem', color: '#334155' }}><b>Phone:</b> {selectedOrder.phone}</div>
                <div style={{ fontSize: '0.92rem', color: '#334155' }}><b>Email:</b> {selectedOrder.email}</div>
                {selectedOrder.address && (
                  <div style={{ fontSize: '0.92rem', color: '#334155', marginTop: 4 }}>
                    <b>Address:</b> {typeof selectedOrder.address === 'string' ? selectedOrder.address : `${selectedOrder.address.street || ''}, ${selectedOrder.address.city || ''}, ${selectedOrder.address.state || ''} - ${selectedOrder.address.pincode || ''}`}
                  </div>
                )}
              </div>

              {/* Order Items */}
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 12 }}>Order Items</div>
                {selectedOrder.items && selectedOrder.items.length > 0 ? (
                  <div style={{ display: 'grid', gap: 10 }}>
                    {selectedOrder.items.map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 14, background: '#f8fafc', padding: 12, borderRadius: 14, border: '1px solid #e2e8f0' }}>
                        {item.image || item.cover_img ? (
                          <img src={getImgUrl(item.image || item.cover_img)} alt="" style={{ width: 50, height: 50, objectFit: 'cover', borderRadius: 10 }} />
                        ) : null}
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 800, fontSize: '0.92rem', color: '#0f172a' }}>{item.title || item.name || 'Product'}</div>
                          <div style={{ fontSize: '0.82rem', color: '#64748b' }}>Qty: {item.quantity || item.qty || 1} · {inr(item.price || selectedOrder.total)}</div>
                          <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 6, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                            <span style={{ fontWeight: 700 }}>SKU:</span>
                            <input
                              className="adm-input-modern"
                              value={item.qikink_sku || item.sku || ''}
                              onChange={e => {
                                const newSku = e.target.value;
                                const updatedItems = [...selectedOrder.items];
                                updatedItems[idx] = {
                                  ...item,
                                  qikink_sku: newSku,
                                  sku: newSku
                                };
                                setSelectedOrder({ ...selectedOrder, items: updatedItems });
                              }}
                              placeholder="e.g. UMCM-WH-11oz"
                              style={{ fontSize: '0.8rem', padding: '4px 8px', width: '150px', fontWeight: 700, fontFamily: 'monospace', borderRadius: 6, border: '1px solid #cbd5e1' }}
                            />
                            <button
                              type="button"
                              onClick={async () => {
                                const res = await api('/api/admin/orders', 'PATCH', {
                                  id: selectedOrder.id,
                                  items: selectedOrder.items
                                });
                                if (res && (res.ok || res.success)) {
                                  notify('Order item SKU updated successfully!');
                                  load();
                                } else {
                                  notify(res?.error || 'Failed to update SKU', 'error');
                                }
                              }}
                              style={{ padding: '4px 10px', borderRadius: 6, background: '#2563eb', color: '#ffffff', fontSize: '0.75rem', fontWeight: 800, border: 0, cursor: 'pointer' }}
                            >
                              Save SKU
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ background: '#f8fafc', padding: 16, borderRadius: 14, textAlign: 'center', color: '#64748b', fontSize: '0.9rem' }}>
                    Total Order Value: <b>{inr(selectedOrder.total)}</b>
                  </div>
                )}
              </div>

              {/* Qikink Status */}
              <div style={{ background: '#f8fafc', padding: 16, borderRadius: 14, border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#64748b' }}>Qikink Fulfillment Status</div>
                <div style={{ fontSize: '0.92rem', fontWeight: 700, marginTop: 4, color: selectedOrder.qikink_status === 'sent' ? '#16a34a' : '#dc2626' }}>
                  {selectedOrder.qikink_status?.startsWith('failed') ? (
                    <span style={{ color: '#dc2626', wordBreak: 'break-all', fontSize: '0.85rem', fontWeight: 700 }}>
                      {selectedOrder.qikink_status}
                    </span>
                  ) : (
                    selectedOrder.qikink_status || 'Not Sent'
                  )}
                </div>
                {selectedOrder.tracking_url && (
                  <a href={selectedOrder.tracking_url} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: 8, fontSize: '0.85rem', fontWeight: 700, color: '#2563eb', textDecoration: 'none' }}>
                    Track Shipment ↗
                  </a>
                )}
              </div>
            </div>

            {/* Drawer Footer */}
            <div style={{ padding: '20px 28px', borderTop: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  disabled={resendingId === selectedOrder.id}
                  onClick={async () => {
                    setResendingId(selectedOrder.id);
                    await api('/api/admin/orders', 'PATCH', {
                      id: selectedOrder.id,
                      items: selectedOrder.items,
                      retryQikink: true
                    });
                    setResendingId(null);
                    notify('Order resent to Qikink!');
                    load();
                    setSelectedOrder(null);
                  }}
                  style={{ padding: '10px 16px', borderRadius: 12, background: 'linear-gradient(135deg, #0ea5e9, #2563eb)', color: '#ffffff', fontWeight: 800, fontSize: '0.86rem', border: 0, cursor: 'pointer' }}
                >
                  {resendingId === selectedOrder.id ? 'Resending…' : 'Resend Qikink'}
                </button>
                {(selectedOrder.payment_mode === 'cod' || selectedOrder.payment_status === 'pending') && selectedOrder.payment_status !== 'paid' && (
                  <button
                    type="button"
                    onClick={async () => {
                      await api('/api/admin/orders', 'PATCH', { id: selectedOrder.id, cod_paid: true });
                      load();
                      setSelectedOrder(null);
                    }}
                    style={{ padding: '10px 16px', borderRadius: 12, background: '#10b981', color: '#ffffff', fontWeight: 800, fontSize: '0.86rem', border: 0, cursor: 'pointer' }}
                  >
                    Mark Paid
                  </button>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm(`Are you sure you want to permanently delete order #${selectedOrder.number}?`)) {
                      const res = await api('/api/admin/orders', 'DELETE', { id: selectedOrder.id || selectedOrder._id });
                      if (res && (res.ok || res.success)) {
                        notify(`Order #${selectedOrder.number} deleted!`);
                        load();
                        setSelectedOrder(null);
                      } else {
                        notify(res?.error || 'Failed to delete order', 'error');
                      }
                    }
                  }}
                  style={{ padding: '10px 16px', borderRadius: 12, background: '#fef2f2', color: '#dc2626', fontWeight: 800, fontSize: '0.86rem', border: '1px solid #fecaca', cursor: 'pointer' }}
                >
                  Delete Order
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  style={{ padding: '10px 20px', borderRadius: 12, background: '#0f172a', color: '#ffffff', fontWeight: 800, fontSize: '0.9rem', border: 0, cursor: 'pointer' }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}