'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCart } from '@/components/CartProvider';
import { inr } from '@/lib/format';
import { buildSrc } from '@imagekit/next';
import Loading from '@/app/loading';

const urlEndpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT || 'https://ik.imagekit.io/bm2sipware';

const PRODUCTS = [
  { id: 'custom-ceramic-white', name: 'White Ceramic Mug', basePrice: 299, image: '/White Ceramic Coffee Mug.webp', type: 'mug', size: '11 OZ (325 ml)' },
  { id: 'custom-ceramic-black', name: 'Black Ceramic Mug', basePrice: 320, image: '/Black Ceramic Coffee Mug.webp', type: 'mug', size: '11 OZ (325 ml)' },
  { id: 'custom-enamel', name: 'White Enamel Mug', basePrice: 299, image: '/White Enamel Mug.webp', type: 'mug', size: '11 OZ (325 ml)' },
  { id: 'custom-sipper', name: 'Aluminium Sipper Bottle', basePrice: 349, image: '/Aluminium Sipper Bottle.webp', type: 'bottle', size: '25 OZ (750 ml)' },
  { id: 'custom-steel', name: 'Stainless Steel Water Bottle', basePrice: 399, image: '/Stainless Steel Water Bottle.webp', type: 'bottle', size: '25 OZ (750 ml)' }
];

const CUSTOM_DESIGN_FEE = 9;

// Top timeline now mirrors the 3 form sections exactly (1 / 2 / 3).
const STEPS = [
  { t: 'Choose your drinkware', d: 'Pick the mug or bottle you want printed.' },
  { t: 'Upload your design', d: 'Artwork, a photo or a logo, whatever you like.' },
  { t: 'Send us your details', d: "Tell us where to reach you. We'll send a preview to check before anything is printed." },
];

const ICONS = [
  // 1 - cup
  <svg key="i1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V8z" />
    <path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16" />
    <path d="M8 3v2M12 3v2" />
  </svg>,
  // 2 - upload
  <svg key="i2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 16V4" />
    <path d="M7 9l5-5 5 5" />
    <path d="M4 20h16" />
  </svg>,
  // 3 - send
  <svg key="i3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M22 2L11 13" />
    <path d="M22 2l-7 20-4-9-9-4 20-7z" />
  </svg>,
];

// What happens AFTER submitting (shown next to the submit button, not as form steps)
const NEXT = [
  { t: 'Approve the preview', d: "We'll send you a preview to check before anything is printed." },
  { t: 'Confirm your order', d: 'Happy with it? We take care of the rest.' },
];

