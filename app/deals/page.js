'use client';

import { useState, useEffect, useRef } from 'react';
import Loading from '@/app/loading';

// Counts up to the target number (skips animation if the user prefers reduced motion)
function useCountUp(target, duration = 700) {
  const [value, setValue] = useState(0);
  const prev = useRef(0);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target);
      prev.current = target;
      return;
    }
    const from = prev.current;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(from + (target - from) * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
      else prev.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return value;
}

export default function DealsPage() {
  const [config, setConfig] = useState({
    gen_discount: 30,
    sale_discount: 70,
    bulk_discount: 10,
    review_cashback: 50,
    sale_title: 'Christmas Special'
  });
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(2);

  useEffect(() => {
    const fetchConfig = () => {
      fetch('/api/globalConfigs', { cache: 'no-store' })
        .then(r => r.json())
        .then(data => {
          if (data) {
            setConfig({
              gen_discount: data.gen_discount ?? 30,
              sale_discount: data.sale_discount ?? 70,
              bulk_discount: data.bulk_discount ?? 10,
              review_cashback: data.review_cashback ?? 50,
              sale_title: data.sale_title || 'Christmas Special'
            });
          }
          setLoading(false);
        })
        .catch(() => setLoading(false));
    };

    fetchConfig();
    const interval = setInterval(fetchConfig, 8000);
    window.addEventListener('bm2-sync-refresh', fetchConfig);
    return () => {
      clearInterval(interval);
      window.removeEventListener('bm2-sync-refresh', fetchConfig);
    };
  }, []);

  // Same math as the cart: per-item discounts + bulk discount on each extra unit
  const saleTitle = config.sale_title || 'Christmas Special';
  const cashback = config.review_cashback || 50;
  const perItem = config.gen_discount + config.sale_discount;

  const earlyTotal = config.gen_discount * qty;
  const saleTotal = config.sale_discount * qty;
  const bulkTotal = qty >= 2 ? config.bulk_discount * qty : 0;
  const cashbackTotal = cashback * qty;
  const instantTotal = earlyTotal + saleTotal + bulkTotal;
  const totalSaved = instantTotal + cashbackTotal;
  const pct = v => (totalSaved ? (v / totalSaved) * 100 : 0);

  const shownTotal = useCountUp(totalSaved, 700);
  const shownInstant = useCountUp(instantTotal, 700);
  const shownEarly = useCountUp(earlyTotal, 700);
  const shownSale = useCountUp(saleTotal, 700);
  const shownBulk = useCountUp(bulkTotal, 700);
  const shownCashback = useCountUp(cashbackTotal, 700);

  if (loading) {
    return <Loading />;
  }

  const LADDER = [1, 2, 3, 5, 10];
  const maxBulk = config.bulk_discount * LADDER[LADDER.length - 1] || 1;
  const MARQUEE = ['Early Bird Sale', saleTitle, 'Bulk Order Discount', 'Review & Earn Cashback'];

  return (
    <div className="dl">
      {/* ===== HERO ===== */}
      <section className="wrap dl-hero">
        <div className="dl-hero-card">
          <span className="dl-hero-glow" aria-hidden="true" />
          <p className="dl-hero-tag">Auto-applied at checkout · No coupon code</p>
          <h1 className="dl-hero-title">Savings<br />that stack.</h1>

          <div className="dl-hero-num">
            <div className="dl-eq">
              <div className="dl-eq-row">
                <b>₹{config.gen_discount}</b>
                <span>Early Bird Sale</span>
              </div>
              <div className="dl-eq-row">
                <b>₹{config.sale_discount}</b>
                <span>{saleTitle}</span>
              </div>
            </div>
            <div className="dl-eq-total">
              <span className="dl-outline" aria-label={`${perItem} rupees`}>₹{perItem}</span>
              <span className="dl-hero-off">flat off<br />on every<br />item</span>
            </div>
          </div>
        </div>
      </section>

      {/* ===== TICKER ===== */}
      <div className="dl-ticker" aria-hidden="true">
        <div className="dl-track">
          {[0, 1].map(k => (
            <div className="dl-run" key={k}>
              {[...MARQUEE, ...MARQUEE].map((t, i) => (
                <span key={i}>{t}<i>✦</i></span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ===== BENTO OFFERS ===== */}
      <section className="wrap dl-bento">
        {/* MAIN OFFERS: flat off on every item */}
        <article className="dl-tile dl-a dl-main">
          <div className="dl-tile-top">
            <p className="dl-label">Early Bird Sale</p>
            <span className="dl-chip dl-chip-solid">Flat off · every item</span>
          </div>
          <div>
            <p className="dl-big">₹{config.gen_discount}</p>
            <p className="dl-cap">flat off on every item you buy. Instant, automatic, always on.</p>
          </div>
        </article>

        <article className="dl-tile dl-b dl-main">
          <div className="dl-tile-top">
            <p className="dl-label">{saleTitle}</p>
            <span className="dl-chip dl-chip-solid">Flat off · every item</span>
          </div>
          <div>
            <p className="dl-big">₹{config.sale_discount}</p>
            <p className="dl-cap">flat off on every item while the sale is live. Instant and automatic.</p>
          </div>
          <span className="dl-dots" aria-hidden="true" />
        </article>

        {/* CONDITIONAL OFFERS: apply only when a condition is met */}
        <article className="dl-tile dl-c dl-cond">
          <div className="dl-tile-top">
            <p className="dl-label">Review &amp; Earn Cashback</p>
            <span className="dl-chip dl-chip-dash">Conditional</span>
          </div>
          <div>
            <p className="dl-big">₹{cashback}</p>
            <p className="dl-cap">
              cashback to your UPI for every product you rate. Rate 1 product and get ₹{cashback}, rate 2 and get ₹{cashback * 2}, rate 3 and get ₹{cashback * 3}.
            </p>
          </div>
        </article>

        <article className="dl-tile dl-d dl-cond">
          <div className="dl-tile-top">
            <p className="dl-label">Bulk Order Discount</p>
            <span className="dl-chip dl-chip-dash">Conditional</span>
          </div>
          <div>
            <p className="dl-big">₹{config.bulk_discount}</p>
            <p className="dl-cap">off each unit when you buy 2 or more of the same product and design.</p>
          </div>
        </article>
      </section>

      {/* ===== STACK CALCULATOR ===== */}
      <section className="wrap dl-calc-wrap">
        <div className="dl-calc">
          <div className="dl-calc-top">
            <div>
              <p className="dl-label">See how it stacks</p>
              <div className="dl-total">₹{shownTotal}</div>
              <p className="dl-cap">
                total savings on {qty} {qty === 1 ? 'item' : 'items'}: ₹{shownInstant} off at checkout + ₹{shownCashback} cashback after you rate
              </p>
            </div>
            <div className="dl-stepper" role="group" aria-label="Quantity">
              <button type="button" onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="Fewer items" disabled={qty <= 1}>−</button>
              <span aria-live="polite">{qty}</span>
              <button type="button" onClick={() => setQty(q => Math.min(10, q + 1))} aria-label="More items" disabled={qty >= 10}>+</button>
            </div>
          </div>

          <div className="dl-stack" aria-hidden="true">
            <span className="dl-seg dl-s1" style={{ width: `${pct(earlyTotal)}%` }} />
            <span className="dl-seg dl-s2" style={{ width: `${pct(saleTotal)}%` }} />
            <span className="dl-seg dl-s3" style={{ width: `${pct(bulkTotal)}%` }} />
            <span className="dl-seg dl-s4" style={{ width: `${pct(cashbackTotal)}%` }} />
          </div>

          <ul className="dl-legend">
            <li><i className="dl-s1" />Early Bird Sale<b>−₹{shownEarly}</b></li>
            <li><i className="dl-s2" />{saleTitle}<b>−₹{shownSale}</b></li>
            <li className={bulkTotal === 0 ? 'dl-dim' : ''}>
              <i className="dl-s3" />
              <span className="dl-leg-name">
                Bulk Order Discount
                {qty < 2 && <em>buy 2 or more</em>}
              </span>
              <b>−₹{shownBulk}</b>
            </li>
            <li>
              <i className="dl-s4" />
              <span className="dl-leg-name">
                Review &amp; Earn Cashback
                <em>rate each product</em>
              </span>
              <b>−₹{shownCashback}</b>
            </li>
          </ul>

          <p className="dl-hint">Use + and − to change the quantity and watch every discount grow.</p>
        </div>
      </section>

      {/* ===== BULK ORDER DISCOUNT (redesigned) ===== */}
      <section className="wrap dl-bulk">
        <div className="dl-bulk-card">
          <div className="dl-bulk-copy">
            <span className="dl-chip dl-chip-dash">Conditional</span>
            <h2 className="dl-h2">Bulk Order Discount</h2>
            <p className="dl-bulk-sub">
              Buy 2 or more of the same product and design and save ₹{config.bulk_discount} on every unit. There is no limit: the more you add, the more you save.
            </p>
            <p className="dl-bulk-formula">
              <b>₹{config.bulk_discount}</b> × units = your saving
            </p>
          </div>

          <div className="dl-ladder" role="list">
            {LADDER.map(n => {
              const saved = n >= 2 ? config.bulk_discount * n : 0;
              const h = 20 + (saved / maxBulk) * 110;
              const active = n === qty;
              return (
                <div
                  key={n}
                  className={`dl-step ${n === 1 ? 'dl-step-off' : ''} ${active ? 'dl-step-on' : ''}`}
                  role="listitem"
                >
                  <span className="dl-step-save">{saved === 0 ? 'No bulk' : `−₹${saved}`}</span>
                  <span className="dl-bar" style={{ height: `${h}px` }} />
                  <span className="dl-step-qty">{n} {n === 1 ? 'unit' : 'units'}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <style jsx suppressHydrationWarning>{`
        .dl {
          --navy: #14215a;
          --mint: #c9f2d9;
          --sun: #ffd24a;
          --dl-ink: var(--ink, #14202b);
          --dl-mute: #5b647a;
          background: var(--bg, #F6F6F3);
          color: var(--dl-ink);
          min-height: 100vh;
          overflow-x: hidden;
          padding-bottom: 96px;
        }

        /* HERO */
        .dl-hero { padding-top: 40px; }
        .dl-hero-card {
          position: relative; overflow: hidden;
          padding: clamp(32px, 6vw, 72px);
          border-radius: 40px; color: #fff;
          background: var(--navy);
          display: grid; grid-template-columns: 1fr auto; gap: 24px; align-items: end;
        }
        .dl-hero-glow {
          position: absolute; width: 520px; height: 520px; right: -140px; top: -200px; border-radius: 50%;
          background: radial-gradient(circle, rgba(201,242,217,0.45), transparent 68%);
          animation: dlPulse 7s ease-in-out infinite;
        }
        .dl-hero-tag {
          grid-column: 1 / -1; margin: 0 0 22px; width: fit-content;
          padding: 8px 16px; border-radius: 99px;
          background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.22);
          font-size: 0.85rem; font-weight: 700; position: relative;
        }
        .dl-hero-title {
          position: relative; margin: 0;
          font-size: clamp(3rem, 8vw, 6.6rem); font-weight: 900;
          line-height: 0.95; letter-spacing: -0.05em;
        }
        .dl-hero-num { position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 16px; }

        /* hero breakdown: which sale + which sale = total */
        .dl-eq { display: grid; gap: 8px; width: 100%; padding-bottom: 16px; border-bottom: 2px solid rgba(201,242,217,0.55); }
        .dl-eq-row { display: flex; align-items: baseline; justify-content: space-between; gap: 22px; }
        .dl-eq-row b { font-size: clamp(1.5rem, 3vw, 2.1rem); font-weight: 900; letter-spacing: -0.03em; color: #fff; }
        .dl-eq-row span { font-size: 0.95rem; font-weight: 700; color: var(--mint); text-align: right; }
        .dl-eq-total { display: flex; align-items: flex-end; gap: 14px; }
        .dl-outline {
          font-size: clamp(4.5rem, 12vw, 9.5rem); font-weight: 900; line-height: 0.85; letter-spacing: -0.06em;
          color: transparent; -webkit-text-stroke: 2px var(--mint);
        }
        .dl-hero-off { padding-bottom: 8px; font-size: 1rem; font-weight: 800; line-height: 1.15; color: var(--mint); }

        /* TICKER */
        .dl-ticker {
          margin: 44px -2vw 0; padding: 16px 0; overflow: hidden;
          background: var(--mint); color: var(--navy);
          transform: rotate(-1.6deg);
          border-block: 2px solid var(--navy);
        }
        .dl-track { display: flex; width: max-content; animation: dlTicker 26s linear infinite; }
        .dl-run { display: flex; flex-shrink: 0; }
        .dl-run span { display: inline-flex; align-items: center; gap: 26px; padding-right: 26px; font-size: 1.15rem; font-weight: 900; text-transform: uppercase; letter-spacing: 0.02em; white-space: nowrap; }
        .dl-run i { font-style: normal; color: var(--navy); }

        /* BENTO */
        .dl-bento { display: grid; grid-template-columns: repeat(12, 1fr); gap: 18px; margin-top: 64px; }
        .dl-tile {
          position: relative; overflow: hidden;
          padding: 30px; border-radius: 32px;
          display: flex; flex-direction: column; justify-content: space-between; gap: 18px;
          transition: transform 0.3s cubic-bezier(.2,.8,.2,1);
        }
        .dl-tile:hover { transform: translateY(-6px) rotate(-0.6deg); }

        /* main flat-off tiles: bigger and louder */
        .dl-main { grid-column: span 6; min-height: 330px; }
        .dl-a { background: var(--mint); color: var(--navy); }
        .dl-b { background: var(--navy); color: #fff; }

        /* conditional tiles: calmer and smaller */
        .dl-cond { grid-column: span 6; min-height: 250px; }
        .dl-c { background: var(--sun); color: #3a2a00; }
        .dl-d { background: #fff; color: var(--navy); box-shadow: inset 0 0 0 2px var(--navy); }

        .dl-tile-top { position: relative; z-index: 1; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; }
        .dl-tile > div:not(.dl-tile-top) { position: relative; z-index: 1; }
        .dl-label { margin: 0; font-size: 0.95rem; font-weight: 800; opacity: 0.85; }

        .dl-chip { display: inline-block; padding: 6px 12px; border-radius: 99px; font-size: 0.76rem; font-weight: 800; white-space: nowrap; }
        .dl-a .dl-chip-solid { background: var(--navy); color: var(--mint); }
        .dl-b .dl-chip-solid { background: var(--mint); color: var(--navy); }
        .dl-chip-dash { background: transparent; border: 1.5px dashed currentColor; }

        .dl-big { margin: 0 0 8px; font-weight: 900; letter-spacing: -0.06em; line-height: 0.9; }
        .dl-main .dl-big { font-size: clamp(5rem, 10vw, 8rem); }
        .dl-cond .dl-big { font-size: clamp(3.4rem, 6vw, 5rem); }
        .dl-cap { margin: 0; font-size: 0.98rem; line-height: 1.5; opacity: 0.8; max-width: 38ch; }
        .dl-dots {
          position: absolute; right: -30px; bottom: -30px; width: 200px; height: 200px; border-radius: 50%;
          background: radial-gradient(circle, rgba(255,255,255,0.22) 2px, transparent 2.5px) 0 0 / 16px 16px;
          pointer-events: none;
        }

        /* CALCULATOR */
        .dl-calc-wrap { margin-top: 24px; }
        .dl-calc {
          padding: clamp(26px, 4vw, 44px); border-radius: 32px; background: #fff;
          box-shadow: 0 24px 50px -32px rgba(20, 33, 90, 0.4);
        }
        .dl-calc-top { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 20px; margin-bottom: 28px; }
        .dl-calc .dl-label { color: var(--dl-mute); }
        .dl-calc .dl-cap { color: var(--dl-mute); opacity: 1; max-width: 46ch; }
        .dl-total { margin-top: 4px; font-size: clamp(3.4rem, 8vw, 5.6rem); font-weight: 900; line-height: 1; letter-spacing: -0.05em; color: var(--navy); animation: dlPop 0.35s cubic-bezier(.2,.9,.3,1.3); }
        .dl-stepper { display: inline-flex; align-items: center; gap: 4px; padding: 5px; border-radius: 99px; background: #eef0fb; }
        .dl-stepper button { width: 46px; height: 46px; border: 0; border-radius: 50%; background: var(--navy); color: #fff; font-size: 1.35rem; font-weight: 800; cursor: pointer; transition: transform 0.15s ease, opacity 0.15s ease; }
        .dl-stepper button:hover:not(:disabled) { transform: scale(1.08); }
        .dl-stepper button:disabled { opacity: 0.3; cursor: not-allowed; }
        .dl-stepper button:focus-visible { outline: 3px solid #5b72f0; outline-offset: 3px; }
        .dl-stepper span { min-width: 54px; text-align: center; font-size: 1.2rem; font-weight: 900; }

        .dl-stack { display: flex; height: 26px; border-radius: 99px; overflow: hidden; background: #eef0fb; }
        .dl-seg { height: 100%; transition: width 0.6s cubic-bezier(.2,.8,.2,1); }
        .dl-s1 { background: #5fd391; }
        .dl-s2 { background: var(--navy); }
        .dl-s3 { background: var(--sun); }
        .dl-s4 { background: #8b9cff; }
        .dl-legend { list-style: none; margin: 22px 0 0; padding: 0; display: grid; gap: 4px; }
        .dl-legend li { display: flex; align-items: center; gap: 12px; padding: 10px 0; font-weight: 700; border-bottom: 1px dashed #dfe3f0; }
        .dl-legend li:last-child { border-bottom: 0; }
        .dl-legend i { width: 14px; height: 14px; border-radius: 5px; flex-shrink: 0; }
        .dl-leg-name { display: flex; flex-direction: column; min-width: 0; }
        .dl-legend em { margin-top: 2px; font-style: normal; font-size: 0.8rem; font-weight: 600; color: var(--dl-mute); }
        .dl-legend b { margin-left: auto; padding-left: 12px; font-weight: 900; white-space: nowrap; flex-shrink: 0; }
        .dl-dim { opacity: 0.45; }
        .dl-hint { margin: 18px 0 0; font-size: 0.88rem; color: var(--dl-mute); }

        /* BULK (redesigned) */
        .dl-bulk { margin-top: 24px; }
        .dl-bulk-card {
          display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); gap: clamp(24px, 4vw, 56px); align-items: center;
          padding: clamp(28px, 4vw, 52px); border-radius: 36px;
          background: #fff7dc; color: var(--navy);
          border: 2px dashed var(--navy);
        }
        .dl-bulk-copy .dl-chip { margin-bottom: 16px; }
        .dl-h2 { margin: 0 0 14px; font-size: clamp(2rem, 4vw, 3rem); font-weight: 900; letter-spacing: -0.04em; line-height: 1.02; }
        .dl-bulk-sub { margin: 0 0 22px; max-width: 46ch; font-size: 1.02rem; line-height: 1.65; color: var(--dl-mute); }
        .dl-bulk-formula { margin: 0; display: inline-block; padding: 10px 18px; border-radius: 99px; background: var(--navy); color: #fff; font-weight: 700; }
        .dl-bulk-formula b { color: var(--sun); font-weight: 900; }

        .dl-ladder {
          display: grid; grid-template-columns: repeat(5, 1fr); align-items: end;
          gap: clamp(6px, 1.4vw, 14px);
        }
        .dl-step { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 12px 6px 14px; border-radius: 22px; background: rgba(255,255,255,0.7); transition: background 0.25s ease, transform 0.25s ease; }
        .dl-step-on { background: var(--navy); transform: translateY(-6px); }
        .dl-step-on .dl-step-save, .dl-step-on .dl-step-qty { color: #fff; }
        .dl-step-save { font-size: 0.95rem; font-weight: 900; color: var(--navy); text-align: center; }
        .dl-step-off .dl-step-save { color: var(--dl-mute); font-weight: 600; }
        .dl-bar { width: 100%; max-width: 64px; border-radius: 14px 14px 6px 6px; background: var(--sun); box-shadow: inset 0 -6px 0 rgba(20,33,90,0.12); transition: height 0.4s cubic-bezier(.2,.8,.2,1); }
        .dl-step-off .dl-bar { background: #e9e2c8; box-shadow: none; }
        .dl-step-qty { font-size: 0.82rem; color: var(--dl-mute); font-weight: 700; }

        @keyframes dlTicker { to { transform: translateX(-50%); } }
        @keyframes dlPulse { 0%, 100% { transform: scale(0.92); opacity: 0.7; } 50% { transform: scale(1.1); opacity: 1; } }
        @keyframes dlPop { from { transform: scale(0.92); opacity: 0.4; } to { transform: scale(1); opacity: 1; } }
        @media (prefers-reduced-motion: reduce) {
          .dl *, .dl *::before, .dl *::after { animation: none !important; transition: none !important; }
        }

        @media (max-width: 860px) {
          .dl-hero-card { grid-template-columns: 1fr; border-radius: 30px; }
          .dl-hero-num { width: 100%; }
          .dl-main, .dl-cond { grid-column: span 12; }
          .dl-main { min-height: 240px; }
          .dl-cond { min-height: 200px; }
          .dl-bulk-card { grid-template-columns: 1fr; border-radius: 28px; }
        }
        @media (max-width: 520px) {
          .dl { padding-bottom: 64px; }
          .dl-hero { padding-top: 24px; }
          .dl-hero-card { padding: 26px 22px; }
          .dl-hero-tag {
            max-width: 100%;
            padding: 7px 12px;
            margin-bottom: 16px;
            font-size: clamp(0.62rem, 3vw, 0.76rem);
            letter-spacing: -0.01em;
            line-height: 1.2;
            white-space: nowrap;
          }
          .dl-ticker { margin-top: 36px; padding: 12px 0; }
          .dl-run span { font-size: 1rem; }
          .dl-bento { margin-top: 44px; gap: 14px; }
          .dl-tile { border-radius: 26px; padding: 22px; gap: 14px; }
          .dl-main { min-height: 210px; }
          .dl-cond { min-height: 180px; }
          .dl-main .dl-big { font-size: 4.6rem; }
          .dl-cond .dl-big { font-size: 3.4rem; }
          .dl-calc { padding: 22px 18px; border-radius: 26px; }
          .dl-calc-wrap { margin-top: 18px; }
          .dl-bulk { margin-top: 18px; }
          .dl-bulk-card { padding: 24px 16px; gap: 22px; }
          .dl-ladder { grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
          .dl-step { padding: 10px 2px 12px; gap: 8px; border-radius: 16px; }
          .dl-step-save { font-size: 0.7rem; }
          .dl-step-qty { font-size: 0.66rem; white-space: nowrap; }
          .dl-bar { max-width: 40px; }
        }
      `}</style>
    </div>
  );
}