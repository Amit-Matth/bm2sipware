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
import Loading from '@/app/loading';

const PRODUCT_SPECS_MAP = {
  'White Ceramic Mug': { 'Capacity': '11 Oz', 'Finish': 'Glossy Finish', 'Print': 'Fade Proof Print', 'Material': 'Ceramic Mug', 'Highlights': 'Glossy Finish, Fade Proof Print, Ceramic Mug, Fully White, OEKO-TEX Certified, Premium Quality' },
  'Black Ceramic Mug': { 'Capacity': '11 Oz', 'Finish': 'Glossy Finish', 'Print': 'Fade Proof Print', 'Material': 'Ceramic Mug', 'Highlights': 'Glossy Finish, Fade Proof Print, Ceramic Mug, Fully Black, OEKO-TEX Certified, Premium Quality' },
  'White Enamel Mug': { 'Capacity': '11 Oz', 'Finish': 'Silver Rim', 'Print': 'Fade Proof Print', 'Material': 'Stainless Steel (Enamel Coated)', 'Highlights': 'Silver Rim, Enamel Coated, Stainless Steel, Dishwasher Safe, OEKO-TEX Certified, Fade Proof Print' },
  'Aluminium Sipper Bottle': { 'Capacity': '750 ml (21 Oz)', 'Finish': 'Glossy Finish', 'Print': 'Fade Proof Print', 'Material': 'Aluminum Bottle', 'Highlights': 'Glossy Finish, Fade Proof Print, Aluminum Bottle, Clip Cap, OEKO-TEX Certified, Eco-Friendly' },
  'Steel Bottle': { 'Capacity': '750 ml (21 Oz)', 'Finish': 'Engraved', 'Print': 'Engraved', 'Material': 'Stainless Steel', 'Highlights': 'Stainless Steel, Engraved, Leak Proof, BPA Free, Eco Friendly, 304 Grade Steel' },
  'Stainless Steel Bottle': { 'Capacity': '750 ml (21 Oz)', 'Finish': 'Engraved', 'Print': 'Engraved', 'Material': 'Stainless Steel', 'Highlights': 'Stainless Steel, Engraved, Leak Proof, BPA Free, Eco Friendly, 304 Grade Steel' }
};

