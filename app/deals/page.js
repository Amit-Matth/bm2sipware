'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function DealsPage() {
  const [config, setConfig] = useState({
    gen_discount: 30,
    sale_discount: 70,
    bulk_discount: 10,
    sale_title: 'Christmas Special'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/globalConfigs')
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
  }, []);

  const OFFERS = [
    {
      id: 'store',
      title: 'Store Discount',
      emoji: '🏷️',
      value: `₹${config.gen_discount} OFF`,
      gradient: 'linear-gradient(135deg, #243c8f, #3b5bdb)',
      glow: 'rgba(36, 60, 143, 0.2)',
      detail: 'Enjoy an automatic discount on your purchase.',
    },
    {
      id: 'christmas',
      title: config.sale_title || 'Christmas Special',
      emoji: '🎄',
      value: `₹${config.sale_discount} OFF`,
      gradient: 'linear-gradient(135deg, #f97316, #ef4444)',
      glow: 'rgba(249, 115, 22, 0.2)',
      detail: 'Celebrate the season with extra savings across the store.',
    },
    {
      id: 'bulk',
      title: 'Bulk Order Savings',
      emoji: '📦',
      value: `₹${config.bulk_discount} OFF`,
      gradient: 'linear-gradient(135deg, #a855f7, #ec4899)',
      glow: 'rgba(168, 85, 247, 0.2)',
      detail: 'Buy two or more of the same product and enjoy extra savings on each additional unit.',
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
                  <h3 className="deals-row-title">{offer.title}</h3>
                  <div className="deals-row-tag">Applied automatically</div>
                </div>
              </div>
              <p className="deals-row-detail">{offer.detail}</p>
            </div>

            <div className="deals-row-value">
              <span className="deals-row-value-text">{loading ? '...' : offer.value}</span>
            </div>
          </div>
        ))}
      </section>

      {/* ===== BULK GUIDE BAND ===== */}
      <section className="wrap deals-bulk-section">
        <div className="deals-bulk-card">
          <div className="deals-band-head">
            <div className="deals-bulk-icon-wrapper">
              <span className="deals-band-emoji">📦</span>
            </div>
            <div>
              <h2 className="deals-band-title">Bulk Order Guide</h2>
              <p className="deals-band-sub">
                Add two or more units of the exact same product &amp; design to your cart and bulk discount savings apply automatically per unit at checkout.
              </p>
            </div>
          </div>

          {/* 3 cards grid layout matching the design */}
          <div className="deals-guide-grid">
            {/* Card 1: 1 unit */}
            <div className="deals-guide-card">
              <div className="deals-guide-card-top">
                <span className="deals-guide-qty">1 unit</span>
                <span className="deals-guide-badge">Standard price</span>
              </div>
              <p className="deals-guide-desc">No bulk discount applied</p>
            </div>

            {/* Card 2: 2+ units */}
            <div className="deals-guide-card">
              <div className="deals-guide-card-top">
                <span className="deals-guide-qty">2+ units</span>
                <span className="deals-guide-badge">
                  Bulk rebate: ₹{config.bulk_discount}
                </span>
              </div>
              <p className="deals-guide-desc">Automatic discount on each extra unit</p>
            </div>

            {/* Card 3: Same Product & Design */}
            <div className="deals-guide-card">
              <div className="deals-guide-card-top">
                <span className="deals-guide-qty">Same Product &amp; Design</span>
                <span className="deals-guide-badge deals-guide-badge-wrap">Per item basis</span>
              </div>
              <p className="deals-guide-desc">Bulk discount applies to 2+ units of the exact same item &amp; design (e.g. 2 Mugs of Design A). Mixing different products or designs does not qualify.</p>
            </div>
          </div>

          <div className="deals-bulk-footer" style={{ marginTop: 32 }}>
            <Link href="/shop" className="deals-cta-link">
              Start Shopping <span className="deals-cta-arrow">→</span>
            </Link>
          </div>
        </div>
      </section>

      <style jsx>{`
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

        /* big outlined number */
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

        /* rail + dot */
        .deals-row-rail {
          position: relative;
        }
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

        /* body */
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
          margin: 0 0 4px;
          color: var(--ink, #0f172a);
          letter-spacing: -0.01em;
        }
        .deals-row-tag {
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: var(--mute, #64748b);
        }
        .deals-row-detail {
          margin: 0;
          max-width: 560px;
          font-size: 0.94rem;
          line-height: 1.65;
          color: var(--mute, #64748b);
        }

        /* value */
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

        /* BULK SECTION CARD */
        .deals-bulk-section {
          padding-bottom: 96px;
        }
        .deals-bulk-card {
          background: #ffffff;
          border: 1px solid var(--line, #e2e8f0);
          border-radius: 28px;
          padding: 44px 40px;
          box-shadow: 0 20px 40px -15px rgba(15, 23, 42, 0.04);
        }
        .deals-band-head {
          display: flex;
          align-items: flex-start;
          gap: 18px;
          margin-bottom: 28px;
        }
        .deals-bulk-icon-wrapper {
          width: 52px;
          height: 52px;
          min-width: 52px;
          border-radius: 16px;
          background: rgba(36, 60, 143, 0.08);
          border: 1px solid rgba(36, 60, 143, 0.14);
          display: grid;
          place-items: center;
        }
        .deals-band-emoji { font-size: 1.8rem; }
        .deals-band-title {
          font-size: clamp(1.6rem, 3.5vw, 2.2rem);
          font-weight: 900;
          letter-spacing: -0.025em;
          margin: 0 0 6px 0;
          color: var(--ink, #0f172a);
        }
        .deals-band-sub {
          font-size: 0.98rem;
          line-height: 1.65;
          color: var(--mute, #64748b);
          margin: 0;
        }

        /* 3 CARDS GUIDE GRID */
        .deals-guide-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          margin-bottom: 24px;
        }
        .deals-guide-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 18px;
          padding: 22px 20px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-height: 120px;
        }
        .deals-guide-card-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 14px;
        }
        .deals-guide-qty {
          font-size: 1.05rem;
          font-weight: 800;
          color: #0f172a;
          letter-spacing: -0.01em;
          white-space: nowrap;
        }
        .deals-guide-badge {
          display: inline-flex;
          align-items: center;
          padding: 6px 14px;
          border-radius: 9999px;
          font-size: 0.8rem;
          font-weight: 700;
          color: #243c8f;
          background: #eef2ff;
          border: 1px solid #e0e7ff;
          white-space: nowrap;
        }
        .deals-guide-badge-wrap {
          white-space: normal;
          text-align: center;
          line-height: 1.25;
        }
        .deals-guide-desc {
          font-size: 0.85rem;
          color: #64748b;
          margin: 0;
          line-height: 1.45;
        }

        .deals-bulk-footer {
          display: flex;
          justify-content: flex-start;
          align-items: center;
        }
        .deals-cta-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 0.95rem;
          font-weight: 700;
          color: #0f172a;
          text-decoration: none;
          transition: color 0.2s ease, transform 0.2s ease;
        }
        .deals-cta-link:hover {
          color: var(--blue, #243c8f);
        }
        .deals-cta-arrow { font-size: 1.1rem; transition: transform 0.2s ease; }
        .deals-cta-link:hover .deals-cta-arrow { transform: translateX(4px); }

        /* TABLET */
        @media (max-width: 980px) {
          .deals-row { grid-template-columns: 90px 28px 1fr; }
          .deals-row-value {
            grid-column: 3;
            justify-content: flex-start;
            padding: 0 0 32px 0;
          }
          .deals-row-body { padding-bottom: 14px; }
          .deals-guide-grid {
            grid-template-columns: 1fr;
          }
        }

        /* MOBILE */
        @media (max-width: 640px) {
          .deals-hero { padding: 36px 0 24px; }
          .deals-row { grid-template-columns: 52px 22px 1fr; column-gap: 10px; }
          .deals-row-num { font-size: 2.4rem; -webkit-text-stroke-width: 1.2px; }
          .deals-row-dot { width: 14px; height: 14px; margin: -7px 0 0 -7px; }
          .deals-row-left { gap: 12px; }
          .deals-row-title { font-size: 1.1rem; }
          .deals-bulk-card { padding: 32px 20px; }
          .deals-band-head { flex-direction: column; gap: 12px; }
        }
      `}</style>
    </div>
  );
}
