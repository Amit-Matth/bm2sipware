'use client';

import { useState } from 'react';
import Script from 'next/script';

export default function RetryPaymentButton({ orderId, token, amount }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  async function handleRetry() {
    setBusy(true);
    setMsg('');
    try {
      if (typeof window === 'undefined' || !window.Razorpay) {
        setMsg('Razorpay payment script is still loading. Please try again.');
        setBusy(false);
        return;
      }

      const res = await fetch('/api/orders/retry-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, token })
      });
      const j = await res.json();
      if (!res.ok) {
        setMsg(j.error || 'Could not initiate payment');
        setBusy(false);
        return;
      }

      new window.Razorpay({
        key: j.key,
        amount: j.amount,
        currency: 'INR',
        order_id: j.razorpay_order_id,
        name: 'BM2 Sipware',
        prefill: { name: j.customer.name, email: j.customer.email, contact: `+91${j.customer.phone}` },
        handler: async p => {
          const v = await fetch('/api/orders/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: orderId, ...p })
          });
          if (v.ok) {
            window.location.reload();
          } else {
            setMsg('Payment verification failed.');
            setBusy(false);
          }
        },
        modal: { ondismiss: () => setBusy(false) }
      }).open();
    } catch (err) {
      setMsg('Error: ' + err.message);
      setBusy(false);
    }
  }

  return (
    <div style={{ marginTop: 20, textAlign: 'center' }}>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />
      <button
        type="button"
        className="btn om-btn"
        disabled={busy}
        onClick={handleRetry}
        style={{
          display: 'inline-block',
          padding: '14px 34px',
          borderRadius: 99,
          background: 'linear-gradient(135deg, #2e7d32, #1b5e20)',
          color: '#fff',
          textDecoration: 'none',
          fontWeight: 700,
          border: 'none',
          cursor: busy ? 'wait' : 'pointer',
          boxShadow: '0 12px 28px -10px rgba(46,125,50,0.5)',
        }}
      >
        {busy ? 'Opening Checkout...' : `Complete Payment (Pay ₹${amount})`}
      </button>
      {msg && <div style={{ color: '#d93838', fontSize: '0.85rem', fontWeight: 600, marginTop: 8 }}>{msg}</div>}
    </div>
  );
}
