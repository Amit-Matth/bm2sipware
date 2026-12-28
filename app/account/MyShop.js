'use client';

import {useCart} from '@/components/CartProvider';

const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

export default function MyShop({ products, onBuy }) {
  const { config } = useCart();
  const discountSum = Number(config?.gen_discount || 30) + Number(config?.sale_discount || 70);

  if (!products || !products.length) {
    return (
      <div className="box ac-empty-box" style={{padding: '48px 24px', textAlign: 'center', borderRadius: 24}}>
        <h3 style={{fontSize: '1.15rem', fontWeight: 700, marginBottom: 8, color: 'var(--ink)'}}>No private products available</h3>
        <p style={{color: 'var(--mute)', fontSize: '0.92rem', maxWidth: '44ch', margin: '0 auto'}}>
          Custom products assigned to your email account by our team will appear here for easy purchase.
        </p>
      </div>
    );
  }

  return (
    <div style={{marginBottom: 28}}>
      <h3 style={{margin: '0 0 14px', fontSize: '1.15rem', fontWeight: 800}}>🛍️ Your Private Shop</h3>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16}}>
        {products.map((p) => {
          const originalPrice = Number(p.original_price || p.price || p.printed_price || 0);
          const printedPrice = originalPrice + discountSum;
          const hasDiscount = printedPrice > originalPrice && printedPrice > 0;
          const discountPct = hasDiscount ? Math.round(((printedPrice - originalPrice) / printedPrice) * 100) : 0;

          const img = p.cover_img || p.design_img;
          const name = p.title || p.name || 'Custom Product';
          return (
            <div key={p._id} className="ac-card-hover" style={{background: '#fff', border: '1px solid var(--line)', borderRadius: 20, overflow: 'hidden', display: 'flex', flexDirection: 'column'}}>
              {img && <img src={img} alt={name} style={{width: '100%', aspectRatio: '1', objectFit: 'cover', background: '#eee'}} />}
              <div style={{padding: 16, display: 'grid', gap: 10}}>
                <b>{name}</b>
                <div style={{display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap'}}>
                  <span style={{color: 'var(--blue)', fontSize: '1.15rem', fontWeight: 800}}>{inr(originalPrice)}</span>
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
                <button type="button" className="btn" disabled={!originalPrice} onClick={() => onBuy(p, originalPrice)}>Buy Now</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
