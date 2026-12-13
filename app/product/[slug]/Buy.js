'use client';

import {useState, useEffect} from 'react';
import {useRouter} from 'next/navigation';
import Link from 'next/link';
import {inr} from '@/lib/format';
import {useCart} from '@/components/CartProvider';
import ProductGallery from './ProductGallery';
import AddToCartButton from './AddToCartButton';
import ProductHighlights from './ProductHighlights';
import RateProductModal from './RateProductModal';

const PRODUCT_SPECS_MAP = {
  'White Ceramic Mug': { 'Capacity': '11 Oz', 'Finish': 'Glossy Finish', 'Print': 'Fade Proof Print', 'Material': 'Ceramic Mug', 'Highlights': 'Glossy Finish, Fade Proof Print, Ceramic Mug, Fully White, OEKO-TEX Certified, Premium Quality' },
  'Black Ceramic Mug': { 'Capacity': '11 Oz', 'Finish': 'Glossy Finish', 'Print': 'Fade Proof Print', 'Material': 'Ceramic Mug', 'Highlights': 'Glossy Finish, Fade Proof Print, Ceramic Mug, Fully Black, OEKO-TEX Certified, Premium Quality' },
  'White Enamel Mug': { 'Capacity': '11 Oz', 'Finish': 'Silver Rim', 'Print': 'Fade Proof Print', 'Material': 'Stainless Steel (Enamel Coated)', 'Highlights': 'Silver Rim, Enamel Coated, Stainless Steel, Dishwasher Safe, OEKO-TEX Certified, Fade Proof Print' },
  'Aluminium Sipper Bottle': { 'Capacity': '750 ml (21 Oz)', 'Finish': 'Glossy Finish', 'Print': 'Fade Proof Print', 'Material': 'Aluminum Bottle', 'Highlights': 'Glossy Finish, Fade Proof Print, Aluminum Bottle, Clip Cap, OEKO-TEX Certified, Eco-Friendly' },
  'Steel Bottle': { 'Capacity': '750 ml (21 Oz)', 'Finish': 'Engraved', 'Print': 'Engraved', 'Material': 'Stainless Steel', 'Highlights': 'Stainless Steel, Engraved, Leak Proof, BPA Free, Eco Friendly, 304 Grade Steel, Durable' },
  'Stainless Steel Bottle': { 'Capacity': '750 ml (21 Oz)', 'Finish': 'Engraved', 'Print': 'Engraved', 'Material': 'Stainless Steel', 'Highlights': 'Stainless Steel, Engraved, Leak Proof, BPA Free, Eco Friendly, 304 Grade Steel, Durable' }
};

