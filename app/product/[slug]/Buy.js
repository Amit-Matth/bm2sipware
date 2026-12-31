'use client';

import {useState, useEffect} from 'react';
import {useRouter} from 'next/navigation';
import {inr} from '@/lib/format';
import {useCart} from '@/components/CartProvider';
import ProductGallery from './ProductGallery';
import AddToCartButton from './AddToCartButton';
import ProductHighlights from './ProductHighlights';
import RateProductModal from './RateProductModal';
import DeliveryRoad from './DeliveryRoad';

const mug = (finish, material, extra) => ({Capacity: '11 Oz', Finish: finish, Material: material, Highlights: extra});
const steel = {Capacity: '750 ml (21 Oz)', Finish: 'Engraved', Material: 'Stainless Steel', Highlights: 'Stainless Steel, Engraved, Leak Proof, BPA Free, Eco Friendly, 304 Grade Steel'};

const PRODUCT_SPECS_MAP = {
  'White Ceramic Mug': mug('Glossy Finish', 'Ceramic Mug', 'Glossy Finish, Fade Proof Print, Ceramic Mug, Fully White, OEKO-TEX Certified, Premium Quality'),
  'Black Ceramic Mug': mug('Glossy Finish', 'Ceramic Mug', 'Glossy Finish, Fade Proof Print, Ceramic Mug, Fully Black, OEKO-TEX Certified, Premium Quality'),
  'White Enamel Mug': mug('Silver Rim', 'Stainless Steel (Enamel Coated)', 'Silver Rim, Enamel Coated, Stainless Steel, Dishwasher Safe, OEKO-TEX Certified, Fade Proof Print'),
  'Aluminium Sipper Bottle': {Capacity: '750 ml (21 Oz)', Finish: 'Glossy Finish', Material: 'Aluminum Bottle', Highlights: 'Glossy Finish, Fade Proof Print, Aluminum Bottle, Clip Cap, OEKO-TEX Certified, Eco-Friendly'},
  'Steel Bottle': steel,
  'Stainless Steel Bottle': steel
};

const PLAIN_SLUGS = ['black-ceramic-mug', 'white-ceramic-mug', 'white-enamel-mug', 'aluminium-sipper-bottle', 'stainless-steel-water-bottle'];

const toConfig = d => ({
  gen_discount: Number(d?.gen_discount ?? 0),
  sale_discount: Number(d?.sale_discount ?? 0),
  bulk_discount: Number(d?.bulk_discount ?? 10),
  sale_title: d?.sale_title || '',
  sale_end_time: d?.sale_end_time || ''
});

// Flies a copy of the product photo between the gallery and the cart icon
function flyImage(toCart) {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  window.setTimeout(() => {
    const img = document.querySelector('.pg-stage .pg-img');
    const cart = document.querySelector('.cartlink');
    if (!img || !cart) return;

    const i = img.getBoundingClientRect();
    const c = cart.getBoundingClientRect();
    const big = Math.min(230, Math.max(150, i.width * 0.42));
    const at = (rect, size) => ({
      left: `${rect.left + rect.width / 2 - size / 2}px`,
      top: `${rect.top + rect.height / 2 - size / 2}px`,
      width: `${size}px`,
      height: `${size}px`
    });
    const large = at(i, big);
    const small = at(c, 38);
    const flyer = img.cloneNode();
    Object.assign(flyer.style, {
      position: 'fixed', objectFit: 'cover', borderRadius: '18px', zIndex: '10000',
      pointerEvents: 'none', boxShadow: '0 24px 60px rgba(15,23,42,.3)'
    }, toCart ? large : small);
    document.body.appendChild(flyer);

    const frames = [{...large, opacity: 1}, {...small, opacity: 0.2}];
    if (!toCart) frames.reverse();
    flyer.animate(frames, {duration: 1200, easing: 'cubic-bezier(.3,.05,.2,1)', fill: 'forwards'})
      .onfinish = () => flyer.remove();
    cart.animate(
      [{transform: 'scale(1)'}, {transform: 'scale(1.25)'}, {transform: 'scale(1)'}],
      {duration: 500, delay: toCart ? 1100 : 0}
    );
  }, !toCart && window.scrollY > 12 ? 650 : 50);
}

