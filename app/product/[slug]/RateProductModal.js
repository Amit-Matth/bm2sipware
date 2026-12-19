'use client';

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

const css = `
.rpm-overlay{
  position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;
  z-index:999999!important;display:flex!important;align-items:center!important;justify-content:center!important;
  padding:20px!important;box-sizing:border-box!important;overflow-y:auto!important;overscroll-behavior:contain;
  scrollbar-width:none;-ms-overflow-style:none;
  background:rgba(15,23,42,.72)!important;
  backdrop-filter:blur(12px)!important;-webkit-backdrop-filter:blur(12px)!important;
  animation:rpmFadeIn .3s ease}
.rpm-overlay::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}
@keyframes rpmFadeIn{from{opacity:0}to{opacity:1}}

.rpm-modal{
  position:relative!important;width:100%!important;max-width:520px!important;margin:auto!important;
  background:#fff!important;border-radius:30px!important;padding:0!important;color:#1e293b!important;
  box-sizing:border-box!important;max-height:calc(100vh - 40px)!important;overflow-y:auto!important;overflow-x:hidden!important;
  overscroll-behavior:contain;
  scrollbar-width:none;-ms-overflow-style:none;
  box-shadow:0 40px 90px -20px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.2)!important;
  animation:rpmPopIn .45s cubic-bezier(.16,1,.3,1)}
.rpm-modal::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}
@keyframes rpmPopIn{from{opacity:0;transform:translateY(24px) scale(.94)}to{opacity:1;transform:none}}
.rpm-modal *,.rpm-modal *::before,.rpm-modal *::after{box-sizing:border-box}

/* top accent bar */
.rpm-modal::before{content:"";position:absolute;top:0;left:0;right:0;height:3px;z-index:100;
  background:linear-gradient(90deg,var(--blue,#243c8f),#3b5bdb,var(--blue,#243c8f))}

/* header */
.rpm-header{
  position:relative!important;
  margin:0;padding:28px 28px 24px 28px;
  background:linear-gradient(135deg,#f8fafc 0%,#f1f5f9 100%);
  border-bottom:1px solid #e2e8f0;
}

.rpm-header-top{
  display:flex;
  align-items:center;
  justify-content:space-between;
  margin-bottom:12px;
}

/* sticky close button wrap */
.rpm-close-sticky-wrap{
  position:sticky!important;top:0!important;z-index:1000!important;
  display:flex!important;justify-content:flex-end!important;
  padding:16px 18px 0 0!important;height:0!important;pointer-events:none!important;
}

.rpm-close{
  position:relative!important;
  pointer-events:auto!important;
  width:38px!important;height:38px!important;
  border-radius:50%!important;border:1px solid rgba(0,0,0,.12)!important;
  background:#ffffff!important;
  color:#334155!important;font-size:1.1rem!important;
  display:grid!important;place-items:center!important;
  cursor:pointer!important;transition:all .25s ease!important;
  box-shadow:0 6px 18px rgba(0,0,0,.2)!important;
  flex-shrink:0;padding:0!important;
}
.rpm-close:hover{background:#ef4444!important;color:#fff!important;border-color:#ef4444!important;transform:rotate(90deg) scale(1.08)!important;box-shadow:0 8px 20px rgba(239,68,68,.4)!important}

.rpm-badge{position:relative;z-index:1;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;margin-bottom:0;
  color:#fff;background:linear-gradient(135deg,var(--blue,#243c8f),#3b5bdb);box-shadow:0 8px 20px -6px rgba(36,60,143,.4)}
.rpm-title{position:relative;z-index:1;font-size:1.4rem;font-weight:800;margin:0 0 4px;color:#0f172a;letter-spacing:-.02em;line-height:1.2}
.rpm-subtitle{position:relative;z-index:1;font-size:.86rem;color:#64748b;margin:0;line-height:1.5}

/* form */
.rpm-form{display:flex;flex-direction:column;gap:18px;padding:24px 28px 28px}
.rpm-field{display:flex;flex-direction:column;gap:7px}
.rpm-label{font-size:.74rem;font-weight:800;color:#475569;text-transform:uppercase;letter-spacing:.09em}

.rpm-input,.rpm-textarea{
  width:100%;padding:13px 16px;border-radius:16px;border:1.5px solid #e6e9f2;background:#f8f9fd;
  font-size:.95rem;color:#0f172a;font-weight:600;font-family:inherit;outline:none;
  transition:border-color .2s,background .2s,box-shadow .25s}
.rpm-input:hover,.rpm-textarea:hover{border-color:#cfd5ea}
.rpm-input:focus,.rpm-textarea:focus{border-color:var(--blue,#243c8f);background:#fff;
  box-shadow:0 0 0 4px rgba(36,60,143,.12)}
.rpm-textarea{min-height:100px;resize:vertical;line-height:1.5}

/* custom dropdown design */
.rpm-select-trigger{
  display:flex;align-items:center;justify-content:space-between;gap:10px;
  width:100%;padding:13px 18px;border-radius:16px;border:1.5px solid #e6e9f2;background:#f8f9fd;
  font-size:.95rem;color:#0f172a;font-weight:700;font-family:inherit;cursor:pointer;
  transition:border-color .2s,background .2s,box-shadow .25s;user-select:none}
.rpm-select-trigger:hover{border-color:#cfd5ea;background:#fff}
.rpm-select-trigger.open{border-color:var(--blue,#243c8f);background:#fff;box-shadow:0 0 0 4px rgba(36,60,143,.12)}
.rpm-caret{transition:transform .25s ease;color:#64748b;flex-shrink:0}
.rpm-select-trigger.open .rpm-caret{transform:rotate(180deg);color:var(--blue,#243c8f)}

.rpm-select-menu{
  position:absolute;top:calc(100% + 8px);left:0;right:0;background:#fff;border-radius:18px;
  border:1.5px solid #e2e8f0;box-shadow:0 20px 40px rgba(15,23,42,.15);z-index:10000;padding:8px;
  animation:rpmPop .2s cubic-bezier(.16,1,.3,1) both}
@keyframes rpmPop{from{opacity:0;transform:translateY(-6px) scale(.98)}to{opacity:1;transform:none}}

.rpm-select-opt{
  padding:12px 16px;border-radius:12px;font-size:.92rem;font-weight:600;color:#1e293b;cursor:pointer;
  display:flex;justify-content:space-between;align-items:center;transition:background .18s ease}
.rpm-select-opt:hover{background:#f1f5f9;color:var(--blue,#243c8f)}
.rpm-select-opt.sel{font-weight:800;color:var(--blue,#243c8f);background:rgba(36,60,143,.08)}

/* user profile chip */
.rpm-user-chip{
  display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:18px;
  background:linear-gradient(135deg,#f8fafc,#f1f5f9);border:1.5px solid #e2e8f0;width:100%}
.rpm-avatar{
  width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#ff7a59,#6a5cff);
  color:#fff;font-weight:800;font-size:0.95rem;display:grid;place-items:center;flex-shrink:0}
.rpm-user-info{display:flex;flex-direction:column;min-width:0;flex:1}
.rpm-user-name{font-size:0.9rem;font-weight:800;color:#0f172a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rpm-user-email{font-size:0.78rem;color:#64748b;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:500}

/* stars container */
.rpm-stars-box{
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;
  padding:16px 20px;border-radius:20px;
  background:linear-gradient(135deg,#fffdfa 0%,#fff7f2 100%);border:1.5px solid #fde6d2}
.rpm-stars-row{display:flex;gap:10px;align-items:center;justify-content:center}
.rpm-star{
  font-size:2.4rem;line-height:1;cursor:pointer;color:#cbd5e1;user-select:none;
  transition:transform .2s ease,color .2s ease}
.rpm-star.active{color:#f59e0b;filter:drop-shadow(0 3px 8px rgba(245,158,11,.45))}
.rpm-star.pre{color:#fbbf24}
.rpm-star:hover{transform:scale(1.18)}
.rpm-star:active{transform:scale(0.95)}
.rpm-rating-badge{
  font-size:0.82rem;font-weight:800;color:#b45309;background:#fef3c7;
  padding:4px 14px;border-radius:99px;letter-spacing:.02em;margin-top:2px}

/* upload */
.rpm-upload-btn{display:flex;align-items:center;justify-content:center;gap:12px;width:100%;padding:14px 20px;border-radius:18px;
  border:2px dashed #c9cfe6;background:#fafbff;color:#475569;font-size:.92rem;font-weight:700;cursor:pointer;font-family:inherit;
  transition:all .25s ease}
.rpm-upload-btn:hover:not(:disabled){border-color:#6a5cff;color:#4338ca;background:#f5f3ff}
.rpm-upload-btn:disabled{opacity:.7;cursor:progress}

.rpm-previews{display:flex;flex-wrap:wrap;gap:10px;margin-top:10px}
.rpm-thumb{position:relative;width:70px;height:70px;border-radius:16px;overflow:hidden;border:2px solid #fff;background:#0f172a;
  box-shadow:0 10px 20px -10px rgba(15,23,42,.6)}
.rpm-thumb img,.rpm-thumb video{width:100%;height:100%;object-fit:cover}
.rpm-thumb-remove{position:absolute;top:4px;right:4px;width:22px;height:22px;border-radius:50%;background:rgba(15,23,42,.8);
  color:#fff;font-size:11px;display:grid;place-items:center;cursor:pointer;border:none;padding:0}
.rpm-thumb-remove:hover{background:#ef4444}

/* submit */
.rpm-submit{position:relative;overflow:hidden;width:100%;padding:16px;border-radius:18px;border:none;margin-top:4px;
  background:linear-gradient(135deg,var(--blue,#243c8f),#3b5bdb);color:#fff;font-size:1rem;font-weight:800;
  font-family:inherit;cursor:pointer;box-shadow:0 12px 24px -10px rgba(36,60,143,.5);
  transition:transform .2s,box-shadow .3s}
.rpm-submit:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 18px 32px -12px rgba(36,60,143,.7)}
.rpm-submit:disabled{opacity:.65;cursor:not-allowed}

/* success */
.rpm-success{padding:48px 28px 52px;text-align:center}
.rpm-success-emoji{font-size:3.4rem;margin-bottom:14px;display:inline-block}

@media(max-width:560px){
  .rpm-overlay{align-items:flex-end!important;padding:0!important}
  .rpm-modal{max-width:100%!important;border-radius:28px 28px 0 0!important;max-height:92vh!important}
  .rpm-header{padding:20px 20px 18px 20px}
  .rpm-form{padding:20px 20px 28px;gap:16px}
  .rpm-star{font-size:2.1rem}
}
@media(prefers-reduced-motion:reduce){.rpm-modal *,.rpm-modal,.rpm-overlay{animation:none!important}}
`;

