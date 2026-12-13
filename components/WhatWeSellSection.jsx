'use client';

import { useState, useEffect } from 'react';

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

export default function WhatWeSellSection() {
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    if (!selectedProduct) return;

    const closeWithEscape = (event) => {
      if (event.key === 'Escape') setSelectedProduct(null);
    };

    const previousBodyOverflow = document.body.style.overflow;
    const previousBodyOverscroll = document.body.style.overscrollBehavior;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const previousHtmlOverscroll = document.documentElement.style.overscrollBehavior;

    document.addEventListener('keydown', closeWithEscape);
    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';

    return () => {
      document.removeEventListener('keydown', closeWithEscape);
      document.body.style.overflow = previousBodyOverflow;
      document.body.style.overscrollBehavior = previousBodyOverscroll;
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.documentElement.style.overscrollBehavior = previousHtmlOverscroll;
    };
  }, [selectedProduct]);

  return (
    <section style={{ width: '100%', padding: '64px 0' }}>
      <style>{`
        @keyframes basePreviewFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes basePreviewPop {
          from { opacity: 0; transform: translateY(18px) scale(.94); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .base-section {
          max-width: 1440px;
          margin: 0 auto;
          padding: 0 clamp(16px, 3vw, 40px);
        }

        .base-heading {
          margin: 0 0 36px;
          font-size: clamp(2rem, 4vw, 3rem);
          font-weight: 800;
          color: #0f172a;
          text-align: left;
        }

        .base-grid {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 18px;
        }

        .base-card {
          position: relative;
          min-width: 0;
          aspect-ratio: 3 / 4;
          overflow: hidden;
          isolation: isolate;
          background: #0f172a;
          border-radius: 22px;
          cursor: pointer;
          box-shadow: 0 10px 28px rgba(15, 23, 42, 0.12);
          transition: transform .5s cubic-bezier(.22, 1, .36, 1), box-shadow .5s cubic-bezier(.22, 1, .36, 1);
          -webkit-tap-highlight-color: transparent;
        }

        .base-card:focus-visible {
          outline: 3px solid #8b5cf6;
          outline-offset: 3px;
        }

        .base-card-image {
          position: absolute;
          inset: 0;
          z-index: 0;
        }

        .base-card-image img {
          width: 100%;
          height: 100%;
          display: block;
          object-fit: cover;
          object-position: center;
          transform: scale(1.02);
          transition: transform .9s cubic-bezier(.22, 1, .36, 1), filter .6s ease;
          will-change: transform;
        }

        .base-card::after {
          content: "";
          position: absolute;
          inset: 0;
          z-index: 1;
          pointer-events: none;
          background: linear-gradient(to top, rgba(10, 14, 30, 0.82) 0%, rgba(10, 14, 30, 0.35) 32%, rgba(10, 14, 30, 0) 60%);
          opacity: .9;
          transition: opacity .5s ease;
        }

        .base-card::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: 3;
          pointer-events: none;
          border-radius: inherit;
          padding: 2px;
          background: linear-gradient(135deg, #3b82f6, #8b5cf6, #ec4899);
          -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          opacity: 0;
          transition: opacity .45s ease;
        }

        .base-card-name {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 2;
          margin: 0;
          padding: 22px 20px;
          color: #fff;
          font-size: 1.05rem;
          font-weight: 800;
          line-height: 1.3;
          text-shadow: 0 2px 12px rgba(0, 0, 0, 0.35);
          transform: translateY(6px);
          transition: transform .5s cubic-bezier(.22, 1, .36, 1);
        }

        .base-card-name::after {
          content: "";
          display: block;
          width: 28px;
          height: 3px;
          margin-top: 10px;
          border-radius: 3px;
          background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899);
          transition: width .5s cubic-bezier(.22, 1, .36, 1);
        }

        .base-card:hover,
        .base-card:focus-visible {
          transform: translateY(-10px);
          box-shadow: 0 28px 56px rgba(59, 60, 160, 0.28), 0 8px 18px rgba(15, 23, 42, 0.16);
        }

        .base-card:hover .base-card-image img,
        .base-card:focus-visible .base-card-image img {
          transform: scale(1.12);
        }

        .base-card:hover::before,
        .base-card:focus-visible::before {
          opacity: 1;
        }

        .base-card:hover .base-card-name,
        .base-card:focus-visible .base-card-name {
          transform: translateY(0);
        }

        .base-card:hover .base-card-name::after,
        .base-card:focus-visible .base-card-name::after {
          width: 64px;
        }

        .base-card:active {
          transform: translateY(-4px) scale(.99);
        }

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

        .base-preview-frame {
          position: relative;
          width: min(640px, calc(100vw - 48px));
          max-width: 640px;
          max-height: calc(100dvh - 48px);
          aspect-ratio: 1;
          overflow: hidden;
          border-radius: 24px;
          background: #0f172a;
          box-shadow: 0 40px 90px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.08);
          animation: basePreviewPop .45s cubic-bezier(.22, 1, .36, 1) both;
        }

        .base-preview-image {
          width: 100%;
          height: 100%;
          display: block;
          object-fit: cover;
          object-position: center;
        }

        .base-close {
          position: absolute;
          top: 16px;
          right: 16px;
          z-index: 2;
          width: 44px;
          height: 44px;
          display: grid;
          place-items: center;
          padding: 0 0 3px;
          border: 1px solid rgba(255, 255, 255, 0.35);
          border-radius: 50%;
          background: rgba(15, 23, 42, 0.45);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          color: #fff;
          font-size: 1.7rem;
          line-height: 1;
          cursor: pointer;
          transition: transform .35s cubic-bezier(.22, 1, .36, 1), background .3s ease, border-color .3s ease;
        }

        .base-close:hover {
          transform: rotate(90deg) scale(1.08);
          background: linear-gradient(135deg, #3b82f6, #8b5cf6, #ec4899);
          border-color: transparent;
        }

        .base-close:focus-visible {
          outline: 3px solid #fff;
          outline-offset: 3px;
        }

        @media (max-width: 1200px) {
          .base-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        }

        @media (max-width: 768px) {
          .base-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
          .base-card { border-radius: 18px; }
        }

        @media (max-width: 480px) {
          .base-grid { grid-template-columns: 1fr; }
          .base-card { aspect-ratio: 1; }
        }

        @media (hover: none) {
          .base-card-name { transform: translateY(0); }
        }

        @media (prefers-reduced-motion: reduce) {
          .base-card,
          .base-card-image img,
          .base-card-name,
          .base-card-name::after,
          .base-close,
          .base-preview,
          .base-preview-frame {
            transition: none !important;
            animation: none !important;
          }
        }
      `}</style>

      <div className="base-section">
        <h2 className="base-heading">Our Base Products</h2>

        <div className="base-grid">
          {products.map((product) => (
            <article
              key={product.name}
              className="base-card"
              role="button"
              tabIndex={0}
              onClick={() => setSelectedProduct(product)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setSelectedProduct(product);
                }
              }}
            >
              <div className="base-card-image">
                <img
                  src={product.image}
                  alt={product.name}
                  onError={(event) => {
                    if (event.currentTarget.src !== product.fallback) {
                      event.currentTarget.src = product.fallback;
                    }
                  }}
                />
              </div>

              <h3 className="base-card-name">
                {product.name}
              </h3>
            </article>
          ))}
        </div>
      </div>

      {selectedProduct && (
        <div className="base-preview">
          <div className="base-preview-frame">
            <button
              type="button"
              className="base-close"
              aria-label="Close preview"
              onClick={() => setSelectedProduct(null)}
            >
              &times;
            </button>

            <img
              className="base-preview-image"
              src={selectedProduct.image}
              alt={selectedProduct.name}
              onError={(event) => {
                if (event.currentTarget.src !== selectedProduct.fallback) {
                  event.currentTarget.src = selectedProduct.fallback;
                }
              }}
            />
          </div>
        </div>
      )}
    </section>
  );
}