export default function Buy({p}) {
  if (!p) return null;
  const [q, setQ] = useState(1);
  const [showRate, setShowRate] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [buyingNow, setBuyingNow] = useState(false);
  const [checkingRateAuth, setCheckingRateAuth] = useState(false);
  const [navigatingPlain, setNavigatingPlain] = useState(false);
  const [checkingCustomizeAuth, setCheckingCustomizeAuth] = useState(false);
  const [config, setConfig] = useState({
    gen_discount: 30,
    sale_discount: 70,
    bulk_discount: 10,
    sale_title: 'Christmas Special'
  });

  useEffect(() => {
    const fetchConfig = () => {
      fetch('/api/globalConfigs', { cache: 'no-store' })
        .then(res => res.json())
        .then(d => {
          if (d) {
            setConfig({
              gen_discount: d.gen_discount !== undefined ? Number(d.gen_discount) : 30,
              sale_discount: d.sale_discount !== undefined ? Number(d.sale_discount) : 70,
              bulk_discount: d.bulk_discount !== undefined ? Number(d.bulk_discount) : 10,
              sale_title: d.sale_title || 'Christmas Special'
            });
          }
        })
        .catch(() => {});
    };

    fetchConfig();
    const interval = setInterval(fetchConfig, 8000);
    window.addEventListener('bm2-sync-refresh', fetchConfig);
    return () => {
      clearInterval(interval);
      window.removeEventListener('bm2-sync-refresh', fetchConfig);
    };
  }, []);

  const name = p.name || p.title || 'Mug';
  const basePrice = p.original_price || p.price || 499;
  const sizes = p.sizes || [
    {name: '11 OZ (325 ml)', price: basePrice},
    {name: '25 OZ (750 ml)', price: basePrice + 400}
  ];
  const [selSize, setSelSize] = useState(sizes[0]);

  const {add, buyNow, items = [], setQty, remove} = useCart();
  const r = useRouter();

  const handleCustomizeClick = async () => {
    setCheckingCustomizeAuth(true);
    const targetUrl = `/custom-print?type=${encodeURIComponent(p.product_type || p.name || p.title || '')}`;
    try {
      const res = await fetch('/api/users/me');
      const data = await res.json();
      if (!data || !data.user) {
        r.push('/account?return=' + encodeURIComponent(targetUrl));
        return;
      }
    } catch {
      r.push('/account?return=' + encodeURIComponent(targetUrl));
      return;
    } finally {
      setCheckingCustomizeAuth(false);
    }
    r.push(targetUrl);
  };

  const handleOrderPlainClick = async () => {
    setNavigatingPlain(true);
    try {
      const res = await fetch('/api/products');
      const allProds = await res.json();
      if (Array.isArray(allProds) && allProds.length > 0) {
        const pType = (p.product_type || p.name || '').toLowerCase();
        const baseProduct = allProds.find(item => {
          const itemType = (item.product_type || item.name || '').toLowerCase();
          const itemNiche = (item.niche || item.category || '').toLowerCase();
          const itemSlug = (item.slug || '').toLowerCase();
          const itemName = (item.name || item.title || '').toLowerCase();

          const matchesType = itemType === pType ||
            (pType.includes('black') && itemType.includes('black')) ||
            (pType.includes('enamel') && itemType.includes('enamel')) ||
            (pType.includes('sipper') && itemType.includes('sipper')) ||
            (pType.includes('steel') && itemType.includes('steel')) ||
            (pType.includes('white') && itemType.includes('white') && !itemType.includes('enamel'));

          if (!matchesType) return false;

          return itemNiche.includes('base') || itemNiche.includes('plain') ||
            itemSlug.includes('plain') || itemSlug.includes('base') ||
            itemName.includes('plain') || itemName.includes('blank') ||
            item.is_base === true;
        });

        if (baseProduct && baseProduct.slug && baseProduct.slug !== p.slug) {
          r.push(`/product/${baseProduct.slug}`);
          return;
        }
      }
    } catch (e) {
      console.error('Error finding base product:', e);
    } finally {
      setNavigatingPlain(false);
    }

    r.push(`/custom-print?type=${encodeURIComponent(p.product_type || p.name || '')}`);
  };
  const currentPrice = selSize.price;

  const originalPrice = p.original_price || p.price || 0;
  const printedPrice = p.printed_price || p.price || 0;
  const hasDiscount = printedPrice > originalPrice && printedPrice > 0;
  const discountPct = hasDiscount ? Math.round(((printedPrice - originalPrice) / printedPrice) * 100) : 0;
  const images = [p.cover_img, p.design_img, p.dimensions_img, ...(p.other_pics || [])].filter(Boolean);

  const displayName = p.title || p.name || 'Mug';
  const cartKey = `${p.slug || p._id || p.id}-${selSize.name}`;
  const itemCartName = `${displayName} (${selSize.name})`;
  const inCart = (items || []).some(i => i.cartKey === cartKey || i.name === itemCartName);

  const isPlainProduct =
    p.is_base === true ||
    (p.niche && (p.niche.toLowerCase().includes('base') || p.niche.toLowerCase().includes('plain'))) ||
    (p.category && (p.category.toLowerCase().includes('base') || p.category.toLowerCase().includes('plain'))) ||
    (p.slug && (p.slug.includes('plain') || p.slug === 'black-ceramic-mug' || p.slug === 'white-ceramic-mug' || p.slug === 'white-enamel-mug' || p.slug === 'aluminium-sipper-bottle' || p.slug === 'stainless-steel-water-bottle'));

  const displaySpecs = (p.specs && Object.keys(p.specs).length > 0 && (p.specs.Capacity || p.specs.Finish || p.specs.Highlights || p.specs.Features))
    ? p.specs
    : (PRODUCT_SPECS_MAP[p.product_type] || PRODUCT_SPECS_MAP[p.name] || PRODUCT_SPECS_MAP['Steel Bottle'] || PRODUCT_SPECS_MAP['White Ceramic Mug']);

  const specsTableEntries = Object.entries(displaySpecs).filter(([k]) => k !== 'Highlights' && k !== 'Features' && k !== 'Print');
  const highlightsStr = displaySpecs.Highlights || displaySpecs.Features || 'Full White, OEKO-TEX Certified, Box Packing, No Minimums';
  const highlightsList = highlightsStr.split(',').map(s => s.trim()).filter(s => Boolean(s) && s.toLowerCase() !== 'durable');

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

  const animateProductFromCart = () => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    // Bring the sticky header into view first so the cart icon has a visible origin.
    if (window.scrollY > 12) window.scrollTo({ top: 0, behavior: 'smooth' });

    window.setTimeout(() => {
      const source = document.querySelector('.cartlink');
      const target = document.querySelector('.pg-stage .pg-img');
      if (!source || !target) return;

      const from = source.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      const flyer = target.cloneNode();

      const startSize = 38;
      const startX = from.left + from.width / 2 - startSize / 2;
      const startY = from.top + from.height / 2 - startSize / 2;

      const endSize = Math.min(230, Math.max(150, to.width * 0.42));
      const endX = to.left + to.width / 2 - endSize / 2;
      const endY = to.top + to.height / 2 - endSize / 2;
      const duration = 1200;

      source.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.28)' }, { transform: 'scale(.92)' }, { transform: 'scale(1)' }],
        { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' }
      );

      Object.assign(flyer.style, {
        position: 'fixed',
        left: `${startX}px`,
        top: `${startY}px`,
        width: `${startSize}px`,
        height: `${startSize}px`,
        objectFit: 'cover',
        borderRadius: '11px',
        zIndex: '10000',
        pointerEvents: 'none',
        boxShadow: '0 12px 30px rgba(15,23,42,.25)',
        border: '2px solid rgba(255,255,255,.9)',
        opacity: '0.2',
        transform: 'rotate(12deg) scale(.4)',
        transition: `left ${duration}ms cubic-bezier(.3,.05,.2,1), top ${duration}ms cubic-bezier(.3,.05,.2,1), width ${duration}ms cubic-bezier(.3,.05,.2,1), height ${duration}ms cubic-bezier(.3,.05,.2,1), border-radius ${duration}ms ease, opacity ${duration}ms ease, transform ${duration}ms cubic-bezier(.3,.05,.2,1)`,
      });

      document.body.appendChild(flyer);

      requestAnimationFrame(() => requestAnimationFrame(() => {
        flyer.style.left = `${endX}px`;
        flyer.style.top = `${endY}px`;
        flyer.style.width = `${endSize}px`;
        flyer.style.height = `${endSize}px`;
        flyer.style.borderRadius = '22px';
        flyer.style.opacity = '1';
        flyer.style.transform = 'rotate(-3deg) scale(1.04)';
      }));

      window.setTimeout(() => {
        flyer.style.transform = 'rotate(0deg) scale(1)';
      }, duration - 180);

      window.setTimeout(() => flyer.remove(), duration + 80);
    }, window.scrollY > 12 ? 650 : 100);
  };

  const handleRateClick = async () => {
    setCheckingRateAuth(true);
    const currentPath = typeof window !== 'undefined' ? window.location.pathname : `/product/${p.slug}`;
    try {
      const res = await fetch('/api/users/me');
      const data = await res.json();
      if (data && data.user) {
        setCurrentUser(data.user);
        setShowRate(true);
      } else {
        r.push('/account?return=' + encodeURIComponent(currentPath));
      }
    } catch (err) {
      r.push('/account?return=' + encodeURIComponent(currentPath));
    } finally {
      setCheckingRateAuth(false);
    }
  };

  return (
    <>
      <div
        className="pd"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.1fr) minmax(0, 1fr)',
          gap: '40px',
          padding: '24px 0',
          width: '100%',
          boxSizing: 'border-box',
          alignItems: 'stretch'
        }}
      >
      {/* Product Gallery Column */}
      <div style={{width: '100%', minWidth: 0, boxSizing: 'border-box', position: 'sticky', top: '24px', alignSelf: 'start', display: 'flex', flexDirection: 'column', gap: 16}}>
        <ProductGallery images={images} alt={name} />

        {/* Product Offers & Savings Card */}
        <div style={{padding: '12px 14px', background: 'rgba(36, 60, 143, 0.04)', borderRadius: 16, border: '1px solid rgba(36, 60, 143, 0.12)'}}>
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: 800, color: 'var(--blue)', marginBottom: 10, borderBottom: '1px dashed rgba(36, 60, 143, 0.15)', paddingBottom: 6, flexWrap: 'wrap', gap: 8}}>
            <span style={{display: 'flex', alignItems: 'center', gap: 6}}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>
              Offers &amp; Savings Included:
            </span>
            <div style={{display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap'}}>
              <a
                href="/deals"
                target="_blank"
                rel="noopener noreferrer"
                title="Click to view all active deals in a new tab"
                style={{display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--blue)', textDecoration: 'none', fontSize: '0.78rem', fontWeight: 700, background: 'rgba(36, 60, 143, 0.08)', padding: '3px 10px', borderRadius: 99}}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                View All Deals
              </a>
              <span style={{color: '#059669', background: '#D1FAE5', padding: '2px 8px', borderRadius: 99, fontSize: '0.75rem', fontWeight: 800}}>Total Savings: {inr(config.gen_discount + config.sale_discount)}</span>
            </div>
          </div>

          <div style={{fontSize: '0.82rem', color: 'var(--ink)', display: 'grid', gap: 8}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6}}>
              <span style={{minWidth: 0, flex: 1}}>🏷️ Extra Savings on Every Order:</span>
              <span style={{fontWeight: 700, color: '#059669', flexShrink: 0}}>- {inr(config.gen_discount)}</span>
            </div>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6}}>
              <span style={{minWidth: 0, flex: 1}}>🎄 {config.sale_title || 'Christmas Special'}:</span>
              <span style={{fontWeight: 700, color: '#059669', flexShrink: 0}}>- {inr(config.sale_discount)}</span>
            </div>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6}}>
              <span style={{minWidth: 0, flex: 1}}>📦 Bulk Order Savings (2+ units):</span>
              <span style={{fontWeight: 700, color: 'var(--blue)', flexShrink: 0}}>Save {inr(config.bulk_discount)}/extra unit</span>
            </div>
            <div style={{marginTop: 4, paddingTop: 6, borderTop: '1px dashed rgba(36, 60, 143, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#854D0E', fontWeight: 700, flexWrap: 'wrap', gap: 6}}>
              <span style={{display: 'flex', alignItems: 'center', gap: 6, minWidth: 0, flex: 1}}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="#EAB308" stroke="#EAB308" strokeWidth="1.5" style={{flexShrink: 0}}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                Review &amp; Earn Cashback (After Delivery):
              </span>
              <span style={{background: '#FEF08A', color: '#854D0E', padding: '2px 8px', borderRadius: 99, fontSize: '0.75rem', flexShrink: 0}}>+ ₹50 UPI Back</span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Details & Actions Column */}
      <div style={{width: '100%', minWidth: 0, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%'}}>
        {p.niche && (
          <span style={{fontSize: '0.8rem', fontWeight: 700, color: 'var(--blue)', background: 'rgba(36, 60, 143, 0.08)', padding: '4px 12px', borderRadius: 99, letterSpacing: '.04em', textTransform: 'uppercase', display: 'inline-flex', alignSelf: 'flex-start', width: 'fit-content', marginBottom: 8}}>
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
        <p style={{color: 'var(--mute)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 16}}>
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

        {/* Clean Action Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 24, width: '100%' }}>
          {/* Primary Row: Quantity + Add to Cart + Buy Now */}
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', width: '100%' }}>
            <div style={{ display: 'inline-flex', height: 48, borderRadius: 99, border: '1.5px solid var(--line)', padding: '0 6px', background: '#fff', alignItems: 'center', flexShrink: 0 }}>
              <button type="button" onClick={() => setQ(Math.max(1, q - 1))} aria-label="Decrease" style={{ width: 36, height: 36, border: 'none', background: 'transparent', fontSize: '1.2rem', fontWeight: 700, cursor: 'pointer', display: 'grid', placeItems: 'center' }}>
                −
              </button>
              <span style={{ minWidth: 32, textAlign: 'center', fontWeight: 800, fontSize: '1rem' }}>{q}</span>
              <button type="button" onClick={() => setQ(q + 1)} aria-label="Increase" style={{ width: 36, height: 36, border: 'none', background: 'transparent', fontSize: '1.2rem', fontWeight: 700, cursor: 'pointer', display: 'grid', placeItems: 'center' }}>
                +
              </button>
            </div>

            <AddToCartButton
              inCart={inCart}
              onAdd={() => {
                animateProductToCart();
                add({...p, name: itemCartName, cartKey, price: currentPrice}, q);
              }}
              onRemove={() => {
                animateProductFromCart();
                if (remove) {
                  remove(cartKey, {...p, name: itemCartName, cartKey, price: currentPrice});
                } else {
                  setQty(cartKey, 0);
                }
              }}
              style={{ flex: '1 1 140px', height: 48, borderRadius: 99, fontSize: '0.95rem', fontWeight: 700 }}
            />

            <button
              type="button"
              disabled={buyingNow}
              onClick={async () => {
                setBuyingNow(true);
                // Save item to buy-now state and sessionStorage BEFORE auth check & redirect
                buyNow({...p, name: itemCartName, cartKey, price: currentPrice}, q);
                try {
                  const res = await fetch('/api/users/me');
                  const data = await res.json();
                  if (!data || !data.user) {
                    r.push('/account?return=' + encodeURIComponent('/checkout?mode=buynow'));
                    return;
                  }
                } catch {
                  r.push('/account?return=' + encodeURIComponent('/checkout?mode=buynow'));
                  return;
                } finally {
                  setBuyingNow(false);
                }
                r.push('/checkout?mode=buynow');
              }}
              style={{
                flex: '1 1 140px',
                height: 48,
                padding: '0 22px',
                borderRadius: 99,
                fontWeight: 800,
                fontSize: '0.95rem',
                background: 'linear-gradient(135deg, var(--blue) 0%, #172a6b 100%)',
                color: '#fff',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 8px 20px rgba(36, 60, 143, 0.28)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {buyingNow ? 'Please wait…' : 'Buy now \u2192'}
            </button>
          </div>

          {/* Secondary Row: Order Plain (only if NOT plain already) + Customize it + Rate Product */}
          <div style={{ display: 'grid', gridTemplateColumns: isPlainProduct ? 'repeat(auto-fit, minmax(140px, 1fr))' : 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10, width: '100%' }}>
            {!isPlainProduct && (
              <button
                type="button"
                disabled={navigatingPlain}
                onClick={handleOrderPlainClick}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  padding: '12px 14px',
                  borderRadius: 99,
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  border: '1.5px solid rgba(36, 60, 143, 0.25)',
                  background: 'color-mix(in srgb, var(--blue) 5%, #fff)',
                  color: 'var(--blue)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  whiteSpace: 'nowrap',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.02)'
                }}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                  <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                  <line x1="12" y1="22.08" x2="12" y2="12" />
                </svg>
                <span>{navigatingPlain ? 'Please wait…' : 'Order Plain'}</span>
              </button>
            )}

            <button
              type="button"
              disabled={checkingCustomizeAuth}
              onClick={handleCustomizeClick}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '12px 14px',
                borderRadius: 99,
                fontSize: '0.85rem',
                fontWeight: 700,
                border: '1.5px solid var(--line)',
                background: '#fff',
                color: 'var(--ink)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap',
                boxShadow: '0 2px 6px rgba(0,0,0,0.02)'
              }}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.92 0 1.7-.71 1.7-1.63 0-.44-.18-.85-.46-1.15-.27-.29-.44-.7-.44-1.15 0-.92.78-1.67 1.7-1.67h2.5c2.76 0 5-2.24 5-5 0-5.25-4.5-9.4-10-9.4z" />
              </svg>
              <span>{checkingCustomizeAuth ? 'Please wait…' : 'Customize it'}</span>
            </button>

            <button
              type="button"
              disabled={checkingRateAuth}
              onClick={handleRateClick}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '12px 14px',
                borderRadius: 99,
                fontSize: '0.85rem',
                fontWeight: 700,
                border: '1.5px solid var(--line)',
                background: '#fff',
                color: 'var(--ink)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap',
                boxShadow: '0 2px 6px rgba(0,0,0,0.02)'
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b" strokeWidth="1">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              <span>{checkingRateAuth ? 'Please wait…' : 'Rate Product'}</span>
            </button>
          </div>
        </div>

        <style jsx>{`
          .buy-panel {
            display: flex;
            flex-direction: column;
            gap: 14px;
            margin-top: 24px;
          }
          .buy-row-primary {
            display: flex;
            gap: 12px;
            align-items: center;
            flex-wrap: wrap;
          }
          .buy-qty {
            display: inline-flex;
            align-items: center;
            height: 48px;
            border-radius: 99px;
            border: 1.5px solid var(--line, #e2e8f0);
            background: #fff;
            padding: 0 6px;
            box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
            flex-shrink: 0;
          }
          .buy-qty button {
            width: 36px;
            height: 36px;
            border-radius: 50%;
            border: none;
            background: transparent;
            font-size: 1.2rem;
            font-weight: 700;
            color: var(--ink);
            cursor: pointer;
            display: grid;
            place-items: center;
            transition: background 0.2s;
          }
          .buy-qty button:hover {
            background: var(--bg, #f8fafc);
          }
          .buy-qty span {
            min-width: 32px;
            text-align: center;
            font-weight: 800;
            font-size: 1rem;
          }
          .buy-btn-now {
            flex: 1 1 140px;
            height: 48px;
            padding: 0 22px;
            border-radius: 99px;
            font-weight: 800;
            font-size: 0.95rem;
            background: linear-gradient(135deg, var(--blue) 0%, #172a6b 100%);
            color: #fff;
            border: none;
            cursor: pointer;
            box-shadow: 0 8px 20px rgba(36, 60, 143, 0.28);
            transition: transform 0.2s, box-shadow 0.2s;
            display: inline-flex;
            align-items: center;
            justify-content: center;
          }
          .buy-btn-now:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 12px 26px rgba(36, 60, 143, 0.36);
          }
          .buy-secondary-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
            gap: 10px;
          }
          .buy-btn-secondary {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 12px 16px;
            border-radius: 99px;
            font-size: 0.88rem;
            font-weight: 700;
            border: 1.5px solid var(--line, #e2e8f0);
            background: #fff;
            color: var(--ink);
            text-decoration: none;
            cursor: pointer;
            transition: all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1);
            box-shadow: 0 2px 6px rgba(0,0,0,0.03);
            white-space: nowrap;
          }
          .buy-btn-secondary:hover {
            border-color: var(--blue);
            color: var(--blue);
            transform: translateY(-2px);
            box-shadow: 0 6px 16px rgba(36, 60, 143, 0.12);
          }
          .buy-btn-plain {
            border-color: rgba(36, 60, 143, 0.25);
            background: color-mix(in srgb, var(--blue) 5%, #fff);
            color: var(--blue);
          }
          .buy-btn-plain:hover {
            background: var(--blue);
            color: #fff;
            border-color: var(--blue);
          }
          @media (max-width: 520px) {
            .buy-secondary-grid {
              grid-template-columns: 1fr;
            }
          }
        `}</style>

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
  </>
  );
}
