'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { inr } from '@/lib/format';
import { useCart } from '@/components/CartProvider';

const urlEndpoint = 'https://ik.imagekit.io/bm2sipware';
const HERO_LOGO_URL = 'https://ik.imagekit.io/bm2sipware/SIPWARE.png?updatedAt=1797350578896';
const SLIDE_INTERVAL_MS = 5500;

function optimizeImgUrl(src, width = 900) {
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

  let finalUrl = str;
  if (!str.startsWith('http://') && !str.startsWith('https://') && !str.startsWith('data:')) {
    finalUrl = str.startsWith('/') ? `${urlEndpoint}${str}` : `${urlEndpoint}/${str}`;
  }
  if (finalUrl.includes('ik.imagekit.io') && !finalUrl.includes('tr=')) {
    const sep = finalUrl.includes('?') ? '&' : '?';
    finalUrl = `${finalUrl}${sep}tr=w-${width},q-82,f-auto`;
  }
  return finalUrl;
}

const isBaseProduct = (p) => {
  if (!p) return true;
  if (p.is_base === true) return true;
  const combined = `${p.niche || ''} ${p.category || ''} ${p.product_type || ''} ${p.slug || ''} ${p.title || ''} ${p.name || ''}`.toLowerCase();
  return combined.includes('base') || combined.includes('plain');
};

const pad = (n) => String(n).padStart(2, '0');

