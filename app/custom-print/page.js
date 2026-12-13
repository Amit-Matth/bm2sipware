'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/components/CartProvider';
import { inr } from '@/lib/format';
import { buildSrc } from '@imagekit/next';

const urlEndpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT || 'https://ik.imagekit.io/bm2sipware';

const PRODUCTS = [
  { id: 'custom-ceramic-white', name: 'White Ceramic Coffee Mug', basePrice: 499, image: '/White Ceramic Coffee Mug\.webp', type: 'mug', size: '11 OZ (325 ml)' },
  { id: 'custom-ceramic-black', name: 'Black Ceramic Coffee Mug', basePrice: 520, image: '/Black Ceramic Coffee Mug\.webp', type: 'mug', size: '11 OZ (325 ml)' },
  { id: 'custom-enamel', name: 'White Enamel Mug', basePrice: 499, image: '/White Enamel Mug\.webp', type: 'mug', size: '11 OZ (325 ml)' },
  { id: 'custom-sipper', name: 'Aluminium Sipper Bottle', basePrice: 549, image: '/Aluminium Sipper Bottle\.webp', type: 'bottle', size: '25 OZ (750 ml)' },
  { id: 'custom-steel', name: 'Stainless Steel Water Bottle', basePrice: 599, image: '/Stainless Steel Water Bottle\.webp', type: 'bottle', size: '25 OZ (750 ml)' }
];

const CUSTOM_DESIGN_FEE = 9;

const STEPS = [
  { t: 'Pick your drinkware', d: 'Choose the mug or bottle you want printed.' },
  { t: 'Upload your design', d: 'Artwork, a photo or a logo, whatever you like.' },
  { t: 'Approve the preview', d: "We'll send you a preview to check before anything is printed." },
  { t: 'Confirm your order', d: 'Happy with it? We take care of the rest.' },
];

