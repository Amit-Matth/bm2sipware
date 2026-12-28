'use client';

import {useEffect, useMemo, useState} from 'react';
import ProductCard, {Img} from '@/components/ProductCard';
import {inr} from '@/lib/format';
import Link from 'next/link';
import {useCart} from '@/components/CartProvider';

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

function SaleCountdown({ endTime }) {
  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    if (!endTime) return;
    const target = new Date(endTime).getTime();

    const update = () => {
      const now = Date.now();
      const diff = target - now;
      if (diff <= 0) {
        setTimeLeft(null);
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeLeft({ days, hours, minutes, seconds });
    };

    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [endTime]);

  if (!timeLeft) return null;

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#ef4444', color: '#fff', padding: '4px 10px', borderRadius: 99, fontSize: '0.78rem', fontWeight: 800 }}>
      <span>
        {timeLeft.days > 0 ? `${timeLeft.days}d ` : ''}
        {String(timeLeft.hours).padStart(2, '0')}h : {String(timeLeft.minutes).padStart(2, '0')}m : {String(timeLeft.seconds).padStart(2, '0')}s
      </span>
    </span>
  );
}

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

const interleaveByNiche = (arr, activeNiches = [], isSorted = false, seed = 0.5) => {
  if (!arr || arr.length <= 1) return arr;

  const seededShuffle = (array) => {
    const res = [...array];
    let s = Math.floor((seed || 0.5) * 100000) + 1;
    for (let i = res.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      const j = Math.floor((s / 233280) * (i + 1));
      [res[i], res[j]] = [res[j], res[i]];
    }
    return res;
  };

  const isBaseProduct = (p) => {
    if (!p) return true;
    if (p.is_base === true) return true;
    const combined = `${p.niche || ''} ${p.category || ''} ${p.product_type || ''} ${p.slug || ''} ${p.title || ''} ${p.name || ''}`.toLowerCase();
    return combined.includes('base') || combined.includes('plain');
  };

  const isBaseExplicitlyFiltered = activeNiches.some(n => {
    const target = (n || '').toLowerCase().trim();
    return target.includes('base') || target.includes('plain');
  });

  let mainItems = arr;
  let baseItems = [];

  if (!isBaseExplicitlyFiltered) {
    mainItems = arr.filter(p => !isBaseProduct(p));
    baseItems = arr.filter(p => isBaseProduct(p));
  }

  const getNicheKey = (p) => {
    if (!p) return 'other';
    const n = (p.niche || p.category || p.product_type || '').trim().toLowerCase();
    if (n.includes('root')) return 'roots';
    if (n.includes('tech')) return 'technology';
    if (n.includes('wealth')) return 'wealth';
    if (n.includes('relat')) return 'relationships';
    if (n.includes('base') || n.includes('plain')) return 'base';
    return n || 'other';
  };

  const getDesignPrefix = (p) => {
    if (!p) return '';
    const name = (p.name || p.title || '').trim();
    const parts = name.split('|');
    return (parts[0] || name).trim().toLowerCase();
  };

  const getProductType = (p) => {
    if (!p) return 'other';
    const pt = (p.product_type || p.category || '').trim().toLowerCase();
    const name = (p.name || p.title || '').trim().toLowerCase();

    if (pt.includes('black ceramic') || name.includes('black ceramic') || name.includes('black mug')) return 'black_mug';
    if (pt.includes('white ceramic') || name.includes('white ceramic') || name.includes('white mug')) return 'white_mug';
    if (pt.includes('enamel') || name.includes('enamel')) return 'enamel_mug';
    if (pt.includes('stainless') || name.includes('stainless') || name.includes('steel bottle')) return 'steel_bottle';
    if (pt.includes('sipper') || pt.includes('aluminium') || name.includes('sipper') || name.includes('aluminium')) return 'sipper_bottle';
    return pt || name || 'other';
  };

  const interleaveSet = (items) => {
    if (!items || items.length <= 1) return items;

    const canonicalOrder = ['roots', 'technology', 'wealth', 'relationships'];
    const buckets = {};
    const extraNiches = [];

    for (const item of items) {
      const nk = getNicheKey(item);
      if (!buckets[nk]) {
        buckets[nk] = [];
        if (!canonicalOrder.includes(nk) && !extraNiches.includes(nk)) {
          extraNiches.push(nk);
        }
      }
      buckets[nk].push(item);
    }

    // Shuffle each bucket when no explicit sorting filter is active
    if (!isSorted) {
      for (const nk in buckets) {
        buckets[nk] = seededShuffle(buckets[nk]);
      }
    }

    const result = [];
    const recentDesigns = [];
    const recentTypes = [];

    const rowPatterns = [
      ['roots', 'technology', 'wealth', 'relationships'],
      ['wealth', 'relationships', 'technology', 'roots'],
      ['technology', 'relationships', 'roots', 'wealth'],
      ['relationships', 'roots', 'wealth', 'technology']
    ];

    while (Object.values(buckets).some(b => b.length > 0)) {
      const rowIndex = Math.floor(result.length / 4);
      const basePattern = rowPatterns[rowIndex % rowPatterns.length];
      const currentNicheOrder = [...basePattern, ...extraNiches];

      const availableNiches = currentNicheOrder.filter(nk => buckets[nk] && buckets[nk].length > 0);
      if (availableNiches.length === 0) break;

      const lastNiche = result.length > 0 ? getNicheKey(result[result.length - 1]) : null;

      let targetNiche = null;
      for (const candidateNiche of currentNicheOrder) {
        if (buckets[candidateNiche] && buckets[candidateNiche].length > 0) {
          if (candidateNiche !== lastNiche || availableNiches.length === 1) {
            targetNiche = candidateNiche;
            break;
          }
        }
      }

      if (!targetNiche) {
        targetNiche = availableNiches[0];
      }

      const bucket = buckets[targetNiche];
      const lastType = result.length > 0 ? getProductType(result[result.length - 1]) : null;

      // Score items in bucket to prioritize different product types & non-repeating designs
      let bestIndex = 0;
      let maxScore = -999;

      for (let i = 0; i < bucket.length; i++) {
        const candidate = bucket[i];
        const pType = getProductType(candidate);
        const pDesign = getDesignPrefix(candidate);

        let score = 0;

        // Strongly prefer a different product type from the immediately preceding item
        if (pType && pType !== lastType) {
          score += 20;
        }
        // Prefer product types not in the recent window
        if (pType && !recentTypes.includes(pType)) {
          score += 10;
        }
        // Prefer designs not in the recent window
        if (pDesign && !recentDesigns.includes(pDesign)) {
          score += 15;
        }

        if (score > maxScore) {
          maxScore = score;
          bestIndex = i;
        }
      }

      const chosen = bucket.splice(bestIndex, 1)[0];
      result.push(chosen);

      const dp = getDesignPrefix(chosen);
      if (dp) {
        recentDesigns.push(dp);
        if (recentDesigns.length > 6) {
          recentDesigns.shift();
        }
      }

      const tp = getProductType(chosen);
      if (tp) {
        recentTypes.push(tp);
        if (recentTypes.length > 3) {
          recentTypes.shift();
        }
      }
    }

    return result;
  };

  const interleavedMain = interleaveSet(mainItems);
  const interleavedBase = interleaveSet(baseItems);

  return [...interleavedMain, ...interleavedBase];
};

