'use client';

import React, { useState, useEffect, useRef, useId } from 'react';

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

export default function SavingsOfferCard({
  totalSavings = 0,
  originalSubtotal = 0,
  everydaySavingsTotal = 0,
  saleSavingsTotal = 0,
  bulkDiscountTotal = 0,
  prepaidDiscount = 0,
  isOnline = true,
  everydayTitle = 'Early Bird Sale',
  saleTitle = 'Christmas Special',
  reviewCashback = 50,
  dealsUrl = '/deals',
  defaultOpen = false
}) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();

  const activePrepaid = isOnline ? prepaidDiscount : 0;
  const effectiveSavings = totalSavings + activePrepaid;
  const shown = useCountUp(effectiveSavings);
  const inr = (n) => `₹${n}`;
  const youPay = Math.max(originalSubtotal - effectiveSavings, 0);
  const pct = (v) => (effectiveSavings > 0 ? (v / effectiveSavings) * 100 : 0);

  const combinedSaleAmount = everydaySavingsTotal + saleSavingsTotal;
  const rows = [
    { key: 'sale', label: saleTitle || 'Christmas Special', amount: combinedSaleAmount, cls: 'c2' },
    { key: 'bulk', label: 'Bulk Order Discount', amount: bulkDiscountTotal, cls: 'c3' },
    ...(activePrepaid > 0 ? [{ key: 'prepaid', label: 'Prepaid Payment Discount', amount: activePrepaid, cls: 'c1' }] : [])
  ].filter(r => r.amount > 0);

  return (
    <div className={`soc ${open ? 'soc-open' : ''}`}>
      {/* Header: the whole bar is one button */}
      <button
        type="button"
        className="soc-head"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-controls={panelId}
      >
        <span className="soc-icon" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20.6 13.4l-7.2 7.2a2 2 0 01-2.8 0L3 13V3h10l7.6 7.6a2 2 0 010 2.8z" />
            <circle cx="7.5" cy="7.5" r="1.2" fill="currentColor" />
          </svg>
        </span>

        <span className="soc-title">
          <span className="soc-small">You’re saving</span>
          <span className="soc-amount">{inr(shown)}</span>
        </span>

        <span className="soc-toggle">
          {open ? 'Hide' : 'Details'}
          <svg className="soc-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </button>

      {/* Smooth expanding panel */}
      <div id={panelId} className="soc-panel" role="region" aria-hidden={!open}>
        <div className="soc-panel-inner">
          <div className="soc-body">
            {/* stacked bar */}
            <div className="soc-bar" aria-hidden="true">
              {rows.map(r => (
                <span key={r.key} className={`soc-seg ${r.cls}`} style={{ width: open ? `${pct(r.amount)}%` : '0%' }} />
              ))}
            </div>

            <ul className="soc-list">
              {rows.map(r => (
                <li key={r.key}>
                  <i className={r.cls} />
                  <span>{r.label}</span>
                  <b>−{inr(r.amount)}</b>
                </li>
              ))}
            </ul>

            {originalSubtotal > 0 && (
              <div className="soc-pay">
                <span>Original price <s>{inr(originalSubtotal)}</s></span>
                <span>You pay <b>{inr(youPay)}</b></span>
              </div>
            )}

            <div className="soc-foot">
              {reviewCashback > 0 && (
                <span className="soc-cash">+{inr(reviewCashback)} UPI cashback per product review</span>
              )}
              <a href={dealsUrl} target="_blank" rel="noreferrer" className="soc-link" tabIndex={open ? 0 : -1}>
                View all deals <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .soc {
          margin: 0 0 20px;
          border-radius: 20px;
          background: linear-gradient(135deg, #e3f8ec 0%, #c9f2d9 100%);
          border: 1.5px solid #14215a;
          color: #14215a;
          overflow: hidden;
          transition: box-shadow 0.3s ease, transform 0.3s ease;
        }
        .soc:hover { box-shadow: 0 14px 30px -18px rgba(20, 33, 90, 0.55); }
        .soc-open { box-shadow: 0 18px 36px -20px rgba(20, 33, 90, 0.6); }

        .soc-head {
          width: 100%; display: flex; align-items: center; gap: 14px;
          padding: 14px 16px; border: 0; background: transparent; color: inherit;
          font: inherit; text-align: left; cursor: pointer;
        }
        .soc-head:focus-visible { outline: 3px solid #5b72f0; outline-offset: -3px; border-radius: 18px; }

        .soc-icon {
          position: relative; overflow: hidden; flex-shrink: 0;
          display: grid; place-items: center; width: 46px; height: 46px; border-radius: 14px;
          background: #14215a; color: #c9f2d9;
        }
        .soc-icon::after {
          content: ''; position: absolute; top: 0; left: -70%; width: 45%; height: 100%;
          background: linear-gradient(100deg, transparent, rgba(255, 255, 255, 0.45), transparent);
          transform: skewX(-20deg);
          animation: socShine 3.6s ease-in-out infinite;
        }

        .soc-title { display: flex; flex-direction: column; line-height: 1.1; min-width: 0; }
        .soc-small { font-size: 0.78rem; font-weight: 700; opacity: 0.75; }
        .soc-amount { font-size: 1.7rem; font-weight: 900; letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }

        .soc-toggle {
          margin-left: auto; display: inline-flex; align-items: center; gap: 6px;
          padding: 8px 12px; border-radius: 99px;
          background: rgba(20, 33, 90, 0.08); font-size: 0.82rem; font-weight: 800;
          transition: background 0.2s ease;
        }
        .soc-head:hover .soc-toggle { background: rgba(20, 33, 90, 0.16); }
        .soc-chev { transition: transform 0.3s cubic-bezier(.2,.8,.2,1); }
        .soc-open .soc-chev { transform: rotate(180deg); }

        /* smooth height animation without measuring */
        .soc-panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 0.35s cubic-bezier(.2,.8,.2,1); }
        .soc-open .soc-panel { grid-template-rows: 1fr; }
        .soc-panel-inner { overflow: hidden; min-height: 0; }
        .soc-body { padding: 4px 16px 16px; opacity: 0; transform: translateY(-6px); transition: opacity 0.3s ease 0.05s, transform 0.3s ease 0.05s; }
        .soc-open .soc-body { opacity: 1; transform: none; }

        .soc-bar { display: flex; height: 12px; border-radius: 99px; overflow: hidden; background: rgba(20, 33, 90, 0.1); margin: 6px 0 14px; }
        .soc-seg { height: 100%; transition: width 0.6s cubic-bezier(.2,.8,.2,1) 0.1s; }
        .c1 { background: #2fbf71; }
        .c2 { background: #14215a; }
        .c3 { background: #ffd24a; }

        .soc-list { list-style: none; margin: 0; padding: 0; }
        .soc-list li { display: flex; align-items: center; gap: 10px; padding: 8px 0; font-size: 0.9rem; font-weight: 700; border-bottom: 1px dashed rgba(20, 33, 90, 0.2); }
        .soc-list i { width: 12px; height: 12px; border-radius: 4px; flex-shrink: 0; }
        .soc-list span { flex: 1; min-width: 0; }
        .soc-list b { font-weight: 900; white-space: nowrap; }

        .soc-pay { display: flex; justify-content: space-between; gap: 10px; flex-wrap: wrap; padding: 12px 0 4px; font-size: 0.88rem; font-weight: 700; }
        .soc-pay s { opacity: 0.55; margin-left: 4px; }
        .soc-pay b { font-weight: 900; font-size: 1rem; }

        .soc-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-top: 12px; }
        .soc-cash { padding: 6px 12px; border-radius: 99px; background: #ffd24a; color: #3a2a00; font-size: 0.78rem; font-weight: 800; }
        .soc-link {
          margin-left: auto; padding: 8px 14px; border-radius: 99px;
          background: #14215a; color: #fff; text-decoration: none;
          font-size: 0.82rem; font-weight: 800;
          transition: transform 0.2s ease;
        }
        .soc-link:hover { transform: translateX(3px); }
        .soc-link:focus-visible { outline: 3px solid #5b72f0; outline-offset: 2px; }

        @keyframes socShine { 0%, 60% { left: -70%; } 100% { left: 140%; } }
        @media (prefers-reduced-motion: reduce) {
          .soc *, .soc *::before, .soc *::after { animation: none !important; transition: none !important; }
        }
        @media (max-width: 380px) {
          .soc-amount { font-size: 1.45rem; }
          .soc-icon { width: 40px; height: 40px; }
        }
      `}</style>
    </div>
  );
}