export default function RateProductModal({ productSlug, productName, onClose, user, onReviewSubmitted }) {
  const [mounted, setMounted] = useState(false);
  const [currentUser, setCurrentUser] = useState(user || null);
  const [loadingUser, setLoadingUser] = useState(!user?.orders);
  const [rating, setRating] = useState(0); // Default NO stars selected
  const [hover, setHover] = useState(0);
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    order_id: '',
    message: ''
  });
  const [orderDropdownOpen, setOrderDropdownOpen] = useState(false);
  const [mediaFiles, setMediaFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setMounted(true);
    // Fetch latest user data with orders to guarantee order verification
    fetch('/api/users/me')
      .then(r => r.json())
      .then(d => {
        if (d && d.user) {
          setCurrentUser(d.user);
          setForm(f => ({
            ...f,
            name: d.user.name || f.name,
            email: d.user.email || f.email
          }));
        }
      })
      .catch(() => {})
      .finally(() => setLoadingUser(false));
  }, []);

  // Force-lock browser scroll while modal is open
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prev = {
      htmlOverflow: html.style.overflow,
      htmlOverscroll: html.style.overscrollBehavior,
      bodyOverflow: body.style.overflow,
      bodyPaddingRight: body.style.paddingRight,
    };

    const sbw = window.innerWidth - html.clientWidth;
    html.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'none';
    body.style.overflow = 'hidden';
    if (sbw > 0) body.style.paddingRight = sbw + 'px';

    return () => {
      html.style.overflow = prev.htmlOverflow;
      html.style.overscrollBehavior = prev.htmlOverscroll;
      body.style.overflow = prev.bodyOverflow;
      body.style.paddingRight = prev.bodyPaddingRight;
    };
  }, []);

  // Filter user's orders to find orders containing this specific product
  const userOrders = Array.isArray(currentUser?.orders) ? currentUser.orders : [];

  const matchingOrders = userOrders.filter(o => {
    if (!o) return false;
    let items = [];
    if (Array.isArray(o.items)) items = o.items;
    else if (typeof o.items === 'string') {
      try { items = JSON.parse(o.items); } catch {}
    }

    const targetSlug = (productSlug || '').toLowerCase().trim();
    const targetName = (productName || '').toLowerCase().trim();

    if (!items.length) {
      const oStr = JSON.stringify(o).toLowerCase();
      return (targetSlug && oStr.includes(targetSlug)) || (targetName && oStr.includes(targetName));
    }

    return items.some(item => {
      const itemSlug = (item.slug || item.product_slug || '').toLowerCase().trim();
      const itemName = (item.name || item.title || '').toLowerCase().trim();

      if (targetSlug && itemSlug === targetSlug) return true;
      if (targetName && itemName.includes(targetName)) return true;
      if (targetSlug && itemName.includes(targetSlug.replace(/-/g, ' '))) return true;
      return false;
    });
  });

  // Auto-set the first matching order ID when matching orders are found
  useEffect(() => {
    if (matchingOrders.length > 0 && !form.order_id) {
      const firstMatch = matchingOrders[0];
      setForm(f => ({
        ...f,
        order_id: firstMatch.number || firstMatch.id || ''
      }));
    }
  }, [matchingOrders.length]);

  if (!mounted) return null;

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setUploading(true);
    const newMedia = [...mediaFiles];

    for (const file of files) {
      try {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('folder', '/reviews');

        const res = await fetch('/api/imagekit/upload', {
          method: 'POST',
          body: fd
        });

        const data = await res.json();
        if (data.url) {
          newMedia.push({ url: data.url, type: file.type.startsWith('video') ? 'video' : 'image' });
        } else if (data.error) {
          alert(`Upload error: ${data.error}`);
        }
      } catch (err) {
        console.error('Failed to upload file:', err);
        alert('File upload failed. Please try again.');
      }
    }

    setMediaFiles(newMedia);
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeMedia = (index) => {
    setMediaFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating || rating === 0) {
      alert('Please select a rating (1 to 5 stars) before submitting.');
      return;
    }
    if (!form.order_id.trim()) {
      alert('Please select your Order ID.');
      return;
    }
    if (!form.message.trim()) {
      alert('Please fill out your review message.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        product_slug: productSlug || '',
        name: form.name.trim(),
        email: form.email.trim(),
        order_id: form.order_id.trim(),
        rating,
        message: form.message.trim(),
        photos: mediaFiles.map(m => m.url)
      };

      const res = await fetch('/api/rating-reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setSuccess(true);
        if (onReviewSubmitted) onReviewSubmitted();
        setTimeout(() => {
          onClose();
        }, 3500);
      } else {
        const errData = await res.json();
        alert(errData.error || 'Failed to submit review.');
      }
    } catch (err) {
      console.error('Submit error:', err);
      alert('Failed to submit review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const currentDisplayRating = hover || rating;
  const ratingText = currentDisplayRating === 5 ? '★ 5.0 - Excellent'
    : currentDisplayRating === 4 ? '★ 4.0 - Very Good'
    : currentDisplayRating === 3 ? '★ 3.0 - Good'
    : currentDisplayRating === 2 ? '★ 2.0 - Fair'
    : currentDisplayRating === 1 ? '★ 1.0 - Poor'
    : 'Select a rating (1 to 5 stars)';

  const selectedOrderObj = matchingOrders.find(o => (o.number || o.id) === form.order_id) || matchingOrders[0];

  const modalContent = (
    <div className="rpm-overlay" onClick={e => e.stopPropagation()}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="rpm-modal" onClick={e => e.stopPropagation()}>
        {/* Sticky Close Button pinned to top-right of dialog viewport */}
        <div className="rpm-close-sticky-wrap">
          <button type="button" className="rpm-close" onClick={onClose} aria-label="Close modal">
            ✕
          </button>
        </div>

        <div className="rpm-header">
          <div className="rpm-header-top">
            <span className="rpm-badge">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z"/>
              </svg>
            </span>
          </div>
          <h2 className="rpm-title">Rate {productName || 'this product'}</h2>
          <p className="rpm-subtitle">Share your verified feedback &amp; photos with the Sipware community</p>

          {/* Early Bird Offer Banner */}
          <div style={{
            marginTop: 14,
            padding: '10px 14px',
            borderRadius: 14,
            background: 'linear-gradient(135deg, rgba(34,197,94,0.12), rgba(16,185,129,0.06))',
            border: '1px solid rgba(34,197,94,0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: '0.84rem',
            fontWeight: 700,
            color: '#15803d'
          }}>
            <span style={{ fontSize: '1.2rem' }}>🎁</span>
            <span><b>Early Bird Offer:</b> Get <b>₹50 Cashback</b> for an unbiased, genuine review!</span>
          </div>
        </div>

        {loadingUser ? (
          <div style={{ padding: '40px 28px', textAlign: 'center', color: '#64748b', fontWeight: 600 }}>
            Verifying your order status...
          </div>
        ) : success ? (
          <div className="rpm-success">
            <div className="rpm-success-emoji">🎉</div>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', margin: '0 0 8px 0' }}>Thank you for your rating!</h3>
            <div style={{
              margin: '18px 0 0',
              padding: '16px 20px',
              borderRadius: 18,
              background: 'linear-gradient(135deg, rgba(34,197,94,0.12), rgba(16,185,129,0.06))',
              border: '1px solid rgba(34,197,94,0.3)',
              textAlign: 'center'
            }}>
              <p style={{ color: '#166534', fontSize: '0.98rem', fontWeight: 800, margin: '0 0 6px 0' }}>🎁 ₹50 Early Bird Cashback Request Created!</p>
              <p style={{ color: '#15803d', fontSize: '0.88rem', margin: 0, lineHeight: 1.5, fontWeight: 600 }}>Our team will verify your genuine review and send ₹50 cashback directly to your account shortly.</p>
            </div>
          </div>
        ) : userOrders.length === 0 ? (
          /* Case 1: User has NO orders at all */
          <div style={{
            padding: '36px 24px',
            textAlign: 'center',
            background: '#f8fafc',
            borderRadius: 20,
            border: '1px solid #e2e8f0',
            margin: '20px 28px 28px'
          }}>
            <div style={{ fontSize: '2.8rem', marginBottom: 12 }}>📦</div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>
              No Orders Found
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#64748b', lineHeight: 1.6, margin: '0 0 20px' }}>
              You haven&apos;t placed any orders yet. Only verified customers who have purchased <b>{productName || 'this item'}</b> can submit a rating and review.
            </p>
            <button
              type="button"
              className="rpm-submit"
              onClick={onClose}
              style={{ maxWidth: 200, margin: '0 auto' }}
            >
              Close
            </button>
          </div>
        ) : matchingOrders.length === 0 ? (
          /* Case 2: User has orders, BUT has not purchased THIS specific product */
          <div style={{
            padding: '36px 24px',
            textAlign: 'center',
            background: '#f8fafc',
            borderRadius: 20,
            border: '1px solid #e2e8f0',
            margin: '20px 28px 28px'
          }}>
            <div style={{ fontSize: '2.8rem', marginBottom: 12 }}>🛍️</div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>
              Product Not Purchased
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#64748b', lineHeight: 1.6, margin: '0 0 20px' }}>
              You can only rate products that you have ordered. We couldn&apos;t find <b>{productName || 'this product'}</b> in your order history.
            </p>
            <button
              type="button"
              className="rpm-submit"
              onClick={onClose}
              style={{ maxWidth: 200, margin: '0 auto' }}
            >
              Close
            </button>
          </div>
        ) : (
          /* Case 3: User HAS purchased this product -> Show rating form */
          <form className="rpm-form" onSubmit={handleSubmit}>
            {/* User Profile Chip (Auto-fetched) */}
            <div className="rpm-field">
              <label className="rpm-label">Reviewing As</label>
              <div className="rpm-user-chip">
                <div className="rpm-avatar">
                  {form.name ? form.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="rpm-user-info">
                  <span className="rpm-user-name">{form.name || 'Verified Buyer'}</span>
                  <span className="rpm-user-email">{form.email}</span>
                </div>
              </div>
            </div>

            {/* Clean Star Rating Selection */}
            <div className="rpm-field">
              <label className="rpm-label">Your Rating *</label>
              <div className="rpm-stars-box" onMouseLeave={() => setHover(0)}>
                <div className="rpm-stars-row">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <span
                      key={s}
                      className={`rpm-star ${s <= (hover || rating) ? 'active' : ''}`}
                      onClick={() => setRating(s)}
                      onMouseEnter={() => setHover(s)}
                      title={`${s} Star${s > 1 ? 's' : ''}`}
                    >
                      ★
                    </span>
                  ))}
                </div>
                <span className="rpm-rating-badge" style={{ color: rating > 0 || hover > 0 ? '#b45309' : '#64748b', background: rating > 0 || hover > 0 ? '#fef3c7' : '#f1f5f9' }}>
                  {ratingText}
                </span>
              </div>
            </div>

            {/* Custom Verified Order Dropdown */}
            <div className="rpm-field" style={{ position: 'relative' }}>
              <label className="rpm-label">Verified Order *</label>

              <div
                className={`rpm-select-trigger ${orderDropdownOpen ? 'open' : ''}`}
                onClick={() => setOrderDropdownOpen(prev => !prev)}
              >
                <span>
                  {selectedOrderObj
                    ? `Order #${selectedOrderObj.number || selectedOrderObj.id} (${new Date(selectedOrderObj.created_at || Date.now()).toLocaleDateString()})`
                    : 'Select verified order'}
                </span>
                <svg className="rpm-caret" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>

              {orderDropdownOpen && (
                <div className="rpm-select-menu">
                  {matchingOrders.map((o, idx) => {
                    const val = o.number || o.id;
                    const isSel = form.order_id === val;
                    return (
                      <div
                        key={o._id || idx}
                        className={`rpm-select-opt ${isSel ? 'sel' : ''}`}
                        onClick={() => {
                          setForm(f => ({ ...f, order_id: val }));
                          setOrderDropdownOpen(false);
                        }}
                      >
                        <span>Order #{val} ({new Date(o.created_at || Date.now()).toLocaleDateString()})</span>
                        {isSel && (
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--blue,#243c8f)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Message Textarea */}
            <div className="rpm-field">
              <label className="rpm-label">Your Review / Message *</label>
              <textarea
                className="rpm-textarea"
                placeholder="What did you love about this mug or bottle? Print quality, durability, delivery..."
                value={form.message}
                onChange={e => setForm({ ...form, message: e.target.value })}
                required
              />
            </div>

            {/* Media Upload (Photos or MP4 Videos) */}
            <div className="rpm-field">
              <label className="rpm-label">Photos & Video (Optional)</label>
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*,video/mp4,video/*"
                multiple
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />

              <button
                type="button"
                className="rpm-upload-btn"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                <span>📷</span>
                <span>{uploading ? 'Uploading media...' : 'Choose Photos or MP4 Video'}</span>
              </button>

              {mediaFiles.length > 0 && (
                <div className="rpm-previews">
                  {mediaFiles.map((m, idx) => (
                    <div className="rpm-thumb" key={idx}>
                      {m.type === 'video' || m.url.endsWith('.mp4') ? (
                        <video src={m.url} muted />
                      ) : (
                        <img src={m.url} alt="Review attachment" />
                      )}
                      <button
                        type="button"
                        className="rpm-thumb-remove"
                        onClick={() => removeMedia(idx)}
                        title="Remove"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="rpm-submit"
              disabled={submitting || uploading}
            >
              {submitting ? 'Submitting Review...' : 'Submit Review'}
            </button>
          </form>
        )}
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
