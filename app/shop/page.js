'use client';

import {useEffect, useMemo, useState} from 'react';
import ProductCard, {Img} from '@/components/ProductCard';
import {inr} from '@/lib/format';
import Link from 'next/link';

const usableLabel = (value, fallback = '') => {
  const label = typeof value === 'string' ? value.trim() : '';
  return label && !/^#+$/.test(label) ? label : fallback;
};

const formatSaleTitle = (val, fallback = '!! Christmas Sale Live !!') => {
  const label = typeof val === 'string' ? val.trim() : '';
  if (!label || /^#+$/.test(label)) return fallback;
  const clean = label.replace(/^!+\s*|\s*!+$/g, '').trim();
  return clean ? `!! ${clean} !!` : fallback;
};

function getPaginationRange(currentPage, totalPages, delta = 1) {
  const range = [];
  const rangeWithDots = [];

  range.push(1);

  for (let i = currentPage - delta; i <= currentPage + delta; i++) {
    if (i > 1 && i < totalPages) {
      range.push(i);
    }
  }

  if (totalPages > 1) {
    range.push(totalPages);
  }

  let l;
  for (let i of range) {
    if (l) {
      if (i - l === 2) {
        rangeWithDots.push(l + 1);
      } else if (i - l > 2) {
        rangeWithDots.push('...');
      }
    }
    rangeWithDots.push(i);
    l = i;
  }

  return rangeWithDots;
}

function ActiveChip({ label, onRemove, isExiting }) {
  return (
    <span
      className={`chip-tag ${isExiting ? 'chip-fly-out' : 'chip-fly-in'}`}
      style={{
        background: 'var(--sage)',
        color: 'var(--ink)',
        padding: '6px 14px',
        borderRadius: 99,
        fontSize: '0.82rem',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        fontWeight: 600,
        boxShadow: '0 3px 10px rgba(0,0,0,0.06)',
        border: '1px solid rgba(0,0,0,0.05)',
        userSelect: 'none',
      }}
    >
      <span>{label}</span>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        aria-label={`Remove ${label}`}
        style={{
          border: 0,
          background: 'rgba(22, 32, 43, 0.12)',
          borderRadius: '50%',
          width: 18,
          height: 18,
          display: 'grid',
          placeItems: 'center',
          cursor: 'pointer',
          fontWeight: 800,
          fontSize: '0.72rem',
          lineHeight: 1,
          color: 'var(--ink)',
          padding: 0,
          transition: 'all 0.2s ease',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = '#ef4444';
          e.currentTarget.style.color = '#ffffff';
          e.currentTarget.style.transform = 'scale(1.15) rotate(90deg)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'rgba(22, 32, 43, 0.12)';
          e.currentTarget.style.color = 'var(--ink)';
          e.currentTarget.style.transform = 'scale(1) rotate(0deg)';
        }}
      >
        ✕
      </button>
    </span>
  );
}

export default function Shop() {
  const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedNiches, setSelectedNiches] = useState([]);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [exitingNiches, setExitingNiches] = useState([]);
  const [exitingTypes, setExitingTypes] = useState([]);
  const [sort, setSort] = useState('');
  const [exitingSort, setExitingSort] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [banner, setBanner] = useState({
    title: 'Mega Vibe Sale — Flat 10% OFF',
    subtitle: 'Direct 10% OFF applied automatically on all products!'
  });
  const [shareTag, setShareTag] = useState('');
  const [saleTitle, setSaleTitle] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('shopSaleTitle');
        if (saved) return formatSaleTitle(saved);
      } catch {}
    }
    return '!! Christmas Sale !!';
  });
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 8;

  useEffect(() => {
    try {
      const saved = localStorage.getItem('saleBannerSettings');
      if (saved) setBanner(JSON.parse(saved));
    } catch {}

    fetch('/api/products')
      .then(r => r.json())
      .then(data => {
        setAll(data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    fetch('/api/globalConfigs', { cache: 'no-store' })
      .then(r => r.json())
      .then(data => {
        if (data) {
          if (data.shareTag) setShareTag(data.shareTag);
          if (data.sale_title) {
            const formatted = formatSaleTitle(data.sale_title);
            setSaleTitle(formatted);
            try {
              localStorage.setItem('shopSaleTitle', data.sale_title);
            } catch {}
          }
        }
      })
      .catch(() => {});

    try {
      const params = new URLSearchParams(window.location.search);
      const cat = params.get('cat') || params.get('niche');
      if (cat) {
        const matchedNiche = niches.find(n => n.value.toLowerCase() === cat.toLowerCase() || n.label.toLowerCase() === cat.toLowerCase());
        const finalVal = matchedNiche ? matchedNiche.value : cat;
        setSelectedNiches(prev => (prev.includes(finalVal) ? prev : [...prev, finalVal]));
      }
    } catch {}
  }, []);

  const niches = [
    { label: 'Roots', value: 'Roots' },
    { label: 'Wealth', value: 'Wealth' },
    { label: 'Relationships', value: 'Relationships' },
    { label: 'Technology', value: 'Technology' },
    { label: 'Base Products', value: 'Base Products' }
  ];

  const productTypes = [
    { label: 'White Ceramic Mug', value: 'White Ceramic Mug' },
    { label: 'Black Ceramic Mug', value: 'Black Ceramic Mug' },
    { label: 'White Enamel Mug', value: 'White Enamel Mug' },
    { label: 'Stainless Steel Bottle', value: 'Stainless Steel Bottle' },
    { label: 'Aluminium Sipper Bottle', value: 'Aluminium Sipper Bottle' }
  ];

  const sortOptions = [
    { label: 'Price: Low to High', value: 'low' },
    { label: 'Price: High to Low', value: 'high' }
  ];

  const toggleNiche = (val) => {
    if (selectedNiches.includes(val)) {
      if (exitingNiches.includes(val)) return;
      setExitingNiches(prev => [...prev, val]);
      setTimeout(() => {
        setSelectedNiches(prev => prev.filter(v => v !== val));
        setExitingNiches(prev => prev.filter(v => v !== val));
      }, 240);
    } else {
      setExitingNiches(prev => prev.filter(v => v !== val));
      setSelectedNiches(prev => [...prev, val]);
    }
  };

  const toggleType = (val) => {
    if (selectedTypes.includes(val)) {
      if (exitingTypes.includes(val)) return;
      setExitingTypes(prev => [...prev, val]);
      setTimeout(() => {
        setSelectedTypes(prev => prev.filter(v => v !== val));
        setExitingTypes(prev => prev.filter(v => v !== val));
      }, 240);
    } else {
      setExitingTypes(prev => prev.filter(v => v !== val));
      setSelectedTypes(prev => [...prev, val]);
    }
  };

  const toggleSort = (val) => {
    if (sort === val) {
      if (exitingSort) return;
      setExitingSort(true);
      setTimeout(() => {
        setSort('');
        setExitingSort(false);
      }, 240);
    } else {
      setExitingSort(false);
      setSort(val);
    }
  };

  const activeNiches = useMemo(() => selectedNiches.filter(n => !exitingNiches.includes(n)), [selectedNiches, exitingNiches]);
  const activeTypes = useMemo(() => selectedTypes.filter(t => !exitingTypes.includes(t)), [selectedTypes, exitingTypes]);

  const list = useMemo(() => {
    let l = all.filter(p => {
      if (!p) return false;
      if (activeNiches.length > 0) {
        const pNiche = (p.niche || '').toLowerCase().trim();
        const pCat = (p.category || '').toLowerCase().trim();
        const matchesNiche = activeNiches.some(n => {
          const target = n.toLowerCase().trim();
          return pNiche === target || pCat === target || pNiche.includes(target) || pCat.includes(target);
        });
        if (!matchesNiche) return false;
      }
      if (activeTypes.length > 0) {
        const title = (p.name || p.title || '').toLowerCase().trim();
        const category = (p.category || p.product_type || '').toLowerCase().trim();
        const productType = (p.product_type || '').toLowerCase().trim();
        const matchesType = activeTypes.some(t => {
          const target = t.toLowerCase().trim();
          return title.includes(target) || category.includes(target) || productType.includes(target);
        });
        if (!matchesType) return false;
      }
      if (searchQuery.trim()) {
        const rawQ = searchQuery.trim().toLowerCase().replace(/\s+/g, ' ');
        const queryWords = rawQ.split(' ');

        const title = (p.name || p.title || '').toLowerCase();
        const desc = (p.description || '').toLowerCase();
        const niche = (p.niche || '').toLowerCase();
        const category = (p.category || '').toLowerCase();
        const productType = (p.product_type || '').toLowerCase();
        const searchableText = `${title} ${desc} ${niche} ${category} ${productType}`;

        const matchesAllWords = queryWords.every(word => searchableText.includes(word));
        if (!matchesAllWords) return false;
      }
      return true;
    });
    const s = sort ? {
      pop: (a, b) => (b.sold || 0) - (a.sold || 0),
      low: (a, b) => (a.printed_price || a.original_price || a.price || 0) - (b.printed_price || b.original_price || b.price || 0),
      high: (a, b) => (b.printed_price || b.original_price || b.price || 0) - (a.printed_price || a.original_price || a.price || 0),
      new: (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
    }[sort] : null;
    return s ? [...l].sort(s) : [...l];
  }, [all, activeNiches, activeTypes, sort, exitingSort, searchQuery]);

  const totalPages = Math.ceil(list.length / PAGE_SIZE) || 1;
  const paginatedList = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const clearFilters = () => {
    setExitingNiches([...selectedNiches]);
    setExitingTypes([...selectedTypes]);
    if (sort) setExitingSort(true);
    setTimeout(() => {
      setSelectedNiches([]);
      setSelectedTypes([]);
      setSort('');
      setExitingNiches([]);
      setExitingTypes([]);
      setExitingSort(false);
      setPage(1);
    }, 240);
  };

  useEffect(() => {
    setPage(1);
  }, [list.length, selectedNiches, selectedTypes, sort]);

  return (
    <div className="wrap shop-container" style={{padding: '48px 48px 72px', maxWidth: 'var(--page-width)'}}>

      {/* Header Row: Title on Left, Promo Banner in Middle, View Controls on Right */}
      {loading ? (
        <div className="shop-header-row" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, flexWrap: 'wrap', gap: 16}}>
          <div>
            <div className="shimmer-box" style={{height: 38, width: 240, borderRadius: 10, marginBottom: 10}} />
            <div className="shimmer-box" style={{height: 16, width: 300, borderRadius: 6}} />
          </div>
          <div style={{display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center'}}>
            <div className="shimmer-box" style={{height: 42, width: 150, borderRadius: 99}} />
            <div className="shimmer-box" style={{height: 42, width: 210, borderRadius: 99}} />
          </div>
          <div style={{display: 'flex', gap: 10, alignItems: 'center'}}>
            <div className="shimmer-box" style={{height: 40, width: 120, borderRadius: 12}} />
            <div className="shimmer-box" style={{height: 40, width: 40, borderRadius: 12}} />
          </div>
        </div>
      ) : (
        <div className="shop-header-row" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, flexWrap: 'wrap', gap: 16}}>

        {/* Left Title + Subtitle Section */}
        <div>
          <h1 style={{fontSize: 'clamp(1.8rem, 4vw, 2.4rem)', fontWeight: 800, letterSpacing: '-.02em', marginBottom: 4}}>
            Find Your Vibe.
          </h1>
          <p style={{color: 'var(--mute)', fontSize: '0.9rem', margin: 0}}>
            Bring your personality to the little things.
          </p>
          {usableLabel(shareTag) && (
            <p style={{color: 'var(--blue)', fontSize: '0.8rem', fontWeight: 700, marginTop: 4, textTransform: 'uppercase', letterSpacing: '.05em'}}>
              {usableLabel(shareTag)}
            </p>
          )}
        </div>

        {/* Promo Banner Section: Static Informative Badge (Left) + Clickable Offers CTA Button (Right) */}
        <div style={{display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', justifyContent: 'center'}}>
          {/* Non-Clickable Informative Badge (Guaranteed never empty) */}
          <div
            style={{
              background: 'rgba(36, 60, 143, 0.06)',
              color: 'var(--blue)',
              padding: '8px 18px',
              borderRadius: 99,
              fontSize: '0.84rem',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              border: '1px solid rgba(36, 60, 143, 0.14)',
              cursor: 'default',
              userSelect: 'none',
              letterSpacing: '-.01em',
            }}
          >
            <span>{saleTitle}</span>
          </div>

          {/* Clickable Offers & Savings Guide CTA Button */}
          <Link
            href="/deals"
            style={{
              background: 'linear-gradient(135deg, var(--blue) 0%, #16202b 100%)',
              color: '#fff',
              padding: '9px 20px',
              borderRadius: 99,
              fontSize: '0.85rem',
              fontWeight: 800,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              boxShadow: '0 4px 16px rgba(36, 60, 143, 0.28)',
              transition: 'all 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)',
              whiteSpace: 'nowrap',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              cursor: 'pointer',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)';
              e.currentTarget.style.boxShadow = '0 8px 22px rgba(36, 60, 143, 0.4)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0) scale(1)';
              e.currentTarget.style.boxShadow = '0 4px 16px rgba(36, 60, 143, 0.28)';
            }}
          >
            <span>Offers &amp; Savings Guide</span>
            <span style={{fontSize: '0.95rem'}}>→</span>
          </Link>
        </div>

        {/* Right Controls: Search + View Switcher & Mobile Filter Button */}
        <div className="shop-controls-bar" style={{display: 'flex', alignItems: 'center', gap: 10}}>

          {/* Grid / List pill — fades out when search opens */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            background: '#fff',
            border: '1px solid var(--line)',
            borderRadius: 12,
            padding: 3,
            overflow: 'hidden',
            maxWidth: searchOpen ? 0 : 160,
            opacity: searchOpen ? 0 : 1,
            transition: 'max-width 0.38s cubic-bezier(.4,0,.2,1), opacity 0.25s ease',
            pointerEvents: searchOpen ? 'none' : 'auto',
            flexShrink: 0,
          }}>
            <button
              onClick={() => setViewMode('grid')}
              style={{
                padding: '8px 14px',
                background: viewMode === 'grid' ? 'var(--blue)' : 'transparent',
                color: viewMode === 'grid' ? '#fff' : 'var(--ink)',
                border: 0, borderRadius: 9, cursor: 'pointer',
                fontWeight: 700, fontSize: '0.88rem',
                transition: 'all 0.2s ease',
                display: 'flex', alignItems: 'center', gap: 6,
                whiteSpace: 'nowrap',
              }}
              title="Grid View"
            >⊞ Grid</button>
            <button
              onClick={() => setViewMode('list')}
              style={{
                padding: '8px 14px',
                background: viewMode === 'list' ? 'var(--blue)' : 'transparent',
                color: viewMode === 'list' ? '#fff' : 'var(--ink)',
                border: 0, borderRadius: 9, cursor: 'pointer',
                fontWeight: 700, fontSize: '0.88rem',
                transition: 'all 0.2s ease',
                display: 'flex', alignItems: 'center', gap: 6,
                whiteSpace: 'nowrap',
              }}
              title="List View"
            >☰ List</button>
          </div>

          {/* Search pill — icon always visible, expands leftward when open */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            background: '#fff',
            border: `1px solid ${searchOpen ? 'var(--blue)' : 'var(--line)'}`,
            borderRadius: 12,
            padding: 3,
            overflow: 'hidden',
            transition: 'border-color 0.25s ease, box-shadow 0.3s ease',
            boxShadow: searchOpen ? '0 4px 24px rgba(36,60,143,0.13)' : 'none',
            flexShrink: 0,
          }}>
            {/* Input — grows in from the left */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              maxWidth: searchOpen ? 'min(220px, 46vw)' : 0,
              opacity: searchOpen ? 1 : 0,
              overflow: 'hidden',
              transition: 'max-width 0.38s cubic-bezier(.4,0,.2,1), opacity 0.25s ease 0.1s',
              pointerEvents: searchOpen ? 'auto' : 'none',
            }}>
              <input
                type="text"
                value={searchQuery}
                onChange={e => {
                    const text = e.target.value.slice(0, 30);
                    setSearchQuery(text);
                  }}
                  maxLength={30}
                  placeholder="Search products…"
                  autoFocus={searchOpen}
                  style={{
                    border: 0, outline: 0, background: 'transparent',
                    fontSize: '0.88rem', color: 'var(--ink)',
                    fontWeight: 500, width: '100%', minWidth: 120,
                    padding: '0 8px',
                    whiteSpace: 'nowrap',
                  }}
                />
              </div>

              {/* Search / Close icon button */}
              <button
                onClick={() => { setSearchOpen(o => !o); if (searchOpen) setSearchQuery(''); }}
                style={{
                  width: 36, height: 36, minWidth: 36,
                  background: searchOpen ? 'var(--blue)' : 'transparent',
                  border: 0, borderRadius: 9, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'background 0.25s ease, transform 0.35s ease',
                  transform: searchOpen ? 'rotate(90deg)' : 'rotate(0deg)',
                  flexShrink: 0,
                }}
                title={searchOpen ? 'Close search' : 'Search products'}
                aria-label="Toggle search"
              >
                {searchOpen ? (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                ) : (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="var(--ink)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                  </svg>
                )}
              </button>
            </div>

            <button
              className="mob-filter-btn btn ghost"
              onClick={() => setMobileDrawerOpen(true)}
              style={{display: 'none', padding: '9px 16px', fontSize: '0.88rem', borderRadius: 12, flexShrink: 0, whiteSpace: 'nowrap'}}
            >
              Filters ☰
            </button>
          </div>
        </div>
      )}

      {/* Mobile Backdrop Overlay for Filter Drawer */}
      {mobileDrawerOpen && (
        <div
          onClick={() => setMobileDrawerOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.45)',
            backdropFilter: 'blur(4px)',
            zIndex: 95
          }}
        />
      )}

      <div className="shop-layout" style={{display: 'grid', gridTemplateColumns: '240px 1fr', gap: 32, alignItems: 'start'}}>

        {/* Left Sticky Filter Sidebar */}
        <aside className={`filter-sidebar ${mobileDrawerOpen ? 'open' : ''}`} style={{position: 'sticky', top: 96, background: '#fff', padding: 20, borderRadius: 'var(--r)', border: '1px solid var(--line)'}}>

          {loading ? (
            <div style={{display: 'grid', gap: 20}}>
              {/* Filter Products Header */}
              <div className="shimmer-box" style={{height: 20, width: 140, borderRadius: 6, marginBottom: 4}} />

              {/* Section 1: Explore Niche (5 items) */}
              <div style={{paddingBottom: 16, borderBottom: '1px solid var(--line)', display: 'grid', gap: 12}}>
                <div className="shimmer-box" style={{height: 16, width: 100, borderRadius: 4}} />
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} style={{display: 'flex', alignItems: 'center', gap: 10}}>
                    <div className="shimmer-box" style={{width: 22, height: 22, borderRadius: 6, flexShrink: 0}} />
                    <div className="shimmer-box" style={{height: 16, width: `${60 + (i % 3) * 15}%`, borderRadius: 4}} />
                  </div>
                ))}
              </div>

              {/* Section 2: Product Type (5 items) */}
              <div style={{paddingBottom: 16, borderBottom: '1px solid var(--line)', display: 'grid', gap: 12}}>
                <div className="shimmer-box" style={{height: 16, width: 110, borderRadius: 4}} />
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} style={{display: 'flex', alignItems: 'center', gap: 10}}>
                    <div className="shimmer-box" style={{width: 22, height: 22, borderRadius: 6, flexShrink: 0}} />
                    <div className="shimmer-box" style={{height: 16, width: `${65 + (i % 3) * 10}%`, borderRadius: 4}} />
                  </div>
                ))}
              </div>

              {/* Section 3: Sort By (2 items) */}
              <div style={{display: 'grid', gap: 12}}>
                <div className="shimmer-box" style={{height: 16, width: 70, borderRadius: 4}} />
                {[1, 2].map(i => (
                  <div key={i} style={{display: 'flex', alignItems: 'center', gap: 10}}>
                    <div className="shimmer-box" style={{width: 18, height: 18, borderRadius: '50%', flexShrink: 0}} />
                    <div className="shimmer-box" style={{height: 16, width: `${70 + i * 10}%`, borderRadius: 4}} />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20}}>
                <h3 style={{fontSize: '1.05rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.05em'}}>FILTER PRODUCTS</h3>
                {mobileDrawerOpen && (
                  <button className="link" onClick={() => setMobileDrawerOpen(false)} style={{fontSize: '1.2rem', fontWeight: 700}}>✕</button>
                )}
              </div>

              {/* Explore Niche */}
              <div style={{marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid var(--line)'}}>
                <h4 style={{fontSize: '0.9rem', fontWeight: 700, marginBottom: 10, color: 'var(--ink)'}}>Explore Niche</h4>
                <div style={{display: 'grid', gap: 8}}>
                  {niches.map(n => {
                    const isChecked = selectedNiches.includes(n.value) && !exitingNiches.includes(n.value);
                    return (
                      <div
                        key={n.value}
                        onClick={() => toggleNiche(n.value)}
                        style={{display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: '0.88rem', color: isChecked ? 'var(--blue)' : 'var(--ink)', fontWeight: isChecked ? 700 : 400, userSelect: 'none'}}
                      >
                        <span className="filter-item-box" style={{width: 22, height: 22, borderRadius: 6, border: '1.5px solid var(--line)', background: isChecked ? 'var(--blue)' : '#fff', color: isChecked ? '#fff' : 'var(--mute)', display: 'grid', placeItems: 'center', fontSize: '0.9rem', fontWeight: 700, flexShrink: 0}}>
                          {isChecked ? '✓' : '+'}
                        </span>
                        <span>{n.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Product Type */}
              <div style={{marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid var(--line)'}}>
                <h4 style={{fontSize: '0.9rem', fontWeight: 700, marginBottom: 10, color: 'var(--ink)'}}>Product Type</h4>
                <div style={{display: 'grid', gap: 8}}>
                  {productTypes.map(t => {
                    const isChecked = selectedTypes.includes(t.value) && !exitingTypes.includes(t.value);
                    return (
                      <div
                        key={t.value}
                        onClick={() => toggleType(t.value)}
                        style={{display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: '0.88rem', color: isChecked ? 'var(--blue)' : 'var(--ink)', fontWeight: isChecked ? 700 : 400, userSelect: 'none'}}
                      >
                        <span className="filter-item-box" style={{width: 22, height: 22, borderRadius: 6, border: '1.5px solid var(--line)', background: isChecked ? 'var(--blue)' : '#fff', color: isChecked ? '#fff' : 'var(--mute)', display: 'grid', placeItems: 'center', fontSize: '0.9rem', fontWeight: 700, flexShrink: 0}}>
                          {isChecked ? '✓' : '+'}
                        </span>
                        <span>{t.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Sort By */}
              <div style={{marginBottom: 16}}>
                <h4 style={{fontSize: '0.9rem', fontWeight: 700, marginBottom: 10, color: 'var(--ink)'}}>Sort By</h4>
                <div style={{display: 'grid', gap: 8}}>
                  {sortOptions.map(s => {
                    const isChecked = sort === s.value && !exitingSort;
                    return (
                      <div
                        key={s.value}
                        onClick={() => toggleSort(s.value)}
                        style={{display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: '0.88rem', color: isChecked ? 'var(--blue)' : 'var(--ink)', fontWeight: isChecked ? 700 : 400, userSelect: 'none'}}
                      >
                        <span className="filter-item-box" style={{width: 22, height: 22, borderRadius: 6, border: '1.5px solid var(--line)', background: isChecked ? 'var(--blue)' : '#fff', color: isChecked ? '#fff' : 'var(--mute)', display: 'grid', placeItems: 'center', fontSize: '0.9rem', fontWeight: 700, flexShrink: 0}}>
                          {isChecked ? '✓' : '+'}
                        </span>
                        <span>{s.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

        </aside>

        {/* Right Main Content */}
        <main style={{minWidth: 0}}>
          {/* Active Animated Chips Bar */}
          <div style={{display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 20, minHeight: 32}}>
            {selectedNiches.map(nVal => {
              const item = niches.find(n => n.value === nVal);
              return item ? (
                <ActiveChip
                  key={'niche-' + nVal}
                  label={`Niche: ${item.label}`}
                  isExiting={exitingNiches.includes(nVal)}
                  onRemove={() => toggleNiche(nVal)}
                />
              ) : null;
            })}
            {selectedTypes.map(tVal => {
              const item = productTypes.find(t => t.value === tVal);
              return item ? (
                <ActiveChip
                  key={'type-' + tVal}
                  label={`Type: ${item.label}`}
                  isExiting={exitingTypes.includes(tVal)}
                  onRemove={() => toggleType(tVal)}
                />
              ) : null;
            })}
            {sort && (() => {
              const item = sortOptions.find(s => s.value === sort);
              return item ? (
                <ActiveChip
                  key={'sort-' + sort}
                  label={`Sort: ${item.label}`}
                  isExiting={exitingSort}
                  onRemove={() => toggleSort(sort)}
                />
              ) : null;
            })()}
          </div>


          {/* Skeleton Grid while Loading */}
          {loading ? (
            <div className="grid shop-product-grid" style={{gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12, justifyContent: 'stretch'}}>
              {[1, 2, 3, 4, 5, 6, 7, 8].map(n => (
                <div key={n} style={{background: '#fff', borderRadius: 'var(--r)', overflow: 'hidden', border: '1px solid var(--line)', padding: 14}}>
                  <div className="shimmer-box" style={{aspectRatio: '1', borderRadius: 12, marginBottom: 12}} />
                  <div className="shimmer-box" style={{height: 16, borderRadius: 6, width: '75%', marginBottom: 8}} />
                  <div className="shimmer-box" style={{height: 12, borderRadius: 6, width: '40%'}} />
                </div>
              ))}
            </div>
          ) : paginatedList.length ? (
            viewMode === 'grid' ? (
              <div key={`grid-mode-p${page}`} className="grid shop-product-grid shop-view-container" style={{gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12, justifyContent: 'stretch'}}>
                {paginatedList.map(p => <ProductCard key={p.id || p.slug} p={p}/>)}
              </div>
            ) : (
              <div key={`list-mode-p${page}`} className="shop-view-container" style={{display: 'grid', gap: 14}}>
                {paginatedList.map((p, idx) => {
                  const title = p.name || p.title || 'Mug';
                  const originalPrice = p.original_price || p.price || 0;
                  const printedPrice = p.printed_price || p.price || 0;
                  const hasDiscount = printedPrice > originalPrice && printedPrice > 0;
                  const discountPct = hasDiscount ? Math.round(((printedPrice - originalPrice) / printedPrice) * 100) : 0;
                  return (
                    <div key={p.id || p.slug} className="shop-list-item" style={{animationDelay: `${idx * 0.04}s`, background: '#fff', borderRadius: 'var(--r)', border: '1px solid var(--line)', padding: 14, display: 'grid', gridTemplateColumns: '100px 1fr auto', gap: 16, alignItems: 'center'}}>
                      <div style={{aspectRatio: '1', borderRadius: 10, overflow: 'hidden', background: 'var(--sage)'}}>
                        <Img src={p.cover_img} alt={title} style={{width: '100%', height: '100%', objectFit: 'cover'}}/>
                      </div>
                      <div>
                        <Link href={`/product/${p.slug || '#'}`} style={{fontWeight: 700, fontSize: '1rem', display: 'block', marginBottom: 2}}>{title}</Link>
                        {p.niche && (
                          <small style={{color: 'var(--mute)', display: 'block', marginBottom: 6}}>{p.niche}</small>
                        )}
                        <p style={{fontSize: '0.85rem', color: 'var(--mute)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden'}}>{p.description}</p>
                      </div>
                      <div style={{textAlign: 'right', display: 'grid', gap: 6}}>
                        <div style={{fontSize: '1rem', fontWeight: 700}}>{inr(originalPrice)} {hasDiscount && <s style={{fontSize: '0.8rem', color: 'var(--mute)', marginLeft: 4}}>{inr(printedPrice)}</s>} {hasDiscount && <span style={{background: 'var(--blue)', color: '#fff', fontSize: '0.7rem', fontWeight: 700, padding: '2px 8px', borderRadius: 99, marginLeft: 4}}>{discountPct}% OFF</span>}</div>
                        <Link href={`/product/${p.slug || '#'}`} className="btn" style={{padding: '8px 14px', fontSize: '0.85rem'}}>View details</Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            <div style={{padding: '48px 20px', textAlign: 'center', background: '#fff', borderRadius: 'var(--r)', border: '1px solid var(--line)'}}>
              <h3 style={{fontSize: '1.2rem', marginBottom: 8}}>
                {Boolean(searchQuery.trim()) && (activeNiches.length > 0 || activeTypes.length > 0)
                  ? 'No products found'
                  : Boolean(searchQuery.trim())
                  ? 'No search results found'
                  : 'No products match your filter'}
              </h3>
              <p style={{color: 'var(--mute)', marginBottom: 16, fontSize: '0.9rem'}}>
                {Boolean(searchQuery.trim()) && (activeNiches.length > 0 || activeTypes.length > 0)
                  ? <>No products match your search for <span style={{fontWeight: 700}}>"{searchQuery.trim()}"</span> and active filters.</>
                  : Boolean(searchQuery.trim())
                  ? <>No products match your search for <span style={{fontWeight: 700}}>"{searchQuery.trim()}"</span>. Try checking your spelling or trying a different search.</>
                  : 'Try clearing your active filters to explore more designs.'}
              </p>
              <button
                className="btn"
                onClick={() => {
                  if (Boolean(searchQuery.trim()) && (activeNiches.length > 0 || activeTypes.length > 0)) {
                    setSearchQuery('');
                    clearFilters();
                  } else if (Boolean(searchQuery.trim())) {
                    setSearchQuery('');
                  } else {
                    clearFilters();
                  }
                }}
              >
                {Boolean(searchQuery.trim()) && (activeNiches.length > 0 || activeTypes.length > 0)
                  ? 'Reset all'
                  : Boolean(searchQuery.trim())
                  ? 'Clear search'
                  : 'Reset filters'}
              </button>
            </div>
          )}
          {totalPages > 1 && (
            <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 36, marginBottom: 16, flexWrap: 'wrap'}}>
              <button
                onClick={() => {
                  if (page > 1) {
                    setPage(p => p - 1);
                    window.scrollTo({ top: 120, behavior: 'smooth' });
                  }
                }}
                disabled={page === 1}
                className={page !== 1 ? 'page-nav-btn' : ''}
                style={{
                  padding: '8px 16px',
                  borderRadius: 10,
                  border: '1px solid var(--line)',
                  background: page === 1 ? '#f3f4f6' : '#fff',
                  color: page === 1 ? '#9ca3af' : 'var(--ink)',
                  cursor: page === 1 ? 'not-allowed' : 'pointer',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  transition: 'all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)',
                }}
              >
                Prev
              </button>

              {getPaginationRange(page, totalPages).map((item, idx) => {
                if (item === '...') {
                  return (
                    <span
                      key={`dots-${idx}`}
                      style={{
                        padding: '8px 10px',
                        color: 'var(--mute)',
                        fontSize: '0.9rem',
                        fontWeight: 700,
                        userSelect: 'none',
                      }}
                    >
                      ...
                    </span>
                  );
                }

                const isCurrent = page === item;
                return (
                  <button
                    key={`page-${item}`}
                    onClick={() => {
                      setPage(item);
                      window.scrollTo({ top: 120, behavior: 'smooth' });
                    }}
                    className={!isCurrent ? 'page-num-btn' : ''}
                    style={{
                      padding: '8px 14px',
                      borderRadius: 10,
                      border: isCurrent ? '1px solid var(--blue)' : '1px solid var(--line)',
                      background: isCurrent ? 'var(--blue)' : '#fff',
                      color: isCurrent ? '#fff' : 'var(--ink)',
                      cursor: 'pointer',
                      fontWeight: 700,
                      fontSize: '0.88rem',
                      transition: 'all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)',
                      boxShadow: isCurrent ? '0 4px 14px rgba(36,60,143,0.3)' : 'none',
                      transform: isCurrent ? 'scale(1.05)' : 'scale(1)',
                    }}
                  >
                    {item}
                  </button>
                );
              })}

              <button
                onClick={() => {
                  if (page < totalPages) {
                    setPage(p => p + 1);
                    window.scrollTo({ top: 120, behavior: 'smooth' });
                  }
                }}
                disabled={page === totalPages}
                className={page !== totalPages ? 'page-nav-btn' : ''}
                style={{
                  padding: '8px 16px',
                  borderRadius: 10,
                  border: '1px solid var(--line)',
                  background: page === totalPages ? '#f3f4f6' : '#fff',
                  color: page === totalPages ? '#9ca3af' : 'var(--ink)',
                  cursor: page === totalPages ? 'not-allowed' : 'pointer',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  transition: 'all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)',
                }}
              >
                Next
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Keyframes & Global Animations */}
      <style jsx global suppressHydrationWarning>{`
        @keyframes chipFlyIn {
          0% {
            opacity: 0;
            transform: translate(-45px, 35px) scale(0.3) rotate(-12deg);
          }
          60% {
            opacity: 1;
            transform: translate(6px, -4px) scale(1.08) rotate(3deg);
          }
          100% {
            opacity: 1;
            transform: translate(0, 0) scale(1) rotate(0deg);
          }
        }

        @keyframes chipFlyOut {
          0% {
            opacity: 1;
            transform: translate(0, 0) scale(1) rotate(0deg);
          }
          100% {
            opacity: 0;
            transform: translate(40px, -25px) scale(0.2) rotate(16deg);
          }
        }

        .chip-fly-in {
          animation: chipFlyIn 0.4s cubic-bezier(0.34, 1.45, 0.64, 1) forwards;
          will-change: transform, opacity;
        }

        .chip-fly-out {
          animation: chipFlyOut 0.25s cubic-bezier(0.4, 0, 0.2, 1) forwards;
          will-change: transform, opacity;
        }

        @keyframes shopViewFade {
          0% {
            opacity: 0;
            transform: translateY(12px) scale(0.98);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .shop-view-container {
          animation: shopViewFade 0.35s cubic-bezier(0.2, 0.8, 0.2, 1) both;
        }

        .shop-list-item {
          animation: shopViewFade 0.35s cubic-bezier(0.2, 0.8, 0.2, 1) both;
          transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
        }

        .shop-list-item:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(22, 32, 43, 0.08);
          border-color: rgba(36, 60, 143, 0.25);
        }

        .page-num-btn:hover {
          border-color: var(--blue) !important;
          color: var(--blue) !important;
          transform: translateY(-2px) !important;
          box-shadow: 0 4px 12px rgba(36, 60, 143, 0.12) !important;
        }

        .page-nav-btn:hover {
          border-color: var(--blue) !important;
          color: var(--blue) !important;
          transform: translateY(-1px) !important;
          box-shadow: 0 4px 12px rgba(36, 60, 143, 0.12) !important;
        }

        .filter-item-box {
          transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.2s ease, border-color 0.2s ease !important;
        }
        .filter-item-box:active {
          transform: scale(0.85) !important;
        }

        @keyframes shimmerAnim {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .shimmer-box {
          background: linear-gradient(90deg, #eef1f5 25%, #e2e8f0 37%, #eef1f5 63%);
          background-size: 200% 100%;
          animation: shimmerAnim 1.4s infinite ease-in-out;
        }
        @media (max-width: 900px) {
          .shop-controls-bar {
            width: 100% !important;
            justify-content: space-between !important;
          }
          .shop-layout { grid-template-columns: 1fr !important; }
          .filter-sidebar {
            position: fixed !important;
            top: 0 !important;
            left: -100% !important;
            width: min(320px, 85vw) !important;
            height: 100vh !important;
            z-index: 100 !important;
            box-shadow: 10px 0 30px rgba(0,0,0,0.15) !important;
            transition: left 0.3s ease !important;
            overflow-y: auto !important;
          }
          .filter-sidebar.open { left: 0 !important; }
          .mob-filter-btn { display: inline-block !important; }
        }
        @media (max-width: 768px) {
          .shop-product-grid {
            grid-template-columns: 1fr !important;
            gap: 18px !important;
          }
        }
        @media (max-width: 600px) {
          .shop-container { padding: 20px 24px 48px 24px !important; }
          .shop-header-row {
            flex-direction: row !important;
            justify-content: space-between !important;
            align-items: center !important;
          }
          .shop-list-item {
            grid-template-columns: 80px 1fr !important;
          }
          .shop-list-item > div:last-child {
            grid-column: 1 / -1;
            display: flex !important;
            justify-content: space-between !important;
            align-items: center !important;
            border-top: 1px solid var(--line);
            padding-top: 10px;
            margin-top: 6px;
          }
        }
      `}</style>
    </div>
  );
}
