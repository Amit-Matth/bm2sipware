'use client';

import Link from 'next/link';
import {useState} from 'react';
import {inr} from '@/lib/format';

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
  if (str.startsWith('http://') || str.startsWith('https://') || str.startsWith('data:')) return str;
  if (str.includes('ik.imagekit.io')) return str;
  if (str.startsWith('/')) return `${urlEndpoint}${str}`;
  return `${urlEndpoint}/${str}`;
};

export const Img = ({src, alt, fallback, ...p}) => {
  const [err, setErr] = useState(false);
  const resolved = getImgUrl(src);
  if (err || !resolved) {
    if (fallback) {
      const fbResolved = getImgUrl(fallback);
      if (fbResolved) return <img src={fbResolved} alt={alt} loading="lazy" {...p} />;
    }
    return null;
  }
  return (
    <img
      src={resolved}
      alt={alt}
      loading="lazy"
      onError={() => setErr(true)}
      {...p}
    />
  );
};

export default function ProductCard({p}){
  if(!p)return null;
  const [hovered, setHovered] = useState(false);

  const title = p.title || p.name || 'Mug';
  const originalPrice = p.original_price || p.price || 0;
  const printedPrice = p.printed_price || p.price || 0;

  const defaultImg = p.cover_img;
  const designImg = p.design_img;
  const dimensionsImg = p.dimensions_img;

  const isBase =
    p.is_base === true ||
    (p.niche && (p.niche.toLowerCase().includes('base') || p.niche.toLowerCase().includes('plain'))) ||
    (p.category && (p.category.toLowerCase().includes('base') || p.category.toLowerCase().includes('plain'))) ||
    (p.slug && (p.slug.toLowerCase().includes('base') || p.slug.toLowerCase().includes('plain')));

  const hoverImg = isBase
    ? (dimensionsImg || designImg || defaultImg)
    : (designImg || defaultImg);

  const hasDiscount = printedPrice > originalPrice && printedPrice > 0;
  const discountPct = hasDiscount ? Math.round(((printedPrice - originalPrice) / printedPrice) * 100) : 0;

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
        height: '100%',
        width: '100%',
        boxSizing: 'border-box',
        transition: 'transform 0.28s ease, box-shadow 0.28s ease, border-color 0.28s ease',
        boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
        transform: hovered ? 'translateY(-5px)' : 'translateY(0)',
        borderColor: hovered ? 'rgba(36,60,143,0.22)' : 'var(--line)',
        boxShadow: hovered
          ? '0 18px 36px -18px rgba(36,60,143,0.42), 0 8px 18px rgba(0,0,0,0.06)'
          : '0 4px 16px rgba(0,0,0,0.03)'
      }}
    >
      <div style={{display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between'}}>
        {/* Edge-to-edge Top Image */}
        <div className="cimg" style={{position: 'relative', width: '100%', aspectRatio: '1', background: '#fff', overflow: 'hidden'}}>
          <Link
            href={`/product/${p.slug||'#'}`}
            style={{display: 'block', width: '100%', height: '100%', position: 'relative'}}
          >
            <Img
              src={(hovered && hoverImg) ? hoverImg : defaultImg}
              alt={title}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                background: '#fff',
                transition: 'opacity 0.2s ease, transform 0.4s ease'
              }}
            />
          </Link>
        </div>

        {/* Niche badge - left ribbon style touching the card's left edge */}
        {p.niche && (
          <div style={{padding: '12px 0 0 0'}}>
            <span
              style={{
                fontSize: '0.7rem',
                fontWeight: 800,
                color: '#fff',
                background: 'var(--blue)',
                padding: '4px 12px 4px 12px',
                borderRadius: '0 99px 99px 0',
                letterSpacing: '.04em',
                textTransform: 'uppercase',
                display: 'inline-block',
                boxShadow: '0 2px 8px rgba(36, 60, 143, 0.22)'
              }}
            >
              {p.niche}
            </span>
          </div>
        )}

        {/* Card Info Section with Padding & Symmetric Fixed Title Height */}
        <div style={{padding: '8px 16px 16px 16px', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between'}}>
          <Link
            href={`/product/${p.slug||'#'}`}
            style={{
              fontWeight: 700,
              fontSize: '0.96rem',
              color: 'var(--ink)',
              lineHeight: 1.3,
              height: '2.6em',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              marginBottom: 10
            }}
          >
            {title}
          </Link>

          <div style={{display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap', marginTop: 'auto'}}>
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
