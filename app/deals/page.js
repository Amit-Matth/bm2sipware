'use client';

import ProductCard from '@/components/ProductCard';
import Link from 'next/link';

const OFFERS = [
  {
    id: 'official',
    title: 'Official Generic Discount',
    emoji: '🏷️',
    value: '5% OFF',
    gradient: '#6366f1, #4f46e5',
    detail: 'Flat 5% OFF on every product in the store. Applied automatically — the moment you add to cart, the price drops. No code, no minimum spend.',
  },
  {
    id: 'ongoing',
    title: 'Ongoing Sale Discount',
    emoji: '🔥',
    value: 'Up to 15% OFF',
    gradient: '#f97316, #ef4444',
    detail: 'Site-wide sale in progress. Eligible products show a slashed compare price with the sale price live on the card. Auto-applied at checkout.',
  },
  {
    id: 'early-bird',
    title: 'Early Bird Cashback',
    emoji: '🐦',
    value: '10% Cashback',
    gradient: '#a855f7, #ec4899',
    detail: 'Grab a new launch within 48 hours and earn 10% cashback into your wallet after delivery. Spend it on your next order.',
  },
  {
    id: 'prepaid',
    title: 'Prepaid Order Discount',
    emoji: '💳',
    value: '3% OFF',
    gradient: '#10b981, #0891b2',
    detail: 'Pay online — UPI, Card, or Wallet — and an extra 3% OFF lands automatically at checkout. Prepaid only, no code needed.',
  },
];

const gradientMap = {
  official: 'linear-gradient(135deg, #6366f1, #4f46e5)',
  ongoing: 'linear-gradient(135deg, #f97316, #ef4444)',
  'early-bird': 'linear-gradient(135deg, #a855f7, #ec4899)',
  prepaid: 'linear-gradient(135deg, #10b981, #0891b2)',
};

export default function DealsPage() {
  return (
    <div className="wrap" style={{padding: '40px 20px 100px 20px', maxWidth: 1200, background: '#fafafa', minHeight: '100vh'}}>
      <div style={{borderRadius: 32, padding: '56px 32px', marginBottom: 56, position: 'relative', overflow: 'hidden', boxShadow: '0 20px 60px rgba(99,102,241,0.18)'}}>
        <div style={{position: 'absolute', top: -40, right: -40, width: 200, height: 200, background: 'rgba(99,102,241,0.15)', borderRadius: '50%', filter: 'blur(40px)'}} />
        <div style={{position: 'relative', zIndex: 2, maxWidth: 700}}>
          <span style={{background: 'rgba(255,255,255,0.9)', color: '#4f46e5', padding: '8px 18px', borderRadius: 99, fontSize: '0.8rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.1em', boxShadow: '0 4px 12px rgba(99,102,241,0.2)'}}>
            Offers and Savings Guide
          </span>
          <h1 style={{fontSize: 'clamp(2.4rem, 6vw, 4rem)', fontWeight: 900, margin: '18px 0 14px', letterSpacing: '-.03em', lineHeight: 1.1, background: 'linear-gradient(135deg, #111827 0%, #4f46e5 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', display: 'inline-block'}}>
            Every Offer Auto-Applied
          </h1>
          <p style={{fontSize: '1.15rem', color: '#4b5563', lineHeight: 1.8, maxWidth: 560, margin: 0}}>
            No codes. No clipping. All five offers work on every product in the store and apply automatically at checkout. Stack what you can, save more.
          </p>
        </div>
      </div>

      <div className="deals-grid" style={{display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 22, marginBottom: 70}}>
        {OFFERS.map(offer => (
          <div
            key={offer.id}
            style={{
              background: '#fff',
              borderRadius: 24,
              padding: '30px 24px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.06)',
              border: '1px solid rgba(0,0,0,0.04)',
              position: 'relative',
              overflow: 'hidden',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div style={{position: 'absolute', top: -24, right: -24, width: 90, height: 90, background: gradientMap[offer.id], borderRadius: '50%', opacity: 0.18, filter: 'blur(20px)', zIndex: 0}} />
            <div style={{position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16}}>
              <span style={{fontSize: '2.2rem'}}>{offer.emoji}</span>
              <span style={{fontSize: '1.9rem', fontWeight: 900, color: '#111827', whiteSpace: 'nowrap'}}>{offer.value}</span>
            </div>
            <h3 style={{fontSize: '1.15rem', fontWeight: 800, color: '#111827', margin: '0 0 12px', lineHeight: 1.3}}>{offer.title}</h3>
            <p style={{color: '#6b7280', fontSize: '0.95rem', lineHeight: 1.7, margin: '0 0 20px', flex: 1}}>{offer.detail}</p>
            <div style={{marginTop: 'auto', paddingTop: 14, borderTop: '1px solid #f3f4f6', fontSize: '0.78rem', fontWeight: 800, color: '#111827', textTransform: 'uppercase', letterSpacing: '.08em'}}>
              Works on all products
            </div>
          </div>
        ))}
      </div>

      <div style={{background: 'linear-gradient(135deg, #111827 0%, #1f2937 100%)', color: '#fff', borderRadius: 32, padding: '48px 32px', boxShadow: '0 25px 80px rgba(17,24,39,0.35)'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, flexWrap: 'wrap'}}>
          <span style={{fontSize: '2.4rem'}}>📦</span>
          <h2 style={{fontSize: '1.7rem', fontWeight: 900, margin: 0, letterSpacing: '-.02em'}}>Bulk Order Guide</h2>
        </div>
        <p style={{color: '#cbd5e1', fontSize: '1.05rem', lineHeight: 1.8, maxWidth: 620, marginBottom: 32}}>
          Attach two or more units of the same product to your cart and bulk pricing applies automatically per unit. No code, no minimum — the more you stack, the deeper the discount.
        </p>
        <div style={{display: 'grid', gap: 14, marginBottom: 30}}>
          {[
            { label: '1 unit', value: 'Standard price', desc: 'No bulk discount applied' },
            { label: '2+ units', value: 'Bulk pricing per unit', desc: 'Automatic discount on each extra unit' },
            { label: 'Same SKU only', value: 'Per product basis', desc: 'Bulk applies to identical items, not mixed cart' },
          ].map(item => (
            <div key={item.label} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.12)', fontSize: '0.95rem'}}>
              <div>
                <div style={{fontWeight: 800, color: '#fff', marginBottom: 2}}>{item.label}</div>
                <div style={{fontSize: '0.85rem', color: '#94a3b8'}}>{item.desc}</div>
              </div>
              <span style={{fontWeight: 800, color: '#60a5fa'}}>{item.value}</span>
            </div>
          ))}
        </div>
        <Link href="/shop" style={{display: 'inline-flex', alignItems: 'center', gap: 8, background: '#fff', color: '#111827', padding: '12px 26px', borderRadius: 14, fontWeight: 900, textDecoration: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.25)', transition: 'transform 0.2s ease'}}>
          Start Shopping <span style={{fontSize: '1.2rem'}}>→</span>
        </Link>
      </div>

      <style jsx>{`
        @media (max-width: 640px) {
          .deals-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
