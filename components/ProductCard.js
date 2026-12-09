'use client';

import Link from 'next/link';
import {useState} from 'react';
import {inr} from '@/lib/format';

export const Img = ({src, alt, ...p}) => {
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      {...p}
    />
  );
};

export default function ProductCard({p}){
  if(!p)return null;
  const [hovered, setHovered] = useState(false);
  const [navigating, setNavigating] = useState(false);

  const title = p.title || p.name || 'Mug';
  const originalPrice = p.original_price || p.price || 0;
  const printedPrice = p.printed_price || p.price || 0;
  const discountPrice = p.discount_price || p.sale_price || printedPrice;
  const niche = p.niche || 'Roots';

  const defaultImg = p.cover_img;
  const designImg = p.design_img;

  const hasDiscount = discountPrice < printedPrice;
  const discountPct = hasDiscount ? Math.round(((printedPrice - discountPrice) / printedPrice) * 100) : 0;

  return (
    <article
      className="card"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: '#fff',
        borderRadius: 20,
        border: '1px solid var(--line)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justify: 'space-between',
        transition: 'all 0.35s ease',
        boxShadow: '0 4px 16px rgba(0,0,0,0.03)'
      }}
    >
      <div>
        {/* Edge-to-edge Top Image */}
        <div className="cimg" style={{position: 'relative', width: '100%', aspectRatio: '1', background: '#fff', overflow: 'hidden'}}>
          <Link
            href={`/product/${p.slug||'#'}`}
            onClick={() => setNavigating(true)}
            style={{display: 'block', width: '100%', height: '100%', position: 'relative'}}
          >
            <Img
              src={(hovered && designImg) ? designImg : defaultImg}
              alt={title}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                background: '#fff',
                transition: 'opacity 0.2s ease, transform 0.4s ease'
              }}
            />
            {navigating && (
              <div style={{position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(4px)', display: 'grid', placeItems: 'center', zIndex: 10}}>
                <div style={{width: 32, height: 32, border: '3px solid var(--line)', borderTopColor: 'var(--blue)', borderRadius: '50%', animation: 'spin 0.6s linear infinite'}} />
              </div>
            )}
          </Link>
        </div>

        {/* Niche badge - below image, above title */}
        {p.niche && (
          <div style={{marginTop: 10, marginBottom: 4}}>
            <span
              style={{
                fontSize: '0.7rem',
                fontWeight: 700,
                color: '#fff',
                background: 'var(--blue)',
                padding: '3px 10px',
                borderRadius: 99,
                letterSpacing: '.03em',
                textTransform: 'uppercase'
              }}
            >
              {p.niche}
            </span>
          </div>
        )}

        {/* Card Info Section with Padding */}
        <div style={{padding: '16px 16px 16px 16px'}}>
          <Link
            href={`/product/${p.slug||'#'}`}
            onClick={() => setNavigating(true)}
            style={{
              fontWeight: 700,
              fontSize: '1rem',
              color: 'var(--ink)',
              lineHeight: 1.3,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              marginBottom: 8
            }}
          >
            {title}
          </Link>

          <div style={{display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap'}}>
            <span style={{fontSize: '1.2rem', fontWeight: 800, color: 'var(--blue)'}}>
              {inr(originalPrice)}
            </span>
            {hasDiscount && (
              <s style={{color: 'var(--mute)', fontSize: '0.88rem'}}>{inr(printedPrice)}</s>
            )}
            {hasDiscount && (
              <span style={{
                background: 'var(--blue)',
                color: '#fff',
                fontSize: '0.7rem',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 99,
                lineHeight: 1
              }}>
                {discountPct}% OFF
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