const Icon = ({children, fill = 'none'}) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const STAR = <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />;

export default function Buy({p, initialConfig}) {
  const [q, setQ] = useState(1);
  const [showRate, setShowRate] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [checkingRate, setCheckingRate] = useState(false);
  const [findingPlain, setFindingPlain] = useState(false);
  const [config, setConfig] = useState(initialConfig || toConfig());
  const {add, buyNow, items = [], setQty, remove} = useCart();
  const r = useRouter();

  useEffect(() => {
    const fetchConfig = () => {
      fetch('/api/globalConfigs', {cache: 'no-store'})
        .then(res => res.json())
        .then(d => d && setConfig(toConfig(d)))
        .catch(() => {});
    };
    if (!initialConfig?.sale_title) fetchConfig();
    const interval = setInterval(fetchConfig, 8000);
    window.addEventListener('bm2-sync-refresh', fetchConfig);
    return () => {
      clearInterval(interval);
      window.removeEventListener('bm2-sync-refresh', fetchConfig);
    };
  }, [initialConfig]);

  if (!p) return null;

  const name = p.name || p.title || 'Mug';
  const displayName = p.title || p.name || 'Mug';
  const basePrice = p.original_price || p.price || 499;
  const size = p.sizes?.[0] || {name: '11 OZ (325 ml)', price: basePrice};

  const price = size.price || basePrice;
  const discount = Number(config.gen_discount || 0) + Number(config.sale_discount || 0);
  const printedPrice = price + discount;
  const hasDiscount = discount > 0;
  const discountPct = hasDiscount ? Math.round((discount / printedPrice) * 100) : 0;
  const images = [p.cover_img, p.design_img, p.dimensions_img, ...(p.other_pics || [])].filter(Boolean);

  const cartKey = `${p.slug || p._id || p.id}-${size.name}`;
  const cartName = `${displayName} (${size.name})`;
  const inCart = items.some(i => i.cartKey === cartKey || i.name === cartName);
  const cartItem = {...p, name: cartName, cartKey, price: size.price};

  const isPlain =
    p.is_base === true ||
    [p.niche, p.category].some(v => /base|plain/i.test(v || '')) ||
    p.slug?.includes('plain') || PLAIN_SLUGS.includes(p.slug);

  const specs = p.specs && (p.specs.Capacity || p.specs.Finish || p.specs.Highlights || p.specs.Features)
    ? p.specs
    : PRODUCT_SPECS_MAP[p.product_type] || PRODUCT_SPECS_MAP[p.name] || steel;
  const specEntries = Object.entries(specs).filter(([k]) => !['Highlights', 'Features', 'Print'].includes(k));
  const highlights = (specs.Highlights || specs.Features || 'Full White, OEKO-TEX Certified, Box Packing, No Minimums')
    .split(',').map(s => s.trim()).filter(s => s && s.toLowerCase() !== 'durable');

  const customUrl = `/custom-print?type=${encodeURIComponent(p.product_type || p.name || p.title || '')}`;

  const orderPlain = async () => {
    setFindingPlain(true);
    try {
      const all = await (await fetch('/api/products')).json();
      const type = (p.product_type || p.name || '').toLowerCase();
      const base = Array.isArray(all) && all.find(item => {
        const t = (item.product_type || item.name || '').toLowerCase();
        const sameType = t === type ||
          ['black', 'enamel', 'sipper', 'steel'].some(w => type.includes(w) && t.includes(w)) ||
          (type.includes('white') && t.includes('white') && !t.includes('enamel'));
        return sameType && (
          item.is_base === true ||
          /base|plain/i.test(`${item.niche || item.category || ''} ${item.slug || ''}`) ||
          /plain|blank/i.test(item.name || item.title || '')
        );
      });
      if (base?.slug && base.slug !== p.slug) {
        r.push(`/product/${base.slug}`);
        return;
      }
    } catch (e) {
      console.error('Error finding base product:', e);
    } finally {
      setFindingPlain(false);
    }
    r.push(customUrl);
  };

  const rate = async () => {
    setCheckingRate(true);
    try {
      const data = await (await fetch('/api/users/me')).json();
      if (data?.user) setCurrentUser(data.user);
    } catch (e) {
      // Guests can still rate
    } finally {
      setShowRate(true);
      setCheckingRate(false);
    }
  };

  return (
    <>
      <div className="pd bx">
        <div className="bx-gallery">
          <ProductGallery images={images} alt={name} />
        </div>

        <div className="bx-info">
          {p.niche ? <span className="bx-tag">{p.niche}</span> : config.sale_title ? <span className="bx-tag">{config.sale_title}</span> : null}
          <h1 className="bx-title">{name}</h1>

          <div className="bx-price">
            <strong>{inr(price)}</strong>
            {hasDiscount && <s>{inr(printedPrice)}</s>}
            {hasDiscount && <span className="bx-save">Save {inr(discount)} ({discountPct}% off)</span>}
          </div>

          <p className="bx-desc">{p.description}</p>

          <div className="bx-row">
            <div className="bx-qty">
              <button type="button" onClick={() => setQ(Math.max(1, q - 1))} aria-label="Decrease">−</button>
              <span>{q}</span>
              <button type="button" onClick={() => setQ(q + 1)} aria-label="Increase">+</button>
            </div>
            <AddToCartButton
              inCart={inCart}
              onAdd={() => {
                flyImage(true);
                add(cartItem, q);
              }}
              onRemove={() => {
                flyImage(false);
                if (remove) remove(cartKey, cartItem);
                else setQty(cartKey, 0);
              }}
              style={{width: '100%', height: 48, borderRadius: 99, fontSize: '0.95rem', fontWeight: 700}}
            />
            <button
              type="button"
              className="bx-buy"
              onClick={() => {
                buyNow(cartItem, q);
                r.push('/checkout?mode=buynow');
              }}
            >
              Buy now →
            </button>
          </div>

          <div className="bx-actions">
            {!isPlain && (
              <button type="button" disabled={findingPlain} onClick={orderPlain}>
                <Icon>
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                  <path d="M3.3 7 12 12l8.7-5M12 22V12" />
                </Icon>
                <span>{findingPlain ? 'Please wait…' : 'Order plain'}</span>
              </button>
            )}
            <button type="button" onClick={() => r.push(customUrl)}>
              <Icon><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.7-.7 1.7-1.6 0-.5-.2-.9-.5-1.2-.3-.3-.4-.7-.4-1.1 0-.9.8-1.7 1.7-1.7H17c2.8 0 5-2.2 5-5 0-5.2-4.5-9.4-10-9.4z" /></Icon>
              <span>Customize it</span>
            </button>
            <button type="button" disabled={checkingRate} onClick={rate}>
              <Icon>{STAR}</Icon>
              <span>{checkingRate ? 'Please wait…' : 'Rate product'}</span>
            </button>
          </div>

          {specEntries.length > 0 && (
            <ul className="bx-specs">
              {specEntries.map(([k, v]) => (
                <li key={k}>
                  <small>{k}</small>
                  <b>{v}</b>
                </li>
              ))}
            </ul>
          )}

          <div className="bx-bottom">
            <ProductHighlights items={highlights} />
          </div>
        </div>

        <div className="bx-full">
          <DeliveryRoad />
        </div>

        {showRate && (
          <RateProductModal productSlug={p.slug} productName={name} user={currentUser} onClose={() => setShowRate(false)} />
        )}
      </div>

      <style jsx>{`
        .pd.bx {
          display: grid;
          grid-template-columns: minmax(0, min(500px, 44%)) minmax(0, 1fr);
          gap: 40px;
          padding: 24px 0;
          width: 100%;
          align-items: start;
        }
        .bx-gallery {
          display: flex;
          flex-direction: column;
          gap: 16px;
          width: 100%;
          min-width: 0;
        }
        .bx-info {
          display: flex;
          flex-direction: column;
          gap: 14px;
          min-width: 0;
        }
        .bx-tag {
          align-self: flex-start;
          padding: 4px 12px;
          border-radius: 99px;
          background: rgba(36, 60, 143, 0.08);
          color: var(--blue);
          font-size: 0.78rem;
          font-weight: 700;
          text-transform: uppercase;
        }
        .bx-title {
          margin: 0;
          font-size: clamp(1.5rem, 3vw, 2.1rem);
          line-height: 1.2;
          font-weight: 800;
        }
        .bx-price {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
        }
        .bx-price strong {
          font-size: 2rem;
          color: var(--blue);
        }
        .bx-price s {
          color: var(--mute);
        }
        .bx-save {
          padding: 5px 12px;
          border-radius: 99px;
          background: var(--blue);
          color: #fff;
          font-size: 0.78rem;
          font-weight: 800;
        }
        .bx-desc {
          margin: 0;
          color: var(--mute);
          font-size: 0.9rem;
          line-height: 1.6;
        }
        .bx-row {
          display: grid;
          grid-template-columns: auto minmax(0, 1fr) minmax(0, 1fr);
          gap: 10px;
        }
        .bx-qty {
          display: flex;
          align-items: center;
          height: 48px;
          padding: 0 6px;
          border: 1.5px solid var(--line);
          border-radius: 99px;
          background: #fff;
        }
        .bx-qty button {
          width: 38px;
          height: 38px;
          border: 0;
          background: transparent;
          font-size: 1.2rem;
          font-weight: 700;
          cursor: pointer;
        }
        .bx-qty span {
          min-width: 28px;
          text-align: center;
          font-weight: 800;
        }
        .bx-buy {
          height: 48px;
          border: 0;
          border-radius: 99px;
          background: linear-gradient(135deg, var(--blue), #172a6b);
          color: #fff;
          font-size: 0.95rem;
          font-weight: 800;
          cursor: pointer;
          box-shadow: 0 8px 20px rgba(36, 60, 143, 0.28);
        }
        .bx-actions {
          display: grid;
          grid-auto-flow: column;
          grid-auto-columns: minmax(0, 1fr);
          gap: 10px;
        }
        .bx-actions button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          height: 48px;
          padding: 0 10px;
          border: 1.5px solid var(--line);
          border-radius: 99px;
          background: #fff;
          color: var(--blue);
          cursor: pointer;
        }
        .bx-actions span {
          color: var(--ink);
          font-size: 0.85rem;
          font-weight: 700;
          white-space: nowrap;
        }
        .bx-buy:active,
        .bx-actions button:active {
          transform: scale(0.97);
        }
        .bx-specs {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
          margin: 0;
          padding: 0;
          list-style: none;
        }
        .bx-specs li {
          display: grid;
          align-content: start;
          gap: 4px;
          padding: 12px;
          border: 1px solid var(--line);
          border-radius: 16px;
          background: #fff;
        }
        .bx-specs small {
          color: var(--mute);
        }
        .bx-specs b {
          font-size: 0.85rem;
          overflow-wrap: anywhere;
        }
        @media (max-width: 860px) {
          .pd.bx {
            grid-template-columns: minmax(0, 1fr);
            gap: 20px;
            padding: 12px 0;
          }
          .bx-row {
            grid-template-columns: auto minmax(0, 1fr);
          }
          .bx-buy {
            grid-column: 1 / -1;
          }
          .bx-actions button {
            flex-direction: column;
            justify-content: center;
            gap: 2px;
            padding: 0 4px;
          }
          .bx-actions span {
            font-size: 0.7rem;
          }
        }

        /* equal-height columns */
        .pd.bx { align-items: stretch; }
        .bx-bottom { margin-top: auto; min-width: 0; }
        .bx-full { grid-column: 1 / -1; min-width: 0; }

        /* new look */
        .bx-title { letter-spacing: -0.02em; }
        .bx-price {
          padding: 14px 18px;
          border-radius: 20px;
          background: linear-gradient(100deg, #e5ebff, #fff1e2);
        }
        .bx-save { background: #ff8a1f; color: #14204a; }
        .bx-specs li { border: 0; border-top: 4px solid var(--blue); background: #eef1fb; }
        .bx-buy { background: linear-gradient(135deg, #ff9d2e, #ff7a00); color: #14204a; box-shadow: 0 8px 20px rgba(255, 138, 31, 0.35); }
        .bx-buy, .bx-actions button { transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s; }
        .bx-buy:hover, .bx-actions button:hover { transform: translateY(-3px); }
        .bx-actions button:hover { border-color: var(--blue); box-shadow: 0 8px 18px rgba(36, 60, 143, 0.15); }
      `}</style>
    </>
  );
}
