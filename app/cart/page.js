'use client';

import {useState, useEffect} from 'react';
import Link from 'next/link';
import {useCart} from '@/components/CartProvider';
import {inr, calcDeliveryFee, calcGiftFee, GIFT_PACKAGING_PER_UNIT, DELIVERY_FEE_PER_UNIT, HANDLING_FEE_PER_UNIT} from '@/lib/format';
import {Img} from '@/components/ProductCard';
import Loading from '@/app/loading';

// Clean SVG Icons
function IconMug({size=32, color="var(--blue)"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 8h1a4 4 0 1 1 0 8h-1"></path>
      <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z"></path>
      <line x1="6" y1="2" x2="6" y2="4"></line>
      <line x1="10" y1="2" x2="10" y2="4"></line>
      <line x1="14" y1="2" x2="14" y2="4"></line>
    </svg>
  );
}

function IconSparkles({size=18, color="var(--blue)"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l1.91 5.8 5.8 1.91-5.8 1.91L12 18.42l-1.91-5.8-5.8-1.91 5.8-1.91L12 3z"></path>
    </svg>
  );
}

function IconPackage({size=20, color="var(--blue)"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
      <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
      <line x1="12" y1="22.08" x2="12" y2="12"></line>
    </svg>
  );
}

function IconTrash({size=16, color="currentColor"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    </svg>
  );
}

function IconShieldCheck({size=16, color="var(--blue)"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
      <polyline points="9 12 11 14 15 10"></polyline>
    </svg>
  );
}

function IconTruck({size=16, color="var(--blue)"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="3" width="15" height="13"></rect>
      <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
      <circle cx="5.5" cy="18.5" r="2.5"></circle>
      <circle cx="18.5" cy="18.5" r="2.5"></circle>
    </svg>
  );
}

function IconClipboard({size=18, color="var(--blue)"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
      <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
    </svg>
  );
}

