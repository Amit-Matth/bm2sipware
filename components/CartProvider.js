'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import { trackAddToCart } from '@/lib/pixel';

function IconCheckCircle({ size = 16, color = '#10B981' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
      <polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
  );
}

function IconTrash({ size = 16, color = '#FF4D6D' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    </svg>
  );
}

const C = createContext(null);
export const useCart = () => {
  const context = useContext(C);
  if (!context) {
    return {
      items: [],
      add: () => {},
      remove: () => {},
      updateQty: () => {},
      clear: () => {},
      selectedKeys: [],
      toggleSelect: () => {},
      selectAll: () => {},
      selectedItems: [],
      selectedCount: 0,
      selectedItemCount: 0,
      selectedSubtotal: 0,
      buyNowItem: null,
      buyNow: () => {},
      clearBuyNow: () => {},
      mounted: false,
      toast: null,
      setToast: () => {},
      cartBump: false
    };
  }
  return context;
};

const itemKey = (i) => i.cartKey || i.id;

export default function CartProvider({ children }) {
  const [items, set] = useState([]);
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [buyNowItem, setBuyNowItem] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [toast, setToast] = useState(null);
  const [cartBump, setCartBump] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem('cart');
      const hasLocalCart = saved !== null;
      const parsed = saved ? JSON.parse(saved) : [];
      if (Array.isArray(parsed) && parsed.length > 0) {
        set(parsed);
        const savedSel = localStorage.getItem('cart_selected');
        if (savedSel) {
          const parsedSel = JSON.parse(savedSel);
          if (Array.isArray(parsedSel)) {
            const validKeys = parsed.map(itemKey);
            setSelectedKeys(parsedSel.filter(k => validKeys.includes(k)));
          } else {
            setSelectedKeys(parsed.map(itemKey));
          }
        } else {
          setSelectedKeys(parsed.map(itemKey));
        }
      }

      // Fetch server cart if user is logged in
      fetch('/api/users/me')
        .then(res => res.json())
        .then(data => {
          if (data && data.user) {
            const serverCart = Array.isArray(data.user.cart) ? data.user.cart : [];
            // Only adopt server cart if user has no local cart stored on this device (first-time login on new device)
            if (!hasLocalCart && serverCart.length > 0) {
              set(serverCart);
              const serverSel = data.user.cart_selected || serverCart.map(itemKey);
              setSelectedKeys(serverSel);
              localStorage.setItem('cart', JSON.stringify(serverCart));
              localStorage.setItem('cart_selected', JSON.stringify(serverSel));
            } else if (hasLocalCart && parsed.length === 0 && serverCart.length > 0) {
              // Local cart was cleared; sync [] to server so stale server cart items don't resurrect
              fetch('/api/users/me', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ cart: [], cart_selected: [] }),
                keepalive: true
              }).catch(() => {});
            }
          }
        })
        .catch(() => {});

      const savedBuyNow = sessionStorage.getItem('buy_now_item');
      if (savedBuyNow) {
        setBuyNowItem(JSON.parse(savedBuyNow));
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (mounted) {
      try {
        localStorage.setItem('cart', JSON.stringify(items));
        localStorage.setItem('cart_selected', JSON.stringify(selectedKeys));

        // Sync immediately to user profile with keepalive: true so browser completes request during page navigation/unload
        fetch('/api/users/me', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cart: items, cart_selected: selectedKeys }),
          keepalive: true
        }).catch(() => {});
      } catch {}
    }
  }, [items, selectedKeys, mounted]);

  const add = (p, qty = 1) => {
    const cartKey = p.cartKey || `${p.slug || p.id || p.name}-${p.name}`;
    const imgUrl = p.cover_img || p.images?.[0] || p.image || '';
    const newId = p.slug || p._id || p.id;
    const newKey = cartKey || newId;

    set(s => {
      const existing = s.find(i => i.cartKey === cartKey);
      if (existing && existing.price === p.price) {
        return s.map(i => i.cartKey === cartKey ? { ...i, qty: i.qty + qty } : i);
      }
      return [...s, { id: newId, cartKey, slug: p.slug, name: p.name, price: p.price, image: imgUrl, qty }];
    });

    setSelectedKeys(prev => (prev.includes(newKey) ? prev : [...prev, newKey]));

    trackAddToCart({ id: newId, name: p.name, price: p.price, qty, slug: p.slug, cartKey });

    setCartBump(true);
    setTimeout(() => setCartBump(false), 500);

    setToast({
      type: 'add',
      item: { id: newId, cartKey, slug: p.slug, name: p.name, price: p.price, image: imgUrl, qty },
      name: p.name,
      price: p.price,
      image: imgUrl,
      qty
    });
    setTimeout(() => {
      setToast(null);
    }, 3200);
  };

  const buyNow = (p, qty = 1) => {
    const cartKey = p.cartKey || `${p.slug || p.id || p.name}-${p.name}`;
    const imgUrl = p.cover_img || p.images?.[0] || p.image || '';
    const newItem = {
      id: p.slug || p._id || p.id,
      cartKey,
      slug: p.slug,
      name: p.name,
      price: p.price,
      image: imgUrl,
      qty
    };
    setBuyNowItem(newItem);
    trackAddToCart({ id: newItem.id, name: p.name, price: p.price, qty, slug: p.slug, cartKey });
    try {
      sessionStorage.setItem('buy_now_item', JSON.stringify(newItem));
    } catch {}
  };

  const clearBuyNow = () => {
    setBuyNowItem(null);
    try {
      sessionStorage.removeItem('buy_now_item');
    } catch {}
  };

  const remove = (cartKey, fallbackInfo = null) => {
    const existing = items.find(i => i.cartKey === cartKey || i.id === cartKey) || fallbackInfo;
    const name = fallbackInfo?.name || existing?.name || cartKey;
    const imgUrl = fallbackInfo?.cover_img || fallbackInfo?.image || existing?.image || '';
    const price = fallbackInfo?.price || existing?.price || 0;
    const qty = existing?.qty || 1;

    set(s => s.filter(i => i.cartKey !== cartKey && i.id !== cartKey));
    setSelectedKeys(prev => prev.filter(k => k !== cartKey));

    setToast({
      type: 'remove',
      item: existing ? { ...existing, name, image: imgUrl, price, qty } : (fallbackInfo ? { cartKey, name, image: imgUrl, price, qty } : null),
      name,
      price,
      image: imgUrl,
      qty
    });
    setTimeout(() => {
      setToast(null);
    }, 3200);
  };

  const setQty = (cartKey, q, fallbackInfo = null) => {
    if (q < 1) {
      remove(cartKey, fallbackInfo);
    } else {
      set(s => s.map(i => (i.cartKey === cartKey || i.id === cartKey) ? { ...i, qty: q } : i));
    }
  };

  const toggleSelect = (key) => {
    setSelectedKeys(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  const selectAll = (checked) => {
    setSelectedKeys(checked ? items.map(itemKey) : []);
  };

  const removeItemsByKey = (keysToRemove) => {
    const keySet = new Set(keysToRemove);
    set(s => s.filter(i => !keySet.has(itemKey(i))));
    setSelectedKeys(prev => prev.filter(k => !keySet.has(k)));
  };

  const clear = () => {
    set([]);
    setSelectedKeys([]);
  };

  const [config, setConfig] = useState({
    gen_discount: 0,
    sale_discount: 0,
    bulk_discount: 10,
    review_cashback: 50,
    sale_title: 'Christmas Special'
  });

  useEffect(() => {
    const fetchConfig = () => {
      fetch('/api/globalConfigs', { cache: 'no-store' })
        .then(r => r.json())
        .then(d => {
          if (d) {
            const newGen = d.gen_discount !== undefined ? Number(d.gen_discount) : 0;
            const newSale = d.sale_discount !== undefined ? Number(d.sale_discount) : 0;
            const newBulk = d.bulk_discount !== undefined ? Number(d.bulk_discount) : 10;
            const newTitle = d.sale_title || 'Christmas Special';

            setConfig(prev => {
              if (prev.gen_discount !== newGen || prev.sale_discount !== newSale || prev.bulk_discount !== newBulk || prev.sale_title !== newTitle) {
                window.dispatchEvent(new CustomEvent('bm2-show-syncing'));
              }
              return {
                gen_discount: newGen,
                sale_discount: newSale,
                bulk_discount: newBulk,
                review_cashback: d.review_cashback !== undefined ? Number(d.review_cashback) : 50,
                sale_title: newTitle
              };
            });
          }
        })
        .catch(() => {});
    };

    fetchConfig();
    const interval = setInterval(fetchConfig, 8000);
    window.addEventListener('bm2-sync-refresh', fetchConfig);
    return () => {
      clearInterval(interval);
      window.removeEventListener('bm2-sync-refresh', fetchConfig);
    };
  }, []);

  const count = mounted ? items.reduce((a, i) => a + i.qty, 0) : 0;
  const itemCount = mounted ? items.length : 0;
  const subtotal = mounted ? items.reduce((a, i) => a + i.qty * i.price, 0) : 0;

  const selectedItems = mounted ? items : [];
  const selectedCount = count;
  const selectedItemCount = itemCount;
  const rawSubtotal = subtotal;

  const bulkDiscountTotal = selectedItems.reduce((acc, i) => {
    if (i.qty >= 2) {
      return acc + i.qty * config.bulk_discount;
    }
    return acc;
  }, 0);

  const selectedSubtotal = Math.max(0, rawSubtotal - bulkDiscountTotal);

  const everydaySavingsTotal = selectedCount * config.gen_discount;
  const saleSavingsTotal = selectedCount * config.sale_discount;

  const originalSubtotal = selectedSubtotal + everydaySavingsTotal + saleSavingsTotal + bulkDiscountTotal;
  const totalSavings = everydaySavingsTotal + saleSavingsTotal + bulkDiscountTotal;

  return (
    <C.Provider
      value={{
        items,
        selectedKeys,
        selectedItems,
        selectedCount,
        selectedSubtotal,
        originalSubtotal,
        everydaySavingsTotal,
        saleSavingsTotal,
        bulkDiscountTotal,
        totalSavings,
        config,
        buyNowItem,
        add,
        buyNow,
        clearBuyNow,
        remove,
        setQty,
        toggleSelect,
        selectAll,
        removeItemsByKey,
        clear,
        count,
        itemCount,
        selectedItemCount,
        subtotal,
        cartBump
      }}
    >
      {children}
      {/* Floating Cart Toast Notification */}
      {toast && (
        <div className="cart-toast">
          <div style={{ width: 44, height: 44, borderRadius: 10, overflow: 'hidden', background: '#fff', flexShrink: 0, border: '1px solid rgba(255,255,255,0.2)' }}>
            {toast.image ? (
              <img src={toast.image} alt={toast.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', fontSize: '1.2rem', color: '#16202B' }}>☕</div>
            )}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            {toast.type === 'remove' ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', fontWeight: 700, color: '#FF4D6D', marginBottom: 2 }}>
                <IconTrash size={14} color="#FF4D6D" /> Removed from Cart
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', fontWeight: 700, color: '#10B981', marginBottom: 2 }}>
                <IconCheckCircle size={14} color="#10B981" /> Added to Cart!
              </div>
            )}
            <div style={{ fontSize: '0.9rem', fontWeight: 700, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
              {toast.name}
            </div>
          </div>
          {toast.type === 'remove' ? (
            toast.item ? (
              <button
                type="button"
                onClick={() => {
                  add(toast.item, toast.item.qty || 1);
                  setToast(null);
                }}
                style={{
                  background: 'rgba(255,255,255,0.15)',
                  color: '#fff',
                  border: 'none',
                  padding: '8px 14px',
                  borderRadius: 99,
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'background 0.2s'
                }}
              >
                Undo ↩
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setToast(null)}
                style={{
                  background: 'transparent',
                  color: 'rgba(255,255,255,0.6)',
                  border: 'none',
                  fontSize: '1.1rem',
                  cursor: 'pointer',
                  padding: '4px 8px'
                }}
              >
                ✕
              </button>
            )
          ) : (
            <Link
              href="/cart"
              onClick={() => setToast(null)}
              style={{
                background: 'var(--blue)',
                color: '#fff',
                padding: '8px 14px',
                borderRadius: 99,
                fontSize: '0.8rem',
                fontWeight: 700,
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                boxShadow: '0 4px 12px rgba(36,60,143,0.4)'
              }}
            >
              View Cart &rarr;
            </Link>
          )}
        </div>
      )}
    </C.Provider>
  );
}
