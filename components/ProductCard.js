'use client';

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { inr } from '@/lib/format';
import { useCart } from '@/components/CartProvider';

const urlEndpoint = 'https://ik.imagekit.io/bm2sipware';
const getImgUrl = (s) => {
  if (!s) return '';
  let str = '';
  if (typeof s === 'string') {
    str = s;
  } else if (typeof s === 'object' && s !== null) {
    str = s.url || s.filePath || s.thumbnailUrl || s.src || s.secure_url || s.path || '';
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

  // Optimize ImageKit URLs for crisp retina display and fast loading
  if (finalUrl.includes('ik.imagekit.io') && !finalUrl.includes('tr=')) {
    const separator = finalUrl.includes('?') ? '&' : '?';
    finalUrl = `${finalUrl}${separator}tr=w-600,q-80,f-auto`;
  }

  return finalUrl;
};

export const Img = ({ src, alt, fallback, priority = false, ...p }) => {
  const [err, setErr] = useState(false);
  const resolved = getImgUrl(src);
  if (err || !resolved) {
    if (fallback) {
      const fbResolved = getImgUrl(fallback);
      if (fbResolved) return <img src={fbResolved} alt={alt} loading={priority ? 'eager' : 'lazy'} {...p} />;
    }
    return null;
  }
  return (
    <img
      src={resolved}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      onError={() => setErr(true)}
      {...p}
    />
  );
};

export default function ProductCard({ p, priority = false }) {
  if (!p) return null;
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef(null);
  const { add, items = [], config } = useCart();

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const discountSum = Number(config?.gen_discount || 0) + Number(config?.sale_discount || 0);

  const title = p.title || p.name || 'Mug';
  const basePrice = Number(p.original_price ?? p.price ?? 0);
  const defaultSize =
    Array.isArray(p.sizes) && p.sizes.length > 0 && p.sizes[0]?.name
      ? p.sizes[0]
      : { name: '11 OZ (325 ml)', price: basePrice };

  const originalPrice = Number(defaultSize.price ?? basePrice ?? 0) || basePrice;
  const printedPrice = originalPrice + discountSum;
  const hasDiscount = printedPrice > originalPrice && printedPrice > 0 && originalPrice > 0;
  const discountPct = hasDiscount ? Math.round(((printedPrice - originalPrice) / printedPrice) * 100) : 0;
  const savingsAmt = hasDiscount ? Math.round(printedPrice - originalPrice) : 0;

  const defaultImg = p.cover_img;
  const designImg = p.design_img;
  const dimensionsImg = p.dimensions_img;

  const isBase =
    p.is_base === true ||
    (p.niche && (p.niche.toLowerCase().includes('base') || p.niche.toLowerCase().includes('plain'))) ||
    (p.category && (p.category.toLowerCase().includes('base') || p.category.toLowerCase().includes('plain'))) ||
    (p.slug && (p.slug.toLowerCase().includes('base') || p.slug.toLowerCase().includes('plain')));

  const hoverImg = isBase
    ? (dimensionsImg || designImg || null)
    : (designImg && designImg !== defaultImg ? designImg : null);
  const isDimensionHover = Boolean(isBase && hoverImg && hoverImg === dimensionsImg);

  // Match Buy.js cartKey & itemCartName format so Quick Add deduplicates cleanly with the product page
  const cartKey = `${p.slug || p._id || p.id}-${defaultSize.name}`;
  const itemCartName = `${title} (${defaultSize.name})`;
  const inCart = (items || []).some((i) => i.cartKey === cartKey || i.name === itemCartName);

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    add(
      {
        ...p,
        name: itemCartName,
        cartKey,
        price: originalPrice,
        cover_img: defaultImg
      },
      1
    );
    setJustAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setJustAdded(false), 1500);
  };

  const href = `/product/${p.slug || '#'}`;
  const productTypeLabel = p.product_type && p.product_type.toLowerCase() !== (p.niche || '').toLowerCase()
    ? p.product_type
    : '';

  return (
    <article className="pc-card">
      <div className="pc-media">
        <Link href={href} className="pc-media-link" aria-label={title}>
          <Img
            src={defaultImg}
            alt={title}
            priority={priority}
            className="pc-img pc-img-primary"
          />
          {hoverImg && (
            <Img
              src={hoverImg}
              alt={`${title} alternate view`}
              className={`pc-img pc-img-alt ${isDimensionHover ? 'is-contain' : ''}`}
            />
          )}
        </Link>

        {hasDiscount && (
          <span className="pc-badge" aria-label={`${discountPct}% off`}>
            -{discountPct}%
          </span>
        )}

        {/* Quick Add — full pill on desktop hover, compact thumb-friendly button on mobile */}
        <button
          type="button"
          className={`pc-qa ${justAdded ? 'is-added' : ''}`}
          onClick={handleQuickAdd}
          aria-label={`Quick add ${title} to cart`}
        >
          {justAdded ? (
            <>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span className="pc-qa-label">Added</span>
            </>
          ) : (
            <>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              <span className="pc-qa-label">
                {inCart ? 'Add Another' : `Add to Cart · ${inr(originalPrice)}`}
              </span>
            </>
          )}
        </button>

        {/* Subtle mobile/always-on corner + button */}
        <button
          type="button"
          className={`pc-qa-mob ${justAdded ? 'is-added' : inCart ? 'is-incart' : ''}`}
          onClick={handleQuickAdd}
          aria-label={`Quick add ${title} to cart`}
        >
          {justAdded ? (
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          ) : (
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          )}
        </button>
      </div>

      <div className="pc-body">
        <div className="pc-meta-top">
          {p.niche && <span className="pc-kicker">{p.niche}</span>}
          {productTypeLabel && <span className="pc-type">{productTypeLabel}</span>}
        </div>

        <Link href={href} className="pc-title">
          {title}
        </Link>

        <div className="pc-price-row">
          <span className="pc-price">{inr(originalPrice)}</span>
          {hasDiscount && (
            <s className="pc-mrp">{inr(printedPrice)}</s>
          )}
          {hasDiscount && savingsAmt > 0 && (
            <span className="pc-save">Save {inr(savingsAmt)}</span>
          )}
        </div>
      </div>

      <style jsx>{`
        .pc-card {
          display: flex;
          flex-direction: column;
          height: 100%;
          width: 100%;
          min-width: 0;
          background: transparent;
          border-radius: 14px;
          transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .pc-media {
          position: relative;
          width: 100%;
          aspect-ratio: 1 / 1;
          border-radius: 14px;
          overflow: hidden;
          background: #EFEFEA;
          border: 1px solid rgba(20, 26, 34, 0.08);
          transition: border-color 0.25s ease, box-shadow 0.25s ease;
        }
        .pc-card:hover .pc-media {
          border-color: rgba(36, 60, 143, 0.24);
          box-shadow: 0 14px 28px -18px rgba(20, 26, 34, 0.36);
        }

        .pc-media-link {
          position: relative;
          display: block;
          width: 100%;
          height: 100%;
        }

        .pc-card :global(.pc-img) {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: opacity 0.35s ease, transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .pc-card :global(.pc-img-alt) {
          opacity: 0;
          background: #EFEFEA;
        }
        .pc-card :global(.pc-img-alt.is-contain) {
          object-fit: contain;
          padding: 8px;
          background: #E2E4E6;
        }
        .pc-card:hover :global(.pc-img-primary) {
          transform: scale(1.03);
        }
        .pc-card:hover :global(.pc-img-alt) {
          opacity: 1;
          transform: scale(1.02);
        }

        .pc-badge {
          position: absolute;
          top: 10px;
          left: 10px;
          z-index: 3;
          background: #141A22;
          color: #fff;
          font-size: 0.68rem;
          font-weight: 800;
          letter-spacing: 0.02em;
          padding: 4px 8px;
          border-radius: 6px;
          line-height: 1;
          pointer-events: none;
        }

        /* Desktop hover Quick Add bar */
        .pc-qa {
          position: absolute;
          left: 10px;
          right: 10px;
          bottom: 10px;
          z-index: 4;
          height: 40px;
          border: 1px solid rgba(20, 26, 34, 0.12);
          border-radius: 10px;
          background: rgba(255, 255, 255, 0.94);
          backdrop-filter: blur(8px);
          color: #141A22;
          font-family: inherit;
          font-size: 0.8rem;
          font-weight: 700;
          display: none;
          align-items: center;
          justify-content: center;
          gap: 7px;
          cursor: pointer;
          opacity: 0;
          transform: translateY(8px);
          transition: opacity 0.22s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), background 0.18s ease, color 0.18s ease, border-color 0.18s ease;
        }
        .pc-qa:hover {
          background: #243C8F;
          border-color: #243C8F;
          color: #fff;
        }
        .pc-qa.is-added {
          background: #141A22;
          border-color: #141A22;
          color: #fff;
          opacity: 1;
          transform: translateY(0);
        }

        /* Mobile compact Quick Add + button */
        .pc-qa-mob {
          position: absolute;
          right: 8px;
          bottom: 8px;
          z-index: 4;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: 1px solid rgba(20, 26, 34, 0.1);
          background: rgba(255, 255, 255, 0.95);
          color: #141A22;
          display: grid;
          place-items: center;
          cursor: pointer;
          box-shadow: 0 6px 16px rgba(20, 26, 34, 0.14);
          transition: transform 0.15s ease, background 0.18s ease, color 0.18s ease;
          -webkit-tap-highlight-color: transparent;
        }
        .pc-qa-mob:active {
          transform: scale(0.92);
        }
        .pc-qa-mob.is-incart {
          background: #243C8F;
          border-color: #243C8F;
          color: #fff;
        }
        .pc-qa-mob.is-added {
          background: #141A22;
          border-color: #141A22;
          color: #fff;
        }

        @media (hover: hover) and (pointer: fine) {
          .pc-qa {
            display: inline-flex;
          }
          .pc-qa-mob {
            display: none;
          }
          .pc-card:hover .pc-qa,
          .pc-card:focus-within .pc-qa {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .pc-body {
          display: flex;
          flex-direction: column;
          flex: 1;
          padding: 11px 2px 2px;
          min-width: 0;
        }

        .pc-meta-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          margin-bottom: 4px;
          min-width: 0;
        }
        .pc-kicker {
          font-size: 0.66rem;
          font-weight: 800;
          color: #243C8F;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          white-space: nowrap;
        }
        .pc-type {
          font-size: 0.66rem;
          color: #6B7280;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          min-width: 0;
        }

        .pc-title {
          font-size: 0.9rem;
          font-weight: 700;
          line-height: 1.32;
          color: #141A22;
          text-decoration: none;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          min-height: 2.64em;
          margin-bottom: 6px;
          transition: color 0.18s ease;
        }
        .pc-card:hover .pc-title {
          color: #243C8F;
        }

        .pc-price-row {
          display: flex;
          align-items: baseline;
          flex-wrap: wrap;
          gap: 6px 8px;
          margin-top: auto;
        }
        .pc-price {
          font-size: 1.02rem;
          font-weight: 800;
          color: #141A22;
          letter-spacing: -0.015em;
        }
        .pc-mrp {
          font-size: 0.8rem;
          color: #7B8390;
        }
        .pc-save {
          font-size: 0.68rem;
          font-weight: 700;
          color: #243C8F;
        }

        @media (min-width: 768px) {
          .pc-body {
            padding: 13px 2px 4px;
          }
          .pc-title {
            font-size: 0.95rem;
          }
          .pc-price {
            font-size: 1.08rem;
          }
          .pc-type {
            font-size: 0.7rem;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .pc-card,
          .pc-media,
          .pc-card :global(.pc-img),
          .pc-qa,
          .pc-qa-mob {
            transition: none !important;
          }
        }
      `}</style>
    </article>
  );
}
