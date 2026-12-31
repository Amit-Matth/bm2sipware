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

function parseSaleEndMs(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const hasOffset = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(trimmed);
  const normalized = !hasOffset && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(trimmed)
    ? `${trimmed}+05:30`
    : trimmed;
  const ms = new Date(normalized).getTime();
  return Number.isFinite(ms) ? ms : null;
}

function SaleCountdown({ endTime }) {
  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    const target = parseSaleEndMs(endTime);
    if (!target) {
      setTimeLeft(null);
      return;
    }

    const update = () => {
      const diff = target - Date.now();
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
    <span className="sale-countdown-pill">
      {timeLeft.days > 0 ? `${timeLeft.days}d ` : ''}
      {String(timeLeft.hours).padStart(2, '0')}h:{String(timeLeft.minutes).padStart(2, '0')}m:{String(timeLeft.seconds).padStart(2, '0')}s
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
    <span className={`chip-tag sh-active-chip ${isExiting ? 'chip-fly-out' : 'chip-fly-in'}`}>
      <span>{label}</span>
      <button
        type="button"
        className="sh-active-chip-x"
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        aria-label={`Remove ${label}`}
      >
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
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
  const discountSum = Number(config?.gen_discount || 0) + Number(config?.sale_discount || 0);
  const [sessionSeed, setSessionSeed] = useState(0.5);
  const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedNiches, setSelectedNiches] = useState([]);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [exitingNiches, setExitingNiches] = useState([]);
  const [exitingTypes, setExitingTypes] = useState([]);
  const [sort, setSort] = useState('');
  const [sortOpen, setSortOpen] = useState(false);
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
  const [saleTitle, setSaleTitle] = useState('!! Christmas Sale !!');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 8;

  useEffect(() => {
    setSessionSeed(Math.random());
    try {
      const savedTitle = localStorage.getItem('shopSaleTitle');
      if (savedTitle) setSaleTitle(formatSaleTitle(savedTitle));
    } catch {}
  }, []);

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
            const parsedEnd = parseSaleEndMs(data.sale_end_time);
            if (parsedEnd && parsedEnd > Date.now()) {
              setSaleEndTime(data.sale_end_time);
            } else {
              setSaleEndTime(null);
            }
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

  // Lock body scroll while mobile filter drawer is open
  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileDrawerOpen]);

  const activeNiches = useMemo(() => selectedNiches.filter(n => !exitingNiches.includes(n)), [selectedNiches, exitingNiches]);
  const activeTypes = useMemo(() => selectedTypes.filter(t => !exitingTypes.includes(t)), [selectedTypes, exitingTypes]);
  const activeFilterCount = activeNiches.length + activeTypes.length + (sort && !exitingSort ? 1 : 0);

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
    const getSellingPrice = (item) => Number(item?.original_price ?? item?.price ?? 0);
    const s = sort ? {
      pop: (a, b) => (b.sold || 0) - (a.sold || 0),
      low: (a, b) => getSellingPrice(a) - getSellingPrice(b),
      high: (a, b) => getSellingPrice(b) - getSellingPrice(a),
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
    <div className={`wrap shop-container sh-page ${loading ? 'sh-loading' : ''}`}>

      {/* Header & Toolbar */}
      <div className="sh-head">
        {/* Top Row: Heading + Trust Indicators on Left, Sale Pill on Right */}
        <div className="sh-head-top">
          <div className="sh-head-left">
            <h1 className="sh-title">Find Your Vibe.</h1>
            <div className="trust-indicators-box sh-trust-row">
              <span className="trust-indicator-badge sh-trust-pill">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>
                <span className="trust-text-full">Free Delivery</span>
                <span className="trust-text-mob">Free Delivery</span>
              </span>
              <span className="trust-indicator-badge sh-trust-pill">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line></svg>
                <span className="trust-text-full">Cash on Delivery Available</span>
                <span className="trust-text-mob">COD Available</span>
              </span>
              <span className="trust-indicator-badge trust-indicator-delivery sh-trust-pill">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                <span className="trust-text-full">Delivered in 3–8 Business Days</span>
                <span className="trust-text-mob">3–8 Days Delivery</span>
              </span>
            </div>
          </div>
        </div>

        {/* Unified Toolbar: Search + Sort + Grid/List + Mobile Filters */}
        <div className="sh-toolbar">
          <div className="sh-search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value.slice(0, 50))}
              placeholder="Search mugs, bottles, designs..."
              aria-label="Search mugs, bottles, designs"
            />
            {searchQuery && (
              <button
                type="button"
                className="sh-search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                title="Clear search"
              >
                ✕
              </button>
            )}
          </div>

            <div className="shop-controls-row sh-controls">
              <button
                type="button"
                className="mob-filter-btn sh-filter-btn"
                onClick={() => setMobileDrawerOpen(true)}
                aria-label="Filters"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="4" y1="6" x2="20" y2="6" />
                  <line x1="7" y1="12" x2="17" y2="12" />
                  <line x1="10" y1="18" x2="14" y2="18" />
                </svg>
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <b className="sh-filter-count">{activeFilterCount}</b>
                )}
              </button>

              <div className="sh-sort-wrap" style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="sh-sort-btn"
                  onClick={() => setSortOpen(!sortOpen)}
                  aria-expanded={sortOpen}
                  aria-label="Sort By"
                >
                  <span>{sort ? sortOptions.find(s => s.value === sort)?.label : 'Sort By'}</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: sortOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }}>
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>

                {sortOpen && (
                  <>
                    <div style={{ position: 'fixed', inset: 0, zIndex: 90 }} onClick={() => setSortOpen(false)} />
                    <div className="sh-sort-dropdown">
                      <button
                        type="button"
                        className={`sh-sort-option ${!sort ? 'is-active' : ''}`}
                        onClick={() => {
                          setExitingSort(false);
                          setSort('');
                          setSortOpen(false);
                        }}
                      >
                        <span>Sort By (Default)</span>
                        {!sort && <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
                      </button>
                      {sortOptions.map(s => {
                        const isSelected = sort === s.value;
                        return (
                          <button
                            key={s.value}
                            type="button"
                            className={`sh-sort-option ${isSelected ? 'is-active' : ''}`}
                            onClick={() => {
                              setExitingSort(false);
                              setSort(s.value);
                              setSortOpen(false);
                            }}
                          >
                            <span>{s.label}</span>
                            {isSelected && <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>

              <div className="view-toggle sh-view-toggle" role="group" aria-label="View mode">
                <button
                  type="button"
                  className={viewMode === 'grid' ? 'is-on' : ''}
                  onClick={() => setViewMode('grid')}
                  title="Grid View"
                  aria-pressed={viewMode === 'grid'}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="3" width="7" height="7" rx="1" />
                    <rect x="14" y="3" width="7" height="7" rx="1" />
                    <rect x="3" y="14" width="7" height="7" rx="1" />
                    <rect x="14" y="14" width="7" height="7" rx="1" />
                  </svg>
                  <span>Grid</span>
                </button>
                <button
                  type="button"
                  className={viewMode === 'list' ? 'is-on' : ''}
                  onClick={() => setViewMode('list')}
                  title="List View"
                  aria-pressed={viewMode === 'list'}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="8" y1="6" x2="21" y2="6" />
                    <line x1="8" y1="12" x2="21" y2="12" />
                    <line x1="8" y1="18" x2="21" y2="18" />
                    <circle cx="4" cy="6" r="1" fill="currentColor" />
                    <circle cx="4" cy="12" r="1" fill="currentColor" />
                    <circle cx="4" cy="18" r="1" fill="currentColor" />
                  </svg>
                  <span>List</span>
                </button>
              </div>
          </div>
        </div>
      </div>

      {/* Mobile Backdrop Overlay for Filter Drawer */}
      {mobileDrawerOpen && (
        <div
          className="sh-backdrop"
          onClick={() => setMobileDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="shop-layout sh-layout">

        {/* Left Editorial Filter Sidebar (Desktop sticky, Mobile slide-over drawer) */}
        <aside className={`filter-sidebar sh-sidebar ${mobileDrawerOpen ? 'open' : ''}`} aria-label="Filter products">

            <div className="sh-sidebar-head">
              <h3 className="sh-sidebar-title">FILTER PRODUCTS</h3>
              <div className="sh-sidebar-head-actions">
                {activeFilterCount > 0 && (
                  <button type="button" className="sh-clear-link" onClick={clearFilters}>
                    Reset filters
                    </button>
                  )}
                  <button
                    type="button"
                    className="sh-drawer-close"
                    onClick={() => setMobileDrawerOpen(false)}
                    aria-label="Close filters"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Explore Niche */}
              <div className="sh-filter-group">
                <h4 className="sh-filter-heading">Explore Niche</h4>
                <div className="sh-filter-list">
                  {niches.map(n => {
                    const isChecked = selectedNiches.includes(n.value) && !exitingNiches.includes(n.value);
                    return (
                      <button
                        type="button"
                        key={n.value}
                        className={`sh-filter-opt ${isChecked ? 'is-on' : ''}`}
                        onClick={() => toggleNiche(n.value)}
                        aria-pressed={isChecked}
                      >
                        <span className="filter-item-box sh-check" aria-hidden="true">
                          {isChecked && (
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                        </span>
                        <span>{n.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Product Type */}
              <div className="sh-filter-group">
                <h4 className="sh-filter-heading">Product Type</h4>
                <div className="sh-filter-list">
                  {productTypes.map(t => {
                    const isChecked = selectedTypes.includes(t.value) && !exitingTypes.includes(t.value);
                    return (
                      <button
                        type="button"
                        key={t.value}
                        className={`sh-filter-opt ${isChecked ? 'is-on' : ''}`}
                        onClick={() => toggleType(t.value)}
                        aria-pressed={isChecked}
                      >
                        <span className="filter-item-box sh-check" aria-hidden="true">
                          {isChecked && (
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                        </span>
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {mobileDrawerOpen && (
                <div className="sh-drawer-foot">
                  <button
                    type="button"
                    className="sh-drawer-apply"
                    onClick={() => setMobileDrawerOpen(false)}
                  >
                    Show {list.length} {list.length === 1 ? 'Product' : 'Products'}
                  </button>
                </div>
              )}

        </aside>

        {/* Right Main Content */}
        <main className="sh-main">
          {/* Active Animated Chips Bar */}
          {(selectedNiches.length > 0 || selectedTypes.length > 0 || Boolean(sort) || exitingNiches.length > 0 || exitingTypes.length > 0 || exitingSort) && (
            <div className="sh-chips-bar">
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
          )}


          {loading ? (
            <div className="grid sh-grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="sh-skel-card">
                  <div className="shimmer-box" style={{ aspectRatio: '1 / 1', borderRadius: 14 }} />
                  <div className="shimmer-box" style={{ height: 14, width: '85%', borderRadius: 6, marginTop: 12 }} />
                  <div className="shimmer-box" style={{ height: 14, width: '55%', borderRadius: 6, marginTop: 8 }} />
                  <div className="shimmer-box" style={{ height: 38, borderRadius: 999, marginTop: 12 }} />
                </div>
              ))}
            </div>
          ) : paginatedList.length ? (
            viewMode === 'grid' ? (
              <div key={`grid-mode-p${page}`} className="grid shop-product-grid shop-view-container sh-grid">
                {paginatedList.map((p, idx) => <ProductCard key={p.id || p.slug} p={p} priority={idx < 8}/>)}
              </div>
            ) : (
              <div key={`list-mode-p${page}`} className="shop-view-container sh-list">
                {paginatedList.map((p, idx) => {
                  const title = p.name || p.title || 'Mug';
                  const originalPrice = p.original_price || p.price || 0;
                  const printedPrice = originalPrice + discountSum;
                  const hasDiscount = printedPrice > originalPrice && printedPrice > 0;
                  const discountPct = hasDiscount ? Math.round(((printedPrice - originalPrice) / printedPrice) * 100) : 0;
                  return (
                    <div key={p.id || p.slug} className="shop-list-item sh-list-item" style={{animationDelay: `${idx * 0.04}s`}}>
                      <Link href={`/product/${p.slug || '#'}`} className="sh-list-img">
                        <Img src={p.cover_img} alt={title} />
                        {hasDiscount && <span className="sh-list-badge">-{discountPct}%</span>}
                      </Link>
                      <div className="sh-list-info">
                        {p.niche && <small className="sh-list-kicker">{p.niche}</small>}
                        <Link href={`/product/${p.slug || '#'}`} className="sh-list-title">{title}</Link>
                        {p.description && <p className="sh-list-desc">{p.description}</p>}
                      </div>
                      <div className="sh-list-actions">
                        <div className="sh-list-price-row">
                          <span className="sh-list-price">{inr(originalPrice)}</span>
                          {hasDiscount && <s className="sh-list-mrp">{inr(printedPrice)}</s>}
                          {hasDiscount && <span className="sh-list-save">Save {inr(printedPrice - originalPrice)}</span>}
                        </div>
                        <Link href={`/product/${p.slug || '#'}`} className="sh-list-btn">View details</Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            <div className="sh-empty">
              <h3>
                {Boolean(searchQuery.trim()) && (activeNiches.length > 0 || activeTypes.length > 0)
                  ? 'No products found'
                  : Boolean(searchQuery.trim())
                  ? 'No search results found'
                  : 'No products match your filter'}
              </h3>
              <p>
                {Boolean(searchQuery.trim()) && (activeNiches.length > 0 || activeTypes.length > 0)
                  ? <>No products match your search for <span style={{fontWeight: 700, color: '#141A22'}}>"{searchQuery.trim()}"</span> and active filters.</>
                  : Boolean(searchQuery.trim())
                  ? <>No products match your search for <span style={{fontWeight: 700, color: '#141A22'}}>"{searchQuery.trim()}"</span>. Try checking your spelling or trying a different search.</>
                  : 'Try clearing your active filters to explore more designs.'}
              </p>
              <button
                type="button"
                className="sh-empty-btn"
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
            <div className="sh-pagination">
              <button
                type="button"
                onClick={() => {
                  if (page > 1) {
                    setPage(p => p - 1);
                    window.scrollTo({ top: 120, behavior: 'smooth' });
                  }
                }}
                disabled={page === 1}
                className={`sh-page-btn ${page !== 1 ? 'page-nav-btn' : 'is-disabled'}`}
              >
                Prev
              </button>

              {getPaginationRange(page, totalPages).map((item, idx) => {
                if (item === '...') {
                  return (
                    <span key={`dots-${idx}`} className="sh-page-dots">
                      ...
                    </span>
                  );
                }

                const isCurrent = page === item;
                return (
                  <button
                    type="button"
                    key={`page-${item}`}
                    onClick={() => {
                      setPage(item);
                      window.scrollTo({ top: 120, behavior: 'smooth' });
                    }}
                    className={`sh-page-num ${isCurrent ? 'is-current' : 'page-num-btn'}`}
                  >
                    {item}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  if (page < totalPages) {
                    setPage(p => p + 1);
                    window.scrollTo({ top: 120, behavior: 'smooth' });
                  }
                }}
                disabled={page === totalPages}
                className={`sh-page-btn ${page !== totalPages ? 'page-nav-btn' : 'is-disabled'}`}
              >
                Next
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Scoped Option A Styles & Animations */}
      <style dangerouslySetInnerHTML={{ __html: `
        .sh-page {
          --sh-bg: #F6F6F3;
          --sh-surface: #EFEFEA;
          --sh-ink: #141A22;
          --sh-mute: #5E6673;
          --sh-line: #E0E0D9;
          --sh-accent: #243C8F;
          --sh-accent-dark: #1B2E70;
          padding: 28px var(--page-gutter, 48px) 64px !important;
          max-width: var(--page-width, 1400px);
          color: var(--sh-ink);
        }

        /* Header */
        .sh-head {
          margin-bottom: 24px;
          padding-bottom: 20px;
          border-bottom: 1px solid var(--sh-line);
        }
        .sh-head-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 16px 24px;
          flex-wrap: wrap;
          margin-bottom: 18px;
        }
        .sh-head-left {
          min-width: 0;
        }
        .sh-title {
          font-size: clamp(1.85rem, 4vw, 2.55rem);
          font-weight: 800;
          letter-spacing: -0.03em;
          line-height: 1.05;
          color: var(--sh-ink);
          margin: 0 0 12px;
        }
        .sh-trust-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
        }
        .sh-trust-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #fff;
          color: var(--sh-ink);
          border: 1px solid var(--sh-line);
          padding: 5px 11px;
          border-radius: 999px;
          font-size: 0.76rem;
          font-weight: 600;
          line-height: 1.2;
        }
        .sh-trust-pill svg {
          color: var(--sh-accent);
          flex-shrink: 0;
        }
        .trust-text-mob { display: none; }
        .sh-share-tag {
          color: var(--sh-accent);
          font-size: 0.76rem;
          font-weight: 800;
          margin: 8px 0 0;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }

        /* Sleek Option A Sale Pill */
        .sh-sale-pill {
          background: var(--sh-ink);
          color: #fff;
          border-radius: 999px;
          height: 40px;
          padding: 0 14px 0 12px;
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-size: 0.76rem;
          font-weight: 700;
          box-sizing: border-box;
          flex-shrink: 0;
          max-width: 100%;
        }
        .sh-sale-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #93C5FD;
          flex-shrink: 0;
        }
        .sale-banner-title {
          letter-spacing: 0.02em;
          white-space: nowrap;
        }
        .sale-banner-right {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }
        .sale-countdown-pill {
          display: inline-flex;
          align-items: center;
          background: rgba(255, 255, 255, 0.12);
          border: 1px solid rgba(255, 255, 255, 0.16);
          color: #fff;
          padding: 3px 9px;
          border-radius: 999px;
          font-size: 0.72rem;
          font-weight: 800;
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
          line-height: 1.25;
        }
        .sale-banner-dot {
          opacity: 0.35;
        }
        .sale-banner-link {
          color: #BFDBFE;
          text-decoration: none;
          border-bottom: 1px solid rgba(191, 219, 254, 0.45);
          font-weight: 700;
          white-space: nowrap;
          line-height: 1.15;
          transition: color 0.18s ease, border-color 0.18s ease;
        }
        .sale-banner-link:hover {
          color: #fff;
          border-color: #fff;
        }

        /* Unified Toolbar */
        .sh-toolbar {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }
        .sh-search {
          flex: 1 1 280px;
          min-width: 0;
          height: 44px;
          display: flex;
          align-items: center;
          gap: 10px;
          background: #fff;
          border: 1px solid var(--sh-line);
          border-radius: 10px;
          padding: 0 14px;
          color: var(--sh-mute);
          transition: border-color 0.18s ease, box-shadow 0.18s ease;
        }
        .sh-search:focus-within {
          border-color: var(--sh-accent);
          box-shadow: 0 0 0 3px rgba(36, 60, 143, 0.1);
          color: var(--sh-accent);
        }
        .sh-search input {
          border: 0 !important;
          outline: 0 !important;
          box-shadow: none !important;
          background: transparent !important;
          padding: 0 !important;
          font-size: 0.9rem;
          font-weight: 500;
          color: var(--sh-ink);
          width: 100%;
          min-width: 0;
        }
        .sh-search input::placeholder {
          color: #8A919C;
        }
        .sh-search-clear {
          border: 0;
          background: var(--sh-surface);
          color: var(--sh-ink);
          width: 24px;
          height: 24px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          font-size: 0.72rem;
          font-weight: 800;
          cursor: pointer;
          flex-shrink: 0;
        }
        .sh-search-clear:hover {
          background: var(--sh-ink);
          color: #fff;
        }

        .sh-controls {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }

        .sh-sort-wrap {
          display: flex;
          align-items: center;
          position: relative;
        }
        .sh-sort-btn {
          height: 44px;
          display: inline-flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          min-width: 160px;
          padding: 0 14px;
          border: 1px solid var(--sh-line);
          border-radius: 10px;
          background-color: #fff;
          color: var(--sh-ink);
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          transition: border-color 0.18s ease, box-shadow 0.18s ease;
        }
        .sh-sort-btn:hover {
          border-color: rgba(36, 60, 143, 0.4);
        }
        .sh-sort-btn:focus {
          border-color: var(--sh-accent);
          box-shadow: 0 0 0 3px rgba(36, 60, 143, 0.1);
          outline: none;
        }
        .sh-sort-dropdown {
          position: absolute;
          top: calc(100% + 6px);
          right: 0;
          min-width: 200px;
          background: #fff;
          border: 1px solid var(--sh-line);
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.1);
          padding: 6px;
          z-index: 95;
          animation: shDropdownIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .sh-sort-option {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 14px;
          border: 0;
          border-radius: 8px;
          background: transparent;
          color: var(--sh-ink);
          font-size: 0.85rem;
          font-weight: 600;
          text-align: left;
          cursor: pointer;
          transition: background 0.15s ease, color 0.15s ease;
        }
        .sh-sort-option:hover {
          background: rgba(36, 60, 143, 0.06);
          color: var(--sh-accent);
        }
        .sh-sort-option.is-active {
          background: rgba(36, 60, 143, 0.08);
          color: var(--sh-accent);
        }
        @keyframes shDropdownIn {
          from { opacity: 0; transform: translateY(-6px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .sh-view-toggle {
          height: 44px;
          display: inline-flex;
          align-items: center;
          background: #fff;
          border: 1px solid var(--sh-line);
          border-radius: 10px;
          padding: 3px;
          gap: 2px;
          box-sizing: border-box;
        }
        .sh-view-toggle button {
          height: 100%;
          padding: 0 13px;
          border: 0;
          border-radius: 7px;
          background: transparent;
          color: var(--sh-mute);
          font-family: inherit;
          font-size: 0.84rem;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.18s ease, color 0.18s ease;
        }
        .sh-view-toggle button:hover:not(.is-on) {
          color: var(--sh-ink);
          background: var(--sh-bg);
        }
        .sh-view-toggle button.is-on {
          background: var(--sh-ink);
          color: #fff;
        }

        .sh-filter-btn {
          display: none;
          align-items: center;
          justify-content: center;
          gap: 7px;
          height: 44px;
          padding: 0 14px;
          border-radius: 10px;
          border: 1px solid var(--sh-line);
          background: #fff;
          color: var(--sh-ink);
          font-family: inherit;
          font-size: 0.85rem;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .sh-filter-count {
          display: inline-grid;
          place-items: center;
          min-width: 18px;
          height: 18px;
          padding: 0 5px;
          border-radius: 999px;
          background: var(--sh-accent);
          color: #fff;
          font-size: 0.68rem;
          font-weight: 800;
          line-height: 1;
        }

        /* Layout & Open Editorial Sidebar */
        .sh-layout {
          display: grid;
          grid-template-columns: 232px minmax(0, 1fr);
          gap: 36px;
          align-items: start;
        }
        .sh-sidebar {
          position: sticky;
          top: calc(var(--hdr-h, 94px) + 20px);
          background: transparent !important;
          border: 0 !important;
          border-radius: 0 !important;
          padding: 0 12px 24px 0 !important;
        }
        .sh-sidebar-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding-bottom: 14px;
          margin-bottom: 18px;
          border-bottom: 1px solid var(--sh-ink);
        }
        .sh-sidebar-title {
          margin: 0;
          font-size: 0.78rem;
          font-weight: 800;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--sh-ink);
        }
        .sh-sidebar-head-actions {
          display: inline-flex;
          align-items: center;
          gap: 10px;
        }
        .sh-clear-link {
          border: 0;
          background: transparent;
          padding: 0;
          font-family: inherit;
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--sh-accent);
          cursor: pointer;
          text-decoration: underline;
          text-underline-offset: 2px;
        }
        .sh-drawer-close {
          display: none;
          border: 1px solid var(--sh-line);
          background: #fff;
          color: var(--sh-ink);
          width: 34px;
          height: 34px;
          border-radius: 50%;
          place-items: center;
          cursor: pointer;
        }
        .sh-filter-group {
          padding-bottom: 18px;
          margin-bottom: 18px;
          border-bottom: 1px solid var(--sh-line);
        }
        .sh-filter-group.is-last {
          border-bottom: 0;
          margin-bottom: 0;
        }
        .sh-filter-heading {
          font-size: 0.84rem;
          font-weight: 800;
          color: var(--sh-ink);
          margin: 0 0 11px;
          letter-spacing: -0.01em;
        }
        .sh-filter-list {
          display: grid;
          gap: 4px;
        }
        .sh-filter-opt {
          width: 100%;
          border: 0;
          background: transparent;
          padding: 7px 8px;
          margin: 0 -8px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 10px;
          text-align: left;
          font-family: inherit;
          font-size: 0.86rem;
          font-weight: 500;
          color: var(--sh-mute);
          cursor: pointer;
          transition: background 0.16s ease, color 0.16s ease;
        }
        .sh-filter-opt:hover {
          background: rgba(20, 26, 34, 0.045);
          color: var(--sh-ink);
        }
        .sh-filter-opt.is-on {
          color: var(--sh-ink);
          font-weight: 700;
        }
        .sh-check {
          width: 18px;
          height: 18px;
          border-radius: 5px;
          border: 1.5px solid #C6C8C0;
          background: #fff;
          color: #fff;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }
        .sh-filter-opt.is-on .sh-check {
          border-color: var(--sh-accent);
          background: var(--sh-accent);
        }
        .sh-radio {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          border: 1.5px solid #C6C8C0;
          background: #fff;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }
        .sh-filter-opt.is-on .sh-radio {
          border-color: var(--sh-accent);
        }
        .sh-radio-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--sh-accent);
        }
        .sh-drawer-foot {
          display: none;
        }
        .sh-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(20, 26, 34, 0.45);
          backdrop-filter: blur(4px);
          z-index: 10000;
        }

        /* Active Chips */
        .sh-chips-bar {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          align-items: center;
          margin-bottom: 18px;
          min-height: 30px;
        }
        .sh-active-chip {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 10px 6px 12px;
          border-radius: 999px;
          background: #fff;
          border: 1px solid rgba(36, 60, 143, 0.25);
          color: var(--sh-ink);
          font-size: 0.78rem;
          font-weight: 700;
          user-select: none;
        }
        .sh-active-chip-x {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          border: 0;
          background: rgba(20, 26, 34, 0.08);
          color: var(--sh-ink);
          display: grid;
          place-items: center;
          cursor: pointer;
          padding: 0;
          transition: background 0.16s ease, color 0.16s ease;
        }
        .sh-active-chip-x:hover {
          background: var(--sh-accent);
          color: #fff;
        }

        /* Main Grid */
        .sh-main {
          min-width: 0;
        }
        .sh-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
          gap: 28px 18px !important;
          align-items: stretch;
        }
        .sh-skel-card {
          min-width: 0;
        }

        /* List View */
        .sh-list {
          display: grid;
          gap: 14px;
        }
        .sh-list-item {
          display: grid;
          grid-template-columns: 112px minmax(0, 1fr) auto;
          gap: 20px;
          align-items: center;
          background: #fff;
          border: 1px solid var(--sh-line);
          border-radius: 14px;
          padding: 14px;
        }
        .sh-list-img {
          position: relative;
          display: block;
          aspect-ratio: 1 / 1;
          border-radius: 10px;
          overflow: hidden;
          background: var(--sh-surface);
          border: 1px solid rgba(20, 26, 34, 0.06);
        }
        .sh-list-img img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .sh-list-badge {
          position: absolute;
          top: 7px;
          left: 7px;
          background: var(--sh-ink);
          color: #fff;
          font-size: 0.64rem;
          font-weight: 800;
          padding: 3px 6px;
          border-radius: 5px;
          line-height: 1;
        }
        .sh-list-info {
          min-width: 0;
        }
        .sh-list-kicker {
          display: block;
          font-size: 0.68rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--sh-accent);
          margin-bottom: 4px;
        }
        .sh-list-title {
          display: block;
          font-size: 1.02rem;
          font-weight: 700;
          color: var(--sh-ink);
          margin-bottom: 6px;
          line-height: 1.3;
          transition: color 0.16s ease;
        }
        .sh-list-title:hover {
          color: var(--sh-accent);
        }
        .sh-list-desc {
          margin: 0;
          font-size: 0.86rem;
          color: var(--sh-mute);
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          line-height: 1.5;
        }
        .sh-list-actions {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 10px;
          flex-shrink: 0;
        }
        .sh-list-price-row {
          display: flex;
          align-items: baseline;
          gap: 7px;
          flex-wrap: wrap;
          justify-content: flex-end;
        }
        .sh-list-price {
          font-size: 1.15rem;
          font-weight: 800;
          color: var(--sh-ink);
        }
        .sh-list-mrp {
          font-size: 0.82rem;
          color: #7B8390;
        }
        .sh-list-save {
          font-size: 0.72rem;
          font-weight: 700;
          color: var(--sh-accent);
        }
        .sh-list-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: var(--sh-accent);
          color: #fff;
          padding: 9px 18px;
          border-radius: 999px;
          font-size: 0.84rem;
          font-weight: 700;
          text-decoration: none;
          white-space: nowrap;
          transition: background 0.18s ease;
        }
        .sh-list-btn:hover {
          background: var(--sh-accent-dark);
        }

        /* Empty State */
        .sh-empty {
          padding: 56px 24px;
          text-align: center;
          background: #fff;
          border: 1px solid var(--sh-line);
          border-radius: 16px;
        }
        .sh-empty h3 {
          font-size: 1.18rem;
          font-weight: 800;
          margin: 0 0 8px;
          color: var(--sh-ink);
        }
        .sh-empty p {
          color: var(--sh-mute);
          margin: 0 auto 20px;
          font-size: 0.9rem;
          max-width: 44ch;
        }
        .sh-empty-btn {
          border: 0;
          background: var(--sh-accent);
          color: #fff;
          padding: 11px 22px;
          border-radius: 999px;
          font-family: inherit;
          font-size: 0.88rem;
          font-weight: 700;
          cursor: pointer;
          transition: background 0.18s ease;
        }
        .sh-empty-btn:hover {
          background: var(--sh-accent-dark);
        }

        /* Pagination */
        .sh-pagination {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 6px;
          margin-top: 40px;
          margin-bottom: 12px;
          flex-wrap: wrap;
        }
        .sh-page-btn {
          height: 38px;
          padding: 0 16px;
          border-radius: 9px;
          border: 1px solid var(--sh-line);
          background: #fff;
          color: var(--sh-ink);
          font-family: inherit;
          font-size: 0.85rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.18s ease;
        }
        .sh-page-btn.is-disabled {
          background: var(--sh-surface);
          color: #9CA3AF;
          cursor: not-allowed;
        }
        .sh-page-num {
          min-width: 38px;
          height: 38px;
          padding: 0 10px;
          border-radius: 9px;
          border: 1px solid var(--sh-line);
          background: #fff;
          color: var(--sh-ink);
          font-family: inherit;
          font-size: 0.85rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.18s ease;
        }
        .sh-page-num.is-current {
          background: var(--sh-accent);
          border-color: var(--sh-accent);
          color: #fff;
        }
        .sh-page-dots {
          padding: 0 6px;
          color: var(--sh-mute);
          font-weight: 700;
          user-select: none;
        }

        /* Animations */
        @keyframes chipFlyIn {
          0% { opacity: 0; transform: translate(-24px, 16px) scale(0.8); }
          100% { opacity: 1; transform: translate(0, 0) scale(1); }
        }
        @keyframes chipFlyOut {
          0% { opacity: 1; transform: scale(1); }
          100% { opacity: 0; transform: scale(0.8); }
        }
        .chip-fly-in { animation: chipFlyIn 0.25s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .chip-fly-out { animation: chipFlyOut 0.22s ease forwards; }

        @keyframes shopViewFade {
          0% { opacity: 0; transform: translateY(8px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .shop-view-container { animation: shopViewFade 0.28s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .shop-list-item {
          animation: shopViewFade 0.28s cubic-bezier(0.22, 1, 0.36, 1) both;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .shop-list-item:hover {
          border-color: rgba(36, 60, 143, 0.28);
          box-shadow: 0 12px 28px -20px rgba(20, 26, 34, 0.32);
        }
        .page-num-btn:hover,
        .page-nav-btn:hover {
          border-color: var(--sh-accent) !important;
          color: var(--sh-accent) !important;
        }
        .filter-item-box {
          transition: background 0.16s ease, border-color 0.16s ease, transform 0.14s ease !important;
        }
        .sh-filter-opt:active .filter-item-box {
          transform: scale(0.9);
        }

        @keyframes shimmerAnim {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .shimmer-box {
          background: linear-gradient(90deg, #eaeae4 25%, #deded7 37%, #eaeae4 63%);
          background-size: 200% 100%;
          animation: shimmerAnim 1.4s infinite ease-in-out;
        }

        .shimmer-mobile { display: none !important; }
        .shimmer-desktop { display: grid !important; }

        .sh-loading :is(.sh-title, .sh-trust-pill, .sh-search, .sh-filter-btn,
          .sh-sort-btn, .sh-view-toggle, .sh-sidebar-title, .sh-filter-heading,
          .sh-filter-opt) {
          background: linear-gradient(90deg, #eaeae4 25%, #deded7 37%, #eaeae4 63%) !important;
          background-size: 200% 100% !important;
          animation: shimmerAnim 1.4s infinite ease-in-out !important;
          border-color: transparent !important;
          color: transparent !important;
          border-radius: 8px;
          pointer-events: none;
        }
        .sh-loading :is(.sh-title, .sh-trust-pill, .sh-search, .sh-filter-btn,
          .sh-sort-btn, .sh-view-toggle, .sh-sidebar-title, .sh-filter-heading,
          .sh-filter-opt) * {
          visibility: hidden;
        }
        .sh-loading .sh-title {
          width: fit-content;
        }
        .sh-loading .sh-sidebar-head {
          position: relative;
          border-bottom-color: transparent;
        }
        .sh-loading .sh-sidebar-head::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          bottom: -1px;
          height: 2px;
          background: linear-gradient(90deg, #eaeae4 25%, #deded7 37%, #eaeae4 63%);
          background-size: 200% 100%;
          animation: shimmerAnim 1.4s infinite ease-in-out;
        }

        /* Medium desktop */
        @media (max-width: 1180px) {
          .sh-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
          }
        }

        /* Tablet & Mobile: Drawer Filters + 2-Column Grid */
        @media (max-width: 900px) {
          .sh-page {
            padding: 20px var(--page-gutter, 20px) 48px !important;
          }
          .sh-layout {
            grid-template-columns: 1fr !important;
            gap: 20px;
          }
          .sh-filter-btn {
            display: inline-flex !important;
          }
          .sh-sidebar {
            position: fixed !important;
            top: 0 !important;
            left: -100% !important;
            bottom: 0 !important;
            width: min(330px, 88vw) !important;
            height: 100dvh !important;
            max-height: 100dvh !important;
            z-index: 10001 !important;
            background: #fff !important;
            padding: 20px 20px 96px !important;
            box-shadow: 16px 0 44px rgba(20, 26, 34, 0.22) !important;
            transition: left 0.28s cubic-bezier(0.22, 1, 0.36, 1) !important;
            overflow-y: auto !important;
          }
          .sh-sidebar.open {
            left: 0 !important;
          }
          .sh-drawer-close {
            display: grid !important;
          }
          .sh-drawer-foot {
            display: block !important;
            position: fixed;
            left: 0;
            bottom: 0;
            width: min(330px, 88vw);
            padding: 12px 20px calc(12px + env(safe-area-inset-bottom, 0px));
            background: #fff;
            border-top: 1px solid var(--sh-line);
            transform: translateX(-100%);
            transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
            z-index: 10002;
          }
          .sh-sidebar.open .sh-drawer-foot {
            transform: translateX(0);
          }
          .sh-drawer-apply {
            width: 100%;
            height: 44px;
            border: 0;
            border-radius: 999px;
            background: var(--sh-accent);
            color: #fff;
            font-family: inherit;
            font-size: 0.9rem;
            font-weight: 700;
            cursor: pointer;
          }
          .sh-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 22px 14px !important;
          }
        }

        /* Mobile */
        @media (max-width: 768px) {
          .shimmer-desktop { display: none !important; }
          .shimmer-mobile { display: grid !important; }
          .sh-head {
            margin-bottom: 18px;
            padding-bottom: 16px;
          }
          .sh-head-top {
            flex-direction: column;
            align-items: stretch;
            gap: 12px;
            margin-bottom: 14px;
          }
          .sh-sale-pill {
            width: 100%;
            justify-content: space-between;
            border-radius: 10px;
            height: 40px;
            padding: 0 12px;
            font-size: 0.72rem;
          }
          .sale-banner-title {
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .sh-trust-row {
            display: flex !important;
            flex-wrap: wrap;
            gap: 6px;
          }
          .trust-text-full { display: none !important; }
          .trust-text-mob { display: inline !important; }
          .sh-trust-pill {
            display: inline-flex !important;
            width: auto !important;
            padding: 5px 10px;
            font-size: 0.72rem;
            border-radius: 999px;
          }
          .sh-toolbar {
            flex-direction: column;
            align-items: stretch;
            gap: 8px;
          }
          .sh-search {
            flex: none;
            width: 100%;
            height: 42px;
          }
          .sh-controls {
            width: 100%;
            display: grid;
            grid-template-columns: auto minmax(0, 1fr) auto;
            gap: 8px;
          }
          .sh-filter-btn {
            height: 40px;
            padding: 0 12px;
            font-size: 0.8rem;
          }
          .sh-sort-btn {
            width: 100% !important;
            min-width: 0;
            height: 40px;
            font-size: 0.76rem !important;
            padding: 0 8px !important;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .sh-view-toggle {
            height: 40px;
          }
          .sh-view-toggle button {
            padding: 0 9px;
          }
          .sh-view-toggle button span {
            display: none;
          }
          .sh-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 20px 12px !important;
          }
          .sh-list-item {
            grid-template-columns: 84px minmax(0, 1fr);
            gap: 12px;
            padding: 12px;
          }
          .sh-list-actions {
            grid-column: 1 / -1;
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
            border-top: 1px solid var(--sh-line);
            padding-top: 10px;
            margin-top: 2px;
          }
          .sh-list-price-row {
            justify-content: flex-start;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .sh-page * {
            animation: none !important;
            transition: none !important;
          }
        }

        @media (min-width: 900px) {
          .sh-head-top .sh-head-left {
            display: flex;
            flex-direction: row;
            flex-wrap: wrap;
            align-items: flex-end;
            justify-content: space-between;
            gap: 12px 24px;
            width: 100%;
            margin-bottom: 20px;
          }

          .sh-head-left .sh-title {
            margin: 0;
            line-height: 1;
          }

          .sh-head-left .sh-trust-row {
            margin: 0;
            justify-content: flex-end;
          }
        }
      ` }} />
    </div>
  );
}