function DrinkwareSelect({ products, value, onChange }) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = e => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false); };
    const onKey = e => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="cs-dd" ref={boxRef}>
      <button
        type="button"
        className={`cs-dd-btn ${open ? 'is-open' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
      >
        <span className="cs-row-thumb"><img src={value.image} alt="" /></span>
        <span className="cs-row-main">
          <span className="cs-row-title">{value.name}</span>
          <span className="cs-row-sub">{value.size}</span>
        </span>
        <span className="cs-row-price is-on">{inr(value.basePrice)}</span>
        <span className="cs-dd-chev" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
        </span>
      </button>

      {open && (
        <ul className="cs-dd-menu" role="listbox" aria-label="Drinkware base">
          {products.map(p => {
            const sel = p.id === value.id;
            return (
              <li key={p.id} role="option" aria-selected={sel}>
                <button
                  type="button"
                  className={`cs-dd-opt ${sel ? 'is-active' : ''}`}
                  onClick={() => { onChange(p); setOpen(false); }}
                >
                  <span className="cs-row-thumb"><img src={p.image} alt="" /></span>
                  <span className="cs-row-main">
                    <span className="cs-row-title">{p.name}</span>
                    <span className="cs-row-sub">{p.size}</span>
                  </span>
                  <span className="cs-row-price">{inr(p.basePrice)}</span>
                  {sel && <span className="cs-dd-tick">✓</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function getInitialProduct() {
  if (typeof window !== 'undefined') {
    try {
      const params = new URLSearchParams(window.location.search);
      const typeParam = params.get('type') || params.get('product') || params.get('id') || '';
      if (typeParam) {
        const q = typeParam.toLowerCase().trim();
        const found = PRODUCTS.find(prod => {
          const prodName = prod.name.toLowerCase();
          const prodId = prod.id.toLowerCase();
          if (prodId === q || prodName === q) return true;
          if (q.includes('black') && prodId.includes('black')) return true;
          if (q.includes('colour') && prodId.includes('colour')) return true;
          if (q.includes('magic') && prodId.includes('magic')) return true;
          if (((q.includes('white') && q.includes('ceramic')) || (q.includes('white') && !q.includes('enamel'))) && prodId.includes('white')) return true;
          if (q.includes('enamel') && prodId.includes('enamel')) return true;
          if ((q.includes('sipper') || q.includes('aluminium')) && prodId.includes('sipper')) return true;
          if ((q.includes('steel') || q.includes('stainless')) && prodId.includes('steel')) return true;
          return prodName.includes(q) || q.includes(prodName);
        });
        if (found) return found;
      }
    } catch {}
  }
  return PRODUCTS[0];
}

function getInitialDraft() {
  if (typeof window !== 'undefined') {
    try {
      const saved = JSON.parse(localStorage.getItem('customPrintDraft') || 'null');
      if (saved) return saved;
    } catch {}
  }
  return null;
}

export default function CustomPrint() {
  const { add } = useCart();
  const router = useRouter();

  const initialProduct = getInitialProduct();
  const initialDraft = getInitialDraft();

  const [productsList, setProductsList] = useState(PRODUCTS);
  const [selectedProduct, setSelectedProduct] = useState(initialProduct);
  const [size, setSize] = useState(initialProduct.size);
  const [sizeExtra, setSizeExtra] = useState(0);

  // ImageKit states
  const [imagePreview, setImagePreview] = useState('');
  const [ikUrl, setIkUrl] = useState('');
  const [ikFileId, setIkFileId] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  // ImageKit transformation options
  const [rotation, setRotation] = useState(0);
  const [fitMode, setFitMode] = useState('pad_resize'); // pad_resize, crop, extract
  const [filterEffect, setFilterEffect] = useState('normal'); // normal, grayscale, sepia, contrast, sharpen
  const [quality, setQuality] = useState(90);

  const [customText, setCustomText] = useState(initialDraft?.customText || '');
  const [customerName, setCustomerName] = useState(initialDraft?.customerName || '');
  const [customerEmail, setCustomerEmail] = useState(initialDraft?.customerEmail || '');
  const [qty, setQty] = useState(Number(initialDraft?.qty) || 1);
  const [giftPackaging, setGiftPackaging] = useState(() => {
    if (initialDraft && typeof initialDraft.giftPackaging === 'boolean') {
      return initialDraft.giftPackaging;
    }
    if (typeof window !== 'undefined') {
      try {
        return localStorage.getItem('giftPackaging') === 'true';
      } catch {}
    }
    return false;
  });
  const [added, setAdded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [authUser, setAuthUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [submitError, setSubmitError] = useState('');
  const [giftPackingCharge, setGiftPackingCharge] = useState(47);

  const [customOtpCode, setCustomOtpCode] = useState('');
  const [customSendingCode, setCustomSendingCode] = useState(false);
  const [customCodeSent, setCustomCodeSent] = useState(false);
  const [customEmailVerified, setCustomEmailVerified] = useState(false);
  const [customOtpError, setCustomOtpError] = useState('');
  const [customOtpVerifying, setCustomOtpVerifying] = useState(false);
  const [customShowVerifiedBadge, setCustomShowVerifiedBadge] = useState(false);

  useEffect(() => {
    if (customEmailVerified) {
      setCustomShowVerifiedBadge(true);
      const timer = setTimeout(() => {
        setCustomShowVerifiedBadge(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [customEmailVerified]);

  const sendCustomEmailOtp = async () => {
    if (!customerName || customerName.trim().length < 2) {
      setSubmitError('Please enter your full name first.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(customerEmail.trim())) {
      setSubmitError('Please enter a valid email address first.');
      return;
    }
    setSubmitError('');
    setCustomSendingCode(true);
    setCustomOtpError('');
    try {
      const res = await fetch('/api/users/send-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: customerEmail.trim(), purpose: 'checkout' })
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || 'Could not send verification code.');
        setCustomSendingCode(false);
        return;
      }
      setCustomCodeSent(true);
      setCustomSendingCode(false);
    } catch (err) {
      setSubmitError('Error sending verification code. Please try again.');
      setCustomSendingCode(false);
    }
  };

  const verifyCustomOtp = async () => {
    if (!customOtpCode || customOtpCode.trim().length < 6) {
      setCustomOtpError('Enter the full 6-digit code.');
      return;
    }
    setCustomOtpVerifying(true);
    setCustomOtpError('');
    try {
      const res = await fetch('/api/users/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: customerEmail.trim(), code: customOtpCode.trim(), purpose: 'checkout' })
      });
      const data = await res.json();
      if (!res.ok) {
        setCustomOtpError(data.error || 'Invalid verification code.');
        setCustomOtpVerifying(false);
        return;
      }
      setCustomEmailVerified(true);
      setCustomOtpVerifying(false);
    } catch (err) {
      setCustomOtpError('Verification failed. Please try again.');
      setCustomOtpVerifying(false);
    }
  };

  // Fetch gift packing charge from global configs
  useEffect(() => {
    fetch('/api/globalConfigs')
      .then(res => res.json())
      .then(d => {
        if (d && d.gift_packing_charge !== undefined) {
          setGiftPackingCharge(Number(d.gift_packing_charge) || 47);
        }
      })
      .catch(() => {});
  }, []);

  // Fetch real original_price from database (/api/products); never use printed_price (strikethrough only)
  useEffect(() => {
    fetch('/api/products', { cache: 'no-store' })
      .then(res => res.json())
      .then(dbProducts => {
        if (Array.isArray(dbProducts) && dbProducts.length > 0) {
          setProductsList(prev => {
            return prev.map(prod => {
              const matches = dbProducts.filter(p => {
                const pt = (p.product_type || p.title || p.name || '').toLowerCase();
                if (pt.includes('black') && prod.id.includes('black')) return true;
                if (pt.includes('colour') && prod.id.includes('colour')) return true;
                if (pt.includes('magic') && prod.id.includes('magic')) return true;
                if (((pt.includes('white') && pt.includes('ceramic')) || (pt.includes('white') && !pt.includes('enamel'))) && prod.id.includes('white')) return true;
                if (pt.includes('enamel') && prod.id.includes('enamel')) return true;
                if ((pt.includes('sipper') || pt.includes('aluminium')) && prod.id.includes('sipper')) return true;
                if ((pt.includes('steel') || pt.includes('stainless')) && prod.id.includes('steel')) return true;
                return false;
              });

              const validPrices = matches
                .map(m => Number(m.original_price ?? m.price ?? 0))
                .filter(n => Number.isFinite(n) && n > 0);

              if (validPrices.length > 0) {
                return { ...prod, basePrice: Math.min(...validPrices) };
              }
              return prod;
            });
          });
        }
      })
      .catch(err => console.error('Error fetching product prices from DB:', err));
  }, []);

  // Synchronize selectedProduct basePrice with updated productsList
  useEffect(() => {
    const updatedSel = productsList.find(p => p.id === selectedProduct.id);
    if (updatedSel && updatedSel.basePrice !== selectedProduct.basePrice) {
      setSelectedProduct(updatedSel);
    }
  }, [productsList, selectedProduct.id]);

  // Fetch logged-in user profile on mount (without forcing login on view)
  useEffect(() => {
    try {
      localStorage.setItem('giftPackaging', giftPackaging ? 'true' : 'false');
    } catch {}

    fetch('/api/users/me')
      .then(res => res.json())
      .then(d => {
        if (d && d.user) {
          setAuthUser(d.user);
          setCustomerName(d.user.name || '');
          setCustomerEmail(d.user.email || '');
        }
      })
      .catch(() => {})
      .finally(() => setAuthLoading(false));
  }, []);

  const handleProductChange = (p) => {
    setSelectedProduct(p);
    setSize(p.size);
    setSizeExtra(0);
  };

  const saveDraftAndLogin = () => {
    try {
      localStorage.setItem('customPrintDraft', JSON.stringify({
        customText,
        customerName,
        customerEmail,
        qty,
        giftPackaging,
      }));
    } catch {}
    const searchStr = typeof window !== 'undefined' ? window.location.search : '';
    const returnTarget = '/custom-print' + searchStr;
    router.replace('/account?return=' + encodeURIComponent(returnTarget));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    fetch('/api/users/me')
      .then(res => res.json())
      .then(data => { if (data && data.user) setAuthUser(data.user); })
      .catch(() => {});

    // Set immediate local data-url preview
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);

    // Upload file to ImageKit
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('customText', customText);
      fd.append('folder', '/custom-prints');

      const res = await fetch('/api/imagekit/upload', {
        method: 'POST',
        body: fd,
      });

      const data = await res.json();
      if (data.success && data.url) {
        setIkUrl(data.url);
        setIkFileId(data.fileId);
      } else {
        console.warn('ImageKit server upload error:', data.error);
      }
    } catch (err) {
      console.error('Failed uploading to ImageKit:', err);
    } finally {
      setUploading(false);
    }
  };

  // Compute live transformed ImageKit URL
  const getProcessedDesignUrl = () => {
    if (!ikUrl) return imagePreview;

    const transformations = [];
    if (fitMode) transformations.push({ focus: 'center', raw: `cm-${fitMode}` });
    if (rotation) transformations.push({ raw: `rt-${rotation}` });
    if (filterEffect === 'grayscale') transformations.push({ raw: 'e-grayscale' });
    if (filterEffect === 'sepia') transformations.push({ raw: 'e-sepia' });
    if (filterEffect === 'contrast') transformations.push({ raw: 'e-contrast' });
    if (filterEffect === 'sharpen') transformations.push({ raw: 'e-sharpen' });
    if (quality < 100) transformations.push({ quality });

    try {
      return buildSrc({
        urlEndpoint,
        src: ikUrl,
        transformation: transformations,
      });
    } catch (e) {
      return ikUrl;
    }
  };

  const activeDesignUrl = getProcessedDesignUrl() || selectedProduct.image;
  const itemUnitPrice = selectedProduct.basePrice + sizeExtra + CUSTOM_DESIGN_FEE;
  const giftPackagingUnit = giftPackaging ? giftPackingCharge : 0;
  const totalPrice = (itemUnitPrice + giftPackagingUnit) * qty;
  const shouldCropPreview = Boolean(imagePreview && fitMode === 'crop');

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError('');
    setSubmitting(true);

    try {
      if (!customerName.trim() || !customerEmail.trim()) {
        setSubmitError('Please enter your name and email address.');
        setSubmitting(false);
        return;
      }

      if (!authUser && !customEmailVerified) {
        setSubmitError('Please verify your email address with the 6-digit verification code first.');
        setSubmitting(false);
        return;
      }

      if (!imagePreview) {
        setSubmitError('Please upload your design before submitting.');
        setSubmitting(false);
        return;
      }

      const res = await fetch('/api/custom-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_type: `${selectedProduct.name} (${size})`,
          design_img_url: activeDesignUrl,
          name: customerName,
          email: customerEmail,
          msg_note: customText,
          quantity: qty,
          gift_packaging: giftPackaging,
          gift_packing_charge: giftPackingCharge,
          quoted_price: totalPrice,
        })
      });

      if (res.status === 401) {
        saveDraftAndLogin();
        setSubmitting(false);
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || 'Could not submit your request. Please try again.');
        setSubmitting(false);
        return;
      }

      setAdded(true);
      try { localStorage.removeItem('customPrintDraft'); } catch {}
    } catch (err) {
      setSubmitError('An unexpected error occurred. Please try again.');
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return <Loading />;
  }

  return (
    <div className="wrap cs-wrap">
      <header className="cs-hero ab-in ab-d1">
        <div className="cs-hero-top">
          <h1 className="cs-title">
            Your design,<br />on your{' '}
            <span className="grad">
              drinkware.
              <svg viewBox="0 0 100 14" preserveAspectRatio="none" fill="none">
                <path
                  d="M2 9 Q 15 1, 28 8 T 54 8 T 80 7 T 98 5"
                  pathLength="1"
                  stroke="var(--sage)"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>
          <p className="cs-subtitle">
            Upload your artwork, pick a mug or bottle, and send us the request.
            We'll come back with a preview and take it from there.
          </p>
        </div>

        <ol className="cs-timeline">
          {STEPS.map((s, i) => (
            <li key={s.t} className="cs-tl-item">
              <span className="cs-tl-dot">{i + 1}</span>
              <div className="cs-tl-card" data-n={i + 1}>
                <span className="cs-tl-icon">{ICONS[i]}</span>
                <strong className="cs-tl-title">{s.t}</strong>
                <span className="cs-tl-desc">{s.d}</span>
              </div>
            </li>
          ))}
        </ol>
      </header>

      <form onSubmit={handleAddToCart} className="cs-studio ab-in ab-d2">
        <aside className="cs-left">
          <div className="cs-stage">
            <div className="cs-stage-inner">
              <img
                className="cs-stage-img"
                src={activeDesignUrl}
                alt={selectedProduct.name}
              />
            </div>

            {uploading && (
              <div className="cs-stage-overlay">
                <div style={{ textAlign: 'center' }}>
                  Uploading design...
                </div>
              </div>
            )}
          </div>

          <div className="cs-name-row">
            <h2 className="cs-name">{selectedProduct.name}</h2>
            <span className="cs-size">{size}</span>
          </div>

          <div className="cs-receipt">
            <div className="cs-line">
              <span>Base product</span>
              <i className="cs-leader" />
              <span>{inr(selectedProduct.basePrice + sizeExtra)}</span>
            </div>
            <div className="cs-line">
              <span>Custom design fee</span>
              <i className="cs-leader" />
              <span>+ {inr(CUSTOM_DESIGN_FEE)}</span>
            </div>
            {giftPackaging && (
              <div className="cs-line">
                <span>Gift packaging ({inr(47)} × {qty})</span>
                <i className="cs-leader" />
                <span>+ {inr(47 * qty)}</span>
              </div>
            )}

            <div className="cs-total">
              <span>Total · {qty} {qty === 1 ? 'item' : 'items'}</span>
              <span>{inr(totalPrice)}</span>
            </div>

            <div className="cs-options">
              <div className="cs-qty-row">
                <span className="cs-opt-label">Quantity</span>
                <div className="qty" style={{ display: 'inline-flex' }}>
                  <button type="button" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
                  <span style={{ minWidth: 36, textAlign: 'center', fontWeight: 700 }}>{qty}</span>
                  <button type="button" onClick={() => setQty(qty + 1)}>+</button>
                </div>
              </div>

              <label className="cs-check">
                <input
                  type="checkbox"
                  checked={giftPackaging}
                  onChange={e => {
                    setGiftPackaging(e.target.checked);
                    try { localStorage.setItem('giftPackaging', e.target.checked ? 'true' : 'false'); } catch {}
                  }}
                />
                <span>Add gift packaging (+{inr(47)} / product)</span>
              </label>
            </div>
          </div>
        </aside>

        <div className="cs-right">
          <div className="cs-sec cs-sec-pick">
            <div className="cs-sec-head">
              <span className="cs-sec-n">1</span>
              <h3 className="cs-sec-title">Choose your drinkware</h3>
            </div>

            <DrinkwareSelect
              products={productsList}
              value={selectedProduct}
              onChange={handleProductChange}
            />
          </div>

          <div className="cs-sec">
            <div className="cs-sec-head">
              <span className="cs-sec-n">2</span>
              <h3 className="cs-sec-title">Upload your design</h3>
            </div>

            <label className="cs-drop">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="cs-sr"
              />
              <span className="cs-drop-body">
                {imagePreview ? (
                  <>
                    <span className="cs-drop-thumb">
                      <img src={imagePreview} alt="Your design" />
                    </span>
                    <span className="cs-drop-text">
                      <strong>{uploading ? 'Uploading…' : 'Design added'}</strong>
                      <small>Tap to choose a different file</small>
                    </span>
                  </>
                ) : (
                  <>
                    <span className="cs-drop-plus">+</span>
                    <span className="cs-drop-text">
                      <strong>Choose an image</strong>
                      <small>PNG, JPG, WEBP or AVIF</small>
                    </span>
                  </>
                )}
              </span>
            </label>


          </div>

          <div className="cs-sec">
            <div className="cs-sec-head">
              <span className="cs-sec-n">3</span>
              <h3 className="cs-sec-title">Send us your details</h3>
            </div>

            <div className="cs-fields">
              <div className="cs-field">
                <label className="cs-label" htmlFor="cs-name">Your name</label>
                <input
                  id="cs-name"
                  type="text"
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  disabled={Boolean(authUser?.name)}
                  readOnly={Boolean(authUser?.name)}
                  className={`cs-input ${authUser?.name ? 'cs-input-readonly' : ''}`}
                  placeholder="Your full name"
                />
              </div>
              <div className="cs-field">
                <label className="cs-label" htmlFor="cs-email">Email</label>
                <input
                  id="cs-email"
                  type="email"
                  value={customerEmail}
                  onChange={e => {
                    setCustomerEmail(e.target.value);
                    setCustomCodeSent(false);
                    setCustomEmailVerified(false);
                  }}
                  disabled={Boolean(authUser?.email) || customEmailVerified}
                  className={`cs-input ${Boolean(authUser?.email) || customEmailVerified ? 'cs-input-readonly' : ''}`}
                  placeholder="Your email address"
                />
              </div>

              {authUser?.email ? (
                <div className="cs-field cs-span-2" style={{ fontSize: '0.8rem', color: '#059669', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Verified Logged-in Account
                </div>
              ) : customShowVerifiedBadge ? (
                <div className="cs-field cs-span-2" style={{ fontSize: '0.8rem', color: '#059669', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Email Verified with Code
                </div>
              ) : null}

              {!customEmailVerified && (
                <div className="cs-field cs-span-2">
                  {(() => {
                    const hasCustomName = Boolean(customerName.trim());
                    const hasCustomEmail = Boolean(/^\S+@\S+\.\S+$/.test(customerEmail.trim()));

                    const customOtpPlaceholder = customCodeSent
                      ? "Enter 6-digit code sent to email"
                      : !hasCustomName
                      ? "Please enter your name above first"
                      : !hasCustomEmail
                      ? "Please enter a valid email address above first"
                      : "Click 'Get Code' to verify email";
                    return (
                      <>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          background: !customCodeSent ? 'rgba(0,0,0,0.03)' : '#fff',
                          border: '1.5px solid var(--line)',
                          borderRadius: 16,
                          overflow: 'hidden'
                        }}>
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            placeholder={customOtpPlaceholder}
                            value={customOtpCode}
                            disabled={!customCodeSent}
                            onChange={e => setCustomOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            className="cs-input"
                            style={{
                              flex: 1,
                              border: 'none',
                              outline: 'none',
                              background: 'transparent',
                              padding: '13px 16px',
                              fontSize: '0.95rem',
                              color: '#0f172a',
                              fontWeight: 'normal',
                              letterSpacing: customOtpCode ? '.15em' : 'normal',
                              boxShadow: 'none',
                              cursor: !customCodeSent ? 'not-allowed' : 'text'
                            }}
                          />

                          {!customCodeSent ? (
                            <button
                              type="button"
                              onClick={sendCustomEmailOtp}
                              disabled={customSendingCode || !customerName.trim() || !/^\S+@\S+\.\S+$/.test(customerEmail.trim())}
                              style={{
                                margin: '6px',
                                padding: '8px 18px',
                                borderRadius: 10,
                                background: 'var(--blue)',
                                color: '#fff',
                                fontSize: '0.85rem',
                                fontWeight: 700,
                                border: 'none',
                                cursor: 'pointer',
                                flexShrink: 0,
                                opacity: (customSendingCode || !customerName.trim() || !/^\S+@\S+\.\S+$/.test(customerEmail.trim())) ? 0.5 : 1
                              }}
                            >
                              {customSendingCode ? 'Sending…' : 'Get Code'}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={verifyCustomOtp}
                              disabled={customOtpVerifying || customOtpCode.length < 6}
                              style={{
                                margin: '6px',
                                padding: '8px 18px',
                                borderRadius: 10,
                                background: '#059669',
                                color: '#fff',
                                fontSize: '0.85rem',
                                fontWeight: 800,
                                border: 'none',
                                cursor: customOtpCode.length < 6 ? 'not-allowed' : 'pointer',
                                flexShrink: 0,
                                opacity: customOtpCode.length < 6 ? 0.6 : 1
                              }}
                            >
                              {customOtpVerifying ? 'Verifying…' : 'Verify Code'}
                            </button>
                          )}
                        </div>

                        {customCodeSent && !customOtpError && (
                          <span style={{ color: '#047857', fontSize: '0.76rem', fontWeight: 700, marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#047857" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                              <polyline points="22,6 12,13 2,6"></polyline>
                            </svg>
                            Verification code sent to your email inbox (check spam if not found).
                          </span>
                        )}

                        {customOtpError && (
                          <span style={{ color: '#dc2626', fontSize: '0.78rem', fontWeight: 700, marginTop: 4, display: 'block' }}>
                            {customOtpError}
                          </span>
                        )}
                      </>
                    );
                  })()}
                </div>
              )}

              <div className="cs-field cs-span-2">
                <label className="cs-label" htmlFor="cs-note">Note for us (optional)</label>
                <textarea
                  id="cs-note"
                  rows={3}
                  placeholder="E.g. Please print 'Happy Anniversary Riya & Amit' on the back side."
                  value={customText}
                  onChange={e => setCustomText(e.target.value)}
                  className="cs-input"
                  style={{ resize: 'vertical' }}
                />
              </div>
            </div>
          </div>

              {submitError && (
                <p className="cs-fineprint" role="alert" style={{ color: '#b42318', fontWeight: 700 }}>
                  {submitError}
                </p>
              )}

              {added ? (
                <div className="cs-success-card">
                  <h3>✓ Request submitted successfully!</h3>
                  <p>We’ve received your custom print request. You can track your requests anytime in your Account under the Custom Orders tab.</p>
                  <Link href="/account?tab=custom-orders" className="btn" style={{padding: '12px 28px', borderRadius: 99, fontWeight: 700, display: 'inline-block', textDecoration: 'none'}}>
                    View Custom Orders in Account
                  </Link>
                </div>
              ) : (
                <>
                  <button
                    type="submit"
                    className="btn cs-submit"
                    disabled={submitting || uploading || authLoading}
                  >
                    {submitting ? 'Submitting...' : 'Submit request'}
                  </button>
                  <p className="cs-fineprint">
                    Nothing is charged yet. We'll contact you with a preview first.
                  </p>
                </>
              )}

          <div className="cs-next">
            <span className="cs-next-label">After you submit</span>
            <div className="cs-next-grid">
              {NEXT.map((s, i) => (
                <div key={s.t} className="cs-next-item">
                  <span className="cs-next-dot">{i + 4}</span>
                  <span>
                    <strong>{s.t}</strong>
                    <small>{s.d}</small>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </form>

      <style jsx global>{`
        @keyframes cs-spin {
          to { transform: rotate(360deg); }
        }

        @keyframes cs-fade-in {
          from { opacity: 0; transform: translateY(12px) scale(0.98); }
          to   { opacity: 1; transform: none; }
        }

        .cs-success-card {
          animation: cs-fade-in 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          background: linear-gradient(135deg, rgba(191, 243, 212, 0.35), #fff);
          border: 2px solid #22c55e;
          border-radius: 20px;
          padding: 28px 24px;
          text-align: center;
          margin-bottom: 24px;
          box-shadow: 0 20px 40px -16px rgba(34, 197, 94, 0.25);
        }

        .cs-success-card h3 {
          font-size: 1.2rem;
          font-weight: 800;
          color: var(--ink);
          margin: 0 0 8px;
        }

        .cs-success-card p {
          font-size: 0.92rem;
          color: var(--mute);
          margin: 0 0 18px;
          line-height: 1.5;
        }

        @keyframes cs-pulse {
          0%   { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.55); }
          70%  { box-shadow: 0 0 0 9px rgba(34, 197, 94, 0); }
          100% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); }
        }

        @keyframes cs-float {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-8px); }
        }

        @keyframes cs-drop {
          from { opacity: 0; transform: translateY(-8px) scale(.98); }
          to   { opacity: 1; transform: none; }
        }

        @keyframes csPageIn {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: none; }
        }

        .cs-wrap {
          animation: csPageIn 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
          --cs-mint: #bff3d4;
          --cs-deep: color-mix(in srgb, var(--blue) 72%, #000);
          --cs-soft: color-mix(in srgb, var(--blue) 10%, #fff);
          --cs-glow: color-mix(in srgb, var(--blue) 45%, transparent);

          max-width: 1180px;
          margin: 0 auto;
          padding: 40px var(--page-gutter) 96px;
          overflow-x: clip;
        }

        .cs-wrap *, .cs-wrap *::before, .cs-wrap *::after { box-sizing: border-box; }

        .cs-sr {
          position: absolute;
          opacity: 0;
          pointer-events: none;
          width: 1px;
          height: 1px;
        }

        /* ---------------- hero ---------------- */
        .cs-hero {
          position: relative;
          overflow: hidden;
          border-radius: 40px;
          padding: 72px 60px 60px;
          color: #fff;
          background:
            radial-gradient(900px 400px at 0% 100%, rgba(191, 243, 212, 0.22), transparent 60%),
            linear-gradient(135deg, var(--cs-deep) 0%, var(--blue) 100%);
          box-shadow: 0 40px 80px -40px var(--cs-glow);
        }

        .cs-hero::before {
          content: '';
          position: absolute;
          top: -260px;
          right: -260px;
          width: 720px;
          height: 720px;
          border-radius: 50%;
          background: repeating-radial-gradient(
            circle at center,
            transparent 0 46px,
            rgba(255, 255, 255, 0.09) 47px 48px
          );
          pointer-events: none;
        }

        .cs-hero::after {
          content: '';
          position: absolute;
          right: 8%;
          bottom: -90px;
          width: 260px;
          height: 260px;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 30%, rgba(191, 243, 212, 0.55), rgba(191, 243, 212, 0) 70%);
          filter: blur(6px);
          animation: cs-float 7s ease-in-out infinite;
          pointer-events: none;
        }

        .cs-hero-top {
          position: relative;
          z-index: 1;
          display: grid;
          grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
          gap: 40px;
          align-items: end;
        }

        .cs-title {
          font-size: clamp(2.5rem, 5.8vw, 4.7rem);
          line-height: 1;
          font-weight: 800;
          letter-spacing: -0.04em;
          margin: 0;
          color: #fff;
          text-shadow: 0 10px 40px rgba(0, 0, 0, 0.18);
        }

        .cs-subtitle {
          color: rgba(255, 255, 255, 0.78);
          font-size: 1.04rem;
          line-height: 1.65;
          margin: 0;
          max-width: 40ch;
          padding-bottom: 6px;
        }

        .cs-timeline {
          position: relative;
          z-index: 1;
          list-style: none;
          margin: 56px 0 0;
          padding: 0;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 24px;
        }

        .cs-timeline::before {
          content: '';
          position: absolute;
          top: 17px;
          left: 17px;
          right: 17px;
          height: 0;
          border-top: 2px dashed rgba(255, 255, 255, 0.3);
        }

        .cs-tl-item {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .cs-tl-card {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .cs-tl-icon {
          width: 24px;
          height: 24px;
          color: var(--cs-mint);
          margin-bottom: 6px;
          display: flex;
          align-items: center;
        }

        .cs-tl-icon svg {
          width: 100%;
          height: 100%;
        }

        .cs-tl-dot {
          position: relative;
          z-index: 1;
          width: 36px;
          height: 36px;
          border-radius: 12px;
          transform: rotate(-6deg);
          background: var(--cs-mint);
          color: var(--cs-deep);
          font-size: 0.9rem;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 14px;
          box-shadow: 0 0 0 6px rgba(191, 243, 212, 0.18), 0 8px 20px rgba(0, 0, 0, 0.22);
        }

        .cs-tl-title {
          font-size: 1rem;
          font-weight: 700;
          color: #fff;
        }

        .cs-tl-desc {
          font-size: 0.86rem;
          color: rgba(255, 255, 255, 0.7);
          line-height: 1.5;
          max-width: 30ch;
        }

        /* ---------------- studio layout ---------------- */
        .cs-studio {
          position: relative;
          z-index: 0;
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
          gap: 48px;
          align-items: stretch;
          margin-top: 64px;
        }

        .cs-studio::before,
        .cs-studio::after {
          content: '';
          position: absolute;
          z-index: -1;
          border-radius: 50%;
          pointer-events: none;
          filter: blur(80px);
        }

        .cs-studio::before {
          display: none;
        }

        .cs-studio::after {
          width: 380px;
          height: 380px;
          right: -140px;
          bottom: 80px;
          background: var(--cs-soft);
        }

        .cs-left {
          position: sticky;
          top: 96px;
          min-width: 0;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          height: fit-content;
        }

        .cs-right {
          min-width: 0;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        /* ---------------- preview card ---------------- */
        .cs-stage {
          position: relative;
          width: 100%;
          aspect-ratio: 1 / 1.15;
          border-radius: 36px;
          overflow: hidden;
          isolation: isolate;
          background: #fff;
          box-shadow: 0 20px 40px -20px var(--cs-glow);
        }

        .cs-stage-inner {
          position: absolute;
          inset: 0;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .cs-stage-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          padding: 0;
          object-position: center;
          display: block;
        }

        .cs-stage-tag {
          position: absolute;
          z-index: 2;
          top: 20px;
          left: 20px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 14px;
          border-radius: 99px;
          background: #fff;
          font-size: 0.8rem;
          font-weight: 700;
          color: var(--ink);
          box-shadow: 0 8px 20px -8px rgba(15, 23, 42, 0.25);
        }

        .cs-stage-tag::before {
          content: '';
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #22c55e;
          animation: cs-pulse 2s infinite;
        }

        .cs-loaded {
          position: absolute;
          z-index: 2;
          left: 20px;
          bottom: 20px;
          background: var(--cs-mint);
          color: var(--cs-deep);
          padding: 8px 16px;
          border-radius: 99px;
          font-size: 0.78rem;
          font-weight: 800;
          box-shadow: 0 10px 24px -10px rgba(15, 23, 42, 0.35);
        }

        .cs-stage-overlay {
          position: absolute;
          z-index: 3;
          inset: 0;
          background: rgba(255, 255, 255, 0.88);
          backdrop-filter: blur(6px);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--blue);
          font-weight: 700;
          font-size: 0.95rem;
        }

        .cs-name-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin: 26px 0 18px;
        }

        .cs-name {
          font-size: 1.4rem;
          font-weight: 800;
          letter-spacing: -0.02em;
          margin: 0;
        }

        .cs-size {
          flex-shrink: 0;
          padding: 7px 14px;
          border-radius: 99px;
          background: var(--cs-soft);
          color: var(--cs-deep);
          font-size: 0.8rem;
          font-weight: 800;
        }

        .cs-receipt {
          position: relative;
          background: #fff;
          border-radius: 28px;
          padding: 24px 24px 22px;
          box-shadow:
            0 30px 60px -34px var(--cs-glow),
            0 0 0 1px color-mix(in srgb, var(--blue) 9%, transparent);
        }

        .cs-receipt::before {
          content: '';
          position: absolute;
          top: 0;
          left: 28px;
          right: 28px;
          height: 5px;
          border-radius: 0 0 8px 8px;
          background: linear-gradient(90deg, var(--blue), var(--cs-mint));
        }

        .cs-line {
          display: flex;
          align-items: baseline;
          gap: 10px;
          font-size: 0.93rem;
          font-weight: 600;
          margin-bottom: 10px;
        }

        .cs-leader {
          flex: 1;
          border-bottom: 2px dotted color-mix(in srgb, var(--blue) 22%, transparent);
          transform: translateY(-3px);
        }

        .cs-total {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 16px;
          padding: 16px 20px;
          border-radius: 18px;
          background: linear-gradient(135deg, var(--cs-deep), var(--blue));
          color: #fff;
          font-weight: 800;
          font-size: 1.15rem;
          letter-spacing: -0.01em;
          box-shadow: 0 16px 30px -16px var(--cs-glow);
        }

        .cs-options {
          margin-top: 18px;
          padding: 16px;
          border-radius: 18px;
          background: var(--cs-soft);
          display: grid;
          gap: 14px;
        }

        .cs-qty-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .cs-opt-label {
          font-weight: 700;
          font-size: 0.92rem;
        }

        .cs-check {
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          font-size: 0.9rem;
          font-weight: 600;
        }

        .cs-check input {
          accent-color: var(--blue);
          width: 18px;
          height: 18px;
          margin: 0;
        }

        /* ---------------- sections ---------------- */
        .cs-sec {
          position: relative;
          margin: 0 0 60px;
          padding: 0;
          min-height: 0;
          height: auto;
          box-sizing: border-box;
        }

        .cs-sec-pick { z-index: 30; }

        .cs-sec-head {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 14px;
        }

        .cs-sec-head::after {
          content: '';
          flex: 1;
          height: 2px;
          border-radius: 2px;
          background: linear-gradient(90deg, color-mix(in srgb, var(--blue) 25%, transparent), transparent);
        }

        .cs-sec-n {
          width: 38px;
          height: 38px;
          border-radius: 12px;
          transform: rotate(-6deg);
          background: linear-gradient(135deg, var(--blue), var(--cs-deep));
          color: #fff;
          font-size: 0.9rem;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 12px 22px -10px var(--cs-glow);
        }

        .cs-sec-title {
          font-size: 1.32rem;
          font-weight: 800;
          letter-spacing: -0.02em;
          margin: 0;
        }

        /* ---------------- drinkware dropdown ---------------- */
        .cs-dd { position: relative; }

        .cs-dd-btn {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 12px 14px 12px 12px;
          text-align: left;
          cursor: pointer;
          font: inherit;
          color: inherit;
          border-radius: 20px;
          background: linear-gradient(100deg, var(--cs-soft) 0%, #fff 70%);
          border: 1.5px solid var(--blue);
          box-shadow:
            0 0 0 4px color-mix(in srgb, var(--blue) 10%, transparent),
            0 18px 30px -22px var(--cs-glow);
          transition: box-shadow .18s ease, transform .18s ease;
        }

        .cs-dd-btn:hover { transform: translateY(-1px); }
        .cs-dd-btn.is-open {
          box-shadow:
            0 0 0 5px color-mix(in srgb, var(--blue) 18%, transparent),
            0 18px 30px -20px var(--cs-glow);
        }

        .cs-dd-chev {
          flex-shrink: 0;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: var(--blue);
          color: #fff;
          transition: transform .25s cubic-bezier(.2,.8,.2,1);
        }
        .cs-dd-btn.is-open .cs-dd-chev { transform: rotate(180deg); }

        .cs-dd-menu {
          position: absolute;
          left: 0;
          right: 0;
          top: calc(100% + 10px);
          z-index: 50;
          margin: 0;
          padding: 8px;
          list-style: none;
          max-height: 360px;
          overflow-y: auto;
          border-radius: 22px;
          background: #fff;
          border: 1.5px solid color-mix(in srgb, var(--blue) 18%, var(--line));
          box-shadow: 0 30px 60px -20px rgba(15, 23, 42, .35);
          animation: cs-drop .2s cubic-bezier(.2,.8,.2,1);
        }

        .cs-dd-opt {
          position: relative;
          width: 100%;
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 10px 12px;
          border: 0;
          border-radius: 16px;
          background: transparent;
          text-align: left;
          cursor: pointer;
          font: inherit;
          color: inherit;
          transition: background .15s ease;
        }
        .cs-dd-opt:hover { background: var(--cs-soft); }
        .cs-dd-opt.is-active { background: color-mix(in srgb, var(--blue) 8%, #fff); }

        .cs-dd-tick {
          position: absolute;
          top: 50%;
          right: -2px;
          transform: translateY(-50%);
          display: none;
        }

        .cs-row-thumb {
          width: 56px;
          height: 56px;
          border-radius: 16px;
          background: #fff;
          padding: 0;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

        .cs-row-thumb img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .cs-row-main {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .cs-row-title { font-size: 0.96rem; font-weight: 700; }
        .cs-row-sub { font-size: 0.8rem; color: var(--mute); }

        .cs-row-price {
          flex-shrink: 0;
          padding: 7px 12px;
          border-radius: 99px;
          background: var(--cs-soft);
          color: var(--cs-deep);
          font-weight: 800;
          font-size: 0.9rem;
        }
        .cs-row-price.is-on,
        .cs-dd-opt.is-active .cs-row-price { background: var(--blue); color: #fff; }

        /* ---------------- upload ---------------- */
        .cs-drop { display: block; cursor: pointer; }

        .cs-drop-body {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 14px 18px;
          border-radius: 20px;
          background:
            radial-gradient(circle, color-mix(in srgb, var(--blue) 12%, transparent) 1.2px, transparent 1.5px) 0 0 / 18px 18px,
            linear-gradient(135deg, #fff, var(--cs-soft));
          border: 2px dashed color-mix(in srgb, var(--blue) 35%, transparent);
          transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
        }

        .cs-drop:hover .cs-drop-body {
          transform: translateY(-2px);
          border-color: var(--blue);
          box-shadow: 0 18px 30px -20px var(--cs-glow);
        }

        .cs-sr:focus-visible + .cs-drop-body {
          border-color: var(--blue);
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.18);
        }

        .cs-drop-plus {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--blue), var(--cs-deep));
          color: #fff;
          font-size: 1.5rem;
          line-height: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 0 0 6px color-mix(in srgb, var(--blue) 12%, transparent);
        }

        .cs-drop-thumb {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          overflow: hidden;
          background: #fff;
          flex-shrink: 0;
          box-shadow: 0 0 0 3px #fff, 0 10px 20px -8px var(--cs-glow);
        }

        .cs-drop-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }

        .cs-drop-text { display: flex; flex-direction: column; gap: 2px; }
        .cs-drop-text strong { font-size: 0.94rem; }
        .cs-drop-text small { color: var(--mute); font-size: 0.78rem; }

        .cs-adjust {
          margin-top: 14px;
          padding: 14px 16px 14px 18px;
          border-radius: 8px 18px 18px 8px;
          border-left: 4px solid var(--blue);
          background: linear-gradient(100deg, var(--cs-soft), rgba(255, 255, 255, 0));
        }

        .cs-adjust-head {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 12px;
          margin-bottom: 16px;
        }

        .cs-adjust-head strong { font-size: 0.98rem; }
        .cs-adjust-head span { font-size: 0.78rem; color: var(--mute); }

        .cs-adjust-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .cs-sub-label { display: block; font-size: 0.82rem; font-weight: 700; margin-bottom: 8px; }

        .cs-seg {
          display: flex;
          padding: 4px;
          gap: 4px;
          border-radius: 99px;
          background: #fff;
          border: 1.5px solid color-mix(in srgb, var(--blue) 14%, var(--line));
        }

        .cs-seg-btn {
          flex: 1;
          padding: 8px 8px;
          border: 0;
          border-radius: 99px;
          background: transparent;
          color: var(--ink);
          font-size: 0.82rem;
          font-weight: 700;
          cursor: pointer;
          transition: background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
        }

        .cs-seg-btn:hover { background: var(--cs-soft); }

        .cs-seg-btn.is-active {
          background: linear-gradient(135deg, var(--blue), var(--cs-deep));
          color: #fff;
          box-shadow: 0 8px 16px -8px var(--cs-glow);
        }

        /* ---------------- fields ---------------- */
        .cs-fields {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 22px 16px;
        }

        .cs-span-2 { grid-column: 1 / -1; }

        .cs-label { display: block; font-size: 0.84rem; font-weight: 700; margin-bottom: 6px; }

        .cs-input {
          width: 100%;
          padding: 13px 16px;
          font-size: 0.98rem;
          color: var(--ink);
          background: #fff;
          border: 1.5px solid color-mix(in srgb, var(--blue) 14%, var(--line));
          border-radius: 14px;
          outline: none;
          box-shadow: 0 8px 18px -14px var(--cs-glow);
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }

        .cs-input:focus {
          border-color: var(--blue);
          box-shadow: 0 0 0 4px color-mix(in srgb, var(--blue) 14%, transparent);
        }

        .cs-input:disabled,
        .cs-input:read-only,
        .cs-input-readonly {
          background: #f4f6fa;
          color: #4b5563;
          border-color: #e5e7eb;
          cursor: not-allowed;
          user-select: none;
          box-shadow: none;
          caret-color: transparent;
        }

        .cs-input:disabled:focus,
        .cs-input:read-only:focus,
        .cs-input-readonly:focus {
          border-color: #e5e7eb;
          box-shadow: none;
          outline: none;
        }

        select.cs-input { cursor: pointer; }

        .btn.cs-submit {
          position: relative;
          overflow: hidden;
          width: 100%;
          padding: 18px;
          font-size: 1.05rem;
          font-weight: 800;
          letter-spacing: 0.01em;
          color: #fff;
          border: 0;
          border-radius: 999px;
          background: linear-gradient(135deg, var(--blue) 0%, var(--cs-deep) 100%);
          box-shadow: 0 24px 40px -20px var(--cs-glow);
          transition: transform 0.18s ease, box-shadow 0.18s ease;
        }

        .btn.cs-submit::after {
          content: '';
          position: absolute;
          top: 0;
          bottom: 0;
          left: -60%;
          width: 40%;
          transform: skewX(-20deg);
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.35), transparent);
          transition: left 0.6s ease;
        }

        .btn.cs-submit:hover:not(:disabled) {
          transform: translateY(-3px);
          box-shadow: 0 30px 46px -20px var(--cs-glow);
        }

        .btn.cs-submit:hover:not(:disabled)::after { left: 120%; }
        .btn.cs-submit:disabled { opacity: 0.7; cursor: not-allowed; }

        .cs-fineprint {
          text-align: center;
          color: var(--mute);
          font-size: 0.82rem;
          margin: 10px 0 0;
        }

        /* what happens after submit */
        .cs-next {
          margin-top: 32px;
          padding: 16px;
          border-radius: 20px;
          background: var(--cs-soft);
        }

        .cs-next-label {
          display: block;
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: .14em;
          text-transform: uppercase;
          color: var(--cs-deep);
          margin-bottom: 12px;
        }

        .cs-next-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }

        .cs-next-item { display: flex; gap: 12px; align-items: flex-start; }

        .cs-next-item strong { display: block; font-size: 0.9rem; margin-bottom: 2px; }
        .cs-next-item small { display: block; font-size: 0.78rem; color: var(--mute); line-height: 1.45; }

        .cs-next-dot {
          flex: 0 0 28px;
          width: 28px;
          height: 28px;
          border-radius: 9px;
          display: grid;
          place-items: center;
          background: #fff;
          color: var(--blue);
          font-size: 0.8rem;
          font-weight: 800;
          box-shadow: 0 6px 14px -8px var(--cs-glow);
        }

        /* ---------------- responsive ---------------- */
        @media (max-width: 960px) {
          .cs-hero { padding: 52px 36px 44px; border-radius: 32px; }
          .cs-hero-top { grid-template-columns: 1fr; gap: 18px; }
          .cs-studio { grid-template-columns: 1fr; gap: 48px; }
          .cs-left { position: static; }
        }

        @media (max-width: 700px) {
          .cs-timeline { grid-template-columns: 1fr; row-gap: 22px; }
          .cs-timeline::before { display: none; }
          .cs-tl-item {
            display: grid;
            grid-template-columns: 36px 1fr;
            column-gap: 14px;
            row-gap: 2px;
          }
          .cs-tl-dot { grid-row: 1 / span 3; margin-bottom: 0; }
        }

        @media (max-width: 560px) {
          .cs-wrap { padding-top: 24px; }
          .cs-hero { padding: 32px 20px 28px; border-radius: 24px; }
          .cs-fields, .cs-adjust-grid, .cs-next-grid { grid-template-columns: 1fr; }
          .cs-stage { border-radius: 24px; }
          .cs-receipt { padding: 20px 16px 16px; }
          .cs-row-thumb { width: 48px; height: 48px; }
          .cs-row-title { font-size: .9rem; }
        }

        @media (prefers-reduced-motion: reduce) {
          .cs-hero::after, .cs-stage-tag::before, .cs-dd-menu { animation: none; }
          .cs-dd-btn, .cs-drop-body, .btn.cs-submit { transition: none; }
          .cs-dd-btn:hover, .cs-drop:hover .cs-drop-body, .btn.cs-submit:hover:not(:disabled) { transform: none; }
        }
      `}</style>
    </div>
  );
}
