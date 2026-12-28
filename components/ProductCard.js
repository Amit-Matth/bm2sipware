'use client';

import Link from 'next/link';
import {useState} from 'react';
import {inr} from '@/lib/format';
import {useCart} from '@/components/CartProvider';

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
    if (str.startsWith('/')) {
      finalUrl = `${urlEndpoint}${str}`;
    } else {
      finalUrl = `${urlEndpoint}/${str}`;
    }
  }

  // Optimize ImageKit URLs for ultra-fast loading (450px width, 80% quality, webp/avif auto)
  if (finalUrl.includes('ik.imagekit.io') && !finalUrl.includes('tr=')) {
    const separator = finalUrl.includes('?') ? '&' : '?';
    finalUrl = `${finalUrl}${separator}tr=w-450,q-80,f-auto`;
  }

  return finalUrl;
};

export const Img = ({src, alt, fallback, priority = false, ...p}) => {
  const [err, setErr] = useState(false);
  const resolved = getImgUrl(src);
  if (err || !resolved) {
    if (fallback) {
      const fbResolved = getImgUrl(fallback);
      if (fbResolved) return <img src={fbResolved} alt={alt} loading={priority ? "eager" : "lazy"} {...p} />;
    }
    return null;
  }
  return (
    <img
      src={resolved}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      onError={() => setErr(true)}
      {...p}
    />
  );
};

function buildCircleBackground(img, inset = 0.04) {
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
    return null;
  }
}

export default function ProductCard({p, priority = false}){
  if(!p)return null;
  const [hovered, setHovered] = useState(false);
  const [dynamicBg, setDynamicBg] = useState(null);
  const { config } = useCart();
  const discountSum = Number(config?.gen_discount || 30) + Number(config?.sale_discount || 70);

  const title = p.title || p.name || 'Mug';
  const originalPrice = p.original_price || p.price || 0;
  const printedPrice = originalPrice + discountSum;
  const hasDiscount = printedPrice > originalPrice && printedPrice > 0;
  const discountPct = hasDiscount ? Math.round(((printedPrice - originalPrice) / printedPrice) * 100) : 0;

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

  const currentImg = (hovered && hoverImg) ? hoverImg : defaultImg;
  const isDimensionActive = hovered && hoverImg === dimensionsImg;

  const bgStyle = dynamicBg || (isDimensionActive ? '#dcdcdc' : '#fff');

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
        <div
          className="cimg"
          style={{
            position: 'relative',
            width: '100%',
            aspectRatio: '1',
            background: bgStyle,
            overflow: 'hidden'
          }}
        >
          <Link
            href={`/product/${p.slug||'#'}`}
            style={{display: 'block', width: '100%', height: '100%', position: 'relative'}}
          >
            <Img
              src={currentImg}
              alt={title}
              priority={priority}
              crossOrigin="anonymous"
              onLoad={(e) => {
                const bg = buildCircleBackground(e.currentTarget);
                if (bg) setDynamicBg(bg);
              }}
              style={{
                width: '100%',
                height: '100%',
                objectFit: isDimensionActive ? 'contain' : 'cover',
                padding: isDimensionActive ? '4px' : '0px',
                background: bgStyle,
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