function CartStyles() {
  return (
    <style jsx global>{`
      @keyframes ct-float {
        0%, 100% { transform: translateY(0); }
        50%      { transform: translateY(-8px); }
      }

      .wrap.ct-wrap {
        --ct-mint: #bff3d4;
        --ct-deep: color-mix(in srgb, var(--blue) 72%, #000);
        --ct-soft: color-mix(in srgb, var(--blue) 10%, #fff);
        --ct-glow: color-mix(in srgb, var(--blue) 45%, transparent);

        position: relative;
        isolation: isolate;
        margin-left: auto;
        margin-right: auto;
        overflow-x: clip;
      }

      .wrap.ct-wrap.ct-wrap-empty {
        max-width: 960px;
        padding: 40px 16px 88px;
      }

      .wrap.ct-wrap.ct-wrap-full {
        max-width: 1100px;
        padding: 40px 16px 88px;
      }

      .wrap.ct-wrap input[type="checkbox"] {
        appearance: none;
        -webkit-appearance: none;
        width: 22px !important;
        height: 22px !important;
        border-radius: 7px;
        background: #fff;
        border: 2px solid rgba(36, 60, 143, 0.3);
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: background 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
        flex-shrink: 0;
      }

      .wrap.ct-wrap input[type="checkbox"]:checked {
        background: var(--blue);
        border-color: var(--blue);
        box-shadow: inset 0 0 0 5px #fff;
      }

      .ct-wrap::before,
      .ct-wrap::after {
        content: '';
        position: absolute;
        z-index: -1;
        border-radius: 50%;
        pointer-events: none;
        filter: blur(80px);
      }

      .ct-wrap::before {
        width: 420px;
        height: 420px;
        left: -160px;
        top: 220px;
        background: rgba(191, 243, 212, 0.55);
      }

      .ct-wrap::after {
        width: 360px;
        height: 360px;
        right: -140px;
        bottom: 60px;
        background: var(--ct-soft);
      }

      .ct-empty {
        position: relative;
        overflow: hidden;
        border-radius: 40px;
        padding: 72px 28px 64px;
        text-align: center;
        color: #fff;
        background:
          radial-gradient(900px 400px at 0% 100%, rgba(191, 243, 212, 0.22), transparent 60%),
          linear-gradient(135deg, var(--ct-deep) 0%, var(--blue) 100%);
        box-shadow: 0 40px 80px -40px var(--ct-glow);
      }

      .ct-empty::before {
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

      .ct-empty::after {
        content: '';
        position: absolute;
        left: 6%;
        bottom: -100px;
        width: 260px;
        height: 260px;
        border-radius: 50%;
        background: radial-gradient(circle at 30% 30%, rgba(191, 243, 212, 0.5), rgba(191, 243, 212, 0) 70%);
        filter: blur(6px);
        animation: ct-float 7s ease-in-out infinite;
        pointer-events: none;
      }

      .ct-empty > * {
        position: relative;
        z-index: 1;
      }

      .ct-empty-icon {
        width: 96px;
        height: 96px;
        border-radius: 30px;
        background: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 24px;
        transform: rotate(-6deg);
        box-shadow: 0 0 0 10px rgba(255, 255, 255, 0.12), 0 24px 40px -14px rgba(0, 0, 0, 0.35);
        animation: ct-float 6s ease-in-out infinite;
      }

      .ct-pill {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 0.8rem;
        font-weight: 800;
        color: #fff;
        background: rgba(255, 255, 255, 0.14);
        border: 1px solid rgba(255, 255, 255, 0.28);
        padding: 8px 16px;
        border-radius: 99px;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        margin-bottom: 18px;
        backdrop-filter: blur(6px);
      }

      .ct-pill svg {
        stroke: var(--ct-mint);
      }

      .ct-empty-title {
        font-size: clamp(2rem, 5.6vw, 3.2rem);
        font-weight: 800;
        line-height: 1.05;
        letter-spacing: -0.035em;
        margin: 0 auto 16px;
        max-width: 18ch;
        color: #fff;
        text-shadow: 0 10px 40px rgba(0, 0, 0, 0.18);
      }

      .ct-empty-text {
        color: rgba(255, 255, 255, 0.78);
        font-size: 1.02rem;
        line-height: 1.65;
        max-width: 520px;
        margin: 0 auto 32px;
      }

      .ct-empty-actions {
        display: flex;
        gap: 14px;
        justify-content: center;
        flex-wrap: wrap;
      }

      .btn.ct-empty-primary {
        padding: 17px 34px;
        border: 0;
        border-radius: 99px;
        font-weight: 800;
        font-size: 1rem;
        color: var(--ct-deep);
        background: var(--ct-mint);
        box-shadow: 0 20px 34px -16px rgba(0, 0, 0, 0.45);
        transition: transform 0.18s ease, box-shadow 0.18s ease;
      }

      .btn.ct-empty-primary:hover {
        transform: translateY(-3px);
        box-shadow: 0 26px 40px -16px rgba(0, 0, 0, 0.5);
      }

      .btn.ghost.ct-empty-ghost {
        padding: 15px 30px;
        border-radius: 99px;
        font-weight: 700;
        font-size: 1rem;
        color: #fff;
        background: transparent;
        border: 1.5px solid rgba(255, 255, 255, 0.5);
        transition: background 0.18s ease, transform 0.18s ease;
      }

      .btn.ghost.ct-empty-ghost:hover {
        background: rgba(255, 255, 255, 0.14);
        transform: translateY(-3px);
      }

      .ct-head {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 16px;
        margin-bottom: 36px;
      }

      .ct-title {
        font-size: clamp(2.1rem, 5vw, 3.3rem);
        font-weight: 800;
        line-height: 1;
        letter-spacing: -0.04em;
        margin: 0 0 10px;
      }

      .ct-subtitle {
        color: var(--mute);
        font-size: 0.98rem;
        margin: 0;
      }

      .ct-count {
        display: inline-flex;
        align-items: center;
        padding: 9px 18px;
        border-radius: 99px;
        font-size: 0.8rem;
        font-weight: 800;
        letter-spacing: 0.04em;
        color: #fff;
        background: linear-gradient(135deg, var(--blue), var(--ct-deep));
        box-shadow: 0 14px 26px -12px var(--ct-glow);
      }

      .wrap.ct-wrap .cart-grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 32px;
        align-items: start;
      }

      .ct-sec-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        margin-bottom: 22px;
      }

      .ct-ico {
        width: 40px;
        height: 40px;
        border-radius: 13px;
        transform: rotate(-6deg);
        background: linear-gradient(135deg, var(--blue), var(--ct-deep));
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        box-shadow: 0 12px 22px -10px var(--ct-glow);
      }

      .ct-ico svg {
        stroke: #fff;
      }

      .ct-sec-title {
        font-size: 1.3rem;
        font-weight: 800;
        letter-spacing: -0.02em;
        margin: 0;
      }

      .ct-items {
        display: grid;
        gap: 14px;
      }

      .wrap.ct-wrap .ct-item {
        position: relative;
        display: grid;
        grid-template-columns: auto 88px minmax(0, 1fr) auto;
        gap: 18px;
        align-items: center;
        padding: 12px 18px 12px 12px;
        border-radius: 24px;
        background: #fff;
        border: 1.5px solid color-mix(in srgb, var(--blue) 10%, var(--line));
        transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
      }

      .ct-item:hover {
        transform: translateY(-2px);
        border-color: color-mix(in srgb, var(--blue) 40%, transparent);
        box-shadow: 0 18px 30px -20px var(--ct-glow);
      }

      .ct-thumb {
        width: 88px;
        height: 88px;
        border-radius: 18px;
        overflow: hidden;
        background: linear-gradient(160deg, #fff, var(--sage, #e8eee8));
        flex-shrink: 0;
      }

      .ct-thumb img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      .ct-item-main {
        min-width: 0;
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        column-gap: 24px;
        row-gap: 6px;
        align-items: center;
      }

      .ct-item-main .ct-item-name { grid-column: 1; grid-row: 1; margin: 0; }
      .ct-item-main .ct-price     { grid-column: 1; grid-row: 2; }
      .ct-item-main .ct-qty       { grid-column: 2; grid-row: 1 / span 2; justify-self: end; }

      .ct-item-name {
        display: block;
        margin-bottom: 4px;
        font-weight: 700;
        font-size: 1rem;
        color: var(--ink);
        text-decoration: none;
        text-overflow: ellipsis;
        overflow: hidden;
        white-space: nowrap;
        transition: color 0.15s ease;
      }

      .ct-item-name:hover {
        color: var(--blue);
      }

      .ct-price {
        font-weight: 800;
        font-size: 1.02rem;
        color: var(--ct-deep);
        margin-bottom: 0;
      }

      .ct-price-sub {
        font-size: 0.85rem;
        font-weight: 600;
        color: var(--mute);
      }

      .wrap.ct-wrap .ct-qty {
        display: inline-flex;
        align-items: center;
        padding: 3px;
        gap: 2px;
        border-radius: 99px;
        background: var(--ct-soft);
        border: 1.5px solid color-mix(in srgb, var(--blue) 12%, var(--line));
      }

      .wrap.ct-wrap .ct-qty button {
        width: 32px;
        height: 32px;
        border: 0;
        border-radius: 50%;
        background: #fff;
        color: var(--ink);
        font-size: 1rem;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.15s ease, color 0.15s ease;
      }

      .wrap.ct-wrap .ct-qty button:hover {
        background: var(--blue);
        color: #fff;
      }

      .ct-qty-num {
        min-width: 30px;
        text-align: center;
        font-weight: 800;
        font-size: 0.92rem;
      }

      .ct-remove {
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        border: 0;
        border-radius: 14px;
        background: var(--ct-soft);
        color: var(--mute);
        cursor: pointer;
        transition: background 0.18s ease, color 0.18s ease, transform 0.18s ease;
      }

      .ct-remove:hover {
        background: #fee4e2;
        color: #b42318;
        transform: rotate(-6deg);
      }

      .ct-continue-row {
        margin-top: 26px;
      }

      .ct-continue {
        display: inline-flex;
        align-items: center;
        padding: 11px 20px;
        border-radius: 99px;
        background: var(--ct-soft);
        color: var(--ct-deep);
        font-weight: 800;
        font-size: 0.88rem;
        text-decoration: none;
        transition: background 0.18s ease, color 0.18s ease, transform 0.18s ease;
      }

      .ct-continue:hover {
        background: var(--blue);
        color: #fff;
        transform: translateX(-3px);
      }

      .ct-summary {
        position: relative;
        display: grid;
        grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
        background: #fff;
        border-radius: 32px;
        overflow: hidden;
        box-shadow:
          0 34px 64px -36px var(--ct-glow),
          0 0 0 1px color-mix(in srgb, var(--blue) 9%, transparent);
      }

      .ct-sum-left {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }

      .ct-sum-main {
        position: relative;
        padding: 28px 28px 20px;
      }

      .ct-sum-main::before {
        content: '';
        position: absolute;
        top: 0;
        left: 28px;
        right: 28px;
        height: 5px;
        border-radius: 0 0 8px 8px;
        background: linear-gradient(90deg, var(--blue), var(--ct-mint));
      }

      .ct-stub {
        position: relative;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 20px;
        padding: 28px;
        color: #fff;
        background:
          radial-gradient(420px 240px at 0% 100%, rgba(191, 243, 212, 0.2), transparent 65%),
          linear-gradient(160deg, var(--ct-deep) 0%, var(--blue) 100%);
      }

      .ct-stub::before {
        content: '';
        position: absolute;
        top: -140px;
        right: -140px;
        width: 340px;
        height: 340px;
        border-radius: 50%;
        background: repeating-radial-gradient(
          circle at center,
          transparent 0 30px,
          rgba(255, 255, 255, 0.09) 31px 32px
        );
        pointer-events: none;
      }

      .ct-stub::after {
        content: '';
        position: absolute;
        top: 24px;
        bottom: 24px;
        left: 0;
        width: 0;
        border-left: 2px dashed rgba(255, 255, 255, 0.32);
        pointer-events: none;
      }

      .ct-stub > * {
        position: relative;
        z-index: 1;
      }

      .ct-total {
        display: flex;
        flex-direction: column;
        gap: 8px;
        color: #fff;
      }

      .ct-total span:first-child {
        font-size: 0.8rem;
        font-weight: 800;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--ct-mint);
      }

      .ct-total span:last-child {
        font-size: clamp(2.3rem, 4vw, 3rem);
        font-weight: 800;
        letter-spacing: -0.03em;
        line-height: 1;
        color: #fff;
      }

      .btn.ct-checkout {
        position: relative;
        overflow: hidden;
        display: block;
        text-align: center;
        margin-top: 18px;
        padding: 18px;
        border: 0;
        border-radius: 99px;
        font-size: 1.05rem;
        font-weight: 800;
        text-decoration: none;
        color: #fff;
        background: linear-gradient(135deg, var(--blue) 0%, var(--ct-deep) 100%);
        box-shadow: 0 24px 40px -20px var(--ct-glow);
        transition: transform 0.18s ease, box-shadow 0.18s ease;
      }

      .btn.ct-checkout::after {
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

      .btn.ct-checkout:hover {
        transform: translateY(-3px);
        box-shadow: 0 30px 46px -20px var(--ct-glow);
      }

      .btn.ct-checkout:hover::after {
        left: 120%;
      }

      .ct-stub .btn.ct-checkout {
        margin-top: 0;
        color: var(--ct-deep);
        background: var(--ct-mint);
        box-shadow: 0 22px 36px -16px rgba(0, 0, 0, 0.5);
      }

      .ct-stub .btn.ct-checkout:hover {
        box-shadow: 0 28px 42px -16px rgba(0, 0, 0, 0.55);
      }

      .ct-trust {
        grid-column: 1 / -1;
        margin: 0;
        padding: 16px 28px;
        border-radius: 0;
        background: var(--ct-soft);
        display: flex;
        flex-wrap: wrap;
        gap: 14px 30px;
        font-size: 0.8rem;
        color: var(--mute);
        border-top: 1px solid color-mix(in srgb, var(--blue) 10%, var(--line));
      }

      .ct-trust-row {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .ct-trust-row b {
        color: var(--ink);
      }

      .ct-trust-ico {
        width: 34px;
        height: 34px;
        border-radius: 11px;
        background: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        box-shadow: 0 8px 16px -10px var(--ct-glow);
      }

      @media (max-width: 900px) {
        .ct-summary {
          grid-template-columns: minmax(0, 1fr);
        }
        .ct-stub {
          padding: 28px 24px;
        }
        .ct-stub::after {
          top: 0;
          bottom: auto;
          left: 24px;
          right: 24px;
          width: auto;
          border-left: 0;
          border-top: 2px dashed rgba(255, 255, 255, 0.32);
        }
      }

      @media (max-width: 560px) {
        .ct-empty {
          padding: 52px 20px 48px;
          border-radius: 30px;
        }
        .wrap.ct-wrap .ct-item {
          grid-template-columns: auto 72px minmax(0, 1fr) auto;
          gap: 12px;
          padding: 10px 12px 10px 10px;
        }
        .ct-thumb {
          width: 72px;
          height: 72px;
          border-radius: 14px;
        }
        .ct-sum-main {
          padding: 30px 20px 22px;
        }
        .ct-stub {
          padding: 34px 22px 26px;
        }
        .ct-trust {
          padding: 16px 20px;
        }
        .ct-item-main {
          grid-template-columns: minmax(0, 1fr);
        }
        .ct-item-main .ct-qty {
          grid-column: 1;
          grid-row: 3;
          justify-self: start;
          margin-top: 8px;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .ct-empty::after,
        .ct-empty-icon {
          animation: none;
        }
        .ct-item,
        .btn.ct-checkout,
        .btn.ct-empty-primary,
        .btn.ghost.ct-empty-ghost,
        .ct-remove,
        .ct-continue {
          transition: none;
        }
        .ct-item:hover,
        .btn.ct-checkout:hover,
        .btn.ct-empty-primary:hover,
        .btn.ghost.ct-empty-ghost:hover,
        .ct-remove:hover,
        .ct-continue:hover {
          transform: none;
        }
      }
    `}</style>
  );
}