export default function Buy({p}) {
  if (!p) return null;
  const [q, setQ] = useState(1);
  const [showRate, setShowRate] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(false);

  const name = p.name || p.title || 'Mug';
  const basePrice = p.original_price || p.price || 499;
  const sizes = p.sizes || [
    {name: '11 OZ (325 ml)', price: basePrice},
    {name: '25 OZ (750 ml)', price: basePrice + 400}
  ];
  const [selSize, setSelSize] = useState(sizes[0]);

  const {add, buyNow, items = [], setQty} = useCart();
  const r = useRouter();
  const currentPrice = selSize.price;

  const originalPrice = p.original_price || p.price || 0;
  const printedPrice = p.printed_price || p.price || 0;
  const discountPrice = p.discount_price || p.sale_price || printedPrice;
  const hasDiscount = discountPrice < printedPrice;
  const discountPct = hasDiscount ? Math.round(((printedPrice - discountPrice) / printedPrice) * 100) : 0;
  const images = [p.cover_img, p.design_img, p.dimensions_img, ...(p.other_pics || [])].filter(Boolean);

  const itemCartName = `${name} (${selSize.name})`;
  const pIdStr = String(p._id || p.id || p.slug);
  const inCart = (items || []).some(i => i.cartKey === itemCartName || i.id === p.slug || String(i.id) === pIdStr);

  const displaySpecs = (p.specs && Object.keys(p.specs).length > 0 && (p.specs.Capacity || p.specs.Finish || p.specs.Highlights || p.specs.Features))
    ? p.specs
    : (PRODUCT_SPECS_MAP[p.product_type] || PRODUCT_SPECS_MAP[p.name] || PRODUCT_SPECS_MAP['Steel Bottle'] || PRODUCT_SPECS_MAP['White Ceramic Mug']);

  const specsTableEntries = Object.entries(displaySpecs).filter(([k]) => k !== 'Highlights' && k !== 'Features' && k !== 'Print');
  const highlightsStr = displaySpecs.Highlights || displaySpecs.Features || 'Full White, OEKO-TEX Certified, Box Packing, No Minimums';
  const highlightsList = highlightsStr.split(',').map(s => s.trim()).filter(Boolean);

  const animateProductToCart = () => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    // Bring the sticky header into view first so the image has a visible destination.
    if (window.scrollY > 12) window.scrollTo({ top: 0, behavior: 'smooth' });

    window.setTimeout(() => {
      const source = document.querySelector('.pg-stage .pg-img');
      const target = document.querySelector('.cartlink');
      if (!source || !target) return;

      const from = source.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      const flyer = source.cloneNode();
      const startSize = Math.min(230, Math.max(150, from.width * 0.42));
      const startX = from.left + from.width / 2 - startSize / 2;
      const startY = from.top + from.height / 2 - startSize / 2;
      const endSize = 38;
      const endX = to.left + to.width / 2 - endSize / 2;
      const endY = to.top + to.height / 2 - endSize / 2;
      const duration = 1450;

      Object.assign(flyer.style, {
        position: 'fixed', left: `${startX}px`, top: `${startY}px`, width: `${startSize}px`, height: `${startSize}px`,
        objectFit: 'cover', borderRadius: '22px', zIndex: '10000', pointerEvents: 'none',
        boxShadow: '0 24px 60px rgba(15,23,42,.34)', border: '3px solid rgba(255,255,255,.96)',
        transition: `left ${duration}ms cubic-bezier(.3,.05,.2,1), top ${duration}ms cubic-bezier(.3,.05,.2,1), width ${duration}ms cubic-bezier(.3,.05,.2,1), height ${duration}ms cubic-bezier(.3,.05,.2,1), border-radius ${duration}ms ease, opacity ${duration}ms ease, transform ${duration}ms cubic-bezier(.3,.05,.2,1)`,
        transform: 'rotate(-5deg) scale(1)',
      });
      document.body.appendChild(flyer);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        flyer.style.left = `${endX}px`;
        flyer.style.top = `${endY}px`;
        flyer.style.width = `${endSize}px`;
        flyer.style.height = `${endSize}px`;
        flyer.style.borderRadius = '11px';
        flyer.style.opacity = '0.15';
        flyer.style.transform = 'rotate(8deg) scale(.3)';
      }));
      window.setTimeout(() => flyer.remove(), duration + 80);

      target.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(.94)' }, { transform: 'scale(1)' }],
        { duration: 650, delay: duration - 120, easing: 'cubic-bezier(.2,.8,.2,1)' }
      );
    }, window.scrollY > 12 ? 650 : 100);
  };

  const handleRateClick = async () => {
    setCheckingAuth(true);
    try {
      const res = await fetch('/api/users/me');
      const data = await res.json();
      if (data && data.user) {
        setCurrentUser(data.user);
        setShowRate(true);
      } else {
        alert('Please log in to rate this product.');
        r.push('/account');
      }
    } catch (err) {
      alert('Please log in to rate this product.');
      r.push('/account');
    } finally {
      setCheckingAuth(false);
    }
  };

  return (
    <div
      className="pd"
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1.1fr) minmax(0, 1fr)',
        gap: '40px',
        padding: '24px 0',
        width: '100%',
        boxSizing: 'border-box'
      }}
    >
      {/* Product Gallery Column */}
      <div style={{width: '100%', minWidth: 0, boxSizing: 'border-box'}}>
        <ProductGallery images={images} alt={name} />
      </div>

      {/* Product Details & Actions Column */}
      <div style={{width: '100%', minWidth: 0, boxSizing: 'border-box'}}>
        {p.niche && (
          <span style={{fontSize: '0.8rem', fontWeight: 700, color: 'var(--blue)', background: 'rgba(36, 60, 143, 0.08)', padding: '4px 12px', borderRadius: 99, letterSpacing: '.04em', textTransform: 'uppercase', display: 'inline-block', marginBottom: 8}}>
            {p.niche}
          </span>
        )}
        <h1 style={{fontSize: 'clamp(1.8rem, 4.5vw, 2.6rem)', fontWeight: 800, margin: '4px 0 12px', lineHeight: 1.2, wordBreak: 'break-word'}}>
          {name}
        </h1>
        <div style={{fontSize: '1.6rem', fontWeight: 800, color: 'var(--blue)', marginBottom: 16, display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap'}}>
          {inr(originalPrice)}
          {hasDiscount && <s style={{color: 'var(--mute)', fontSize: '1rem'}}>{inr(printedPrice)}</s>}
          {hasDiscount && <span style={{background: 'var(--blue)', color: '#fff', fontSize: '0.75rem', fontWeight: 700, padding: '2px 8px', borderRadius: 99}}>{discountPct}% OFF</span>}
        </div>
        <p style={{color: 'var(--mute)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 20}}>
          {p.description}
        </p>

        {/* Specifications Table */}
        {specsTableEntries.length > 0 && (
          <ul className="specs" style={{margin: '20px 0', padding: 0, listStyle: 'none', borderTop: '1px solid var(--line)', width: '100%', boxSizing: 'border-box'}}>
            {specsTableEntries.map(([k, v]) => (
              <li key={k} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--line)', fontSize: '0.9rem', gap: 12}}>
                <span style={{textTransform: 'capitalize', color: 'var(--mute)', fontWeight: 500, flexShrink: 0}}>{k}</span>
                <span style={{fontWeight: 700, color: 'var(--ink)', textAlign: 'right', wordBreak: 'break-word'}}>{v}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Product Highlights Tile Grid */}
        <ProductHighlights items={highlightsList} />

        {/* Quantity & CTA Buttons Row */}
        <div style={{display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginTop: 20}}>
          <div className="qty" style={{display: 'inline-flex', height: 46}}>
            <button onClick={() => setQ(Math.max(1, q - 1))} aria-label="Decrease" style={{width: 44, height: 44, fontSize: '1.2rem', fontWeight: 700}}>
              −
            </button>
            <span style={{minWidth: 32, textAlign: 'center', fontWeight: 700, fontSize: '1rem', lineHeight: '44px'}}>
              {q}
            </span>
            <button onClick={() => setQ(q + 1)} aria-label="Increase" style={{width: 44, height: 44, fontSize: '1.2rem', fontWeight: 700}}>
              +
            </button>
          </div>

          <AddToCartButton
            inCart={inCart}
            onAdd={() => {
              animateProductToCart();
              add({...p, name: itemCartName, price: currentPrice}, q);
            }}
            onRemove={() => setQty(itemCartName, 0)}
            style={{flex: '1 1 140px', height: 46, fontSize: '0.95rem'}}
          />

          <button
            className="btn"
            onClick={() => {
              buyNow({...p, name: itemCartName, price: currentPrice}, q);
              r.push('/checkout?mode=buynow');
            }}
            style={{flex: '1 1 140px', padding: '14px 20px', fontSize: '0.95rem', fontWeight: 700}}
          >
            Buy now &rarr;
          </button>
        </div>

        <div style={{display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap'}}>
          <button
            type="button"
            className="btn ghost"
            disabled={checkingAuth}
            onClick={handleRateClick}
            style={{padding: '10px 18px', fontSize: '0.9rem', fontWeight: 700}}
          >
            {checkingAuth ? 'Checking...' : 'Rate this product'}
          </button>
          <Link
            href={`/custom-print?type=${encodeURIComponent(p.product_type || p.name || p.title || '')}`}
            className="btn"
            style={{padding: '10px 18px', fontSize: '0.9rem', fontWeight: 700, textDecoration: 'none'}}
          >
            Customize it
          </Link>
        </div>

        {/* Premium Sticky Rate Product Modal */}
        {showRate && (
          <RateProductModal
            productSlug={p.slug}
            productName={name}
            user={currentUser}
            onClose={() => setShowRate(false)}
          />
        )}
      </div>
    </div>
  );
}
