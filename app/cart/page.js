'use client';

import {useState, useEffect} from 'react';
import Link from 'next/link';
import {useCart} from '@/components/CartProvider';
import {inr, calcDeliveryFee, calcGiftFee, GIFT_PACKAGING_PER_UNIT} from '@/lib/format';
import {Img} from '@/components/ProductCard';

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

function IconGift({size=18, color="var(--blue)"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 12 20 22 4 22 4 12"></polyline>
      <rect x="2" y="7" width="20" height="5"></rect>
      <line x1="12" y1="22" x2="12" y2="7"></line>
      <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"></path>
      <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"></path>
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

// All styling for the cart page lives here (shared by the empty + filled states)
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

      /* Soft background blobs */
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

      /* ───────── Empty state: deep banner ───────── */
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

      /* ───────── Filled cart ───────── */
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
        gap: 40px;
        align-items: start;
      }

      /* Section heading */
      .ct-sec-head {
        display: flex;
        align-items: center;
        gap: 14px;
        margin-bottom: 22px;
      }

      .ct-sec-head::after {
        content: '';
        flex: 1;
        height: 2px;
        border-radius: 2px;
        background: linear-gradient(90deg, color-mix(in srgb, var(--blue) 25%, transparent), transparent);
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

      /* Items */
      .ct-items {
        display: grid;
        gap: 14px;
      }

      .wrap.ct-wrap .ct-item {
        position: relative;
        display: grid;
        grid-template-columns: 88px minmax(0, 1fr) auto;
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

      /* Summary: wide ticket (details on the left, dark stub on the right) */
      .ct-summary {
        position: relative;
        display: grid;
        grid-template-columns: minmax(0, 1fr) 340px;
        background: #fff;
        border-radius: 32px;
        overflow: hidden;
        box-shadow:
          0 34px 64px -36px var(--ct-glow),
          0 0 0 1px color-mix(in srgb, var(--blue) 9%, transparent);
      }

      .ct-sum-main {
        position: relative;
        padding: 34px 32px 28px;
      }

      .ct-sum-main::before {
        content: '';
        position: absolute;
        top: 0;
        left: 32px;
        right: 32px;
        height: 5px;
        border-radius: 0 0 8px 8px;
        background: linear-gradient(90deg, var(--blue), var(--ct-mint));
      }

      .ct-sum-cols {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: 32px;
        align-items: center;
      }

      /* Dark stub with the big total + checkout */
      .ct-stub {
        position: relative;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 24px;
        padding: 34px 30px 34px 36px;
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

      /* Stitched perforation line */
      .ct-stub::after {
        content: '';
        position: absolute;
        left: 14px;
        top: 24px;
        bottom: 24px;
        border-left: 2px dashed rgba(255, 255, 255, 0.32);
        pointer-events: none;
      }

      .ct-stub > * {
        position: relative;
        z-index: 1;
      }

      .ct-summary .ct-sec-head {
        margin-bottom: 20px;
      }

      /* Gift tile */
      .ct-gift {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 14px 16px;
        margin-bottom: 0;
        border-radius: 20px;
        background: var(--ct-soft);
        border: 1.5px solid transparent;
        cursor: pointer;
        transition: border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
      }

      .ct-gift:hover {
        border-color: color-mix(in srgb, var(--blue) 35%, transparent);
      }

      .ct-gift.is-active {
        background: linear-gradient(100deg, var(--ct-soft), #fff 90%);
        border-color: var(--blue);
        box-shadow: 0 0 0 4px color-mix(in srgb, var(--blue) 12%, transparent);
      }

      .ct-gift input {
        width: 18px;
        height: 18px;
        accent-color: var(--blue);
        cursor: pointer;
        flex-shrink: 0;
        margin: 0;
      }

      .ct-gift-body {
        display: flex;
        align-items: center;
        gap: 12px;
        flex: 1;
      }

      .ct-gift-ico {
        width: 38px;
        height: 38px;
        border-radius: 12px;
        background: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        box-shadow: 0 8px 16px -10px var(--ct-glow);
      }

      .ct-gift-title {
        font-size: 0.9rem;
        font-weight: 800;
        color: var(--ink);
      }

      .ct-gift-sub {
        font-size: 0.78rem;
        color: var(--mute);
        margin-top: 2px;
        line-height: 1.3;
      }

      /* Price rows */
      .ct-rows {
        display: grid;
        gap: 12px;
        font-size: 0.93rem;
        color: var(--ink);
      }

      .ct-row {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        gap: 12px;
        font-weight: 600;
      }

      .ct-row .ct-mute {
        color: var(--mute);
      }

      .ct-row-gift {
        padding: 9px 14px;
        border-radius: 14px;
        background: var(--ct-soft);
        color: var(--ct-deep);
        font-weight: 700;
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

      /* Checkout button sits on the dark stub, so it goes mint */
      .ct-stub .btn.ct-checkout {
        margin-top: 0;
        color: var(--ct-deep);
        background: var(--ct-mint);
        box-shadow: 0 22px 36px -16px rgba(0, 0, 0, 0.5);
      }

      .ct-stub .btn.ct-checkout:hover {
        box-shadow: 0 28px 42px -16px rgba(0, 0, 0, 0.55);
      }

      /* Trust badges: one strip along the bottom of the ticket */
      .ct-trust {
        grid-column: 1 / -1;
        margin: 0;
        padding: 16px 32px;
        border-radius: 0;
        background: var(--ct-soft);
        display: flex;
        flex-wrap: wrap;
        gap: 14px 40px;
        font-size: 0.8rem;
        color: var(--mute);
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

      /* ───────── Responsive ───────── */
      @media (max-width: 900px) {
        .ct-summary {
          grid-template-columns: 1fr;
        }
        .ct-stub {
          padding: 36px 28px 30px;
        }
        .ct-stub::after {
          left: 24px;
          right: 24px;
          top: 12px;
          bottom: auto;
          border-left: 0;
          border-top: 2px dashed rgba(255, 255, 255, 0.32);
        }
      }

      @media (max-width: 700px) {
        .ct-sum-cols {
          grid-template-columns: 1fr;
          gap: 22px;
        }
      }

      @media (max-width: 560px) {
        .ct-empty {
          padding: 52px 20px 48px;
          border-radius: 30px;
        }
        .wrap.ct-wrap .ct-item {
          grid-template-columns: 72px minmax(0, 1fr) auto;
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
  const {items, setQty, subtotal, count} = useCart();
  const [giftPackaging, setGiftPackaging] = useState(false);

  useEffect(() => {
    try {
      setGiftPackaging(localStorage.getItem('giftPackaging') === 'true');
    } catch {}
  }, []);

  const handleGiftToggle = (e) => {
    const checked = e.target.checked;
    setGiftPackaging(checked);
    try {
      localStorage.setItem('giftPackaging', checked ? 'true' : 'false');
    } catch {}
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

            <Link className="btn ghost ct-empty-ghost" href="/custom-print">
              ✨ Order Custom Print
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const deliveryFee = calcDeliveryFee(count);
  const giftFee = calcGiftFee(count, giftPackaging);
  const total = subtotal + deliveryFee + giftFee;

  return (
    <div className="wrap ct-wrap ct-wrap-full">
      <CartStyles />

      {/* Header Row */}
      <div className="ct-head">
        <div>
          <h1 className="ct-title">Your Shopping Cart</h1>
          <p className="ct-subtitle">Review your items before proceeding to checkout</p>
        </div>
        <span className="ct-count">
          {count} {count === 1 ? 'ITEM' : 'ITEMS'}
        </span>
      </div>

      <div className="cart-grid">

        {/* Left Side: Cart Items List */}
        <div>
          <div className="ct-sec-head">
            <div className="ct-ico">
              <IconPackage size={18} color="var(--blue)" />
            </div>
            <h2 className="ct-sec-title">Selected Items</h2>
          </div>

          <div className="ct-items">
            {items.map(i => (
              <div key={i.cartKey || i.id} className="cart-item-row ct-item">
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
                    <button onClick={() => setQty(i.cartKey || i.id, i.qty - 1)} aria-label="Decrease">
                      −
                    </button>
                    <span className="ct-qty-num">{i.qty}</span>
                    <button onClick={() => setQty(i.cartKey || i.id, i.qty + 1)} aria-label="Increase">
                      +
                    </button>
                  </div>
                </div>

                {/* Remove Button */}
                <button
                  onClick={() => setQty(i.cartKey || i.id, 0)}
                  title="Remove item"
                  className="ct-remove"
                >
                  <IconTrash size={16} />
                </button>
              </div>
            ))}
          </div>

          <div className="ct-continue-row">
            <Link href="/shop" className="ct-continue">
              &larr; Continue Shopping
            </Link>
          </div>
        </div>

        {/* Order Summary: wide ticket under the items */}
        <aside className="ct-summary">
          <div className="ct-sum-main">
            <div className="ct-sec-head">
              <div className="ct-ico">
                <IconClipboard size={18} color="var(--blue)" />
              </div>
              <h2 className="ct-sec-title">Order Summary</h2>
            </div>

            <div className="ct-sum-cols">
              {/* Gift Packaging Option */}
              <label className={`ct-gift ${giftPackaging ? 'is-active' : ''}`}>
                <input
                  type="checkbox"
                  checked={giftPackaging}
                  onChange={handleGiftToggle}
                />
                <div className="ct-gift-body">
                  <div className="ct-gift-ico">
                    <IconGift size={16} color="var(--blue)" />
                  </div>
                  <div>
                    <div className="ct-gift-title">
                      Add Gift Packaging
                    </div>
                    <div className="ct-gift-sub">
                      +{inr(GIFT_PACKAGING_PER_UNIT)} / product (Occasion wrapping)
                    </div>
                  </div>
                </div>
              </label>

              {/* Price Breakdown */}
              <div className="ct-rows">
                <div className="ct-row">
                  <span className="ct-mute">Item Total</span>
                  <b>{inr(subtotal)}</b>
                </div>

                <div className="ct-row">
                  <span className="ct-mute">Delivery Fee</span>
                  <b>{inr(deliveryFee)}</b>
                </div>

                {giftPackaging && (
                  <div className="ct-row ct-row-gift">
                    <span>Gift Packaging ({inr(GIFT_PACKAGING_PER_UNIT)} / prod)</span>
                    <b>+{inr(giftFee)}</b>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Dark stub: total + checkout */}
          <div className="ct-stub">
            <div className="ct-total">
              <span>Estimated Total</span>
              <span>{inr(total)}</span>
            </div>

            {/* Checkout Button */}
            <Link className="btn ct-checkout" href="/checkout">
              Proceed to Checkout &rarr;
            </Link>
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