export default function HomeHero({ heroProducts = [] }) {
  const { config: cartConfig } = useCart();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);
  const touchStartY = useRef(null);
  const touchDeltaX = useRef(0);
  const touchDeltaY = useRef(0);

  const products = Array.isArray(heroProducts) ? heroProducts.filter(Boolean) : [];
  const nonBaseProducts = useMemo(() => products.filter(p => !isBaseProduct(p)), [products]);
  const pairingProduct = products[2] || products[0] || null;

  const nicheProducts = useMemo(() => {
    const buckets = {
      Roots: [],
      Wealth: [],
      Relationships: [],
      Technology: []
    };

    nonBaseProducts.forEach((p) => {
      const nicheVal = (p.niche || p.category || '').toLowerCase();
      const text = `${p.niche || ''} ${p.category || ''} ${p.product_type || ''} ${p.title || ''} ${p.name || ''} ${p.slug || ''}`.toLowerCase();

      if (nicheVal.includes('root') || text.includes('root') || text.includes('heritage') || text.includes('jaat') || text.includes('desi') || text.includes('shiva') || text.includes('spiritual') || text.includes('culture') || text.includes('tradition')) {
        buckets.Roots.push(p);
      } else if (nicheVal.includes('wealth') || text.includes('wealth') || text.includes('crypto') || text.includes('trade') || text.includes('stock') || text.includes('sip dip') || text.includes('money') || text.includes('bull') || text.includes('hustle') || text.includes('finance')) {
        buckets.Wealth.push(p);
      } else if (nicheVal.includes('relat') || text.includes('relat') || text.includes('couple') || text.includes('love') || text.includes('bond') || text.includes('friend') || text.includes('heart') || text.includes('together') || text.includes('family')) {
        buckets.Relationships.push(p);
      } else if (nicheVal.includes('tech') || text.includes('tech') || text.includes('code') || text.includes('dev') || text.includes('bug') || text.includes('ai') || text.includes('cyber') || text.includes('program') || text.includes('software')) {
        buckets.Technology.push(p);
      }
    });

    const getProductType = (p) => {
      if (!p) return 'other';
      const pt = (p.product_type || p.category || '').trim().toLowerCase();
      const name = (p.name || p.title || '').trim().toLowerCase();

      if (pt.includes('black ceramic') || name.includes('black ceramic') || name.includes('black mug')) return 'black_mug';
      if (pt.includes('white ceramic') || name.includes('white ceramic') || name.includes('white mug')) return 'white_mug';
      if (pt.includes('enamel') || name.includes('enamel')) return 'enamel_mug';
      if (pt.includes('stainless') || name.includes('stainless') || name.includes('steel bottle')) return 'steel_bottle';
      if (pt.includes('sipper') || pt.includes('aluminium') || name.includes('sipper') || name.includes('aluminium')) return 'sipper_bottle';
      return pt || name || 'other';
    };

    const getDesignPrefix = (p) => {
      if (!p) return '';
      const name = (p.name || p.title || '').trim();
      const parts = name.split('|');
      return (parts[0] || name).trim().toLowerCase();
    };

    const shuffle = (arr) => {
      const res = [...arr];
      for (let i = res.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [res[i], res[j]] = [res[j], res[i]];
      }
      return res;
    };

    const getPureBucket = (key) => {
      const b = buckets[key];
      if (!b || b.length === 0) return [];

      const selected = [];
      const seenDesigns = new Set();
      const seenTypes = new Set();

      // Pass 1: Unique design AND unique product type
      for (const p of b) {
        if (selected.length >= 3) break;
        const design = getDesignPrefix(p);
        const pType = getProductType(p);

        if (design && !seenDesigns.has(design) && !seenTypes.has(pType)) {
          seenDesigns.add(design);
          seenTypes.add(pType);
          selected.push(p);
        }
      }

      // Pass 2: Unique design only
      if (selected.length < 3) {
        for (const p of b) {
          if (selected.length >= 3) break;
          const design = getDesignPrefix(p);
          if (design && !seenDesigns.has(design)) {
            seenDesigns.add(design);
            seenTypes.add(getProductType(p));
            selected.push(p);
          }
        }
      }

      // Pass 3: Remaining items
      if (selected.length < 3) {
        for (const p of b) {
          if (selected.length >= 3) break;
          if (!selected.includes(p)) {
            selected.push(p);
          }
        }
      }

      return selected.slice(0, 3);
    };

    return {
      Roots: getPureBucket('Roots'),
      Wealth: getPureBucket('Wealth'),
      Relationships: getPureBucket('Relationships'),
      Technology: getPureBucket('Technology')
    };
  }, [nonBaseProducts, products]);

  const nicheSlidesConfig = [
    {
      key: 'roots',
      nicheName: 'Roots',
      eyebrow: 'Roots Collection',
      titlePrefix: 'Gifts Rooted in ',
      titleAccent: 'Heritage',
      desc: 'Celebrate faith, culture, and timeless Indian traditions with vibrant ceramic mugs and stainless steel bottles crafted for daily inspiration.',
      shopHref: '/shop?cat=Roots',
      btnLabel: 'Explore Roots',
      products: nicheProducts.Roots
    },
    {
      key: 'wealth',
      nicheName: 'Wealth',
      eyebrow: 'Wealth & Hustle',
      titlePrefix: 'Designed for ',
      titleAccent: 'Traders & Dreamers',
      desc: 'Bold statement sipware for crypto believers, stock market enthusiasts, and ambitious minds who make every sip count.',
      shopHref: '/shop?cat=Wealth',
      btnLabel: 'Explore Wealth',
      products: nicheProducts.Wealth
    },
    {
      key: 'relationships',
      nicheName: 'Relationships',
      eyebrow: 'Relationships & Bonding',
      titlePrefix: 'Celebrate Every ',
      titleAccent: 'Special Bond',
      desc: 'Thoughtful sipware created for couples, best friends, and family — turning shared cups of tea and coffee into memorable everyday moments.',
      shopHref: '/shop?cat=Relationships',
      btnLabel: 'Explore Relationships',
      products: nicheProducts.Relationships
    },
    {
      key: 'technology',
      nicheName: 'Technology',
      eyebrow: 'Technology & Tech Vibe',
      titlePrefix: 'Crafted for ',
      titleAccent: 'Devs & Techies',
      desc: 'Clean, geeky, and expressive designs tailored for developers, programmers, and tech creators powering through their day.',
      shopHref: '/shop?cat=Technology',
      btnLabel: 'Explore Tech',
      products: nicheProducts.Technology
    }
  ];

  const discountSum = Number(cartConfig?.gen_discount || 0) + Number(cartConfig?.sale_discount || 0);

  const totalSlides = 5;

  const goTo = useCallback((idx) => {
    setActive(((idx % totalSlides) + totalSlides) % totalSlides);
  }, []);

  const next = useCallback(() => goTo(active + 1), [active, goTo]);
  const prev = useCallback(() => goTo(active - 1), [active, goTo]);

  const onTouchStart = (e) => {
    // If the user tapped on a link, button, or interactive element inside hero, don't hijack swipe
    if (e.target && e.target.closest && e.target.closest('a, button, input, select, textarea')) {
      touchStartX.current = null;
      touchStartY.current = null;
      return;
    }
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    touchDeltaX.current = 0;
    touchDeltaY.current = 0;
    setPaused(true);
  };

  const onTouchMove = (e) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    touchDeltaX.current = e.touches[0].clientX - touchStartX.current;
    touchDeltaY.current = e.touches[0].clientY - touchStartY.current;
  };

  const onTouchEnd = () => {
    if (touchStartX.current !== null && touchStartY.current !== null) {
      const absX = Math.abs(touchDeltaX.current);
      const absY = Math.abs(touchDeltaY.current);

      // Only trigger horizontal carousel swipe if horizontal movement > 60px and dominant over vertical scrolling
      if (absX > 60 && absX > absY * 2) {
        if (touchDeltaX.current < 0) next();
        else prev();
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
    touchDeltaX.current = 0;
    touchDeltaY.current = 0;
    setPaused(false);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') next();
    else if (e.key === 'ArrowLeft') prev();
  };



  const getPriceInfo = (p) => {
    const selling = Number(p?.original_price ?? p?.price ?? 0);
    const mrp = selling + discountSum;
    const hasDisc = discountSum > 0 && mrp > selling && selling > 0;
    const pct = hasDisc ? Math.round(((mrp - selling) / mrp) * 100) : 0;
    return { selling, mrp, hasDisc, pct };
  };

  const trustItems = [
    'Free Pan-India Shipping',
    'Safe & Secure Packaging',
    'Fade-Proof Prints',
    'Microwave Safe Mugs',
    'Leak-Proof Sippers',
    'Extra Savings on Prepaid'
  ];

  return (
    <section
      className="hh"
      aria-label="Featured showcase"
      onKeyDown={onKeyDown}
    >
      <style suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `
        .hh {
          --hh-bg: #F6F6F3;
          --hh-surface: #EFEFEA;
          --hh-ink: #141A22;
          --hh-mute: #5E6673;
          --hh-line: #E0E0D9;
          --hh-accent: #243C8F;
          --hh-accent-dark: #1B2E70;
          position: relative;
          width: 100%;
          padding: 0;
          background: var(--hh-bg);
          color: var(--hh-ink);
          border-bottom: 1px solid var(--hh-line);
          overflow: hidden;
        }



        /* Carousel viewport */
        .hh-shell {
          position: relative;
          max-width: var(--page-width, 1400px);
          margin: 0 auto;
          padding: 20px var(--page-gutter, 20px) 18px;
        }
        .hh-viewport {
          position: relative;
          width: 100%;
          display: grid;
          grid-template-columns: 1fr;
          grid-template-rows: auto;
        }
        .hh-slide {
          grid-area: 1 / 1;
          display: grid;
          grid-template-columns: 1fr;
          gap: 22px;
          align-items: center;
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transform: translateY(16px) scale(0.985);
          transition: opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1), visibility 0.6s ease;
          will-change: opacity, transform;
        }
        .hh-slide.is-active {
          opacity: 1;
          visibility: visible;
          pointer-events: auto;
          transform: translateY(0) scale(1);
          z-index: 2;
        }

        /* Staggered content cascade on slide activation */
        .hh-slide .hh-eyebrow,
        .hh-slide .hh-title,
        .hh-slide .hh-desc,
        .hh-slide .hh-actions,
        .hh-slide .hh-visual {
          opacity: 0;
          transform: translateY(12px);
          transition: opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1), transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .hh-slide.is-active .hh-eyebrow {
          opacity: 1;
          transform: translateY(0);
          transition-delay: 0.08s;
        }
        .hh-slide.is-active .hh-title {
          opacity: 1;
          transform: translateY(0);
          transition-delay: 0.15s;
        }
        .hh-slide.is-active .hh-desc {
          opacity: 1;
          transform: translateY(0);
          transition-delay: 0.22s;
        }
        .hh-slide.is-active .hh-actions {
          opacity: 1;
          transform: translateY(0);
          transition-delay: 0.28s;
        }
        .hh-slide.is-active .hh-visual {
          opacity: 1;
          transform: translateY(0);
          transition-delay: 0.18s;
        }

        /* Copy column */
        .hh-copy {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          text-align: left;
          min-width: 0;
        }
        .hh-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 12px;
          border-radius: 999px;
          background: rgba(36, 60, 143, 0.07);
          border: 1px solid rgba(36, 60, 143, 0.16);
          color: var(--hh-accent);
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          margin-bottom: 14px;
        }
        .hh-eyebrow-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--hh-accent);
        }
        .hh-title {
          margin: 0 0 12px;
          font-size: clamp(2.05rem, 8.2vw, 4.3rem);
          font-weight: 800;
          line-height: 1.03;
          letter-spacing: -0.035em;
          color: var(--hh-ink);
        }
        .hh-title-accent {
          position: relative;
          display: inline-block;
          color: var(--hh-accent);
        }
        .hh-title-accent::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0.04em;
          height: 3px;
          background: var(--hh-accent);
          border-radius: 2px;
          opacity: 0.25;
        }
        .hh-desc {
          margin: 0 0 20px;
          color: var(--hh-mute);
          font-size: 0.96rem;
          line-height: 1.6;
          max-width: 48ch;
        }
        .hh-desc b {
          color: var(--hh-ink);
          font-weight: 700;
        }

        .hh-spot-price {
          display: flex;
          align-items: baseline;
          gap: 10px;
          flex-wrap: wrap;
          margin: 0 0 20px;
        }
        .hh-spot-now {
          font-size: clamp(1.45rem, 4vw, 1.9rem);
          font-weight: 800;
          color: var(--hh-ink);
          letter-spacing: -0.02em;
        }
        .hh-spot-mrp {
          font-size: 0.95rem;
          color: var(--hh-mute);
          text-decoration: line-through;
        }
        .hh-spot-off {
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: var(--hh-accent);
          background: rgba(36, 60, 143, 0.09);
          padding: 4px 10px;
          border-radius: 999px;
        }

        /* CTA Buttons */
        .hh-actions {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          width: 100%;
        }
        .hh-btn-primary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: var(--hh-accent);
          color: #fff;
          border: 1px solid var(--hh-accent);
          border-radius: 999px;
          padding: 13px 24px;
          font-size: 0.92rem;
          font-weight: 700;
          text-decoration: none;
          transition: background 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
          flex: 1 1 auto;
          min-width: 148px;
        }
        .hh-btn-primary:hover {
          background: var(--hh-accent-dark);
          border-color: var(--hh-accent-dark);
          transform: translateY(-1px);
          box-shadow: 0 10px 24px -10px rgba(36, 60, 143, 0.55);
        }
        .hh-btn-ghost {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          background: transparent;
          color: var(--hh-ink);
          border: 1px solid var(--hh-ink);
          border-radius: 999px;
          padding: 13px 22px;
          font-size: 0.92rem;
          font-weight: 700;
          text-decoration: none;
          transition: background 0.2s ease, color 0.2s ease;
          flex: 1 1 auto;
          min-width: 132px;
        }
        .hh-btn-ghost:hover {
          background: var(--hh-ink);
          color: #fff;
        }

        /* Slide 1: Real product showcase grid (mobile-first: sits first!) */
        .hh-visual {
          order: -1;
          min-width: 0;
          width: 100%;
        }
        .hh-mosaic {
          display: grid;
          grid-template-columns: 1.2fr 0.8fr;
          grid-template-rows: 1fr 1fr;
          gap: 10px;
          height: clamp(270px, 68vw, 490px);
        }
        .hh-mosaic-single {
          grid-template-columns: 1fr;
          grid-template-rows: 1fr;
        }
        .hh-mosaic-double {
          grid-template-columns: 1fr 1fr;
          grid-template-rows: 1fr;
        }
        .hh-tile {
          position: relative;
          display: block;
          overflow: hidden;
          border-radius: 16px;
          background: var(--hh-surface);
          border: 1px solid rgba(20, 26, 34, 0.08);
          text-decoration: none;
          color: inherit;
          min-height: 0;
        }
        .hh-tile-main {
          grid-row: 1 / -1;
        }
        .hh-tile img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .hh-tile:hover img {
          transform: scale(1.04);
        }
        .hh-tile-scrim {
          position: absolute;
          inset: auto 0 0 0;
          padding: 28px 12px 10px;
          background: linear-gradient(to top, rgba(20, 26, 34, 0.78), rgba(20, 26, 34, 0));
          color: #fff;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .hh-tile-niche {
          font-size: 0.62rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(255, 255, 255, 0.8);
        }
        .hh-tile-name {
          font-size: 0.78rem;
          font-weight: 700;
          line-height: 1.2;
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .hh-tile-price {
          font-size: 0.76rem;
          font-weight: 800;
          color: #DBEAFE;
        }
        .hh-tile-badge {
          position: absolute;
          top: 10px;
          left: 10px;
          background: rgba(20, 26, 34, 0.86);
          color: #fff;
          font-size: 0.64rem;
          font-weight: 800;
          letter-spacing: 0.04em;
          padding: 4px 8px;
          border-radius: 999px;
          backdrop-filter: blur(6px);
        }

        /* Slide 2: Two-panel uncropped showcase (cover + artwork or 2nd product) */
        .hh-spot-pair {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
          width: 100%;
          align-items: center;
        }
        .hh-spot-card {
          position: relative;
          display: block;
          width: 100%;
          aspect-ratio: 1 / 1;
          border-radius: 16px;
          overflow: hidden;
          background: #E6E8EB;
          border: 1px solid rgba(20, 26, 34, 0.08);
          box-shadow: 0 18px 40px -26px rgba(20, 26, 34, 0.28);
          text-decoration: none;
          color: inherit;
        }
        .hh-spot-card img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
          background: #E6E8EB;
          transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .hh-spot-card:hover img {
          transform: scale(1.035);
        }
        .hh-spot-card.is-cover img {
          object-fit: cover;
        }
        .hh-spot-tag {
          position: absolute;
          left: 10px;
          bottom: 10px;
          z-index: 2;
          background: rgba(20, 26, 34, 0.82);
          color: #fff;
          font-size: 0.64rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          padding: 4px 9px;
          border-radius: 999px;
          backdrop-filter: blur(6px);
        }

        /* Slide 3: Custom gifting stage */
        .hh-brand-stage {
          display: grid;
          grid-template-columns: 1.15fr 0.85fr;
          gap: 12px;
          height: clamp(250px, 60vw, 430px);
          align-items: stretch;
        }
        .hh-brand-card {
          position: relative;
          border-radius: 18px;
          overflow: hidden;
          background: #0F172A;
          border: 1px solid rgba(20, 26, 34, 0.1);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
        }
        .hh-brand-card img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
          border-radius: 10px;
        }
        .hh-brand-side {
          display: flex;
          flex-direction: column;
          gap: 12px;
          min-height: 0;
        }
        .hh-brand-product {
          position: relative;
          flex: 1;
          border-radius: 16px;
          overflow: hidden;
          background: var(--hh-surface);
          border: 1px solid rgba(20, 26, 34, 0.08);
          display: block;
        }
        .hh-brand-product img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .hh-brand-meta {
          background: #fff;
          border: 1px solid var(--hh-line);
          border-radius: 14px;
          padding: 12px 14px;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .hh-brand-meta strong {
          font-size: 0.82rem;
          color: var(--hh-ink);
          font-weight: 800;
        }
        .hh-brand-meta span {
          font-size: 0.72rem;
          color: var(--hh-mute);
        }

        /* Carousel controls bar */
        .hh-controls {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-top: 20px;
          padding-top: 14px;
          border-top: 1px solid var(--hh-line);
        }
        .hh-dots {
          display: flex;
          align-items: center;
          gap: 8px;
          flex: 1;
          max-width: 480px;
        }
        .hh-bar-btn {
          position: relative;
          flex: 1;
          height: 28px;
          padding: 0;
          border: 0;
          background: transparent;
          cursor: pointer;
          display: flex;
          align-items: center;
        }
        .hh-bar-track {
          position: relative;
          width: 100%;
          height: 3px;
          border-radius: 999px;
          background: #D5D5CE;
          overflow: hidden;
        }
        .hh-bar-fill {
          position: absolute;
          inset: 0;
          background: var(--hh-accent);
          transform-origin: left center;
          transform: scaleX(0);
        }
        .hh-bar-btn.is-done .hh-bar-fill {
          transform: scaleX(1);
          background: rgba(36, 60, 143, 0.45);
        }
        .hh-bar-btn.is-active .hh-bar-fill {
          animation-name: hhProgress;
          animation-timing-function: linear;
          animation-fill-mode: forwards;
        }
        .hh.is-paused .hh-bar-btn.is-active .hh-bar-fill {
          animation-play-state: paused;
        }
        @keyframes hhProgress {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        .hh-counter-wrap {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .hh-counter {
          font-size: 0.74rem;
          font-weight: 700;
          color: var(--hh-mute);
          font-variant-numeric: tabular-nums;
          letter-spacing: 0.04em;
        }
        .hh-counter b {
          color: var(--hh-ink);
        }
        .hh-arrows {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .hh-arrow-btn {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 1px solid var(--hh-line);
          background: #fff;
          color: var(--hh-ink);
          display: grid;
          place-items: center;
          cursor: pointer;
          transition: border-color 0.2s ease, background 0.2s ease, color 0.2s ease;
        }
        .hh-arrow-btn:hover {
          border-color: var(--hh-accent);
          background: var(--hh-accent);
          color: #fff;
        }

        /* Editorial infinite marquee trust strip (like /deals ticker) */
        .hh-trust {
          border-top: 1px solid var(--hh-line);
          background: #fff;
          overflow: hidden;
          padding: 13px 0;
          user-select: none;
        }
        .hh-marquee-track {
          display: flex;
          width: max-content;
          animation: hhMarquee 30s linear infinite;
          will-change: transform;
        }
        .hh-trust:hover .hh-marquee-track {
          animation-play-state: paused;
        }
        .hh-marquee-run {
          display: flex;
          align-items: center;
          flex-shrink: 0;
        }
        .hh-trust-item {
          display: inline-flex;
          align-items: center;
          gap: 24px;
          padding-right: 24px;
          white-space: nowrap;
          font-size: 0.78rem;
          font-weight: 800;
          color: var(--hh-ink);
          letter-spacing: 0.04em;
          text-transform: uppercase;
          flex-shrink: 0;
        }
        .hh-trust-star {
          font-style: normal;
          color: var(--hh-accent);
          font-size: 0.78rem;
          opacity: 0.85;
        }
        @keyframes hhMarquee {
          to { transform: translateX(-50%); }
        }

        /* Tablet & Desktop */
        @media (min-width: 768px) {
          .hh-shell {
            padding: 32px var(--page-gutter, 32px) 22px;
          }
          .hh-actions {
            width: auto;
          }
          .hh-btn-primary,
          .hh-btn-ghost {
            flex: 0 0 auto;
          }
          .hh-mosaic {
            height: 420px;
            gap: 12px;
          }
          .hh-tile-name {
            font-size: 0.88rem;
          }
        }

        @media (min-width: 960px) {
          .hh-shell {
            padding: 22px var(--page-gutter, 48px) 14px;
          }
          .hh-slide {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1.08fr);
            gap: clamp(32px, 4.5vw, 68px);
            min-height: clamp(380px, calc(100svh - 245px), 470px);
          }
          .hh-visual {
            order: 0;
          }
          .hh-desc {
            font-size: 1.04rem;
            margin-bottom: 24px;
          }
          .hh-mosaic {
            height: clamp(370px, calc(100svh - 255px), 456px);
            gap: 14px;
          }
          .hh-spot-pair {
            gap: 14px;
            max-height: clamp(340px, calc(100svh - 265px), 446px);
          }
          .hh-brand-stage {
            height: clamp(360px, calc(100svh - 265px), 446px);
          }
          .hh-controls {
            margin-top: 14px;
            padding-top: 10px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .hh-slide,
          .hh-slide *,
          .hh-tile img,
          .hh-spot-card img,
          .hh-marquee-track,
          .hh-bar-btn.is-active .hh-bar-fill {
            transition: none !important;
            animation: none !important;
          }
          .hh-bar-btn.is-active .hh-bar-fill {
            transform: scaleX(1);
          }
        }
      ` }} />



      <div className={`hh-shell ${paused ? 'is-paused' : ''}`}>
        <div
          className="hh-viewport"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          onTouchCancel={onTouchEnd}
        >
          {/* ================= SLIDES 1-4: 4 Niche Collections ================= */}
          {nicheSlidesConfig.map((slide, slideIdx) => {
            const slideProducts = slide.products;
            return (
              <div
                key={slide.key}
                className={`hh-slide ${active === slideIdx ? 'is-active' : ''}`}
                aria-hidden={active !== slideIdx}
              >
                <div className="hh-copy">
                  <span className="hh-eyebrow">
                    <span className="hh-eyebrow-dot" aria-hidden="true" />
                    {slide.eyebrow}
                  </span>

                  <h2 className="hh-title">
                    {slide.titlePrefix}
                    <span className="hh-title-accent">{slide.titleAccent}</span>
                  </h2>

                  <p className="hh-desc">{slide.desc}</p>

                  <div className="hh-actions">
                    <Link href={slide.shopHref} className="hh-btn-primary">
                      {slide.btnLabel} <span aria-hidden="true">&rarr;</span>
                    </Link>
                    <Link href="/custom-print" className="hh-btn-ghost">
                      Custom Print
                    </Link>
                  </div>
                </div>

                <div className="hh-visual">
                  {slideProducts.length > 0 ? (
                    <div className={`hh-mosaic ${slideProducts.length === 1 ? 'hh-mosaic-single' : slideProducts.length === 2 ? 'hh-mosaic-double' : ''}`}>
                      {slideProducts.map((item, idx) => {
                        const price = getPriceInfo(item);
                        const img = optimizeImgUrl(item.cover_img || item.design_img, idx === 0 ? 850 : 600);
                        const isMain = slideProducts.length >= 3 && idx === 0;
                        return (
                          <Link
                            key={item.id || item._id || item.slug || idx}
                            href={`/product/${item.slug || '#'}`}
                            className={`hh-tile ${isMain ? 'hh-tile-main' : ''}`}
                          >
                            {img && (
                              <img
                                src={img}
                                alt={item.title || item.name || 'BM2 Sipware Product'}
                                loading={idx === 0 ? 'eager' : 'lazy'}
                                fetchPriority={idx === 0 ? 'high' : undefined}
                              />
                            )}
                            {price.hasDisc && (
                              <span className="hh-tile-badge">-{price.pct}%</span>
                            )}
                            <div className="hh-tile-scrim">
                              {item.niche && <span className="hh-tile-niche">{item.niche}</span>}
                              <span className="hh-tile-name">{item.title || item.name}</span>
                              {price.selling > 0 && (
                                <span className="hh-tile-price">{inr(price.selling)}</span>
                              )}
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="hh-brand-card" style={{ height: 'clamp(260px, 64vw, 460px)' }}>
                      <img src={HERO_LOGO_URL} alt="SIPWARE" fetchPriority="high" loading="eager" />
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* ================= SLIDE 5: Custom Print Studio ================= */}
          <div className={`hh-slide ${active === 4 ? 'is-active' : ''}`} aria-hidden={active !== 4}>
            <div className="hh-copy">
              <span className="hh-eyebrow">
                <span className="hh-eyebrow-dot" aria-hidden="true" />
                Personal &amp; Custom
              </span>

              <h2 className="hh-title">
                Your Story,{' '}
                <span className="hh-title-accent">Printed</span>
              </h2>

              <p className="hh-desc">
                Upload your photo, quote, or custom artwork on ceramic mugs, enamel mugs, steel bottles, or sippers — safely packed and shipped across India.
              </p>

              <div className="hh-actions">
                <Link href="/custom-print" className="hh-btn-primary">
                  Customize Yours <span aria-hidden="true">&rarr;</span>
                </Link>
                <Link href="/shop" className="hh-btn-ghost">
                  Shop Collection
                </Link>
              </div>
            </div>

            <div className="hh-visual">
              <div className="hh-brand-stage">
                <div className="hh-brand-card">
                  <img
                    src={HERO_LOGO_URL}
                    alt="SIPWARE"
                    loading="lazy"
                  />
                </div>
                <div className="hh-brand-side">
                  {pairingProduct && (
                    <Link
                      href={`/product/${pairingProduct.slug || '#'}`}
                      className="hh-brand-product"
                    >
                      <img
                        src={optimizeImgUrl(pairingProduct.design_img || pairingProduct.cover_img, 600)}
                        alt={pairingProduct.title || pairingProduct.name || 'Custom Sipware example'}
                        loading="lazy"
                      />
                    </Link>
                  )}
                  <div className="hh-brand-meta">
                    <strong>Safe &amp; Secure Packaging</strong>
                    <span>Mugs, bottles &amp; sippers crafted to order</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Progress & Controls */}
        <div className="hh-controls">
          <div className="hh-dots" role="tablist" aria-label="Hero slides">
            {[
              'Roots',
              'Wealth',
              'Relationships',
              'Technology',
              'Custom Print'
            ].map((label, idx) => {
              const isActive = active === idx;
              return (
                <button
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Slide ${idx + 1}: ${label}`}
                  title={label}
                  className={`hh-bar-btn ${isActive ? 'is-active' : idx < active ? 'is-done' : ''}`}
                  onClick={() => goTo(idx)}
                >
                  <span className="hh-bar-track">
                    <span
                      key={isActive ? `active-${active}` : `idle-${idx}`}
                      className="hh-bar-fill"
                      style={isActive ? {
                        animationDuration: `${SLIDE_INTERVAL_MS}ms`,
                        animationPlayState: paused ? 'paused' : 'running'
                      } : undefined}
                      onAnimationEnd={isActive ? next : undefined}
                    />
                  </span>
                </button>
              );
            })}
          </div>

          <div className="hh-counter-wrap">
            <span className="hh-counter" aria-live="polite">
              <b>{pad(active + 1)}</b> / {pad(totalSlides)}
            </span>
            <div className="hh-arrows">
              <button
                type="button"
                className="hh-arrow-btn"
                onClick={prev}
                aria-label="Previous slide"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <button
                type="button"
                className="hh-arrow-btn"
                onClick={next}
                aria-label="Next slide"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Smooth infinite marquee trust strip (like /deals page) */}
      <div className="hh-trust" aria-label="Store highlights">
        <div className="hh-marquee-track">
          {[0, 1].map((dup) => (
            <div className="hh-marquee-run" key={dup} aria-hidden={dup === 1}>
              {[...trustItems, ...trustItems].map((item, i) => (
                <span key={`${dup}-${i}`} className="hh-trust-item">
                  {item}
                  <i className="hh-trust-star" aria-hidden="true">✦</i>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