export default function CustomPrint() {
  const { add } = useCart();
  const router = useRouter();

  const [selectedProduct, setSelectedProduct] = useState(PRODUCTS[0]);
  const [size, setSize] = useState(PRODUCTS[0].size);
  const [sizeExtra, setSizeExtra] = useState(0);

  // ImageKit states
  const [imagePreview, setImagePreview] = useState('');
  const [ikUrl, setIkUrl] = useState('');
  const [ikFileId, setIkFileId] = useState('');
  const [uploading, setUploading] = useState(false);

  // ImageKit transformation options
  const [rotation, setRotation] = useState(0);
  const [fitMode, setFitMode] = useState('pad_resize'); // pad_resize, crop, extract
  const [filterEffect, setFilterEffect] = useState('normal'); // normal, grayscale, sepia, contrast, sharpen
  const [quality, setQuality] = useState(90);

  const [customText, setCustomText] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [qty, setQty] = useState(1);
  const [giftPackaging, setGiftPackaging] = useState(false);
  const [added, setAdded] = useState(false);
  const [authUser, setAuthUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [submitError, setSubmitError] = useState('');

  // Load gift packaging preference and fetch logged-in user profile on mount
  useEffect(() => {
    try {
      setGiftPackaging(localStorage.getItem('giftPackaging') === 'true');
    } catch {}

    fetch('/api/users/me')
      .then(res => res.json())
      .then(d => {
        setAuthUser(d.user || null);
        if (d.user) {
          setCustomerName(prev => prev || d.user.name || '');
          setCustomerEmail(prev => prev || d.user.email || '');
        }
      })
      .catch(() => setAuthUser(null))
      .finally(() => setAuthLoading(false));

    try {
      const saved = JSON.parse(localStorage.getItem('customPrintDraft') || 'null');
      if (saved) {
        setCustomText(saved.customText || '');
        setCustomerName(saved.customerName || '');
        setCustomerEmail(saved.customerEmail || '');
        setQty(Number(saved.qty) || 1);
        setGiftPackaging(saved.giftPackaging || false);
        localStorage.removeItem('customPrintDraft');
      }
    } catch {}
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
    router.push('/account?return=' + encodeURIComponent('/custom-print'));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const authRes = await fetch('/api/users/me');
    const authData = await authRes.json();
    if (!authData.user) {
      saveDraftAndLogin();
      e.target.value = '';
      return;
    }

    setAuthUser(authData.user);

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
  const giftPackagingUnit = giftPackaging ? 47 : 0;
  const totalPrice = (itemUnitPrice + giftPackagingUnit) * qty;
  const shouldCropPreview = Boolean(imagePreview && fitMode === 'crop');

  const handleAddToCart = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const authRes = await fetch('/api/users/me');
    const authData = await authRes.json();
    if (!authData.user) {
      saveDraftAndLogin();
      return;
    }

    if (!customerName.trim() || !customerEmail.trim()) {
      setSubmitError('Please enter your name and email address.');
      return;
    }

    if (!imagePreview) {
      setSubmitError('Please upload your design before submitting.');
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
        quoted_price: totalPrice,
      })
    });

    if (res.status === 401) {
      saveDraftAndLogin();
      return;
    }

    const data = await res.json();
    if (!res.ok) {
      setSubmitError(data.error || 'Could not submit your request. Please try again.');
      return;
    }

    setAdded(true);
    try { localStorage.removeItem('customPrintDraft'); } catch {}
  };

  return (
    <div className="wrap cs-wrap">
      {/* ───────── Hero: left aligned, steps as one timeline ───────── */}
      <header className="cs-hero">
        <div className="cs-hero-top">
          <h1 className="cs-title">
            Your design,<br />on your drinkware.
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
              <strong className="cs-tl-title">{s.t}</strong>
              <span className="cs-tl-desc">{s.d}</span>
            </li>
          ))}
        </ol>
      </header>

      {/* ───────── Studio ───────── */}
      <form onSubmit={handleAddToCart} className="cs-studio">
        {/* Left: preview stage + receipt (sticky) */}
        <aside className="cs-left">
          <div className="cs-stage">
            <div
              className="cs-stage-inner"
              style={{ padding: shouldCropPreview ? 0 : 28 }}
            >
              <img
                src={activeDesignUrl}
                alt={selectedProduct.name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: shouldCropPreview ? 'cover' : 'contain',
                  objectPosition: 'center',
                  display: 'block',
                  transition: 'all 0.3s ease',
                }}
              />
            </div>

            <span className="cs-stage-tag">Live preview</span>

            {uploading && (
              <div className="cs-stage-overlay">
                <div style={{ textAlign: 'center' }}>
                  <div className="cs-spinner" />
                  Processing on ImageKit.io...
                </div>
              </div>
            )}

            {imagePreview && !uploading && (
              <span className="cs-loaded">✓ Your design is loaded</span>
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

        {/* Right: one continuous flow, no boxes */}
        <div className="cs-right">
          {/* 1. Product */}
          <section className="cs-sec">
            <div className="cs-sec-head">
              <span className="cs-sec-n">1</span>
              <h3 className="cs-sec-title">Choose your drinkware</h3>
            </div>

            <div className="cs-list" role="radiogroup" aria-label="Drinkware base">
              {PRODUCTS.map(p => {
                const isSelected = selectedProduct.id === p.id;
                return (
                  <label
                    key={p.id}
                    className={`cs-row ${isSelected ? 'is-active' : ''}`}
                  >
                    <input
                      type="radio"
                      name="product"
                      checked={isSelected}
                      onChange={() => handleProductChange(p)}
                      className="cs-sr"
                    />
                    <span className="cs-row-thumb">
                      <img src={p.image} alt="" />
                    </span>
                    <span className="cs-row-main">
                      <span className="cs-row-title">{p.name}</span>
                      <span className="cs-row-sub">{p.size}</span>
                    </span>
                    <span className="cs-row-price">{inr(p.basePrice)}</span>
                  </label>
                );
              })}
            </div>
          </section>

          {/* 2. Upload */}
          <section className="cs-sec">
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

            {/* Adjustments, only once a design exists */}
            {imagePreview && (
              <div className="cs-adjust">
                <div className="cs-adjust-head">
                  <strong>Adjust your design</strong>
                  <span>Updates in the preview instantly</span>
                </div>

                <div className="cs-adjust-grid">
                  <div>
                    <span className="cs-sub-label">Rotate</span>
                    <div className="cs-seg">
                      {[0, 90, 180, 270].map(r => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setRotation(r)}
                          className={`cs-seg-btn ${rotation === r ? 'is-active' : ''}`}
                        >
                          {r}°
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="cs-sub-label">Fit</span>
                    <div className="cs-seg">
                      <button
                        type="button"
                        onClick={() => setFitMode('pad_resize')}
                        className={`cs-seg-btn ${fitMode === 'pad_resize' ? 'is-active' : ''}`}
                      >
                        Fit &amp; pad
                      </button>
                      <button
                        type="button"
                        onClick={() => setFitMode('crop')}
                        className={`cs-seg-btn ${fitMode === 'crop' ? 'is-active' : ''}`}
                      >
                        Fill / crop
                      </button>
                    </div>
                  </div>

                  <div className="cs-span-2">
                    <label className="cs-sub-label" htmlFor="cs-filter">Filter</label>
                    <select
                      id="cs-filter"
                      value={filterEffect}
                      onChange={e => setFilterEffect(e.target.value)}
                      className="cs-input"
                    >
                      <option value="normal">Normal (original colors)</option>
                      <option value="grayscale">Black &amp; white</option>
                      <option value="sepia">Vintage sepia</option>
                      <option value="contrast">High contrast</option>
                      <option value="sharpen">HD sharpen</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* 3. Details */}
          <section className="cs-sec">
            <div className="cs-sec-head">
              <span className="cs-sec-n">3</span>
              <h3 className="cs-sec-title">Where should we send the preview?</h3>
            </div>

            <div className="cs-fields">
              <div className="cs-field">
                <label className="cs-label" htmlFor="cs-name">Your name</label>
                <input
                  id="cs-name"
                  type="text"
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  className="cs-input"
                />
              </div>
              <div className="cs-field">
                <label className="cs-label" htmlFor="cs-email">Email</label>
                <input
                  id="cs-email"
                  type="email"
                  value={customerEmail}
                  onChange={e => setCustomerEmail(e.target.value)}
                  className="cs-input"
                />
              </div>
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
          </section>

          {submitError && (
            <p className="cs-fineprint" role="alert" style={{ color: '#b42318', fontWeight: 700 }}>
              {submitError}
            </p>
          )}

          <button
            className="btn cs-submit"
            disabled={added || uploading || authLoading}
          >
            {added ? '✓ Request submitted' : 'Submit request'}
          </button>
          <p className="cs-fineprint">
            Nothing is charged yet. We'll contact you with a preview first.
          </p>
        </div>
      </form>

      <style jsx global>{`
        @keyframes cs-spin {
          to { transform: rotate(360deg); }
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

        .cs-wrap {
          --cs-mint: #bff3d4;
          --cs-deep: color-mix(in srgb, var(--blue) 72%, #000);
          --cs-soft: color-mix(in srgb, var(--blue) 10%, #fff);
          --cs-glow: color-mix(in srgb, var(--blue) 45%, transparent);

          max-width: 1180px;
          margin: 0 auto;
          padding: 40px 20px 96px;
          overflow-x: clip;
        }

        .cs-sr {
          position: absolute;
          opacity: 0;
          pointer-events: none;
          width: 1px;
          height: 1px;
        }

        /* ───── Hero: a deep colour banner ───── */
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

        /* Concentric rings, top right */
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

        /* Soft mint orb */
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

        /* Timeline: glowing stops on a dashed line */
        .cs-timeline {
          position: relative;
          z-index: 1;
          list-style: none;
          margin: 56px 0 0;
          padding: 0;
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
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

        .cs-tl-dot {
          position: relative;
          z-index: 1;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: var(--cs-mint);
          color: var(--cs-deep);
          font-size: 0.84rem;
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
          max-width: 26ch;
        }

        /* ───── Studio layout ───── */
        .cs-studio {
          position: relative;
          z-index: 0;
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
          gap: 64px;
          align-items: start;
          margin-top: 64px;
        }

        /* Background blobs behind the studio */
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
          width: 440px;
          height: 440px;
          left: -160px;
          top: 40px;
          background: rgba(191, 243, 212, 0.55);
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
        }

        /* Stage: product on a glowing disc */
        .cs-stage {
          position: relative;
          width: 100%;
          aspect-ratio: 1 / 1;
          border-radius: 36px;
          overflow: hidden;
          background:
            radial-gradient(circle, color-mix(in srgb, var(--blue) 14%, transparent) 1.3px, transparent 1.6px) 0 0 / 22px 22px,
            linear-gradient(160deg, #ffffff 0%, var(--sage, #e8eee8) 100%);
          box-shadow:
            0 40px 70px -34px var(--cs-glow),
            0 0 0 1px color-mix(in srgb, var(--blue) 10%, transparent);
        }

        /* White disc */
        .cs-stage::before {
          content: '';
          position: absolute;
          left: 50%;
          top: 50%;
          width: 82%;
          aspect-ratio: 1 / 1;
          transform: translate(-50%, -50%);
          border-radius: 50%;
          background: radial-gradient(circle at 35% 30%, #ffffff 0%, #f4f7f4 70%);
          box-shadow: 0 30px 60px -30px var(--cs-glow);
        }

        /* Dashed orbit */
        .cs-stage::after {
          content: '';
          position: absolute;
          left: 50%;
          top: 50%;
          width: 94%;
          aspect-ratio: 1 / 1;
          transform: translate(-50%, -50%);
          border-radius: 50%;
          border: 1.5px dashed color-mix(in srgb, var(--blue) 28%, transparent);
          pointer-events: none;
        }

        .cs-stage-inner {
          position: absolute;
          inset: 0;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .cs-stage-inner img {
          filter: drop-shadow(0 22px 22px rgba(15, 23, 42, 0.2));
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

        .cs-spinner {
          width: 34px;
          height: 34px;
          border: 3px solid var(--blue);
          border-top-color: transparent;
          border-radius: 50%;
          animation: cs-spin 1s linear infinite;
          margin: 0 auto 10px;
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

        /* Receipt: a floating ticket */
        .cs-receipt {
          position: relative;
          background: #fff;
          border-radius: 28px;
          padding: 24px 24px 22px;
          box-shadow:
            0 30px 60px -34px var(--cs-glow),
            0 0 0 1px color-mix(in srgb, var(--blue) 9%, transparent);
        }

        /* Little coloured top edge */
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

        /* ───── Right: flowing sections ───── */
        .cs-sec {
          margin-bottom: 48px;
        }

        .cs-sec-head {
          display: flex;
          align-items: center;
          gap: 14px;
          margin-bottom: 22px;
        }

        /* Rule that trails off after each heading */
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

        /* Product options: soft tiles in a list */
        .cs-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .cs-row {
          position: relative;
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 12px 18px 12px 12px;
          cursor: pointer;
          border-radius: 20px;
          background: #fff;
          border: 1.5px solid color-mix(in srgb, var(--blue) 10%, var(--line));
          transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
        }

        .cs-row:hover {
          transform: translateY(-2px);
          border-color: color-mix(in srgb, var(--blue) 40%, transparent);
          box-shadow: 0 16px 28px -18px var(--cs-glow);
        }

        .cs-row.is-active {
          border-color: var(--blue);
          background: linear-gradient(100deg, var(--cs-soft) 0%, #fff 70%);
          box-shadow:
            0 0 0 4px color-mix(in srgb, var(--blue) 12%, transparent),
            0 18px 30px -20px var(--cs-glow);
        }

        /* Tick badge on the selected row */
        .cs-row.is-active::after {
          content: '✓';
          position: absolute;
          top: -9px;
          right: 16px;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: var(--blue);
          color: #fff;
          font-size: 0.72rem;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 6px 12px -4px var(--cs-glow);
        }

        .cs-sr:focus-visible + .cs-row-thumb {
          outline: 2px solid var(--blue);
          outline-offset: 2px;
        }

        .cs-row-thumb {
          width: 56px;
          height: 56px;
          border-radius: 16px;
          background: linear-gradient(160deg, #fff, var(--sage, #e8eee8));
          padding: 6px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .cs-row-thumb img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
        }

        .cs-row-main {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .cs-row-title {
          font-size: 0.96rem;
          font-weight: 700;
        }

        .cs-row-sub {
          font-size: 0.8rem;
          color: var(--mute);
        }

        .cs-row-price {
          flex-shrink: 0;
          padding: 7px 12px;
          border-radius: 99px;
          background: var(--cs-soft);
          color: var(--cs-deep);
          font-weight: 800;
          font-size: 0.9rem;
        }

        .cs-row.is-active .cs-row-price {
          background: var(--blue);
          color: #fff;
        }

        /* Upload */
        .cs-drop {
          display: block;
          cursor: pointer;
        }

        .cs-drop-body {
          display: flex;
          align-items: center;
          gap: 18px;
          padding: 22px 24px;
          border-radius: 24px;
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
          width: 54px;
          height: 54px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--blue), var(--cs-deep));
          color: #fff;
          font-size: 1.9rem;
          line-height: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 0 0 8px color-mix(in srgb, var(--blue) 12%, transparent);
        }

        .cs-drop-thumb {
          width: 60px;
          height: 60px;
          border-radius: 16px;
          overflow: hidden;
          background: #fff;
          flex-shrink: 0;
          box-shadow: 0 0 0 3px #fff, 0 10px 20px -8px var(--cs-glow);
        }

        .cs-drop-thumb img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .cs-drop-text {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .cs-drop-text strong {
          font-size: 1rem;
        }

        .cs-drop-text small {
          color: var(--mute);
          font-size: 0.82rem;
        }

        /* Adjust tools */
        .cs-adjust {
          margin-top: 20px;
          padding: 20px 20px 20px 22px;
          border-radius: 8px 22px 22px 8px;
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

        .cs-adjust-head strong {
          font-size: 0.98rem;
        }

        .cs-adjust-head span {
          font-size: 0.78rem;
          color: var(--mute);
        }

        .cs-adjust-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .cs-sub-label {
          display: block;
          font-size: 0.82rem;
          font-weight: 700;
          margin-bottom: 8px;
        }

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

        .cs-seg-btn:hover {
          background: var(--cs-soft);
        }

        .cs-seg-btn.is-active {
          background: linear-gradient(135deg, var(--blue), var(--cs-deep));
          color: #fff;
          box-shadow: 0 8px 16px -8px var(--cs-glow);
        }

        /* Fields: filled, soft inputs */
        .cs-fields {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px 16px;
        }

        .cs-span-2 {
          grid-column: 1 / -1;
        }

        .cs-label {
          display: block;
          font-size: 0.84rem;
          font-weight: 700;
          margin-bottom: 8px;
        }

        .cs-input {
          width: 100%;
          padding: 14px 16px;
          font-size: 1rem;
          color: var(--ink);
          background: #fff;
          border: 1.5px solid color-mix(in srgb, var(--blue) 14%, var(--line));
          border-radius: 16px;
          outline: none;
          box-shadow: 0 8px 18px -14px var(--cs-glow);
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }

        .cs-input:focus {
          border-color: var(--blue);
          box-shadow: 0 0 0 4px color-mix(in srgb, var(--blue) 14%, transparent);
        }

        select.cs-input {
          cursor: pointer;
        }

        /* Submit */
        .btn.cs-submit {
          position: relative;
          overflow: hidden;
          width: 100%;
          padding: 20px;
          font-size: 1.08rem;
          font-weight: 800;
          letter-spacing: 0.01em;
          color: #fff;
          border: 0;
          border-radius: 99px;
          background: linear-gradient(135deg, var(--blue) 0%, var(--cs-deep) 100%);
          box-shadow: 0 24px 40px -20px var(--cs-glow);
          transition: transform 0.18s ease, box-shadow 0.18s ease;
        }

        /* Shine sweep */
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

        .btn.cs-submit:hover:not(:disabled)::after {
          left: 120%;
        }

        .btn.cs-submit:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .cs-fineprint {
          text-align: center;
          color: var(--mute);
          font-size: 0.84rem;
          margin: 14px 0 0;
        }

        /* ───── Responsive ───── */
        @media (max-width: 960px) {
          .cs-hero {
            padding: 52px 36px 44px;
            border-radius: 32px;
          }
          .cs-hero-top {
            grid-template-columns: 1fr;
            gap: 18px;
          }
          .cs-timeline {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            row-gap: 32px;
          }
          .cs-timeline::before {
            display: none;
          }
          .cs-studio {
            grid-template-columns: 1fr;
            gap: 48px;
          }
          .cs-left {
            position: static;
          }
        }

        @media (max-width: 560px) {
          .cs-wrap {
            padding-top: 24px;
          }
          .cs-hero {
            padding: 40px 24px 36px;
            border-radius: 28px;
          }
          .cs-timeline {
            grid-template-columns: 1fr;
            row-gap: 22px;
          }
          .cs-tl-item {
            display: grid;
            grid-template-columns: 36px 1fr;
            column-gap: 14px;
            row-gap: 2px;
          }
          .cs-tl-dot {
            grid-row: 1 / span 2;
            margin-bottom: 0;
          }
          .cs-fields,
          .cs-adjust-grid {
            grid-template-columns: 1fr;
          }
          .cs-stage {
            border-radius: 28px;
          }
          .cs-receipt {
            padding: 22px 18px 18px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .cs-hero::after,
          .cs-stage-tag::before {
            animation: none;
          }
          .cs-row,
          .cs-drop-body,
          .btn.cs-submit {
            transition: none;
          }
          .cs-row:hover,
          .cs-drop:hover .cs-drop-body,
          .btn.cs-submit:hover:not(:disabled) {
            transform: none;
          }
        }
      `}</style>
    </div>
  );
}