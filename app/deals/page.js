'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Loading from '@/app/loading';

export default function DealsPage() {
  const [config, setConfig] = useState({
    gen_discount: 30,
    sale_discount: 70,
    bulk_discount: 10,
    sale_title: 'Christmas Special'
  });
  const [loading, setLoading] = useState(true);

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

  if (loading) {
    return <Loading />;
  }

  const OFFERS = [
    {
      id: 'store',
      title: 'Extra Savings on Every Order',
      emoji: '🏷️',
      value: `₹${config.gen_discount} OFF`,
      gradient: 'linear-gradient(135deg, #243c8f, #3b5bdb)',
      glow: 'rgba(36, 60, 143, 0.2)',
      detail: 'Enjoy instant savings on every order you place.',
    },
    {
      id: 'christmas',
      title: config.sale_title || 'Christmas Special',
      emoji: '🎄',
      value: `₹${config.sale_discount} OFF`,
      gradient: 'linear-gradient(135deg, #f97316, #ef4444)',
      glow: 'rgba(249, 115, 22, 0.2)',
      detail: 'Enjoy festive savings on your favourite products with every order.',
    },
    {
      id: 'review',
      title: 'Review & Earn Cashback',
      emoji: '⭐',
      value: '₹50 Cashback',
      gradient: 'linear-gradient(135deg, #eab308, #ca8a04)',
      glow: 'rgba(234, 179, 8, 0.2)',
      detail: 'Share an honest review of your purchase and receive ₹50 cashback directly to your UPI after verification.',
    },
  ];

  return (
    <div className="deals-root">
      {/* ===== HERO ===== */}
      <section className="deals-hero">
        <div className="wrap deals-hero-inner">
          <span className="deals-eyebrow">
            <i className="deals-eyebrow-line" />
            Offers &amp; Savings
          </span>
          <h1 className="deals-hero-title">
            More Joy. <span style={{ whiteSpace: 'nowrap' }}>More Savings.</span>
          </h1>
          <p className="deals-hero-sub">
            Enjoy exclusive savings on your favourite products. All eligible discounts are applied automatically at checkout. No coupon codes needed.
          </p>
        </div>
      </section>

      {/* ===== OFFER ROWS (timeline style) ===== */}
      <section className="wrap deals-rows">
        {OFFERS.map((offer, i) => (
          <div
            key={offer.id}
            className="deals-row"
            style={{ '--g': offer.gradient, '--c': offer.glow }}
          >
            <div className="deals-row-num">{String(i + 1).padStart(2, '0')}</div>

            <div className="deals-row-rail">
              <span className="deals-row-dot" />
            </div>

            <div className="deals-row-body">
              <div className="deals-row-left">
                <span className="deals-row-emoji">{offer.emoji}</span>
                <div>
                  <h3 className="deals-row-title">
                    {loading && offer.id === 'christmas' ? (
                      <span className="deals-shimmer" style={{ width: 140, height: 24, borderRadius: 6, display: 'inline-block' }} />
                    ) : (
                      offer.title
                    )}
                  </h3>
                </div>
              </div>
              <p className="deals-row-detail">{offer.detail}</p>
            </div>

            <div className="deals-row-value">
              {loading ? (
                <span className="deals-shimmer" style={{ width: 130, height: 44, borderRadius: 12, display: 'inline-block' }} />
              ) : (
                <span className="deals-row-value-text">{offer.value}</span>
              )}
            </div>
          </div>
        ))}
      </section>

      {/* ===== BULK GUIDE ===== */}
      <section className="wrap deals-bulk-section">
        <div className="bk-divider">
          <span className="bk-divider-line" />
          <span className="deals-eyebrow">
            <i className="deals-eyebrow-line" />
            Extra Savings
          </span>
          <span className="bk-divider-line" />
        </div>

        <div className="bk-card">
          {/* decorations */}
          <span className="bk-orb bk-o1" />
          <span className="bk-orb bk-o2" />
          <span className="bk-grid" />
          <svg className="bk-spark bk-s1" width="22" height="22" viewBox="0 0 24 24"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="#fff" /></svg>
          <svg className="bk-spark bk-s2" width="14" height="14" viewBox="0 0 24 24"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="#93c5fd" /></svg>
          <svg className="bk-spark bk-s3" width="16" height="16" viewBox="0 0 24 24"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="#fff" /></svg>

          {/* LEFT */}
          <div className="bk-left">
            <div className="bk-icon">
              <span className="bk-emoji">📦</span>
            </div>
            <h2 className="bk-title">Bulk Order Savings</h2>
            <p className="bk-sub">
              Add 2 or more of the same product and design to your cart to unlock automatic savings at checkout.
            </p>
            <Link href="/shop" className="bk-cta">
              Start Shopping <span className="bk-arrow">→</span>
            </Link>
          </div>

          {/* RIGHT: ladder */}
          <div className="bk-right">
            {/* Tier 1 */}
            <div className="bk-tier bk-t1">
              <div className="bk-tier-art">
                <svg viewBox="0 0 64 64" width="56" height="56" fill="none">
                  <path d="M10 22l22-10 22 10v26L32 58 10 48z" fill="rgba(255,255,255,.14)" stroke="rgba(255,255,255,.7)" strokeWidth="2.5" strokeLinejoin="round" />
                  <path d="M10 22l22 10 22-10M32 32v26" stroke="rgba(255,255,255,.7)" strokeWidth="2.5" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="bk-tier-body">
                <div className="bk-tier-top">
                  <span className="bk-qty">1 unit</span>
                  <span className="bk-badge bk-badge-soft">Standard Price</span>
                </div>
                <p className="bk-desc">No bulk discount applied</p>
              </div>
            </div>

            {/* connector */}
            <div className="bk-link" aria-hidden="true">
              <span className="bk-link-line" />
              <span className="bk-link-dot" />
              <svg className="bk-link-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
            </div>

            {/* Tier 2 (highlight) */}
            <div className="bk-tier bk-t2">
              <div className="bk-tier-art bk-stack">
                <svg className="bk-box b1" viewBox="0 0 64 64" width="44" height="44" fill="none">
                  <path d="M10 22l22-10 22 10v26L32 58 10 48z" fill="#dbe4ff" stroke="#243c8f" strokeWidth="2.5" strokeLinejoin="round" />
                  <path d="M10 22l22 10 22-10M32 32v26" stroke="#243c8f" strokeWidth="2.5" strokeLinejoin="round" />
                </svg>
                <svg className="bk-box b2" viewBox="0 0 64 64" width="44" height="44" fill="none">
                  <path d="M10 22l22-10 22 10v26L32 58 10 48z" fill="#bac8ff" stroke="#243c8f" strokeWidth="2.5" strokeLinejoin="round" />
                  <path d="M10 22l22 10 22-10M32 32v26" stroke="#243c8f" strokeWidth="2.5" strokeLinejoin="round" />
                </svg>
                <svg className="bk-box b3" viewBox="0 0 64 64" width="44" height="44" fill="none">
                  <path d="M10 22l22-10 22 10v26L32 58 10 48z" fill="#91a7ff" stroke="#243c8f" strokeWidth="2.5" strokeLinejoin="round" />
                  <path d="M10 22l22 10 22-10M32 32v26" stroke="#243c8f" strokeWidth="2.5" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="bk-tier-body">
                <div className="bk-tier-top">
                  <span className="bk-qty bk-qty-dark">2+ units</span>
                  <span className="bk-badge bk-badge-hot">
                    {loading ? (
                      <span className="deals-shimmer" style={{ width: 180, height: 20, borderRadius: 99, display: 'inline-block' }} />
                    ) : (
                      `Save ₹${config.bulk_discount} on Each Extra Unit`
                    )}
                  </span>
                </div>
                <p className="bk-desc bk-desc-dark">
                  {loading ? (
                    <span className="deals-shimmer" style={{ width: '90%', height: 16, borderRadius: 4, display: 'inline-block' }} />
                  ) : (
                    `Get ₹${config.bulk_discount} off each additional unit when you buy 2 or more of the same product with the same design. Different products or designs aren't eligible.`
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <style jsx suppressHydrationWarning>{`
        @keyframes dealsShimmerAnim {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .deals-shimmer {
          background: linear-gradient(90deg, #cbd5e1 25%, #94a3b8 37%, #cbd5e1 63%);
          background-size: 200% 100%;
          animation: dealsShimmerAnim 1.4s infinite ease-in-out;
        }

        .deals-root {
          background: var(--bg, #F6F6F3);
          min-height: 100vh;
          color: var(--ink, #0f172a);
          overflow-x: hidden;
        }

        /* HERO */
        .deals-hero {
          position: relative;
          padding: 56px 0 40px;
          background: var(--bg, #F6F6F3);
          display: block;
        }
        .deals-hero-inner { position: relative; z-index: 2; }
        .deals-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          font-size: 0.78rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.18em;
          color: var(--blue, #243c8f);
          background: rgba(36, 60, 143, 0.06);
          padding: 6px 14px;
          border-radius: 99px;
          border: 1px solid rgba(36, 60, 143, 0.12);
        }
        .deals-eyebrow-line {
          display: inline-block;
          width: 24px;
          height: 2px;
          background: var(--blue, #243c8f);
        }
        .deals-hero-title {
          font-size: clamp(2.2rem, 4.5vw, 3.4rem);
          font-weight: 900;
          line-height: 1.15;
          letter-spacing: -0.03em;
          margin: 18px 0 16px;
          max-width: 900px;
          color: var(--ink, #0f172a);
        }
        .deals-hero-sub {
          font-size: 1.05rem;
          line-height: 1.65;
          color: var(--mute, #64748b);
          max-width: 680px;
          margin: 0;
          font-weight: 450;
        }

        /* ROWS — timeline */
        .deals-rows {
          padding-top: 36px;
          padding-bottom: 72px;
        }
        .deals-row {
          display: grid;
          grid-template-columns: 130px 36px 1fr auto;
          align-items: stretch;
          column-gap: 20px;
          border-bottom: 1px solid var(--line, #e2e8f0);
          transition: background 0.3s ease;
        }
        .deals-row:last-child { border-bottom: none; }
        .deals-row:hover { background: linear-gradient(90deg, var(--c), transparent 55%); }

        .deals-row-num {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          font-size: clamp(3.4rem, 6vw, 5rem);
          font-weight: 900;
          line-height: 1;
          letter-spacing: -0.05em;
          color: transparent;
          -webkit-text-stroke: 1.5px #cbd5e1;
          transition: -webkit-text-stroke-color 0.3s ease, transform 0.35s cubic-bezier(.2,.8,.2,1);
          user-select: none;
        }
        .deals-row:hover .deals-row-num {
          background: var(--g);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-stroke: 1.5px transparent;
          transform: translateX(-4px);
        }

        .deals-row-rail { position: relative; }
        .deals-row-rail::before {
          content: '';
          position: absolute;
          left: 50%;
          top: 0;
          bottom: 0;
          width: 2px;
          margin-left: -1px;
          background: var(--line, #e2e8f0);
        }
        .deals-row:first-child .deals-row-rail::before { top: 50%; }
        .deals-row:last-child .deals-row-rail::before { bottom: 50%; }
        .deals-row-dot {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 16px;
          height: 16px;
          margin: -8px 0 0 -8px;
          border-radius: 50%;
          background: #fff;
          border: 2px solid var(--blue, #243c8f);
          z-index: 2;
          transition: background 0.3s ease, box-shadow 0.3s ease, transform 0.3s ease, border-color 0.3s ease;
        }
        .deals-row:hover .deals-row-dot {
          background: var(--g);
          border-color: transparent;
          box-shadow: 0 0 0 7px var(--c);
          transform: scale(1.15);
        }

        .deals-row-body {
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 14px;
          padding: 32px 0;
        }
        .deals-row-left { display: flex; align-items: center; gap: 16px; }
        .deals-row-emoji { font-size: 2rem; }
        .deals-row-title {
          font-size: 1.25rem;
          font-weight: 800;
          line-height: 1.3;
          margin: 0;
          color: var(--ink, #0f172a);
          letter-spacing: -0.01em;
        }
        .deals-row-detail {
          margin: 0;
          max-width: 560px;
          font-size: 0.94rem;
          line-height: 1.65;
          color: var(--mute, #64748b);
        }

        .deals-row-value {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          padding: 32px 0 32px 12px;
        }
        .deals-row-value-text {
          font-size: clamp(2rem, 4vw, 3rem);
          font-weight: 900;
          letter-spacing: -0.03em;
          line-height: 1;
          white-space: nowrap;
          color: var(--blue, #243c8f);
          transition: transform 0.3s ease;
        }
        .deals-row:hover .deals-row-value-text {
          background: var(--g);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          transform: scale(1.06);
          transform-origin: right center;
        }

        /* =====================================================
           BULK CARD (new design)
           ===================================================== */
        .deals-bulk-section { padding-bottom: 96px; }

        .bk-divider {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 28px;
        }
        .bk-divider-line {
          flex: 1;
          height: 2px;
          border-radius: 2px;
          background: linear-gradient(90deg, transparent, var(--line, #e2e8f0));
        }
        .bk-divider-line:last-child {
          background: linear-gradient(270deg, transparent, var(--line, #e2e8f0));
        }

        .bk-card {
          position: relative;
          overflow: hidden;
          display: grid;
          grid-template-columns: 1fr 1.05fr;
          gap: clamp(28px, 5vw, 64px);
          align-items: center;
          padding: clamp(32px, 5vw, 60px);
          border-radius: 32px;
          color: #fff;
          background: linear-gradient(135deg, #1b2c6e 0%, #243c8f 45%, #3b5bdb 100%);
          box-shadow: 0 30px 60px -20px rgba(36, 60, 143, 0.5);
        }

        /* decorations */
        .bk-orb { position: absolute; border-radius: 50%; pointer-events: none; }
        .bk-o1 {
          width: 420px; height: 420px; right: -120px; top: -140px;
          background: radial-gradient(circle, rgba(147, 197, 253, 0.45), transparent 70%);
          animation: bkPulse 6s ease-in-out infinite;
        }
        .bk-o2 {
          width: 320px; height: 320px; left: -100px; bottom: -140px;
          background: radial-gradient(circle, rgba(255, 255, 255, 0.18), transparent 70%);
          animation: bkPulse 8s ease-in-out infinite reverse;
        }
        .bk-grid {
          position: absolute; inset: 0; pointer-events: none; opacity: 0.5;
          background-image:
            linear-gradient(rgba(255, 255, 255, 0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.06) 1px, transparent 1px);
          background-size: 38px 38px;
          -webkit-mask-image: radial-gradient(ellipse at 70% 40%, #000 20%, transparent 75%);
          mask-image: radial-gradient(ellipse at 70% 40%, #000 20%, transparent 75%);
        }
        .bk-spark { position: absolute; pointer-events: none; animation: bkTwinkle 3s ease-in-out infinite; }
        .bk-s1 { top: 9%; left: 46%; }
        .bk-s2 { bottom: 12%; left: 42%; animation-delay: 1s; }
        .bk-s3 { top: 14%; right: 5%; animation-delay: 2s; }

        /* LEFT */
        .bk-left { position: relative; z-index: 2; }
        .bk-icon {
          width: 64px; height: 64px; border-radius: 20px;
          display: grid; place-items: center;
          background: rgba(255, 255, 255, 0.14);
          border: 1px solid rgba(255, 255, 255, 0.28);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          margin-bottom: 22px;
          animation: bkBob 4s ease-in-out infinite;
        }
        .bk-emoji { font-size: 2rem; }
        .bk-title {
          font-size: clamp(2rem, 4.4vw, 3rem);
          font-weight: 900;
          line-height: 1.08;
          letter-spacing: -0.03em;
          margin: 0 0 14px;
          color: #fff;
        }
        .bk-sub {
          font-size: 1.02rem;
          line-height: 1.7;
          color: rgba(255, 255, 255, 0.82);
          margin: 0 0 30px;
          max-width: 46ch;
          padding-left: 16px;
          border-left: 3px solid rgba(147, 197, 253, 0.8);
        }
        .bk-cta {
          position: relative;
          overflow: hidden;
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 14px 26px;
          border-radius: 99px;
          background: #fff;
          color: #1b2c6e;
          font-weight: 800;
          font-size: 0.98rem;
          text-decoration: none;
          box-shadow: 0 14px 28px rgba(0, 0, 0, 0.22);
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }
        .bk-cta::after {
          content: '';
          position: absolute; top: 0; left: -80%;
          width: 50%; height: 100%;
          background: linear-gradient(100deg, transparent, rgba(59, 91, 219, 0.25), transparent);
          transform: skewX(-20deg);
          animation: bkSweep 3.4s ease-in-out infinite;
        }
        .bk-cta:hover { transform: translateY(-3px) scale(1.03); box-shadow: 0 20px 34px rgba(0, 0, 0, 0.3); }
        .bk-arrow { font-size: 1.15rem; transition: transform 0.2s ease; }
        .bk-cta:hover .bk-arrow { transform: translateX(5px); }

        /* RIGHT: ladder */
        .bk-right {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: stretch;
        }
        .bk-tier {
          display: grid;
          grid-template-columns: auto 1fr;
          gap: 18px;
          align-items: center;
          padding: 20px 22px;
          border-radius: 22px;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        .bk-tier:hover { transform: translateY(-4px); }

        /* tier 1: glass */
        .bk-t1 {
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.22);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
        }
        .bk-tier-art { display: grid; place-items: center; width: 72px; height: 72px; border-radius: 18px; background: rgba(255, 255, 255, 0.1); }

        /* tier 2: highlight */
        .bk-t2 {
          position: relative;
          background: #fff;
          color: #0f172a;
          padding: 24px 24px;
          box-shadow: 0 0 0 3px rgba(147, 197, 253, 0.55), 0 26px 50px -14px rgba(0, 0, 0, 0.4);
        }
        .bk-t2::before {
          content: '';
          position: absolute; inset: -3px;
          border-radius: 25px;
          background: linear-gradient(120deg, #93c5fd, #fff, #93c5fd);
          background-size: 220% auto;
          z-index: -1;
          animation: bkShine 4s linear infinite;
        }
        .bk-t2:hover { box-shadow: 0 0 0 3px rgba(147, 197, 253, 0.8), 0 32px 60px -14px rgba(0, 0, 0, 0.5); }
        .bk-t2 .bk-tier-art { background: #eef2ff; width: 84px; height: 84px; position: relative; }

        /* stacked boxes */
        .bk-stack { position: relative; }
        .bk-box { position: absolute; }
        .bk-box.b1 { transform: translate(-8px, 14px); animation: bkStack1 3.6s ease-in-out infinite; }
        .bk-box.b2 { transform: translate(8px, 6px);  animation: bkStack2 3.6s ease-in-out infinite; }
        .bk-box.b3 { transform: translate(-2px, -8px); animation: bkStack3 3.6s ease-in-out infinite; }

        .bk-tier-body { min-width: 0; }
        .bk-tier-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 10px;
        }
        .bk-qty { font-size: 1.25rem; font-weight: 900; letter-spacing: -0.02em; color: #fff; white-space: nowrap; }
        .bk-qty-dark { color: #0f172a; }
        .bk-badge {
          display: inline-flex; align-items: center;
          padding: 6px 14px; border-radius: 99px;
          font-size: 0.8rem; font-weight: 800; white-space: nowrap;
        }
        .bk-badge-soft { background: rgba(255, 255, 255, 0.16); color: #fff; border: 1px solid rgba(255, 255, 255, 0.28); }
        .bk-badge-hot {
          background: linear-gradient(135deg, #243c8f, #3b5bdb);
          color: #fff;
          box-shadow: 0 8px 18px rgba(36, 60, 143, 0.35);
          animation: bkBadge 2.4s ease-in-out infinite;
        }
        .bk-desc { margin: 0; font-size: 0.9rem; line-height: 1.55; color: rgba(255, 255, 255, 0.78); }
        .bk-desc-dark { color: #475569; }

        /* connector */
        .bk-link {
          position: relative;
          height: 54px;
          display: flex; align-items: center; justify-content: center;
        }
        .bk-link-line {
          position: absolute; left: 50%; top: 4px; bottom: 4px;
          width: 0; margin-left: -1px;
          border-left: 2px dashed rgba(255, 255, 255, 0.55);
        }
        .bk-link-dot {
          position: absolute; left: 50%; top: 4px;
          width: 10px; height: 10px; margin-left: -5px;
          border-radius: 50%; background: #93c5fd;
          box-shadow: 0 0 0 5px rgba(147, 197, 253, 0.3);
          animation: bkTravel 2.4s ease-in-out infinite;
        }
        .bk-link-arrow {
          position: relative;
          background: rgba(255, 255, 255, 0.16);
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          padding: 5px; width: 30px; height: 30px;
        }

        /* keyframes */
        @keyframes bkPulse { 0%, 100% { transform: scale(0.92); opacity: 0.7; } 50% { transform: scale(1.1); opacity: 1; } }
        @keyframes bkTwinkle { 0%, 100% { transform: scale(0.6) rotate(0); opacity: 0.4; } 50% { transform: scale(1.2) rotate(45deg); opacity: 1; } }
        @keyframes bkBob { 0%, 100% { transform: translateY(0) rotate(-3deg); } 50% { transform: translateY(-8px) rotate(3deg); } }
        @keyframes bkSweep { 0%, 60% { left: -80%; } 100% { left: 140%; } }
        @keyframes bkShine { to { background-position: 220% center; } }
        @keyframes bkBadge { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); } }
        @keyframes bkTravel { 0% { top: 4px; opacity: 0; } 15% { opacity: 1; } 85% { opacity: 1; } 100% { top: calc(100% - 14px); opacity: 0; } }
        @keyframes bkStack1 { 0%, 100% { transform: translate(-8px, 14px); } 50% { transform: translate(-8px, 10px); } }
        @keyframes bkStack2 { 0%, 100% { transform: translate(8px, 6px); } 50% { transform: translate(8px, 1px); } }
        @keyframes bkStack3 { 0%, 100% { transform: translate(-2px, -8px); } 50% { transform: translate(-2px, -15px); } }

        @media (prefers-reduced-motion: reduce) {
          .bk-card *, .bk-card *::before, .bk-card *::after { animation: none !important; }
        }

        /* TABLET */
        @media (max-width: 980px) {
          .deals-row { grid-template-columns: 90px 28px 1fr; }
          .deals-row-value {
            grid-column: 3;
            justify-content: flex-start;
            padding: 0 0 32px 0;
          }
          .deals-row-body { padding-bottom: 14px; }

          .bk-card { grid-template-columns: 1fr; }
          .bk-s1, .bk-s2 { display: none; }
        }

        /* MOBILE */
        @media (max-width: 640px) {
          .deals-hero { padding: 36px 0 24px; }
          .deals-row { grid-template-columns: 52px 22px 1fr; column-gap: 10px; }
          .deals-row-num { font-size: 2.4rem; -webkit-text-stroke-width: 1.2px; }
          .deals-row-dot { width: 14px; height: 14px; margin: -7px 0 0 -7px; }
          .deals-row-left { gap: 12px; }
          .deals-row-title { font-size: 1.1rem; }

          .bk-card { border-radius: 24px; padding: 28px 18px; }
          .bk-tier { grid-template-columns: 1fr; justify-items: start; gap: 14px; padding: 18px; }
          .bk-tier-body { width: 100%; }
          .bk-tier-art { width: 60px; height: 60px; }
          .bk-t2 .bk-tier-art { width: 76px; height: 76px; }
        }
      `}</style>
    </div>
  );
}
