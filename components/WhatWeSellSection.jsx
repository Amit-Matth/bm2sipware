'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Img } from '@/components/ProductCard';

const PRODUCTS = [
  { name: 'White Ceramic Mug', image: '/White Ceramic Coffee Mug.webp' },
  { name: 'Black Ceramic Mug', image: '/Black Ceramic Coffee Mug.webp' },
  { name: 'White Enamel Mug', image: '/White Enamel Mug.webp' },
  { name: 'Stainless Steel Bottle', image: '/Stainless Steel Water Bottle.webp' },
  { name: 'Aluminium Sipper Bottle', image: '/Aluminium Sipper Bottle.webp' }
];

export default function WhatWeSellSection() {
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    if (!selectedProduct) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedProduct(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedProduct]);

  return (
    <section>
      <div className="wrap">
        <div className="row" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20}}>
          <h2 style={{fontSize: 'clamp(1.5rem, 3.5vw, 2.2rem)', fontWeight: 800, margin: 0}}>Our Base Products</h2>
        </div>
        <div className="grid" style={{gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 20}}>
          {PRODUCTS.map((p, i) => (
            <div key={i}>
              <div style={{color: 'inherit', background: '#fff', borderRadius: 20, overflow: 'hidden', border: '1px solid var(--line)', display: 'block', height: '100%'}}>
                <div
                  onClick={() => setSelectedProduct(p)}
                  style={{aspectRatio: '1', overflow: 'hidden', background: '#d3d8db', cursor: 'pointer'}}
                >
                  <Img src={p.image} alt={p.name} style={{width: '100%', height: '100%', objectFit: 'contain'}}/>
                </div>
                <div style={{padding: '16px', textAlign: 'center'}}>
                  <h3 style={{fontSize: '0.9rem', fontWeight: 700, color: 'var(--ink)', margin: 0}}>{p.name}</h3>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedProduct && createPortal(
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(0, 0, 0, 0.85)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            boxSizing: 'border-box'
          }}
        >
          <button
            type="button"
            aria-label="Close fullscreen image"
            onClick={() => setSelectedProduct(null)}
            style={{
              position: 'fixed',
              top: 20,
              right: 24,
              width: 42,
              height: 42,
              borderRadius: '50%',
              border: 'none',
              background: 'rgba(255, 255, 255, 0.15)',
              color: '#fff',
              fontSize: '1.5rem',
              lineHeight: 1,
              cursor: 'pointer',
              display: 'grid',
              placeItems: 'center'
            }}
          >
            &times;
          </button>
          <img
            src={selectedProduct.image}
            alt={selectedProduct.name}
            style={{
              maxWidth: '90vw',
              maxHeight: '90vh',
              objectFit: 'contain',
              borderRadius: 12
            }}
          />
        </div>,
        document.body
      )}
    </section>
  );
}
