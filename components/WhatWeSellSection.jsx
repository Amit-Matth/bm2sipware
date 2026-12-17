'use client';

import { useState, useEffect, useCallback } from 'react';

const products = [
  {
    name: 'White Ceramic Mug',
    image: '/White Ceramic Coffee Mug.webp',
    fallback: 'https://ik.imagekit.io/bm2sipware/dimensions/White%20Ceramic%20Coffee%20Mug.webp'
  },
  {
    name: 'Black Ceramic Mug',
    image: '/Black Ceramic Coffee Mug.webp',
    fallback: 'https://ik.imagekit.io/bm2sipware/dimensions/Black%20Ceramic%20Coffee%20Mug.webp'
  },
  {
    name: 'White Enamel Mug',
    image: '/White Enamel Mug.webp',
    fallback: 'https://ik.imagekit.io/bm2sipware/dimensions/White%20Enamel%20Mug.webp'
  },
  {
    name: 'Stainless Steel Water Bottle',
    image: '/Stainless Steel Water Bottle.webp',
    fallback: 'https://ik.imagekit.io/bm2sipware/dimensions/Stainless%20Steel%20Water%20Bottle.webp'
  },
  {
    name: 'Aluminium Sipper Bottle',
    image: '/Aluminium Sipper Bottle.webp',
    fallback: 'https://ik.imagekit.io/bm2sipware/dimensions/Aluminium%20Sipper%20Bottle.webp'
  }
];

const DEFAULT_BG = '#d3d7da';

// Builds a background for the circle from the image's own left and right edge
// colours, row by row. Whatever grey (or gradient / vignette) an image has, the
// circle behind it matches it, so no rectangle shows.
function buildCircleBackground(img, inset) {
  try {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (!w || !h) return null;

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);

    const strip = Math.max(3, Math.round(w * 0.012));
    const margin = Math.max(1, Math.round(w * 0.006));
    const left = ctx.getImageData(margin, 0, strip, h).data;
    const right = ctx.getImageData(w - margin - strip, 0, strip, h).data;

    const rowColor = (data, y) => {
      const win = Math.max(2, Math.round(h * 0.01));
      let r = 0, g = 0, b = 0, a = 0, n = 0;
      for (let yy = Math.max(0, y - win); yy <= Math.min(h - 1, y + win); yy++) {
        for (let x = 0; x < strip; x++) {
          const i = (yy * strip + x) * 4;
          r += data[i]; g += data[i + 1]; b += data[i + 2]; a += data[i + 3];
          n++;
        }
      }
      return { r: r / n, g: g / n, b: b / n, a: a / n };
    };

    const rows = 96;
    const out = document.createElement('canvas');
    out.width = 32;
    out.height = rows;
    const octx = out.getContext('2d');

    for (let row = 0; row < rows; row++) {
      const cy = (row + 0.5) / rows;
      const t = Math.min(1, Math.max(0, (cy - inset) / (1 - inset * 2)));
      const sy = Math.round(t * (h - 1));
      const l = rowColor(left, sy);
      const r = rowColor(right, sy);
      if (l.a < 200 || r.a < 200) return null;

      const grad = octx.createLinearGradient(0, 0, out.width, 0);
      grad.addColorStop(0, `rgb(${Math.round(l.r)}, ${Math.round(l.g)}, ${Math.round(l.b)})`);
      grad.addColorStop(1, `rgb(${Math.round(r.r)}, ${Math.round(r.g)}, ${Math.round(r.b)})`);
      octx.fillStyle = grad;
      octx.fillRect(0, row, out.width, 1);
    }

    return `url(${out.toDataURL('image/png')}) center / 100% 100% no-repeat`;
  } catch (error) {
    return null; // cross-origin / canvas blocked -> keep default colour
  }
}

function CircleImage({ product, circleClass, imgClassName, inset = 0.04 }) {
  const [background, setBackground] = useState(DEFAULT_BG);

  return (
    <div className={circleClass} style={{ background }}>
      <img
        className={imgClassName}
        src={product.image}
        alt={product.name}
        crossOrigin="anonymous"
        onLoad={(event) => {
          setBackground(buildCircleBackground(event.currentTarget, inset) || DEFAULT_BG);
        }}
        onError={(event) => {
          if (event.currentTarget.src !== product.fallback) {
            event.currentTarget.src = product.fallback;
          }
        }}
      />
    </div>
  );
}