export default function Shop() {
  const { config } = useCart();
  const discountSum = Number(config?.gen_discount || 30) + Number(config?.sale_discount || 70);
  const [sessionSeed] = useState(() => Math.random());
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
  const [saleEndTime, setSaleEndTime] = useState(null);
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
          if (data.sale_end_time) {
            setSaleEndTime(data.sale_end_time);
            const expired = Date.now() > new Date(data.sale_end_time).getTime();
            if (expired) setSaleEndTime(null);
          }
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
    const sorted = s ? [...l].sort(s) : [...l];
    return interleaveByNiche(sorted, activeNiches, Boolean(s), sessionSeed);
  }, [all, activeNiches, activeTypes, sort, exitingSort, searchQuery, sessionSeed]);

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
    <div className="wrap shop-container" style={{padding: '24px 32px 40px', maxWidth: 'var(--page-width)'}}>

      {/* Two-Row Header Layout */}
      {loading ? (
        <div className="shop-header-row" style={{marginBottom: 28}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16}}>
            <div>
              <div className="shimmer-box" style={{height: 38, width: 240, borderRadius: 10, marginBottom: 8}} />
              <div className="shimmer-box" style={{height: 16, width: 300, borderRadius: 6}} />
            </div>
            <div style={{display: 'flex', gap: 10, alignItems: 'center'}}>
              <div className="shimmer-box" style={{height: 54, width: 220, borderRadius: 12}} />
              <div className="shimmer-box" style={{height: 54, width: 120, borderRadius: 12}} />
            </div>
          </div>
          <div className="shimmer-box" style={{height: 50, width: '100%', borderRadius: 12}} />
        </div>
      ) : (
        <div className="shop-header-row" style={{marginBottom: 28}}>
          {/* Row 1: Title & Delivery on Left, Sale Card + Grid/List on Right */}
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, gap: 16, flexWrap: 'wrap'}}>
            <div>
              <h1 style={{fontSize: 'clamp(1.8rem, 4vw, 2.4rem)', fontWeight: 800, letterSpacing: '-.02em', marginBottom: 8}}>
                Find Your Vibe.
              </h1>
              <div style={{display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 4}}>
                <span style={{display: 'inline-flex', alignItems: 'center', gap: 6, background: '#ecfdf5', color: '#047857', border: '1px solid #d1fae5', padding: '5px 12px', borderRadius: 8, fontSize: '0.78rem', fontWeight: 700}}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>
                  Free Delivery
                </span>
                <span style={{display: 'inline-flex', alignItems: 'center', gap: 6, background: '#eff6ff', color: '#2563eb', border: '1px solid #dbeafe', padding: '5px 12px', borderRadius: 8, fontSize: '0.78rem', fontWeight: 700}}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line></svg>
                  Cash on Delivery Available
                </span>
                <span style={{display: 'inline-flex', alignItems: 'center', gap: 6, background: '#fffbeb', color: '#d97706', border: '1px solid #fef3c7', padding: '5px 12px', borderRadius: 8, fontSize: '0.78rem', fontWeight: 700}}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                  Delivered in 3–8 Business Days
                </span>
              </div>
              {usableLabel(shareTag) && (
                <p style={{color: 'var(--blue)', fontSize: '0.8rem', fontWeight: 700, marginTop: 4, textTransform: 'uppercase', letterSpacing: '.05em'}}>
                  {usableLabel(shareTag)}
                </p>
              )}
            </div>

            {/* Right Group: Sale Banner + Grid/List Controls */}
            <div style={{display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap'}}>
              {saleTitle && (
                <div className="sale-banner" style={{
                  background: 'var(--navy, #14215a)',
                  color: '#fff',
                  borderRadius: 12,
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  boxShadow: '0 2px 8px rgba(20,33,90,0.15)',
                  flexShrink: 0,
                  height: 46,
                  boxSizing: 'border-box',
                  paddingLeft: 18,
                  paddingRight: 18,
                }}>
                  <span>{saleTitle ? saleTitle.replace(/^!+\s*|\s*!+$/g, '').trim() : 'Christmas Sale'}</span>
                  <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
                    {saleEndTime && <SaleCountdown endTime={saleEndTime} />}
                    <span style={{opacity: 0.4}}>·</span>
                    <Link href="/deals" style={{ color: 'var(--mint, #c9f2d9)', textDecoration: 'underline', fontWeight: 800, whiteSpace: 'nowrap' }}>
                      See offers &rarr;
                    </Link>
                  </div>
                </div>
              )}

              <div className="view-toggle" style={{
                display: 'flex',
                alignItems: 'center',
                background: '#fff',
                border: '1px solid var(--line)',
                borderRadius: 12,
                padding: 3,
                height: 46,
                boxSizing: 'border-box',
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
                    height: '100%',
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
                    height: '100%',
                  }}
                  title="List View"
                >☰ List</button>
              </div>

              <button
                className="mob-filter-btn btn ghost"
                onClick={() => setMobileDrawerOpen(true)}
                style={{display: 'none', padding: '9px 16px', fontSize: '0.88rem', borderRadius: 12, flexShrink: 0, whiteSpace: 'nowrap', height: 46, boxSizing: 'border-box'}}
              >
                Filters ☰
              </button>
            </div>
          </div>

          {/* Row 2: Full-Width Prominent Search Bar */}
          <div style={{width: '100%'}}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              background: '#fff',
              border: '1px solid var(--line)',
              borderRadius: 12,
              padding: '0 16px',
              height: 50,
              boxSizing: 'border-box',
              boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
              gap: 12,
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--mute)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value.slice(0, 50))}
                placeholder="Search across all products (e.g. ceramic mug, stainless steel bottle)..."
                style={{
                  border: 0, outline: 0, background: 'transparent',
                  fontSize: '0.92rem', color: 'var(--ink)',
                  fontWeight: 500, width: '100%',
                }}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  style={{border: 0, background: 'transparent', cursor: 'pointer', color: 'var(--mute)', fontWeight: 800, fontSize: '0.9rem'}}
                  title="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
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
                {paginatedList.map((p, idx) => <ProductCard key={p.id || p.slug} p={p} priority={idx < 8}/>)}
              </div>
            ) : (
              <div key={`list-mode-p${page}`} className="shop-view-container" style={{display: 'grid', gap: 14}}>
                {paginatedList.map((p, idx) => {
                  const title = p.name || p.title || 'Mug';
                  const originalPrice = p.original_price || p.price || 0;
                  const printedPrice = originalPrice + discountSum;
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
        .sale-banner,
        .view-toggle,
        .search-btn {
          height: 46px;
          box-sizing: border-box;
        }
        .sale-banner { padding-top: 0; padding-bottom: 0; display: flex; align-items: center; }
        @media (max-width: 1100px) {
          .shop-header-row { flex-wrap: wrap; }
          .sale-banner { order: -1; width: 100%; justify-content: center; }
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
