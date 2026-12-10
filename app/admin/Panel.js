'use client';

import {useEffect, useState} from 'react';
import {createPortal} from 'react-dom';
import {inr} from '@/lib/format';

const api = (u, m = 'GET', b) =>
  fetch(u, {
    method: m,
    body: b && (b instanceof FormData ? b : JSON.stringify(b))
  }).then(r => r.json());

const urlEndpoint = 'https://ik.imagekit.io/bm2sipware';
const getImgUrl = (src) => {
  if (!src) return 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=100';
  if (src.includes('ik.imagekit.io')) return src;
  if (src.startsWith('/')) return `${urlEndpoint}${src}`;
  return `${urlEndpoint}/${src}`;
};

const PRODUCT_HIGHLIGHTS_MAP = {
  'White Ceramic Mug': 'Glossy Finish, Fade Proof Print, Ceramic Mug, Fully White, OEKO-TEX Certified, Premium Quality',
  'Black Ceramic Mug': 'Glossy Finish, Fade Proof Print, Ceramic Mug, Fully Black, OEKO-TEX Certified, Premium Quality',
  'White Enamel Mug': 'Silver Rim, Enamel Coated, Stainless Steel, Dishwasher Safe, OEKO-TEX Certified, Fade Proof Print',
  'Aluminium Sipper Bottle': 'Glossy Finish, Fade Proof Print, Aluminum Bottle, Clip Cap, OEKO-TEX Certified, Eco-Friendly',
  'Steel Bottle': 'Stainless Steel, Engraved, Leak Proof, BPA Free, Eco Friendly, 304 Grade Steel, Durable',
  'Stainless Steel Bottle': 'Stainless Steel, Engraved, Leak Proof, BPA Free, Eco Friendly, 304 Grade Steel, Durable'
};

function IconRefresh({size=14, color="currentColor"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{display: 'inline-block', verticalAlign: 'middle', marginRight: 4}}>
      <path d="M23 4v6h-6"></path>
      <path d="M1 20v-6h6"></path>
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
    </svg>
  );
}

function IconDownload({size=16, color="currentColor"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{display: 'inline-block', verticalAlign: 'middle', marginRight: 6}}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
      <polyline points="7 10 12 15 17 10"></polyline>
      <line x1="12" y1="15" x2="12" y2="3"></line>
    </svg>
  );
}

function IconArrowUpRight({size=14, color="currentColor"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{display: 'inline-block', verticalAlign: 'middle', marginLeft: 2}}>
      <line x1="7" y1="17" x2="17" y2="7"></line>
      <polyline points="7 7 17 7 17 17"></polyline>
    </svg>
  );
}

function IconZap({size=16, color="currentColor"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{display: 'inline-block', verticalAlign: 'middle', marginRight: 6}}>
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
    </svg>
  );
}

function IconSparkles({size=16, color="currentColor"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{display: 'inline-block', verticalAlign: 'middle', marginRight: 6}}>
      <path d="M12 3l1.91 5.8 5.8 1.91-5.8 1.91L12 18.42l-1.91-5.8-5.8-1.91 5.8-1.91L12 3z"></path>
    </svg>
  );
}

function IconFlame({size=16, color="currentColor"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{display: 'inline-block', verticalAlign: 'middle', marginRight: 6}}>
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.229 1.15-3.05a2.5 2.5 0 0 0 2.35 1.05z"></path>
    </svg>
  );
}

function IconTag({size=16, color="currentColor"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{display: 'inline-block', verticalAlign: 'middle', marginRight: 6}}>
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
      <line x1="7" y1="7" x2="7.01" y2="7"></line>
    </svg>
  );
}