export default function WhatWeSellSection() {
  // store the INDEX so we can move between products inside the preview
  const [selectedIndex, setSelectedIndex] = useState(null);
  const selectedProduct = selectedIndex === null ? null : products[selectedIndex];

  const showNext = useCallback(() => {
    setSelectedIndex((i) => (i === null ? i : (i + 1) % products.length));
  }, []);

  const showPrev = useCallback(() => {
    setSelectedIndex((i) => (i === null ? i : (i - 1 + products.length) % products.length));
  }, []);

  useEffect(() => {
    if (selectedIndex === null) return;

    const onKey = (event) => {
      if (event.key === 'Escape') setSelectedIndex(null);
      if (event.key === 'ArrowRight') showNext();
      if (event.key === 'ArrowLeft') showPrev();
    };

    const previousBodyOverflow = document.body.style.overflow;
    const previousBodyOverscroll = document.body.style.overscrollBehavior;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const previousHtmlOverscroll = document.documentElement.style.overscrollBehavior;

    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousBodyOverflow;
      document.body.style.overscrollBehavior = previousBodyOverscroll;
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.documentElement.style.overscrollBehavior = previousHtmlOverscroll;
    };
  }, [selectedIndex, showNext, showPrev]);

  return (
    <section style={{ width: '100%', padding: '64px 0' }}>
      <style>{`
        @keyframes basePreviewFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes basePreviewPop {
          from { opacity: 0; transform: translateY(18px) scale(.92); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        @keyframes basePreviewSwap {
          from { opacity: 0; transform: scale(.94); }
          to { opacity: 1; transform: scale(1); }
        }

        /* ---------- section (padding constant with other sections) ---------- */
        .base-section {
          max-width: var(--page-width, 1400px);
          margin: 0 auto;
          padding: 0 var(--page-gutter, 48px);
        }

        .base-heading {
          margin: 0 0 36px;
          font-size: clamp(2rem, 4vw, 3rem);
          font-weight: 800;
          color: #0f172a;
          text-align: left;
        }
        @media (max-width: 768px) {
          .base-heading { text-align: center; margin-bottom: 28px; }
        }

        .base-grid {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 18px;
        }

        /* ---------- circular card ---------- */
        .base-card {
          min-width: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 18px;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }

        .base-card:focus-visible {
          outline: 3px solid #8b5cf6;
          outline-offset: 6px;
          border-radius: 24px;
        }

        .base-card-circle {
          position: relative;
          width: 100%;
          max-width: 230px;
          aspect-ratio: 1 / 1;
          border-radius: 50%;
          overflow: hidden;
          isolation: isolate;
          background: #d3d7da;
          box-shadow: 0 10px 28px rgba(15, 23, 42, 0.10);
          transition: transform .5s cubic-bezier(.22, 1, .36, 1), box-shadow .5s cubic-bezier(.22, 1, .36, 1);
        }

        .base-card-circle img {
          position: absolute;
          inset: 4%;               /* image size in the card: smaller inset = bigger image */
          width: 92%;
          height: 92%;
          display: block;
          object-fit: contain;     /* never crops the image */
          object-position: center;
          z-index: 1;
          -webkit-mask-image: linear-gradient(to right, transparent, #000 15%, #000 85%, transparent), linear-gradient(to bottom, transparent, #000 5%, #000 95%, transparent);
          -webkit-mask-composite: source-in;
          mask-image: linear-gradient(to right, transparent, #000 15%, #000 85%, transparent), linear-gradient(to bottom, transparent, #000 5%, #000 95%, transparent);
          mask-composite: intersect;
        }

        /* gradient ring on hover */
        .base-card-circle::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: 2;
          pointer-events: none;
          border-radius: 50%;
          padding: 3px;
          background: linear-gradient(135deg, #3b82f6, #8b5cf6, #ec4899);
          -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          opacity: 0;
          transition: opacity .45s ease;
        }

        .base-card-name {
          margin: 0;
          text-align: center;
          color: #0f172a;
          font-size: 1.05rem;
          font-weight: 800;
          line-height: 1.3;
          max-width: 190px;
        }

        .base-card-name::after {
          content: "";
          display: block;
          width: 56px;
          height: 10px;
          margin: 10px auto 0;
          border-bottom: 2px solid #22c55e;
          border-radius: 0 0 60px 60px / 0 0 12px 12px;
          opacity: .85;
          transition: width .5s cubic-bezier(.22, 1, .36, 1);
        }

        .base-card:hover .base-card-circle,
        .base-card:focus-visible .base-card-circle {
          transform: translateY(-8px);
          box-shadow: 0 26px 50px rgba(59, 60, 160, 0.25), 0 8px 18px rgba(15, 23, 42, 0.14);
        }

        .base-card:hover .base-card-circle::before,
        .base-card:focus-visible .base-card-circle::before {
          opacity: 1;
        }

        .base-card:hover .base-card-name::after,
        .base-card:focus-visible .base-card-name::after {
          width: 84px;
        }

        .base-card:active .base-card-circle {
          transform: translateY(-3px) scale(.98);
        }

        /* ---------- circular preview ---------- */
        .base-preview {
          position: fixed;
          inset: 0;
          z-index: 99999;
          height: 100dvh;
          min-height: 100vh;
          display: grid;
          place-items: center;
          padding: 24px;
          background: rgba(12, 15, 28, 0.82);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          animation: basePreviewFade .3s ease both;
          overscroll-behavior: contain;
          touch-action: none;
        }

        .base-preview-stage {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 22px;
          animation: basePreviewPop .45s cubic-bezier(.22, 1, .36, 1) both;
        }

        .base-preview-circle {
          position: relative;
          width: min(440px, 80vw, calc(100dvh - 190px));
          aspect-ratio: 1 / 1;
          border-radius: 50%;
          overflow: hidden;
          background: #d3d7da;
          border: 6px solid #ffffff;
          box-shadow: 0 40px 90px rgba(0, 0, 0, 0.45);
        }

        .base-preview-image {
          position: absolute;
          inset: 3%;               /* image size in the preview */
          width: 94%;
          height: 94%;
          display: block;
          object-fit: contain;     /* full image, no cropping */
          object-position: center;
          z-index: 1;
          -webkit-mask-image: linear-gradient(to right, transparent, #000 15%, #000 85%, transparent), linear-gradient(to bottom, transparent, #000 5%, #000 95%, transparent);
          -webkit-mask-composite: source-in;
          mask-image: linear-gradient(to right, transparent, #000 15%, #000 85%, transparent), linear-gradient(to bottom, transparent, #000 5%, #000 95%, transparent);
          mask-composite: intersect;
          animation: basePreviewSwap .35s cubic-bezier(.22, 1, .36, 1) both;
        }

        .base-preview-name {
          margin: 0;
          color: #fff;
          font-size: 1.15rem;
          font-weight: 800;
          text-align: center;
        }

        .base-preview-count {
          margin: -14px 0 0;
          color: rgba(255, 255, 255, 0.65);
          font-size: .85rem;
          font-weight: 600;
        }

        .base-close,
        .base-nav {
          display: grid;
          place-items: center;
          border: 2px solid #ffffff;
          border-radius: 50%;
          background: #0f172a;
          color: #fff;
          cursor: pointer;
          box-shadow: 0 6px 18px rgba(0,0,0,0.25);
          transition: transform .35s cubic-bezier(.22, 1, .36, 1), background .3s ease;
        }

        .base-close {
          position: absolute;
          top: 6px;
          right: 6px;
          z-index: 20;
          width: 40px;
          height: 40px;
          font-size: 1.4rem;
        }

        .base-nav {
          position: absolute;
          top: calc(min(440px, 80vw, 100dvh - 190px) / 2);
          z-index: 20;
          width: 46px;
          height: 46px;
          margin-top: -23px;
          font-size: 1.5rem;
          line-height: 1;
          padding-bottom: 3px;
        }

        .base-nav-prev { left: -64px; }
        .base-nav-next { right: -64px; }

        .base-close:hover,
        .base-nav:hover {
          transform: scale(1.08);
          background: #2563eb;
        }

        .base-close:focus-visible,
        .base-nav:focus-visible {
          outline: 3px solid #fff;
          outline-offset: 3px;
        }

        @media (max-width: 1200px) {
          .base-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        }

        @media (max-width: 768px) {
          .base-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px 16px; }
          .base-card-circle { max-width: 290px !important; margin: 0 auto; }
        }

        @media (max-width: 600px) {
          .base-grid { grid-template-columns: 1fr !important; gap: 28px !important; }
          .base-card-circle { max-width: 340px !important; margin: 0 auto; }
        }

        @media (max-width: 560px) {
          /* arrows sit inside the screen on small devices */
          .base-nav-prev { left: -8px; }
          .base-nav-next { right: -8px; }
        }

        @media (max-width: 480px) {
          .base-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px 12px; }
          .base-card-circle { max-width: 240px !important; margin: 0 auto; }
        }

        @media (prefers-reduced-motion: reduce) {
          .base-card-circle,
          .base-card-circle img,
          .base-card-name::after,
          .base-close,
          .base-nav,
          .base-preview,
          .base-preview-stage,
          .base-preview-image {
            transition: none !important;
            animation: none !important;
          }
        }
      `}</style>

      <div className="base-section">
        <h2 className="base-heading">Our Base Products</h2>

        <div className="base-grid">
          {products.map((product, index) => (
            <article
              key={product.name}
              className="base-card"
              role="button"
              tabIndex={0}
              onClick={() => setSelectedIndex(index)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setSelectedIndex(index);
                }
              }}
            >
              <CircleImage product={product} circleClass="base-card-circle" />

              <h3 className="base-card-name">{product.name}</h3>
            </article>
          ))}
        </div>
      </div>

      {selectedProduct && (
        <div
          className="base-preview"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelectedIndex(null);
          }}
        >
          <div className="base-preview-stage">
            <CircleImage
              key={selectedProduct.name}
              product={selectedProduct}
              circleClass="base-preview-circle"
              imgClassName="base-preview-image"
              inset={0.03}
            />

            <button
              type="button"
              className="base-close"
              aria-label="Close preview"
              onClick={() => setSelectedIndex(null)}
            >
              &times;
            </button>

            <button
              type="button"
              className="base-nav base-nav-prev"
              aria-label="Previous product"
              onClick={showPrev}
            >
              &#8249;
            </button>

            <button
              type="button"
              className="base-nav base-nav-next"
              aria-label="Next product"
              onClick={showNext}
            >
              &#8250;
            </button>

            <h3 className="base-preview-name">{selectedProduct.name}</h3>
            <p className="base-preview-count">
              {selectedIndex + 1} / {products.length}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}