export default function Cart() {
  const {
    items,
    setQty,
    count,
    itemCount,
    selectedKeys,
    selectedItems,
    selectedCount,
    selectedItemCount,
    selectedSubtotal,
    originalSubtotal,
    everydaySavingsTotal,
    saleSavingsTotal,
    bulkDiscountTotal,
    totalSavings,
    config,
    toggleSelect,
    selectAll
  } = useCart();
  const [mounted, setMounted] = useState(false);
  const [checkingCartCustomAuth, setCheckingCartCustomAuth] = useState(false);
  const originalCartTotal = originalSubtotal + (selectedCount * DELIVERY_FEE_PER_UNIT) + (selectedCount * HANDLING_FEE_PER_UNIT);

  const handleOrderCustomPrint = async (e) => {
    e.preventDefault();
    setCheckingCartCustomAuth(true);
    const targetUrl = '/custom-print';
    try {
      const res = await fetch('/api/users/me');
      const data = await res.json();
      if (!data || !data.user) {
        window.location.href = '/account?return=' + encodeURIComponent(targetUrl);
        return;
      }
    } catch {
      window.location.href = '/account?return=' + encodeURIComponent(targetUrl);
      return;
    } finally {
      setCheckingCartCustomAuth(false);
    }
    window.location.href = targetUrl;
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <Loading />;
  }

  const allSelected = items.length > 0 && items.every(i => selectedKeys.includes(i.cartKey || i.id));
  const toggleSelectAll = () => {
    selectAll(!allSelected);
  };

  // Ultra-Cool Empty Cart State
  if (!items.length) {
    return (
      <div className="wrap ct-wrap ct-wrap-empty">
        <CartStyles />

        {/* Cool Hero Container */}
        <div className="ct-empty">
          {/* Animated Icon Badge */}
          <div className="ct-empty-icon">
            <IconMug size={46} color="var(--blue)" />
          </div>

          <span className="ct-pill">
            <IconSparkles size={14} color="var(--blue)" />
            Your Cart Is Empty
          </span>

          <h1 className="ct-empty-title">
            Ready to find your favorite mug or bottle?
          </h1>

          <p className="ct-empty-text">
            Explore our handcrafted original art mugs, insulated bottles, and custom printed drinkware.
          </p>

          <div className="ct-empty-actions">
            <Link className="btn ct-empty-primary" href="/shop">
              Explore Shop Collection &rarr;
            </Link>

            <button
              type="button"
              className="btn ghost ct-empty-ghost"
              disabled={checkingCartCustomAuth}
              onClick={handleOrderCustomPrint}
            >
              ✨ {checkingCartCustomAuth ? 'Please wait…' : 'Order Custom Print'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap ct-wrap ct-wrap-full">
      <CartStyles />

      {/* Header Row */}
      <div className="ct-head">
        <div>
          <h1 className="ct-title">
            Your Shopping{' '}
            <span className="grad">
              Cart
              <svg viewBox="0 0 100 14" preserveAspectRatio="none" fill="none">
                <path d="M2 9 Q 15 1, 28 8 T 54 8 T 80 7 T 98 5" stroke="var(--sage)" strokeWidth="4" strokeLinecap="round"/>
              </svg>
            </span>
          </h1>
          <p className="ct-subtitle">Review your items before proceeding to checkout</p>
        </div>
        <span className="ct-count">
          {itemCount} {itemCount === 1 ? 'ITEM' : 'ITEMS'}
        </span>
      </div>

      <div className="cart-grid">

        {/* Left Side: Cart Items List */}
        <div>
          <div className="ct-sec-head">
            <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
              <div className="ct-ico">
                <IconPackage size={18} color="var(--blue)" />
              </div>
              <h2 className="ct-sec-title">Selected Items</h2>
            </div>
            <label style={{display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', fontWeight: 700, cursor: 'pointer', userSelect: 'none'}}>
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleSelectAll}
              />
              Select All
            </label>
          </div>

          <div className="ct-items">
            {items.map(i => {
              const key = i.cartKey || i.id;
              const isSelected = selectedKeys.includes(key);
              return (
                <div key={key} className="cart-item-row ct-item">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelect(key)}
                  />
                  <div className="ct-thumb">
                    <Img src={i.image} alt={i.name}/>
                  </div>

                  <div className="ct-item-main">
                    <Link href={`/product/${i.slug}`} className="ct-item-name">
                      {i.name}
                    </Link>
                    <div className="ct-price">
                      {inr(i.price)} &times; {i.qty} <span className="ct-price-sub">({inr(i.price * i.qty)})</span>
                    </div>

                    {/* Quantity Controller */}
                    <div className="qty ct-qty">
                      <button onClick={() => setQty(key, i.qty - 1)} aria-label="Decrease">
                        −
                      </button>
                      <span className="ct-qty-num">{i.qty}</span>
                      <button onClick={() => setQty(key, i.qty + 1)} aria-label="Increase">
                        +
                      </button>
                    </div>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => setQty(key, 0)}
                    title="Remove item"
                    className="ct-remove"
                  >
                    <IconTrash size={16} />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="ct-continue-row">
            <Link href="/shop" className="ct-continue">
              &larr; Continue Shopping
            </Link>
          </div>
        </div>

        {/* Order Summary: wide ticket under the items */}
        <aside className="ct-summary">
          <div className="ct-sum-left">
            <div className="ct-sum-main">
              <div className="ct-sec-head" style={{marginBottom: 14}}>
                <div className="ct-ico">
                  <IconClipboard size={18} color="var(--blue)" />
                </div>
                <h2 className="ct-sec-title">Order Summary ({selectedItemCount})</h2>
              </div>

              {selectedItems.length === 0 ? (
                <div style={{padding: '14px 16px', background: 'var(--bg)', borderRadius: 12, color: 'var(--mute)', fontSize: '0.88rem'}}>
                  Select at least one item from your cart to proceed to checkout.
                </div>
              ) : (
                <div style={{display: 'grid', gap: 8, fontSize: '0.9rem', color: 'var(--ink)'}}>
                  <div style={{display: 'flex', justifyContent: 'space-between'}}>
                    <span style={{color: 'var(--mute)'}}>Selected Items ({selectedItemCount} item{selectedItemCount === 1 ? '' : 's'}, {selectedCount} units):</span>
                    <span style={{fontWeight: 700}}>{inr(selectedSubtotal)}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Your Savings Breakdown */}
            {selectedItems.length > 0 && totalSavings > 0 && (
              <div style={{margin: '0 24px 20px', padding: '14px 16px', background: 'rgba(16, 185, 129, 0.08)', borderRadius: 16, border: '1px solid rgba(16, 185, 129, 0.22)'}}>
                <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 800, color: '#059669', marginBottom: 8, borderBottom: '1px dashed rgba(16, 185, 129, 0.25)', paddingBottom: 6, flexWrap: 'wrap', gap: 8}}>
                  <span style={{display: 'flex', alignItems: 'center', gap: 6}}>
                    🎉 Your Order Savings
                  </span>
                  <div style={{display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap'}}>
                    <a
                      href="/deals"
                      target="_blank"
                      rel="noreferrer"
                      title="Click to view all active deals in a new tab"
                      style={{display: 'inline-flex', alignItems: 'center', gap: 4, color: '#059669', textDecoration: 'none', fontSize: '0.78rem', fontWeight: 700, background: 'rgba(16, 185, 129, 0.15)', padding: '3px 10px', borderRadius: 99}}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                      View All Deals
                    </a>
                    <span style={{fontSize: '0.9rem', fontWeight: 900}}>Total Savings: {inr(totalSavings)}</span>
                  </div>
                </div>
                <div style={{fontSize: '0.8rem', color: '#334155', display: 'grid', gap: 8}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6}}>
                    <span style={{minWidth: 0, flex: 1}}>Original Retail Price:</span>
                    <s style={{color: 'var(--mute)', flexShrink: 0}}>{inr(originalSubtotal)}</s>
                  </div>
                  {everydaySavingsTotal > 0 && (
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, color: '#059669'}}>
                      <span style={{minWidth: 0, flex: 1}}>🏷️ Extra Savings on Every Order:</span>
                      <span style={{flexShrink: 0}}>- {inr(everydaySavingsTotal)}</span>
                    </div>
                  )}
                  {saleSavingsTotal > 0 && (
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, color: '#059669'}}>
                      <span style={{minWidth: 0, flex: 1}}>🎄 {config?.sale_title || 'Christmas Special'}:</span>
                      <span style={{flexShrink: 0}}>- {inr(saleSavingsTotal)}</span>
                    </div>
                  )}
                  {bulkDiscountTotal > 0 && (
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, color: '#059669', fontWeight: 700}}>
                      <span style={{minWidth: 0, flex: 1}}>📦 Bulk Order Savings (2+ units):</span>
                      <span style={{flexShrink: 0}}>- {inr(bulkDiscountTotal)}</span>
                    </div>
                  )}
                  {/* Review Cashback Reward Callout */}
                  <div style={{marginTop: 4, paddingTop: 6, borderTop: '1px dashed rgba(16, 185, 129, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#854D0E', fontWeight: 700, flexWrap: 'wrap', gap: 6}}>
                    <span style={{display: 'flex', alignItems: 'center', gap: 6, minWidth: 0, flex: 1}}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="#EAB308" stroke="#EAB308" strokeWidth="1.5" style={{flexShrink: 0}}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                      Review &amp; Earn Cashback (After Delivery):
                    </span>
                    <span style={{background: '#FEF08A', color: '#854D0E', padding: '2px 8px', borderRadius: 99, fontSize: '0.75rem', flexShrink: 0}}>+ {inr(config?.review_cashback || 50)} UPI Back</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Dark stub: total + checkout */}
          <div className="ct-stub">
            <div className="ct-total">
              <span>Estimated Total</span>
              <span>
                {selectedCount > 0 && originalSubtotal > selectedSubtotal && (
                  <s style={{color: 'rgba(255,255,255,0.65)', fontSize: '0.95rem', fontWeight: 600, marginRight: 8}}>{inr(originalSubtotal)}</s>
                )}
                {inr(selectedSubtotal)}
              </span>
            </div>

            {/* Checkout Button */}
            {selectedItems.length > 0 ? (
              <button
                type="button"
                className="btn ct-checkout"
                onClick={async () => {
                  try {
                    const res = await fetch('/api/users/me');
                    const data = await res.json();
                    if (!data || !data.user) {
                      window.location.href = '/account?return=' + encodeURIComponent('/checkout');
                      return;
                    }
                  } catch {
                    window.location.href = '/account?return=' + encodeURIComponent('/checkout');
                    return;
                  }
                  window.location.href = '/checkout';
                }}
              >
                Proceed to Checkout &rarr;
              </button>
            ) : (
              <button
                type="button"
                className="btn ct-checkout"
                disabled
                style={{opacity: 0.55, cursor: 'not-allowed'}}
              >
                Select Items to Checkout
              </button>
            )}
          </div>

          {/* Trust Badges */}
          <div className="ct-trust">
            <div className="ct-trust-row">
              <div className="ct-trust-ico">
                <IconShieldCheck size={18} color="var(--blue)" />
              </div>
              <span><b>100% RBI-Compliant</b> Secure Checkout</span>
            </div>
            <div className="ct-trust-row">
              <div className="ct-trust-ico">
                <IconTruck size={18} color="var(--blue)" />
              </div>
              <span><b>Pan-India Delivery</b> via Premier Logistics</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