export default function Panel() {
  const [tab, setTab] = useState('overview');
  const [orders, setO] = useState([]);
  const [prods, setP] = useState([]);
  const [cps, setC] = useState([]);
  const [edit, setE] = useState(null);
  const [resendingId, setResendingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState('all'); // 'all' | 'cod' | 'online' | 'success' | 'failed'
  const [previewImg, setPreviewImg] = useState(null);
  const [couponType, setCouponType] = useState('percent');
  const [filterDropdownOpen, setFilterDropdownOpen] = useState(false);
  const [formNiche, setFormNiche] = useState('Roots');
  const [formProductType, setFormProductType] = useState('White Ceramic Mug');
  const [nicheDropdownOpen, setNicheDropdownOpen] = useState(false);
  const [productTypeDropdownOpen, setProductTypeDropdownOpen] = useState(false);
  const [formHighlights, setFormHighlights] = useState([]);
  const [saving, setSaving] = useState(false);
  const [editingGlobal, setEditingGlobal] = useState(false);
  const [queries, setQueries] = useState([]);
  const [customOrders, setCustomOrders] = useState([]);
  const [ratingReviews, setRatingReviews] = useState([]);
  const [productSearch, setProductSearch] = useState('');

  const [productPage, setProductPage] = useState(1);
  const PRODUCTS_PER_PAGE = 10;

  useEffect(() => {
    setProductPage(1);
  }, [productSearch]);
  const [globalConfig, setGlobalConfig] = useState({
    admin_pwd: '',
    sale_discount: 0,
    sale_title: '',
    bulk_discount: 0,
    cstm_print_fee: 0,
    gift_packing_charge: 0,
    active_count: 0
  });
  const [savedGlobalConfig, setSavedGlobalConfig] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [o, p, c, gc, q, co, rr] = await Promise.all([
        api('/api/admin/orders'),
        api('/api/admin/products'),
        api('/api/admin/coupons'),
        api('/api/admin/global-configs'),
        api('/api/queries'),
        api('/api/custom-orders'),
        api('/api/rating-reviews')
      ]);
      setO(o || []);
      setP(p || []);
      setC(c || []);
      setQueries(q || []);
      setCustomOrders(co || []);
      setRatingReviews(rr || []);
      if (gc && !gc.error) {
        setGlobalConfig(gc);
        setSavedGlobalConfig(gc);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!previewImg) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setPreviewImg(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [previewImg]);

  const paid = orders.filter(
    o => o.payment_status === 'paid' || (o.payment_mode === 'cod' && o.status === 'delivered')
  );
  const rev = paid.reduce((a, o) => a + o.total, 0);

  const successfulCount = orders.filter(o => o.qikink_status === 'sent').length;
  const codCount = orders.filter(o => o.payment_mode === 'cod').length;
  const onlineCount = orders.filter(o => o.payment_mode === 'online').length;
  const failedCount = orders.filter(o => o.qikink_status?.startsWith('failed')).length;

  const filteredOrders = orders.filter(o => {
    const matchesSearch = !search ||
      o.number?.toLowerCase().includes(search.toLowerCase()) ||
      o.name?.toLowerCase().includes(search.toLowerCase()) ||
      o.phone?.includes(search) ||
      o.email?.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;
    if (orderFilter === 'cod') return o.payment_mode === 'cod';
    if (orderFilter === 'online') return o.payment_mode === 'online';
    if (orderFilter === 'success') return o.qikink_status === 'sent';
    if (orderFilter === 'failed') return o.qikink_status?.startsWith('failed');
    return true;
  });

  const exportCSV = () => {
    const headers = ['Order Number', 'Date', 'Customer Name', 'Email', 'Phone', 'Total (INR)', 'Payment Mode', 'Payment Status', 'Fulfillment Status', 'Qikink Status'];
    const rows = orders.map(o => [
      o.number,
      new Date(o.created_at).toLocaleString(),
      `"${o.name}"`,
      o.email,
      o.phone,
      o.total,
      o.payment_mode,
      o.payment_status,
      o.status,
      `"${o.qikink_status || ''}"`
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], {type: 'text/csv'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orders_${Date.now()}.csv`;
    a.click();
  };

  const T = ({id, children}) => (
    <button className={'chip' + (tab === id ? ' on' : '')} onClick={() => {
      setTab(id);
      setE(null);
      if (savedGlobalConfig) setGlobalConfig(savedGlobalConfig);
      setEditingGlobal(false);
    }}>
      {children}
    </button>
  );

  async function save(e) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const r = await api('/api/admin/products', 'POST', new FormData(e.target));
      if (r.error) {
        alert(r.error);
      } else {
        setE(null);
        load();
      }
    } finally {
      setSaving(false);
    }
  }

  async function cp(e) {
    e.preventDefault();
    const data = {
      code: e.target.code.value,
      type: couponType,
      value: e.target.value.value,
      min_order: e.target.min_order.value
    };
    await api('/api/admin/coupons', 'POST', data);
    e.target.reset();
    setCouponType('percent');
    load();
  }

  return (
    <div className="wrap" style={{padding: '32px 16px'}}>
      <div className="row" style={{marginBottom: 24, gap: 16, flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
          <h1 style={{fontSize: 'clamp(1.8rem, 5vw, 2.4rem)'}}>Admin Dashboard</h1>
          <button
            className="btn ghost"
            onClick={load}
            disabled={loading}
            style={{padding: '6px 12px', fontSize: '0.85rem'}}
          >
            {loading ? 'Refreshing…' : <><IconRefresh /> Refresh</>}
          </button>
        </div>
        <div className="chips" style={{gap: 8, flexWrap: 'wrap'}}>
          <T id="overview">Overview</T>
          <T id="orders">Orders</T>
          <T id="products">Products</T>
          <T id="queries">Queries</T>
          <T id="globalConfigs">Global</T>
        </div>
      </div>

      {loading && tab === 'products' && (
        <div style={{height: 3, width: '100%', background: 'rgba(36,60,143,0.1)', borderRadius: 99, overflow: 'hidden', marginBottom: 20}}>
          <div style={{height: '100%', width: '40%', background: 'var(--blue)', borderRadius: 99, animation: 'loadingBar 1.2s infinite ease-in-out'}} />
        </div>
      )}

      {tab === 'overview' && (
        <div className="grid" style={{gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 16}}>
          {[
            { label: 'Total Orders', value: orders.length },
            { label: 'Prepaid Orders', value: onlineCount },
            { label: 'COD Orders', value: codCount },
            { label: 'Cancelled(RTO) Orders', value: orders.filter(o => o.status === 'cancelled' || o.status === 'rto').length },
            { label: 'Custom Orders', value: 0 },
            { label: 'Total Queries', value: 0 },
            { label: 'User Profiles', value: 0 },
            { label: 'Active Count', value: 0 },
            { label: 'Rating Reviews', value: 0 }
          ].map(card => (
            <div key={card.label} className="box" style={{padding: 20}}>
              <small style={{color: 'var(--mute)'}}>{card.label}</small>
              <h2 style={{fontSize: '1.5rem', marginTop: 4}}>{card.value}</h2>
            </div>
          ))}
        </div>
      )}

      {tab === 'orders' && (
        <>
          <div style={{marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center'}}>
            <input
              placeholder="Search orders by number, name, email, phone..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{flex: '1 1 240px', padding: '12px 16px', borderRadius: 12, border: '1px solid var(--line)', background: '#fff', fontSize: '0.95rem'}}
            />

            {/* Custom Modern Orders Filter Dropdown */}
            <div style={{position: 'relative', display: 'inline-block'}}>
              <button
                type="button"
                onClick={() => setFilterDropdownOpen(!filterDropdownOpen)}
                style={{
                  minWidth: 230,
                  padding: '12px 18px',
                  borderRadius: 12,
                  border: '1px solid var(--line)',
                  background: '#fff',
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  color: 'var(--ink)',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontWeight: 600
                }}
              >
                <span>
                  {orderFilter === 'all' && 'All Filters'}
                  {orderFilter === 'success' && 'Successful (Qikink Sent)'}
                  {orderFilter === 'online' && 'Online / Prepaid Orders'}
                  {orderFilter === 'cod' && 'COD Orders'}
                  {orderFilter === 'failed' && 'Qikink Failures'}
                </span>
                <span style={{fontSize: '0.8rem', color: 'var(--mute)', transform: filterDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s'}}>▾</span>
              </button>

              {filterDropdownOpen && (
                <>
                  <div
                    onClick={() => setFilterDropdownOpen(false)}
                    style={{position: 'fixed', inset: 0, zIndex: 90}}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 6px)',
                      left: 0,
                      minWidth: 260,
                      background: '#fff',
                      borderRadius: 14,
                      border: '1px solid var(--line)',
                      boxShadow: '0 12px 36px rgba(0,0,0,0.1)',
                      padding: 6,
                      zIndex: 95,
                      display: 'grid',
                      gap: 2
                    }}
                  >
                    {[
                      {id: 'all', label: 'All Filters'},
                      {id: 'success', label: 'Successful (Qikink Sent)'},
                      {id: 'online', label: 'Online / Prepaid Orders'},
                      {id: 'cod', label: 'COD Orders'},
                      {id: 'failed', label: 'Qikink Failures'}
                    ].map(opt => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setOrderFilter(opt.id);
                          setFilterDropdownOpen(false);
                        }}
                        style={{
                          padding: '10px 14px',
                          borderRadius: 10,
                          border: 0,
                          background: orderFilter === opt.id ? 'rgba(36,60,143,0.08)' : 'transparent',
                          color: orderFilter === opt.id ? 'var(--blue)' : 'var(--ink)',
                          fontWeight: orderFilter === opt.id ? 700 : 500,
                          fontSize: '0.9rem',
                          textAlign: 'left',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <button className="btn ghost" onClick={exportCSV} style={{padding: '12px 20px', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0}}>
              <IconDownload /> Export CSV
            </button>
          </div>

          <div style={{overflowX: 'auto', background: '#fff', borderRadius: 16, border: '1px solid var(--line)'}}>
            <table style={{minWidth: 640}}>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Qikink Status / Tracking</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map(o => (
                  <tr key={o.id}>
                    <td><b>{o.number}</b></td>
                    <td>
                      {o.name}
                      <br />
                      <small style={{color: 'var(--mute)'}}>{o.phone} · {o.email}</small>
                    </td>
                    <td>{inr(o.total)}</td>
                    <td>
                      {o.payment_mode} · {o.payment_status}
                    </td>
                    <td>
                      <span style={{color: o.qikink_status?.startsWith('failed') ? '#d93838' : '#2e7d32', fontWeight: o.qikink_status === 'sent' ? 600 : 400}}>
                        {o.qikink_status || '-'}
                      </span>
                      {o.tracking_url && (
                        <>
                          <br />
                          <a href={o.tracking_url} target="_blank" rel="noreferrer" style={{fontSize: '0.8rem', color: 'var(--blue)'}}>
                            Track Shipment <IconArrowUpRight size={10} />
                          </a>
                        </>
                      )}
                    </td>
                    <td>
                      <select
                        value={o.status}
                        onChange={async e => {
                          await api('/api/admin/orders', 'PATCH', {
                            id: o.id,
                            status: e.target.value
                          });
                          load();
                        }}
                        style={{padding: '6px 10px', fontSize: '0.85rem'}}
                      >
                        {['placed', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        className="link"
                        disabled={resendingId === o.id}
                        onClick={async () => {
                          setResendingId(o.id);
                          await api('/api/admin/orders', 'PATCH', {
                            id: o.id,
                            retryQikink: true
                          });
                          setResendingId(null);
                          load();
                        }}
                      >
                        {resendingId === o.id ? 'Resending…' : 'Resend Qikink'}
                      </button>
                      {o.payment_mode === 'cod' && o.payment_status !== 'paid' && (
                        <>
                          <br />
                          <button
                            className="link"
                            onClick={async () => {
                              await api('/api/admin/orders', 'PATCH', {
                                id: o.id,
                                cod_paid: true
                              });
                              load();
                            }}
                          >
                            Mark COD paid
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
                {!filteredOrders.length && (
                  <tr>
                    <td colSpan="7" style={{textAlign: 'center', padding: 24, color: 'var(--mute)'}}>
                      No orders found matching your filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'products' && (
        <>
          {!edit && (
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap'}}>
              <button className="btn" onClick={() => {
                setE({});
                setFormNiche('Roots');
                setFormProductType('White Ceramic Mug');
                setFormHighlights((PRODUCT_HIGHLIGHTS_MAP['White Ceramic Mug'] || '').split(',').map(s => s.trim()).filter(Boolean));
                window.scrollTo({top: 0, behavior: 'smooth'});
              }}>
                + Add New Product
              </button>
              <input
                type="search"
                value={productSearch}
                onChange={e => setProductSearch(e.target.value)}
                placeholder="Search by product title..."
                style={{padding: '10px 14px', borderRadius: 12, border: '1px solid var(--line)', fontSize: '0.92rem', minWidth: 240, background: '#fff'}}
              />
            </div>
          )}

          {edit && (
            <form className="box form" style={{margin: '20px 0', padding: 20}} onSubmit={save} encType="multipart/form-data">
              <input type="hidden" name="id" defaultValue={edit._id || edit.id || ''} />

              <input name="title" required placeholder="Product Title" defaultValue={edit.title || edit.name || ''} />

              <div className="f2" style={{alignItems: 'start'}}>
                <div>
                  <label style={{fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 4}}>Niche</label>
                  <input type="hidden" name="niche" value={formNiche} />
                  <div style={{position: 'relative'}}>
                    <button
                      type="button"
                      onClick={() => setNicheDropdownOpen(!nicheDropdownOpen)}
                      style={{
                        width: '100%',
                        padding: '12px 14px',
                        borderRadius: 12,
                        border: '1px solid var(--line)',
                        background: '#fff',
                        fontSize: '0.95rem',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        color: 'var(--ink)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontWeight: 600,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
                      }}
                    >
                      <span>{formNiche}</span>
                      <span style={{fontSize: '0.8rem', color: 'var(--mute)', transform: nicheDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s'}}>▾</span>
                    </button>

                    {nicheDropdownOpen && (
                      <>
                        <div onClick={() => setNicheDropdownOpen(false)} style={{position: 'fixed', inset: 0, zIndex: 90}} />
                        <div style={{position: 'absolute', top: 'calc(100% + 6px)', left: 0, width: '100%', background: '#fff', borderRadius: 14, border: '1px solid var(--line)', boxShadow: '0 12px 36px rgba(0,0,0,0.1)', padding: 6, zIndex: 95, display: 'grid', gap: 2}}>
                          {[
                            {id: 'Roots', label: 'Roots'},
                            {id: 'Wealth', label: 'Wealth'},
                            {id: 'Relationships', label: 'Relationships'},
                            {id: 'Technology', label: 'Technology'},
                            {id: 'Base Products', label: 'Base Products'}
                          ].map(opt => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                setFormNiche(opt.id);
                                setNicheDropdownOpen(false);
                              }}
                              style={{
                                padding: '10px 14px',
                                borderRadius: 10,
                                border: 0,
                                background: formNiche === opt.id ? 'rgba(36,60,143,0.08)' : 'transparent',
                                color: formNiche === opt.id ? 'var(--blue)' : 'var(--ink)',
                                fontWeight: formNiche === opt.id ? 700 : 500,
                                fontSize: '0.9rem',
                                textAlign: 'left',
                                cursor: 'pointer',
                                transition: 'all 0.15s ease'
                              }}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div>
                  <label style={{fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 4}}>Product Type (Auto-sets specs/highlights)</label>
                  <input type="hidden" name="product_type" value={formProductType} />
                  <div style={{position: 'relative'}}>
                    <button
                      type="button"
                      onClick={() => setProductTypeDropdownOpen(!productTypeDropdownOpen)}
                      style={{
                        width: '100%',
                        padding: '12px 14px',
                        borderRadius: 12,
                        border: '1px solid var(--line)',
                        background: '#fff',
                        fontSize: '0.95rem',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        color: 'var(--ink)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontWeight: 600,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
                      }}
                    >
                      <span>{formProductType}</span>
                      <span style={{fontSize: '0.8rem', color: 'var(--mute)', transform: productTypeDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s'}}>▾</span>
                    </button>

                    {productTypeDropdownOpen && (
                      <>
                        <div onClick={() => setProductTypeDropdownOpen(false)} style={{position: 'fixed', inset: 0, zIndex: 90}} />
                        <div style={{position: 'absolute', top: 'calc(100% + 6px)', left: 0, width: '100%', background: '#fff', borderRadius: 14, border: '1px solid var(--line)', boxShadow: '0 12px 36px rgba(0,0,0,0.1)', padding: 6, zIndex: 95, display: 'grid', gap: 2, maxHeight: 240, overflowY: 'auto'}}>
                          {[
                            'White Ceramic Mug',
                            'Black Ceramic Mug',
                            'White Enamel Mug',
                            'Stainless Steel Bottle',
                            'Aluminium Sipper Bottle'
                          ].map(pt => (
                            <button
                              key={pt}
                              type="button"
                              onClick={() => {
                                setFormProductType(pt);
                                const defaultStr = PRODUCT_HIGHLIGHTS_MAP[pt] || '';
                                setFormHighlights(defaultStr ? defaultStr.split(',').map(s => s.trim()).filter(Boolean) : []);
                                setProductTypeDropdownOpen(false);
                              }}
                              style={{
                                padding: '10px 14px',
                                borderRadius: 10,
                                border: 0,
                                background: formProductType === pt ? 'rgba(36,60,143,0.08)' : 'transparent',
                                color: formProductType === pt ? 'var(--blue)' : 'var(--ink)',
                                fontWeight: formProductType === pt ? 700 : 500,
                                fontSize: '0.9rem',
                                textAlign: 'left',
                                cursor: 'pointer',
                                transition: 'all 0.15s ease'
                              }}
                            >
                              {pt}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>


              <div className="f2">
                <input name="qikink_sku" required placeholder="Qikink SKU" defaultValue={edit.qikink_sku || ''} />
                <input name="printed_price" type="number" step="any" required placeholder="Printed Price ₹" defaultValue={edit.printed_price ?? ''} />
              </div>

              {/* Product Images & Upload Options */}
              <div style={{display: 'grid', gridTemplateColumns: '1fr', gap: 14, background: '#f9f9f8', padding: 16, borderRadius: 12, border: '1px solid var(--line)'}}>
                <div style={{fontWeight: 700, fontSize: '0.9rem'}}>1. Cover Image</div>
                {edit.cover_img && (
                  <div style={{display: 'flex', alignItems: 'center', gap: 10, background: '#fff', padding: '6px 10px', borderRadius: 8, border: '1px solid var(--line)', marginBottom: 4}}>
                    <img
                      src={getImgUrl(edit.cover_img)}
                      alt="Cover"
                      onClick={() => setPreviewImg(getImgUrl(edit.cover_img))}
                      title="Click to view full image preview"
                      style={{width: 40, height: 40, objectFit: 'cover', borderRadius: 6, cursor: 'pointer', transition: 'transform 0.2s'}}
                      onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.15)'}
                      onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                    />
                    <span style={{fontSize: '0.82rem', fontWeight: 600, color: 'var(--mute)'}}>Current Cover Image (Click to preview)</span>
                  </div>
                )}
                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, alignItems: 'center'}}>
                  <input name="cover_image_url" placeholder="Cover Image URL" defaultValue={edit.cover_img || edit.cover_image_url || ''} />
                  <input type="file" name="cover_image_file" accept="image/*" style={{width: '100%', padding: '12.5px 14px', border: '1px solid var(--line)', borderRadius: 12, background: '#fff', fontSize: '0.9rem', boxSizing: 'border-box', outline: 'none'}} />
                </div>

                <div style={{fontWeight: 700, fontSize: '0.9rem', marginTop: 4}}>2. Design Image</div>
                {edit.design_img && (
                  <div style={{display: 'flex', alignItems: 'center', gap: 10, background: '#fff', padding: '6px 10px', borderRadius: 8, border: '1px solid var(--line)', marginBottom: 4}}>
                    <img
                      src={getImgUrl(edit.design_img)}
                      alt="Design"
                      onClick={() => setPreviewImg(getImgUrl(edit.design_img))}
                      title="Click to view full image preview"
                      style={{width: 40, height: 40, objectFit: 'cover', borderRadius: 6, cursor: 'pointer', transition: 'transform 0.2s'}}
                      onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.15)'}
                      onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                    />
                    <span style={{fontSize: '0.82rem', fontWeight: 600, color: 'var(--mute)'}}>Current Design Image (Click to preview)</span>
                  </div>
                )}
                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, alignItems: 'center'}}>
                  <input name="design_url" placeholder="Design Image URL" defaultValue={edit.design_img || edit.design_url || ''} />
                  <input type="file" name="design_file" accept="image/*" style={{width: '100%', padding: '12.5px 14px', border: '1px solid var(--line)', borderRadius: 12, background: '#fff', fontSize: '0.9rem', boxSizing: 'border-box', outline: 'none'}} />
                </div>

                <div style={{fontWeight: 700, fontSize: '0.9rem', marginTop: 4}}>3. Dimensions Image</div>
                {(edit.dimensions_img || edit.dimensions_url) && (
                  <div style={{display: 'flex', alignItems: 'center', gap: 10, background: '#fff', padding: '6px 10px', borderRadius: 8, border: '1px solid var(--line)', marginBottom: 4}}>
                    <img
                      src={getImgUrl(edit.dimensions_img || edit.dimensions_url)}
                      alt="Dimensions"
                      onClick={() => setPreviewImg(getImgUrl(edit.dimensions_img || edit.dimensions_url))}
                      title="Click to view full image preview"
                      style={{width: 40, height: 40, objectFit: 'cover', borderRadius: 6, cursor: 'pointer', transition: 'transform 0.2s'}}
                      onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.15)'}
                      onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                    />
                    <span style={{fontSize: '0.82rem', fontWeight: 600, color: 'var(--mute)'}}>Current Dimensions Image (Click to preview)</span>
                  </div>
                )}
                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, alignItems: 'center'}}>
                  <input name="dimensions_url" placeholder="Dimensions Image URL" defaultValue={edit.dimensions_img || edit.dimensions_url || ''} />
                  <input type="file" name="dimensions_file" accept="image/*" style={{width: '100%', padding: '12.5px 14px', border: '1px solid var(--line)', borderRadius: 12, background: '#fff', fontSize: '0.9rem', boxSizing: 'border-box', outline: 'none'}} />
                </div>
              </div>

              {edit.images && edit.images.length > 0 && (
                <div>
                  <span style={{fontSize: '0.85rem', fontWeight: 600, color: 'var(--mute)'}}>Existing Product Images:</span>
                  <div style={{display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap'}}>
                    {edit.images.map((imgUrl, i) => (
                      <div key={i} style={{width: 64, height: 64, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--line)', background: '#f5f5f5'}}>
                        <img src={getImgUrl(imgUrl)} alt="" style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                      </div>
                    ))}
                  </div>
                </div>
              )}


              <div style={{display: 'flex', gap: 10, marginTop: 16}}>
                <button className="btn" disabled={saving} style={{padding: '10px 24px', opacity: saving ? 0.6 : 1}}>
                  {saving ? 'Saving Product...' : 'Save Product'}
                </button>
                <button type="button" className="btn ghost" disabled={saving} onClick={() => setE(null)} style={{padding: '10px 24px'}}>
                  Cancel
                </button>
              </div>
            </form>
          )}

          {!edit && (() => {
            const filteredProds = prods.filter(p => !productSearch.trim() || (p.title || p.name || '').toLowerCase().includes(productSearch.trim().toLowerCase()));
            const totalPages = Math.ceil(filteredProds.length / PRODUCTS_PER_PAGE) || 1;
            const paginatedProds = filteredProds.slice((productPage - 1) * PRODUCTS_PER_PAGE, productPage * PRODUCTS_PER_PAGE);

            return (
              <div style={{marginTop: 20}}>
                <div style={{overflowX: 'auto', background: '#fff', borderRadius: 16, border: '1px solid var(--line)'}}>
                  <table style={{minWidth: 540}}>
                    <thead>
                      <tr>
                        <th style={{width: 68}}>Image</th>
                        <th style={{width: 76, whiteSpace: 'nowrap'}}>Price</th>
                        <th>Product Title</th>
                        <th style={{width: 210, textAlign: 'center', whiteSpace: 'nowrap'}}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedProds.map(p => (
                        <tr key={p._id || p.id}>
                          <td>
                            <img
                              src={getImgUrl(p.cover_img || p.cover_image_url || p.images?.[0])}
                              alt={p.title || p.name}
                              onClick={() => setPreviewImg(getImgUrl(p.cover_img || p.cover_image_url || p.images?.[0]))}
                              title="Click to view full image preview"
                              style={{width: 42, height: 42, objectFit: 'cover', borderRadius: 8, background: '#eee', cursor: 'pointer', transition: 'transform 0.2s'}}
                              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.15)'}
                              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                            />
                          </td>
                          <td style={{whiteSpace: 'nowrap'}}>{inr(p.printed_price ?? p.price ?? 0)}</td>
                          <td><b>{p.title || p.name || 'Untitled Product'}</b></td>
                          <td style={{textAlign: 'center', whiteSpace: 'nowrap'}}>
                            <div style={{display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'center'}}>
                              <button type="button" onClick={() => {
                                setE(p);
                                setFormNiche(p.niche || 'Roots');
                                const pt = p.product_type || 'White Ceramic Mug';
                                setFormProductType(pt);
                                const existingHighlights = p.specs?.Highlights || p.specs?.Features || PRODUCT_HIGHLIGHTS_MAP[pt] || '';
                                setFormHighlights(existingHighlights ? existingHighlights.split(',').map(s => s.trim()).filter(Boolean) : []);
                                window.scrollTo({top: 0, behavior: 'smooth'});
                              }} style={{padding: '6px 12px', borderRadius: 8, fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer', background: 'rgba(36,60,143,0.08)', color: 'var(--blue)', border: '1px solid rgba(36,60,143,0.18)'}}>
                                Edit
                              </button>
                              <button type="button" onClick={() => {
                                const { _id, id, ...cloned } = p;
                                setE(cloned);
                                setFormNiche(p.niche || 'Roots');
                                const pt = p.product_type || 'White Ceramic Mug';
                                setFormProductType(pt);
                                const existingHighlights = p.specs?.Highlights || p.specs?.Features || PRODUCT_HIGHLIGHTS_MAP[pt] || '';
                                setFormHighlights(existingHighlights ? existingHighlights.split(',').map(s => s.trim()).filter(Boolean) : []);
                                window.scrollTo({top: 0, behavior: 'smooth'});
                              }} style={{padding: '6px 12px', borderRadius: 8, fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer', background: 'var(--bg)', color: 'var(--ink)', border: '1px solid var(--line)'}}>
                                Clone
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  if (confirm('Delete this product?')) {
                                    await api('/api/admin/products', 'DELETE', {id: p._id || p.id});
                                    load();
                                  }
                                }}
                                style={{padding: '6px 12px', borderRadius: 8, fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer', background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca'}}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {!paginatedProds.length && (
                        <tr>
                          <td colSpan="4" style={{textAlign: 'center', padding: 24, color: 'var(--mute)'}}>
                            No products found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, padding: '0 4px', gap: 12}}>
                    <div style={{fontSize: '0.88rem', color: 'var(--mute)'}}>
                      Showing {(productPage - 1) * PRODUCTS_PER_PAGE + 1} - {Math.min(productPage * PRODUCTS_PER_PAGE, filteredProds.length)} of {filteredProds.length} products
                    </div>
                    <div style={{display: 'flex', gap: 6, alignItems: 'center'}}>
                      <button
                        type="button"
                        className="btn ghost"
                        disabled={productPage === 1}
                        onClick={() => setProductPage(prev => Math.max(prev - 1, 1))}
                        style={{padding: '6px 14px', fontSize: '0.85rem', borderRadius: 8}}
                      >
                        Prev
                      </button>
                      <span style={{padding: '0 8px', fontSize: '0.9rem', fontWeight: 700}}>
                        Page {productPage} of {totalPages}
                      </span>
                      <button
                        type="button"
                        className="btn ghost"
                        disabled={productPage === totalPages}
                        onClick={() => setProductPage(prev => Math.min(prev + 1, totalPages))}
                        style={{padding: '6px 14px', fontSize: '0.85rem', borderRadius: 8}}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </>
      )}

      {tab === 'queries' && (
        <div style={{display: 'grid', gap: 20}}>
          {[
            { title: 'Contacts / Queries', data: queries },
            { title: 'Custom Orders', data: customOrders },
            { title: 'Rating Reviews', data: ratingReviews }
          ].map(section => (
            <div key={section.title} style={{background: '#fff', padding: 20, borderRadius: 16, border: '1px solid var(--line)', overflowX: 'auto'}}>
              <h3 style={{marginBottom: 12}}>{section.title}</h3>
              {section.data.length ? (
                <table style={{width: '100%', minWidth: 600}}>
                  <thead><tr>{Object.keys(section.data[0]).map(k => <th key={k}>{k}</th>)}</tr></thead>
                  <tbody>{section.data.map((row, i) => <tr key={i}>{Object.values(row).map((v, j) => <td key={j}>{String(v)}</td>)}</tr>)}</tbody>
                </table>
              ) : <p style={{color: 'var(--mute)'}}>No data found.</p>}
            </div>
          ))}
        </div>
      )}

      {tab === 'globalConfigs' && (
        <div style={{background: '#fff', padding: 28, borderRadius: 20, border: '1px solid var(--line)', width: '100%'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12}}>
            <div>
              <h3 style={{fontSize: '1.25rem', fontWeight: 800, margin: '0 0 4px'}}>Global Settings</h3>
              <p style={{color: 'var(--mute)', fontSize: '0.88rem', margin: 0}}>Manage your store&apos;s global discounts and fees.</p>
            </div>
            {!editingGlobal && (
              <button type="button" className="btn" onClick={() => { setSavedGlobalConfig(globalConfig); setEditingGlobal(true); }} style={{padding: '10px 22px', borderRadius: 12}}>
                Edit
              </button>
            )}
          </div>

          {!editingGlobal ? (
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 14}}>
              {[
                { label: 'Sale Title', value: globalConfig.sale_title || 'Not set' },
                { label: 'General Discount', value: `₹${globalConfig.gen_discount ?? 0}` },
                { label: 'Sale Discount', value: `₹${globalConfig.sale_discount ?? 0}` },
                { label: 'Bulk Discount', value: `₹${globalConfig.bulk_discount ?? 0}` },
                { label: 'Custom Print Fee', value: `₹${globalConfig.cstm_print_fee ?? 0}` },
                { label: 'Gift Packing Charge', value: `₹${globalConfig.gift_packing_charge ?? 0}` }
              ].map(item => (
                <div key={item.label} style={{background: 'var(--bg)', padding: '14px 16px', borderRadius: 14, border: '1px solid var(--line)'}}>
                  <div style={{fontSize: '0.8rem', fontWeight: 700, color: 'var(--mute)', marginBottom: 4}}>{item.label}</div>
                  <div style={{fontSize: '1.05rem', fontWeight: 800, color: 'var(--ink)'}}>{item.value}</div>
                </div>
              ))}
            </div>
          ) : (
            <form onSubmit={async (e) => {
              e.preventDefault();
              setSaving(true);
              try {
                const r = await api('/api/admin/global-configs', 'POST', globalConfig);
                if (r && r.ok) {
                  setSavedGlobalConfig(r.config || globalConfig);
                  setEditingGlobal(false);
                } else {
                  alert(r?.error || 'Failed to save Global Settings');
                }
              } finally {
                setSaving(false);
              }
            }} style={{display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 16}}>
              <div>
                <label style={{fontSize: '0.85rem', fontWeight: 700, display: 'block', marginBottom: 4}}>Sale Title</label>
                <input required value={globalConfig.sale_title || ''} onChange={e => setGlobalConfig({...globalConfig, sale_title: e.target.value})} placeholder="e.g. Mega Vibe Sale" style={{width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--line)', fontSize: '0.92rem'}} />
              </div>
              <div>
                <label style={{fontSize: '0.85rem', fontWeight: 700, display: 'block', marginBottom: 4}}>General Discount (₹)</label>
                <input required type="number" step="any" value={globalConfig.gen_discount ?? ''} onChange={e => setGlobalConfig({...globalConfig, gen_discount: e.target.value === '' ? '' : Number(e.target.value)})} style={{width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--line)', fontSize: '0.92rem'}} />
              </div>
              <div>
                <label style={{fontSize: '0.85rem', fontWeight: 700, display: 'block', marginBottom: 4}}>Sale Discount (₹)</label>
                <input required type="number" step="any" value={globalConfig.sale_discount ?? ''} onChange={e => setGlobalConfig({...globalConfig, sale_discount: e.target.value === '' ? '' : Number(e.target.value)})} style={{width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--line)', fontSize: '0.92rem'}} />
              </div>
              <div>
                <label style={{fontSize: '0.85rem', fontWeight: 700, display: 'block', marginBottom: 4}}>Bulk Discount (₹)</label>
                <input required type="number" step="any" value={globalConfig.bulk_discount ?? ''} onChange={e => setGlobalConfig({...globalConfig, bulk_discount: e.target.value === '' ? '' : Number(e.target.value)})} style={{width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--line)', fontSize: '0.92rem'}} />
              </div>
              <div>
                <label style={{fontSize: '0.85rem', fontWeight: 700, display: 'block', marginBottom: 4}}>Custom Print Fee (₹)</label>
                <input required type="number" step="any" value={globalConfig.cstm_print_fee ?? ''} onChange={e => setGlobalConfig({...globalConfig, cstm_print_fee: e.target.value === '' ? '' : Number(e.target.value)})} style={{width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--line)', fontSize: '0.92rem'}} />
              </div>
              <div>
                <label style={{fontSize: '0.85rem', fontWeight: 700, display: 'block', marginBottom: 4}}>Gift Packing Charge (₹)</label>
                <input required type="number" step="any" value={globalConfig.gift_packing_charge ?? ''} onChange={e => setGlobalConfig({...globalConfig, gift_packing_charge: e.target.value === '' ? '' : Number(e.target.value)})} style={{width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--line)', fontSize: '0.92rem'}} />
              </div>
              <div style={{gridColumn: '1 / -1', marginTop: 6, display: 'flex', gap: 10}}>
                <button disabled={saving} className="btn" style={{padding: '12px 28px', borderRadius: 12}}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button type="button" className="btn ghost" onClick={() => { if (savedGlobalConfig) setGlobalConfig(savedGlobalConfig); setEditingGlobal(false); }} style={{padding: '12px 22px', borderRadius: 12}}>
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Full Image Preview Lightbox Modal */}
      {previewImg && createPortal(
        <div style={{position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", background: "rgba(0, 0, 0, 0.85)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: 24, boxSizing: "border-box"}}>
          <button type="button" aria-label="Close fullscreen image" onClick={() => setPreviewImg(null)} style={{position: "fixed", top: 20, right: 24, width: 42, height: 42, borderRadius: "50%", border: "none", background: "rgba(255, 255, 255, 0.15)", color: "#fff", fontSize: "1.5rem", lineHeight: 1, cursor: "pointer", display: "grid", placeItems: "center"}}>&times;</button>
          <img src={getImgUrl(previewImg)} alt="Full preview" style={{maxWidth: "90vw", maxHeight: "90vh", objectFit: "contain", borderRadius: 12}} />
        </div>,
        document.body
      )}
    </div>
  );
}
