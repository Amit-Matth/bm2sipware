'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/components/CartProvider';
import Loading from '../loading';
import AuthScreen from './AuthScreen';
import MyShop from './MyShop';

const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

function IconMail({size = 18, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 7l9 6 9-6"/>
    </svg>
  );
}

function IconUser({size = 18, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>
    </svg>
  );
}

function IconShoppingBag({size = 18, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
      <line x1="3" y1="6" x2="21" y2="6"></line>
      <path d="M16 10a4 4 0 0 1-8 0"></path>
    </svg>
  );
}

function IconPackage({size = 18, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line>
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
      <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
      <line x1="12" y1="22.08" x2="12" y2="12"></line>
    </svg>
  );
}

function IconMessage({size = 18, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    </svg>
  );
}

function IconSparkles({size = 18, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path>
    </svg>
  );
}

function IconMapPin({size = 18, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
      <circle cx="12" cy="10" r="3"></circle>
    </svg>
  );
}

function IconLogOut({size = 18, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
      <polyline points="16 17 21 12 16 7"></polyline>
      <line x1="21" y1="12" x2="9" y2="12"></line>
    </svg>
  );
}

function IconArrowRight({size = 16, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12"></line>
      <polyline points="12 5 19 12 12 19"></polyline>
    </svg>
  );
}

function IconPlus({size = 16, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  );
}

function IconEdit({size = 18, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
    </svg>
  );
}

function IconTrash({size = 16, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    </svg>
  );
}

function IconCheck({size = 16, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function IconRefresh({size = 16, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 2v6h-6" />
      <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
      <path d="M3 22v-6h6" />
      <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
    </svg>
  );
}

function IconClock({size = 16, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

// Dashboard-only styles (the login styles live in login.css).
const dashCss = `
@keyframes acRise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@keyframes acFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes acMorphD{
  0%,100%{border-radius:42% 58% 55% 45% / 48% 42% 58% 52%;transform:translate(0,0) rotate(0)}
  50%{border-radius:58% 42% 45% 55% / 55% 58% 42% 45%;transform:translate(16px,-12px) rotate(10deg)}
}

/* ===== page decoration ===== */
.ac-dash{position:relative;isolation:isolate;overflow-x:clip}
.ac-dash::before{
  content:'';position:absolute;z-index:-1;top:-30px;right:0;width:340px;height:340px;pointer-events:none;filter:blur(8px);
  background:radial-gradient(circle at 40% 35%,rgba(143,170,150,.42),transparent 68%);
  border-radius:42% 58% 55% 45% / 48% 42% 58% 52%;animation:acMorphD 16s ease-in-out infinite;
}
.ac-dash::after{
  content:'';position:absolute;z-index:-1;top:0;left:0;right:0;height:420px;pointer-events:none;
  background-image:radial-gradient(rgba(36,60,143,.10) 1.2px,transparent 1.5px);background-size:26px 26px;
  -webkit-mask-image:radial-gradient(ellipse at 85% 0%,#000 10%,transparent 62%);
  mask-image:radial-gradient(ellipse at 85% 0%,#000 10%,transparent 62%);
}

/* ===== account header card ===== */
.ac-header-card{
  position:relative;overflow:hidden;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:16px;
  padding:22px 26px 22px 30px;margin-bottom:22px;border-radius:26px;
  background:linear-gradient(120deg,#ffffff 0%,#ffffff 55%,#eef3ee 100%);
  border:1px solid var(--line,#e2e8f0);box-shadow:0 14px 40px rgba(22,32,43,.06);
  animation:acRise .55s cubic-bezier(.22,1,.36,1) backwards;
}
.ac-header-card::before{
  content:'';position:absolute;left:0;top:0;bottom:0;width:6px;
  background:linear-gradient(180deg,var(--blue,#243c8f),#2f8f6b);
}
.ac-header-card::after{
  content:'';position:absolute;right:-70px;top:-90px;width:260px;height:260px;border-radius:50%;pointer-events:none;
  background:radial-gradient(circle,rgba(143,170,150,.35),transparent 70%);
}
.ac-header-user{position:relative;z-index:1;display:flex;align-items:center;gap:18px;min-width:0;flex:1}
.ac-avatar{box-shadow:0 0 0 4px #fff,0 0 0 6px rgba(36,60,143,.22),0 12px 26px rgba(36,60,143,.30)!important}
.ac-header-info{min-width:0;flex:1}
.ac-header-email{
  width:fit-content;max-width:100%;margin:6px 0 0;padding:4px 12px;border-radius:99px;background:rgba(36,60,143,.06);
  color:var(--mute,#64748b);font-size:.86rem;display:flex;align-items:center;gap:6px;word-break:break-all;overflow-wrap:anywhere;
}
.ac-signout-wrap{position:relative;z-index:1;flex-shrink:0}
.ac-signout-btn{
  display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:11px 22px;border:1.5px solid var(--line,#e2e8f0);
  border-radius:99px;background:rgba(255,255,255,.9);color:var(--ink,#0f172a);font-weight:700;font-size:.88rem;cursor:pointer;
  transition:all .2s ease;box-shadow:0 4px 12px rgba(22,32,43,.05);
}
.ac-signout-btn:hover{background:#fef2f2;border-color:#fecaca;color:#dc2626;transform:translateY(-1px);box-shadow:0 8px 18px rgba(220,38,38,.12)}

/* ===== tabs (desktop) ===== */
.ac-nav-tabs-desktop{
  display:flex;align-items:center;gap:6px;width:fit-content;max-width:100%;margin:0 0 24px;padding:6px;overflow-x:auto;
  background:rgba(255,255,255,.78);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);
  border:1px solid #e3e8f0;border-radius:99px;box-shadow:0 10px 28px rgba(22,32,43,.06);
  animation:acRise .55s .08s cubic-bezier(.22,1,.36,1) backwards;
}
.ac-nav-btn{
  display:inline-flex;align-items:center;gap:8px;padding:11px 18px;border-radius:99px;border:0;background:transparent;
  color:var(--ink,#0f172a);font-size:.9rem;font-weight:700;cursor:pointer;white-space:nowrap;
  transition:background .2s ease,color .2s ease,box-shadow .2s ease,transform .2s ease;
}
.ac-nav-btn:hover{background:rgba(36,60,143,.07);color:var(--blue,#243c8f)}
.ac-nav-btn.active{
  background:linear-gradient(135deg,#4c6ef5 0%,var(--blue,#243c8f) 55%,#172a6b 100%);color:#fff;
  box-shadow:0 8px 20px rgba(36,60,143,.30);
}

/* ===== tabs (mobile dropdown) ===== */
.ac-nav-tabs-mobile{display:none;position:relative;margin-bottom:20px;width:100%;animation:acRise .55s .08s cubic-bezier(.22,1,.36,1) backwards}
.ac-tab-dropdown-trigger{display:flex;align-items:center;justify-content:space-between;width:100%;padding:13px 18px;border-radius:99px;border:1.5px solid rgba(36,60,143,.35);background:rgba(255,255,255,.9);color:var(--ink,#0f172a);font-size:.95rem;font-weight:700;cursor:pointer;box-sizing:border-box;box-shadow:0 8px 22px rgba(36,60,143,.10);transition:all .2s ease}
.ac-tab-dropdown-trigger:hover,.ac-tab-dropdown-trigger.is-open{background:#fff;border-color:var(--blue,#243c8f);box-shadow:0 10px 26px rgba(36,60,143,.16)}
.ac-tab-dropdown-backdrop{position:fixed;inset:0;z-index:49;background:transparent}
.ac-tab-dropdown-menu{position:absolute;top:calc(100% + 8px);left:0;right:0;z-index:50;background:#fff;border:1.5px solid var(--line,#e2e8f0);border-radius:22px;box-shadow:0 18px 44px rgba(15,23,42,.16);padding:6px;box-sizing:border-box;animation:acRise .25s ease both}
.ac-tab-dropdown-item{display:flex;align-items:center;justify-content:space-between;width:100%;padding:12px 16px;border-radius:16px;border:0;background:transparent;color:var(--ink,#0f172a);font-size:.92rem;font-weight:700;cursor:pointer;box-sizing:border-box;transition:all .2s ease;text-align:left}
.ac-tab-dropdown-item:hover{background:#f1f5f9;color:var(--blue,#243c8f)}
.ac-tab-dropdown-item.is-active{background:rgba(36,60,143,.08);color:var(--blue,#243c8f)}

/* ===== content ===== */
.ac-tab-pane{animation:acRise .5s .05s cubic-bezier(.22,1,.36,1) backwards}
.ac-dash h2::after{content:'';display:block;width:38px;height:3px;margin-top:8px;border-radius:3px;background:linear-gradient(90deg,var(--blue,#243c8f),#2f8f6b)}
.ac-dash .box{background:linear-gradient(180deg,#ffffff,#fbfcfb);border:1px solid #e6ebf3;box-shadow:0 12px 34px rgba(22,32,43,.05)}
.ac-order-box,.ac-card-hover{position:relative;transition:transform .25s ease,box-shadow .25s ease,border-color .25s ease}
.ac-order-box::before{content:'';position:absolute;left:0;top:18px;bottom:18px;width:4px;border-radius:0 4px 4px 0;background:linear-gradient(180deg,var(--blue,#243c8f),#2f8f6b)}
.ac-order-box:hover,.ac-card-hover:hover{transform:translateY(-3px);box-shadow:0 20px 44px rgba(36,60,143,.12);border-color:rgba(36,60,143,.25)}
.ac-approval-card{transform:none!important}

.ac-empty-ic{
  background:linear-gradient(135deg,#eef2ff,#e3f4ec)!important;color:var(--blue,#243c8f)!important;
  box-shadow:0 0 0 8px rgba(36,60,143,.05),0 12px 26px rgba(36,60,143,.12);animation:acFloat 4s ease-in-out infinite;
}

.ac-dash .btn{position:relative;overflow:hidden;transition:transform .15s ease,box-shadow .15s ease}
.ac-dash .btn::after{
  content:'';position:absolute;top:0;bottom:0;left:-60%;width:40%;pointer-events:none;
  background:linear-gradient(100deg,transparent,rgba(255,255,255,.35),transparent);transform:skewX(-20deg);transition:left .6s ease;
}
.ac-dash .btn:not(:disabled):hover{transform:translateY(-1px);box-shadow:0 12px 24px rgba(36,60,143,.22)}
.ac-dash .btn:not(:disabled):hover::after{left:130%}

.ac-dash input:focus,.ac-dash textarea:focus{outline:none;border-color:var(--blue,#243c8f)!important;box-shadow:0 0 0 4px rgba(36,60,143,.12)}

@media (max-width: 640px) {
  .ac-dash { padding: 16px 14px 60px !important; }
  .ac-header-card{flex-direction:column;align-items:stretch;padding:20px 18px 20px 24px;gap:14px;border-radius:22px}
  .ac-signout-wrap{width:100%}
  .ac-signout-btn{width:100%;height:46px}
  .ac-dash .box { padding: 22px 16px !important; border-radius: 20px !important; box-sizing: border-box !important; }
  .ac-empty-box { padding: 32px 16px !important; border-radius: 20px !important; }
  .ac-empty-box p { margin-bottom: 18px !important; }
  .ac-address-grid { grid-template-columns: 1fr !important; gap: 14px !important; }
  .ac-order-box { padding: 18px !important; border-radius: 20px !important; }
  .ac-card-hover { padding: 18px !important; border-radius: 20px !important; }
  .ac-order-footer { flex-direction: column !important; align-items: stretch !important; gap: 12px !important; text-align: center !important; }
  .ac-order-footer .btn { width: 100% !important; justify-content: center !important; box-sizing: border-box !important; text-align: center !important; }
  .ac-custom-status { flex-direction: column !important; align-items: stretch !important; text-align: center !important; gap: 12px !important; }
  .ac-custom-status .btn, .ac-custom-status button { width: 100% !important; justify-content: center !important; text-align: center !important; box-sizing: border-box !important; }
  .ac-approval-card { padding: 20px !important; border-radius: 20px !important; max-height: 90vh !important; overflow-y: auto !important; box-sizing: border-box !important; width: 100% !important; }
  .ac-approval-actions { flex-direction: column !important; align-items: stretch !important; gap: 10px !important; }
  .ac-approval-actions .btn, .ac-approval-actions button { width: 100% !important; justify-content: center !important; text-align: center !important; box-sizing: border-box !important; }
  .f2 { grid-template-columns: 1fr !important; gap: 10px !important; }
}
@media (max-width: 725px) {
  .ac-nav-tabs-desktop{display:none!important}
  .ac-nav-tabs-mobile{display:block!important}
}
@media (prefers-reduced-motion:reduce){
  .ac-dash *,.ac-dash *::before,.ac-dash *::after{animation:none!important;transition:none!important}
}
`;

export default function Account() {
  const router = useRouter();
  const cart = useCart();
  const config = cart?.config;
  const activeDiscountSum = Number(config?.gen_discount || 0) + Number(config?.sale_discount || 0);


  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [orderFeedback, setOrderFeedback] = useState({});
  const [feedbackInputOpen, setFeedbackInputOpen] = useState({});

  const [approvalModalOrder, setApprovalModalOrder] = useState(null);
  const [selectedPreviewImg, setSelectedPreviewImg] = useState('');
  const [modalSuccessMessage, setModalSuccessMessage] = useState('');
  const [isSubmittingStatus, setIsSubmittingStatus] = useState(false);
  const [lightboxModal, setLightboxModal] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!lightboxModal) return;
    const origBody = document.body.style.overflow;
    const origHtml = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxModal(null);
      else if (e.key === 'ArrowLeft') {
        setLightboxModal(prev => prev ? { ...prev, index: (prev.index - 1 + prev.images.length) % prev.images.length } : null);
      } else if (e.key === 'ArrowRight') {
        setLightboxModal(prev => prev ? { ...prev, index: (prev.index + 1) % prev.images.length } : null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = origBody;
      document.documentElement.style.overflow = origHtml;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxModal]);

  const handleUpdateCustomOrderStatus = async (orderId, newStatus, feedback = '', previewImg = '') => {
    setIsSubmittingStatus(true);
    try {
      const res = await fetch('/api/custom-orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status: newStatus, user_feedback: feedback, selected_preview: previewImg })
      });
      const data = await res.json();
      if (res.ok) {
        setUser(prevUser => {
          if (!prevUser) return prevUser;
          const updatedCustomOrders = (prevUser.customOrders || []).map(item => {
            if (String(item._id) === String(orderId) || String(item.id) === String(orderId)) {
              return { ...item, status: newStatus, user_feedback: feedback || item.user_feedback, selected_preview: previewImg || item.selected_preview };
            }
            return item;
          });
          return { ...prevUser, customOrders: updatedCustomOrders };
        });
        await load();
        if (newStatus === 'approved') {
          setModalSuccessMessage("✨ Design Approved Successfully!\n\nOur design & production team will process your approved design and set up your custom item shortly.\n\n📍 Where to find & order your product:\nGo to Account ➔ Custom ➔ Products (under 'Your Private Shop').\n\nOnce your private product is live for checkout, we will also send you an email notification with a direct 'Order Now' button so you can place your order with one click!");
        } else if (newStatus === 'order_placed') {
          setModalSuccessMessage("Your order is placed successfully! Our team will check the thing again and ensure your preferred design, and then take it for processing & shipping.");
        } else {
          setFeedbackInputOpen(prev => ({ ...prev, [orderId]: false }));
          if (newStatus === 'changes_requested') {
            setMsg('Change request submitted successfully!');
          }
        }
      } else {
        setMsg(data.error || 'Failed to update order status');
      }
    } catch (e) {
      console.error(e);
      setMsg('An error occurred');
    } finally {
      setIsSubmittingStatus(false);
    }
  };

  const handleConfirmApproveDesign = async () => {
    if (!approvalModalOrder) return;
    setIsSubmittingStatus(true);
    try {
      const co = approvalModalOrder;
      const previewImg = selectedPreviewImg || co.proof_images?.[0] || co.design_img_url;

      const res = await fetch('/api/custom-orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: co._id, status: 'approved', selected_preview: previewImg })
      });

      const data = await res.json();
      if (res.ok) {
        setUser(prevUser => {
          if (!prevUser) return prevUser;
          const updatedCustomOrders = (prevUser.customOrders || []).map(item => {
            if (String(item._id) === String(co._id) || String(item.id) === String(co._id)) {
              return { ...item, status: 'approved', selected_preview: previewImg };
            }
            return item;
          });
          return { ...prevUser, customOrders: updatedCustomOrders };
        });
        await load();
        setModalSuccessMessage("Your design has been approved! Our design team will set up your private custom product in Your Private Shop shortly.\n\nYou can order it whenever you want, and we will also notify you via email!");
      } else {
        setMsg(data.error || 'Failed to approve design');
        setApprovalModalOrder(null);
      }
    } catch (e) {
      console.error(e);
      setMsg('Could not approve design. Please try again.');
      setApprovalModalOrder(null);
    } finally {
      setIsSubmittingStatus(false);
    }
  };

  // Auto-hide notification message after 5 seconds
  useEffect(() => {
    if (!msg) return;
    const timer = setTimeout(() => {
      setMsg('');
    }, 5000);
    return () => clearTimeout(timer);
  }, [msg]);

  // Authenticated tab & editing state
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'queries' | 'custom-orders' | 'personal' | 'addresses'
  const [customSubTab, setCustomSubTab] = useState('custom-orders'); // 'custom-orders' | 'products'
  const [navDropdownOpen, setNavDropdownOpen] = useState(false);

  const ACCOUNT_TABS = [
    { id: 'orders', label: 'Orders & History', Icon: IconPackage },
    { id: 'queries', label: 'My Queries', Icon: IconMessage },
    { id: 'custom-orders', label: 'Custom', Icon: IconSparkles },
    { id: 'personal', label: 'Personal Information', Icon: IconUser },
    { id: 'addresses', label: 'Manage Addresses', Icon: IconMapPin },
  ];
  const activeTabObj = ACCOUNT_TABS.find((t) => t.id === activeTab) || ACCOUNT_TABS[0];
  const ActiveTabIcon = activeTabObj.Icon;
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [savingPersonal, setSavingPersonal] = useState(false);
  const [personalMsg, setPersonalMsg] = useState('');
  const [isEditingPersonal, setIsEditingPersonal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [pwStep, setPwStep] = useState('request'); // 'request' | 'verify'
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [pwMsg, setPwMsg] = useState('');

  // Address State
  const [addresses, setAddresses] = useState([]);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [editingAddrId, setEditingAddrId] = useState(null);
  const [newTag, setNewTag] = useState('');
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('');
  const [newPincode, setNewPincode] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [savingAddr, setSavingAddr] = useState(false);

  const queryTypeLabels = {
    'any_feedback': 'Any Feedback',
    'order_issues': 'Order Issues',
    'other_enquiries': 'Other Enquiries'
  };

  const load = async () => {
    try {
      const r = await fetch('/api/users/me');
      const d = await r.json();
      if (d.user) {
        setUser(d.user);
        setEditName(d.user.name || '');
        setEditPhone(d.user.phone || '');
        setAddresses(d.user.addresses || []);
      } else {
        setUser(null);
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('bm2-auth-change'));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      if (tabParam && ['orders', 'queries', 'custom-orders', 'personal', 'addresses'].includes(tabParam)) {
        setActiveTab(tabParam);
      }
    }
  }, []);

  const logout = async () => {
    await fetch('/api/users/login', { method: 'DELETE' });
    try { localStorage.removeItem('bm2_logged_in'); } catch {}
    setUser(null);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('bm2-auth-change'));
    }
  };

  const savePersonalInfo = async (e) => {
    e.preventDefault();
    setSavingPersonal(true);
    setPersonalMsg('');
    try {
      const r = await fetch('/api/users/me', {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({name: editName, phone: editPhone})
      });
      const d = await r.json();
      if (r.ok && d.user) {
        setUser(d.user);
        setEditName(d.user.name || '');
        setEditPhone(d.user.phone || '');
        setPersonalMsg('Personal information updated successfully!');
        setIsEditingPersonal(false);
        setTimeout(() => setPersonalMsg(''), 4000);
      } else {
        setPersonalMsg(d.error || 'Failed to update personal info.');
      }
    } catch (err) {
      setPersonalMsg('An error occurred while saving.');
    } finally {
      setSavingPersonal(false);
    }
  };

  const saveAddress = async (e) => {
    e.preventDefault();
    setSavingAddr(true);
    try {
      let updatedList = [...addresses];
      const payload = {
        tag: newTag,
        street: newStreet,
        city: newCity,
        state: newState,
        pincode: newPincode,
        phone: newPhone,
        isDefault: isDefault || addresses.length === 0
      };

      if (isDefault) {
        updatedList = updatedList.map(a => ({...a, isDefault: false}));
      }

      if (editingAddrId) {
        updatedList = updatedList.map(a => a.id === editingAddrId ? {...payload, id: editingAddrId} : a);
      } else {
        const newAddr = {...payload, id: 'addr_' + Date.now()};
        updatedList.push(newAddr);
      }

      const r = await fetch('/api/users/me', {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({addresses: updatedList})
      });
      const d = await r.json();
      if (r.ok && d.user) {
        setUser(d.user);
        setAddresses(d.user.addresses || []);
        setShowAddrForm(false);
        setEditingAddrId(null);
        setNewTag('');
        setNewStreet('');
        setNewCity('');
        setNewState('');
        setNewPincode('');
        setNewPhone('');
        setIsDefault(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingAddr(false);
    }
  };

  const deleteAddress = async (addrId) => {
    try {
      const updatedList = addresses.filter(a => a.id !== addrId);
      setAddresses(updatedList);
      setUser(prev => ({...prev, addresses: updatedList}));

      const r = await fetch('/api/users/me', {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({addresses: updatedList})
      });
      const d = await r.json();
      if (r.ok && d.user) {
        setUser(d.user);
        setAddresses(d.user.addresses || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startEditAddress = (a) => {
    setEditingAddrId(a.id);
    setNewTag(a.tag || '');
    setNewStreet(a.street || '');
    setNewCity(a.city || '');
    setNewState(a.state || '');
    setNewPincode(a.pincode || '');
    setNewPhone(a.phone || '');
    setIsDefault(!!a.isDefault);
    setShowAddrForm(true);
  };

  const customOrdersList = user?.customOrders || [];
  const customProductsList = (user?.customProducts || []).filter(p =>
    !p.custom_order_id && !customOrdersList.some(co => co.linked_product_id === p._id || co._id === p.custom_order_id)
  );
  const totalCustomCount = customOrdersList.length + customProductsList.length;

  if (loading) {
    return <Loading />;
  }

  // Logged out: the new full-screen login / signup / forgot-password screen
  if (!user) {
    return <AuthScreen />;
  }

  // Logged in: Account Dashboard
  return (
    <div className="wrap ac-dash" style={{maxWidth: 1100, padding: '24px 20px 80px'}}>
      <style>{dashCss}</style>

      {/* Account Section Header */}
      <div className="ac-header-card">
        {/* Profile Avatar & Info */}
        <div className="ac-header-user">
          <div className="ac-avatar" style={{
            width: 54,
            height: 54,
            background: 'linear-gradient(135deg, var(--blue) 0%, #172a6b 100%)',
            color: '#fff',
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            fontSize: '1.35rem',
            fontWeight: 800,
            boxShadow: '0 6px 18px rgba(36, 60, 143, 0.22)',
            flexShrink: 0
          }}>
            {(user.name || user.email || 'U')[0].toUpperCase()}
          </div>
          <div className="ac-header-info">
            <div style={{
              fontSize: '0.72rem',
              fontWeight: 800,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--blue)',
              marginBottom: 2
            }}>
              My Account
            </div>
            <h1 style={{fontSize: '1.45rem', fontWeight: 800, margin: '0 0 2px', color: 'var(--ink)', letterSpacing: '-.02em', lineHeight: 1.2}}>
              {user.name || 'Valued Customer'}
            </h1>
            <p className="ac-header-email">
              <IconMail size={14} color="var(--mute)" /> {user.email}
            </p>
          </div>
        </div>

        {/* Sign Out Button */}
        <div className="ac-signout-wrap">
          <button
            onClick={logout}
            className="ac-signout-btn"
          >
            <IconLogOut size={16} /> Sign Out
          </button>
        </div>
      </div>

      {/* Status message (change request sent, errors, etc.) */}
      {msg && (
        <div role="status" style={{
          margin: '0 0 16px',
          padding: '12px 16px',
          borderRadius: 12,
          fontSize: '0.9rem',
          fontWeight: 600,
          background: /fail|error|could not/i.test(msg) ? '#fdf4f4' : '#edf7ed',
          color: /fail|error|could not/i.test(msg) ? '#b3261e' : '#1e4620'
        }}>
          {msg}
        </div>
      )}

      {/* Account Navigation Tabs */}
      {/* Desktop Tabs (> 725px) */}
      <div className="ac-nav-tabs-desktop">
        {ACCOUNT_TABS.map((tab) => {
          const TabIcon = tab.Icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              className={'ac-nav-btn' + (isActive ? ' active' : '')}
              onClick={() => setActiveTab(tab.id)}
            >
              <TabIcon size={18} /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* Mobile Custom Dropdown Selector (<= 725px) */}
      <div className="ac-nav-tabs-mobile">
        <button
          type="button"
          className={'ac-tab-dropdown-trigger' + (navDropdownOpen ? ' is-open' : '')}
          onClick={() => setNavDropdownOpen(!navDropdownOpen)}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
            <ActiveTabIcon size={18} color="var(--blue, #243c8f)" />
            <span>{activeTabObj.label}</span>
          </div>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--ink, #0f172a)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              transform: navDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.25s ease'
            }}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        {navDropdownOpen && (
          <>
            <div className="ac-tab-dropdown-backdrop" onClick={() => setNavDropdownOpen(false)} />
            <div className="ac-tab-dropdown-menu">
              {ACCOUNT_TABS.map((tab) => {
                const TabIcon = tab.Icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    className={'ac-tab-dropdown-item' + (isActive ? ' is-active' : '')}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setNavDropdownOpen(false);
                    }}
                  >
                    <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
                      <TabIcon size={18} color={isActive ? 'var(--blue, #243c8f)' : 'var(--mute)'} />
                      <span>{tab.label}</span>
                    </div>
                    {isActive && (
                      <span style={{color: 'var(--blue, #243c8f)', fontWeight: 800, fontSize: '0.9rem'}}>
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Tab 1: Orders Section */}
      {activeTab === 'orders' && (
        <div className="ac-tab-pane">
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 20}}>
            <h2 style={{fontSize: '1.35rem', fontWeight: 800, color: 'var(--ink)', margin: 0}}>
              Order History &amp; Tracking
            </h2>
            <span style={{
              fontSize: '0.82rem',
              color: 'var(--blue)',
              fontWeight: 700,
              background: 'rgba(36,60,143,0.08)',
              padding: '4px 14px',
              borderRadius: 99,
              whiteSpace: 'nowrap',
              flexShrink: 0
            }}>
              {(user.orders || []).length} {(user.orders || []).length === 1 ? 'Order' : 'Orders'}
            </span>
          </div>

          {(user.orders || []).length === 0 ? (
            <div className="box ac-empty-box" style={{padding: '52px 24px', textAlign: 'center', borderRadius: 24}}>
              <div className="ac-empty-ic" style={{width: 60, height: 60, background: 'var(--bg)', borderRadius: '50%', display: 'grid', placeItems: 'center', margin: '0 auto 16px', color: 'var(--mute)'}}>
                <IconShoppingBag size={26} />
              </div>
              <h3 style={{fontSize: '1.25rem', fontWeight: 700, marginBottom: 8, color: 'var(--ink)'}}>No orders placed yet</h3>
              <p style={{color: 'var(--mute)', marginBottom: 24, fontSize: '0.95rem', maxWidth: '42ch', margin: '0 auto 24px'}}>
                Explore our original art mugs collection or design your own custom sipware today!
              </p>
              <Link href="/shop" className="btn" style={{padding: '12px 32px', borderRadius: 99, fontWeight: 700}}>
                Explore Shop <IconArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div style={{display: 'grid', gap: 20}}>
              {(user.orders || []).map((o, idx) => {
                const dateStr = o.created_at ? new Date(o.created_at).toLocaleDateString('en-IN', {day: 'numeric', month: 'short', year: 'numeric'}) : 'Recent';
                const isPaid = o.payment_status === 'paid' || o.payment_mode === 'cod';
                const isPaymentPendingOrFailed = o.payment_mode === 'online' && (!o.payment_status || o.payment_status === 'pending' || o.payment_status === 'failed');
                const statusLabel = isPaymentPendingOrFailed ? 'Payment Pending' : (o.status || 'placed');
                const statusBg = isPaymentPendingOrFailed ? '#fdecec' : o.status === 'delivered' ? '#edf7ed' : '#e0f2fe';
                const statusColor = isPaymentPendingOrFailed ? '#d93838' : o.status === 'delivered' ? '#1e4620' : '#0369a1';
                return (
                  <div key={o.id || idx} className="box ac-order-box">
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingBottom: 16, borderBottom: '1px solid var(--line)'}}>
                      <div style={{minWidth: 0, flex: 1}}>
                        <div style={{display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap'}}>
                          <span style={{fontWeight: 800, fontSize: '1rem', color: 'var(--ink)', wordBreak: 'break-word'}}>Order #{o.number || 'MUG'}</span>
                          <span style={{
                            padding: '3px 10px',
                            borderRadius: 99,
                            fontSize: '0.72rem',
                            fontWeight: 800,
                            background: statusBg,
                            color: statusColor,
                            textTransform: 'uppercase',
                            letterSpacing: '0.03em',
                            whiteSpace: 'nowrap'
                          }}>
                            {statusLabel}
                          </span>
                        </div>
                        <div style={{fontSize: '0.82rem', color: 'var(--mute)', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap'}}>
                          <span>Placed on {dateStr}</span>
                          <span>·</span>
                          <span>{o.payment_mode === 'cod' ? 'COD' : 'Prepaid'}</span>
                        </div>
                      </div>
                      <div style={{textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'center', flexShrink: 0}}>
                        <div style={{fontWeight: 900, fontSize: '1.2rem', color: 'var(--blue)', lineHeight: 1.1}}>{inr(o.total)}</div>
                        <span style={{
                          fontSize: '0.72rem',
                          color: isPaid ? '#15803d' : '#b91c1c',
                          fontWeight: 700,
                          background: isPaid ? '#dcfce7' : '#fee2e2',
                          border: `1px solid ${isPaid ? '#bbf7d0' : '#fecaca'}`,
                          padding: '2px 8px',
                          borderRadius: 99,
                          marginTop: 4,
                          whiteSpace: 'nowrap'
                        }}>
                          {o.payment_mode === 'cod' ? 'Pay on Delivery' : (o.payment_status || 'Paid')}
                        </span>
                      </div>
                    </div>

                    <div style={{paddingTop: 16, paddingBottom: 16, display: 'grid', gap: 12}}>
                      {(o.items || []).map((item, iIdx) => {
                        const selling = Number(item.price || 0);
                        const savedPrinted = Number(item.printed_price || 0);
                        const mrp = (savedPrinted > selling && savedPrinted <= selling + activeDiscountSum) ? savedPrinted : (selling + activeDiscountSum);
                        const hasDisc = mrp > selling;

                        return (
                          <div key={iIdx} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12}}>
                            <div style={{display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, flex: 1}}>
                              <img
                                src={item.image || item.design_url || item.cover_img || 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=100'}
                                alt={item.name}
                                style={{width: 48, height: 48, objectFit: 'cover', borderRadius: 8, background: '#eee', flexShrink: 0}}
                              />
                              <div style={{minWidth: 0, flex: 1}}>
                                <div style={{fontWeight: 600, fontSize: '0.92rem', color: 'var(--ink)', overflowWrap: 'anywhere'}}>{item.name}</div>
                                <span style={{fontSize: '0.82rem', color: 'var(--mute)'}}>
                                  Qty: {item.qty} × {inr(item.price)}
                                  {hasDisc && (
                                    <s style={{marginLeft: 6, color: 'var(--mute)', opacity: 0.8}}>{inr(mrp)}</s>
                                  )}
                                </span>
                              </div>
                            </div>
                            <div style={{fontWeight: 700, fontSize: '0.9rem', color: 'var(--ink)', flexShrink: 0, textAlign: 'right'}}>
                              <div>
                                {hasDisc && <s style={{color: 'var(--mute)', fontSize: '0.78rem', display: 'block', fontWeight: 500}}>{inr(mrp * item.qty)}</s>}
                                <div>{inr(selling * item.qty)}</div>
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {/* Pricing Breakdown */}
                      <div style={{marginTop: 8, paddingTop: 12, borderTop: '1px dashed rgba(15,23,42,0.1)', display: 'grid', gap: 6, fontSize: '0.86rem', color: 'var(--mute)'}}>
                        {(() => {
                          const originalSubtotal = (o.items || []).reduce((acc, item) => {
                            const selling = Number(item.price || 0);
                            const savedPrinted = Number(item.printed_price || 0);
                            const mrp = (savedPrinted > selling && savedPrinted <= selling + activeDiscountSum) ? savedPrinted : (selling + activeDiscountSum);
                            return acc + mrp * (Number(item.qty) || 1);
                          }, 0);
                          const subtotal = (o.items || []).reduce((acc, item) => acc + Number(item.price || 0) * (Number(item.qty) || 1), 0);
                          const offerSavings = Math.max(0, originalSubtotal - subtotal);

                          return (
                            <>
                              {originalSubtotal > 0 && (
                                <div style={{display: 'flex', justifyContent: 'space-between'}}>
                                  <span>Item Total (MRP)</span>
                                  <span style={{fontWeight: 600, color: 'var(--ink)'}}>{inr(originalSubtotal)}</span>
                                </div>
                              )}
                              {offerSavings > 0 && (
                                <div style={{display: 'flex', justifyContent: 'space-between', color: '#059669'}}>
                                  <span>{o.sale_title || config?.sale_title || 'Offer discounts'}</span>
                                  <span style={{fontWeight: 600}}>−{inr(offerSavings)}</span>
                                </div>
                              )}
                              {o.prepaid_discount > 0 && (
                                <div style={{display: 'flex', justifyContent: 'space-between', color: '#059669'}}>
                                  <span>Prepaid Discount</span>
                                  <span style={{fontWeight: 600}}>−{inr(o.prepaid_discount)}</span>
                                </div>
                              )}
                              {(o.payment_mode === 'cod' || Number(o.cod_fee || 0) > 0) && (
                                <div style={{display: 'flex', justifyContent: 'space-between', color: '#d97706'}}>
                                  <span>COD Convenience Charge</span>
                                  <span style={{fontWeight: 600}}>+{inr(o.cod_fee || 50)}</span>
                                </div>
                              )}
                              {o.discount > 0 && (
                                <div style={{display: 'flex', justifyContent: 'space-between', color: '#059669'}}>
                                  <span>Coupon Discount{o.coupon ? ` (${o.coupon})` : ''}</span>
                                  <span style={{fontWeight: 600}}>−{inr(o.discount)}</span>
                                </div>
                              )}
                              <div style={{display: 'flex', justifyContent: 'space-between'}}>
                                <span>Delivery Fee</span>
                                <span style={{fontWeight: 600, color: Number(o.delivery_fee || 0) === 0 ? '#059669' : 'var(--ink)'}}>
                                  {Number(o.delivery_fee || 0) === 0 ? (
                                    <>
                                      <s style={{ color: 'var(--mute)', marginRight: 6 }}>₹30</s>
                                      <span style={{ color: '#059669', fontWeight: 700 }}>FREE</span>
                                    </>
                                  ) : inr(o.delivery_fee)}
                                </span>
                              </div>
                              <div style={{display: 'flex', justifyContent: 'space-between'}}>
                                <span>Handling Charge</span>
                                <span style={{fontWeight: 600, color: Number(o.handling_fee || 0) === 0 ? '#059669' : 'var(--ink)'}}>
                                  {Number(o.handling_fee || 0) === 0 ? (
                                    <>
                                      <s style={{ color: 'var(--mute)', marginRight: 6 }}>₹20</s>
                                      <span style={{ color: '#059669', fontWeight: 700 }}>FREE</span>
                                    </>
                                  ) : inr(o.handling_fee)}
                                </span>
                              </div>
                            </>
                          );
                        })()}
                        <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 4, paddingTop: 6, borderTop: '1px solid rgba(15,23,42,0.06)', fontWeight: 800, fontSize: '0.92rem', color: 'var(--ink)'}}>
                          <span>Total Amount</span>
                          <span>{inr(o.total)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="ac-order-footer" style={{paddingTop: 16, borderTop: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12}}>
                      <span style={{fontSize: '0.85rem', color: 'var(--mute)'}}>
                        Delivery to: <b>{o.address?.city || 'India'}</b> ({o.address?.pincode})
                      </span>
                      <Link href={`/order/${o.id}`} className="btn" style={{padding: '10px 22px', fontSize: '0.85rem', borderRadius: 99, fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center'}}>
                        View Tracking &amp; Details →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: My Queries */}
      {activeTab === 'queries' && (
        <div className="ac-tab-pane">
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 20}}>
            <h2 style={{fontSize: '1.35rem', fontWeight: 800, color: 'var(--ink)', margin: 0}}>
              Submitted Queries &amp; Support
            </h2>
            <span style={{
              fontSize: '0.82rem',
              color: 'var(--blue)',
              fontWeight: 700,
              background: 'rgba(36,60,143,0.08)',
              padding: '4px 14px',
              borderRadius: 99,
              whiteSpace: 'nowrap',
              flexShrink: 0
            }}>
              {(user.queries || []).length} {(user.queries || []).length === 1 ? 'Query' : 'Queries'}
            </span>
          </div>

          {(user.queries || []).length === 0 ? (
            <div className="box ac-empty-box" style={{padding: '52px 24px', textAlign: 'center', borderRadius: 24}}>
              <div className="ac-empty-ic" style={{width: 60, height: 60, background: 'var(--bg)', borderRadius: '50%', display: 'grid', placeItems: 'center', margin: '0 auto 16px', color: 'var(--mute)'}}>
                <IconMessage size={26} />
              </div>
              <h3 style={{fontSize: '1.25rem', fontWeight: 700, marginBottom: 8, color: 'var(--ink)'}}>No queries submitted yet</h3>
              <p style={{color: 'var(--mute)', marginBottom: 24, fontSize: '0.95rem', maxWidth: '42ch', margin: '0 auto 24px'}}>
                Have questions, order issues, or feedback? Reach out to our support team anytime!
              </p>
              <Link href="/contact" className="btn" style={{padding: '12px 32px', borderRadius: 99, fontWeight: 700}}>
                Contact Support <IconArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div style={{display: 'grid', gap: 20}}>
              {(user.queries || []).map((q, idx) => {
                const dateStr = q.created_at ? new Date(q.created_at).toLocaleDateString('en-IN', {day: 'numeric', month: 'short', year: 'numeric'}) : 'Recent';
                return (
                  <div key={q._id || idx} className="box ac-card-hover" style={{padding: 24, borderRadius: 24, border: '1px solid var(--line)'}}>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, paddingBottom: 14, borderBottom: '1px solid var(--line)'}}>
                      <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: 99,
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          background: 'rgba(36,60,143,0.08)',
                          color: 'var(--blue)',
                          textTransform: 'uppercase'
                        }}>
                          {queryTypeLabels[q.type] || q.type}
                        </span>
                        {q.order_id && (
                          <span style={{fontSize: '0.85rem', fontWeight: 600, color: 'var(--ink)'}}>
                            Order ID: #{q.order_id}
                          </span>
                        )}
                      </div>
                      <span style={{fontSize: '0.85rem', color: 'var(--mute)'}}>Submitted on {dateStr}</span>
                    </div>
                    <div style={{paddingTop: 16}}>
                      <p style={{fontSize: '0.98rem', color: 'var(--ink)', lineHeight: 1.6, margin: 0}}>
                        {q.message}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Custom */}
      {activeTab === 'custom-orders' && (
        <div className="ac-tab-pane">
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16}}>
            <h2 style={{fontSize: '1.35rem', fontWeight: 800, color: 'var(--ink)', margin: 0}}>
              My Custom Orders &amp; Designs
            </h2>
            <span style={{
              fontSize: '0.82rem',
              color: 'var(--blue)',
              fontWeight: 700,
              background: 'rgba(36,60,143,0.08)',
              padding: '4px 14px',
              borderRadius: 99,
              whiteSpace: 'nowrap',
              flexShrink: 0
            }}>
              {totalCustomCount} {totalCustomCount === 1 ? 'Custom Item' : 'Custom Items'}
            </span>
          </div>

          {/* Sub-tabs: Custom Orders vs Products */}
          <div style={{display: 'flex', gap: 10, marginBottom: 20, borderBottom: '1px solid var(--line)', paddingBottom: 14}}>
            <button
              type="button"
              onClick={() => setCustomSubTab('custom-orders')}
              style={{
                padding: '9px 20px',
                borderRadius: 99,
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: 'pointer',
                border: '1.5px solid ' + (customSubTab === 'custom-orders' ? 'var(--blue)' : 'var(--line)'),
                background: customSubTab === 'custom-orders' ? 'var(--blue)' : '#fff',
                color: customSubTab === 'custom-orders' ? '#fff' : 'var(--ink)',
                boxShadow: customSubTab === 'custom-orders' ? '0 4px 14px rgba(36,60,143,0.22)' : 'none',
                transition: 'all 0.2s ease',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <IconSparkles size={16} color={customSubTab === 'custom-orders' ? '#fff' : 'var(--blue)'} />
              Custom Orders ({customOrdersList.length})
            </button>
            <button
              type="button"
              onClick={() => setCustomSubTab('products')}
              style={{
                padding: '9px 20px',
                borderRadius: 99,
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: 'pointer',
                border: '1.5px solid ' + (customSubTab === 'products' ? 'var(--blue)' : 'var(--line)'),
                background: customSubTab === 'products' ? 'var(--blue)' : '#fff',
                color: customSubTab === 'products' ? '#fff' : 'var(--ink)',
                boxShadow: customSubTab === 'products' ? '0 4px 14px rgba(36,60,143,0.22)' : 'none',
                transition: 'all 0.2s ease',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <IconShoppingBag size={16} color={customSubTab === 'products' ? '#fff' : 'var(--blue)'} />
              Products ({(user.customProducts || []).length})
            </button>
          </div>

          {customSubTab === 'products' && (
            <MyShop
              products={user.customProducts || []}
              onBuy={(p, price) => {
                cart.buyNow({
                  id: p._id,
                  name: p.title || p.name || 'Custom Product',
                  price,
                  image: p.cover_img || p.design_img,
                  slug: p.slug || 'custom-print',
                  qikink_sku: p.qikink_sku || 'UMCM-Wh-11oz'
                }, 1);
                router.push('/checkout?mode=buynow');
              }}
            />
          )}

          {customSubTab === 'custom-orders' && (
            <>
              {customOrdersList.length === 0 ? (
                <div className="box ac-empty-box" style={{padding: '52px 24px', textAlign: 'center', borderRadius: 24}}>
                  <div className="ac-empty-ic" style={{width: 60, height: 60, background: 'var(--bg)', borderRadius: '50%', display: 'grid', placeItems: 'center', margin: '0 auto 16px', color: 'var(--mute)'}}>
                    <IconSparkles size={26} />
                  </div>
                  <h3 style={{fontSize: '1.25rem', fontWeight: 700, marginBottom: 8, color: 'var(--ink)'}}>No custom orders created yet</h3>
                  <p style={{color: 'var(--mute)', marginBottom: 24, fontSize: '0.95rem', maxWidth: '42ch', margin: '0 auto 24px'}}>
                    Create personalized mugs and custom artwork sipware with our custom studio!
                  </p>
                  <Link href="/custom-print" className="btn" style={{padding: '12px 32px', borderRadius: 99, fontWeight: 700}}>
                    Create Custom Order <IconArrowRight size={16} />
                  </Link>
                </div>
              ) : (
                <div style={{display: 'grid', gap: 20}}>
                  {/* Render Custom Orders */}
                  {customOrdersList.map((co, idx) => {
                  const dateStr = co.created_at ? new Date(co.created_at).toLocaleDateString('en-IN', {day: 'numeric', month: 'short', year: 'numeric'}) : 'Recent';
                  const status = co.status || 'pending_review';
                  const isFeedbackOpen = feedbackInputOpen[co._id];

                  return (
                    <div key={co._id || idx} className="box ac-card-hover" style={{padding: 24, borderRadius: 24, border: '1px solid var(--line)'}}>
                      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, paddingBottom: 16, borderBottom: '1px solid var(--line)'}}>
                        <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
                          {co.design_img_url ? (
                            <a href={co.design_img_url} target="_blank" rel="noopener noreferrer" title="View full design">
                              <img
                                src={co.design_img_url}
                                alt="Custom Design"
                                style={{width: 56, height: 56, objectFit: 'cover', borderRadius: 12, background: '#eee', border: '1px solid var(--line)'}}
                              />
                            </a>
                          ) : (
                            <div style={{width: 56, height: 56, background: 'var(--bg)', borderRadius: 12, display: 'grid', placeItems: 'center', color: 'var(--mute)'}}>
                              <IconSparkles size={22} />
                            </div>
                          )}
                          <div>
                            <div style={{fontWeight: 800, fontSize: '1.05rem', color: 'var(--ink)'}}>{co.product_type || 'Custom Ceramic Mug'}</div>
                            <span style={{fontSize: '0.85rem', color: 'var(--mute)'}}>Created on {dateStr} · Qty: {co.quantity || 1}</span>
                          </div>
                        </div>
                        <div style={{textAlign: 'right'}}>
                          {(() => {
                            const discountSum = Number(cart?.config?.gen_discount || 0) + Number(cart?.config?.sale_discount || 0);
                            return (
                              <div style={{fontWeight: 800, fontSize: '1.1rem', color: 'var(--ink)', display: 'flex', alignItems: 'baseline', gap: 6, justifyContent: 'flex-end'}}>
                                <span>{inr(co.quoted_price)}</span>
                                {Number(co.quoted_price) > 0 && (
                                  <s style={{color: 'var(--mute)', fontSize: '0.85rem', fontWeight: 500}}>
                                    {inr(Number(co.quoted_price) + discountSum)}
                                  </s>
                                )}
                              </div>
                            );
                          })()}
                        </div>
                      </div>

                      {co.msg_note && (
                        <div style={{paddingTop: 16, fontSize: '0.94rem', color: 'var(--ink)'}}>
                          <b style={{color: 'var(--mute)', fontSize: '0.84rem', textTransform: 'uppercase', display: 'block', marginBottom: 4}}>Additional Note Provided:</b>
                          {co.msg_note}
                        </div>
                      )}

                      {co.user_feedback && (
                        <div style={{marginTop: 12, padding: '10px 14px', borderRadius: 12, background: '#fef2f2', fontSize: '0.9rem', color: '#991b1b'}}>
                          <b>Your Revision Feedback:</b> {co.user_feedback}
                        </div>
                      )}

                      {/* Design Previews Gallery at the bottom (only shown when admin has uploaded previews) */}
                      {Boolean(co.proof_images && co.proof_images.length > 0) && (
                        <div style={{marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--line)'}}>
                          <b style={{color: 'var(--mute)', fontSize: '0.84rem', textTransform: 'uppercase', display: 'block', marginBottom: 8}}>
                            Design Previews (✨ Highlighted Chosen Design):
                          </b>
                          <div style={{display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center'}}>
                            {co.proof_images.map((img, i) => {
                              const isSelected = co.selected_preview && co.selected_preview === img;
                              return (
                                <div
                                  key={i}
                                  onClick={() => {
                                    setLightboxModal({ images: co.proof_images, index: i });
                                  }}
                                  title={isSelected ? '✨ Chosen / Finalized Design (Click to preview)' : `View Preview ${i+1} (Click to preview)`}
                                  style={{
                                    display: 'block',
                                    width: 68,
                                    height: 68,
                                    borderRadius: 10,
                                    overflow: 'hidden',
                                    border: isSelected ? '3px solid #16a34a' : '2px solid var(--line)',
                                    background: '#f8fafc',
                                    flexShrink: 0,
                                    position: 'relative',
                                    cursor: 'pointer',
                                    boxShadow: isSelected ? '0 4px 12px rgba(22, 163, 74, 0.3)' : 'none'
                                  }}
                                >
                                  <img src={img} alt={`Preview ${i+1}`} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                                  {isSelected && (
                                    <span style={{
                                      position: 'absolute',
                                      bottom: 0,
                                      left: 0,
                                      right: 0,
                                      background: '#16a34a',
                                      color: '#fff',
                                      fontSize: '0.55rem',
                                      fontWeight: 800,
                                      textAlign: 'center',
                                      padding: '2px 0'
                                    }}>
                                      CHOSEN
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {status === 'ready_to_buy' || Boolean(co.linked_product_id) ? (
                        <div style={{marginTop: 14, padding: '16px 20px', borderRadius: 16, background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', fontSize: '0.92rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap', lineHeight: 1.5}}>
                          <div style={{display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 260}}>
                            <div style={{width: 42, height: 42, borderRadius: '50%', background: '#dcfce7', flexShrink: 0, display: 'grid', placeItems: 'center'}}>
                              <IconSparkles size={22} color="#166534" />
                            </div>
                            <div style={{flex: 1}}>
                              <div style={{fontSize: '1rem', fontWeight: 800}}>✨ Your Custom Product is Ready!</div>
                              Product set up by our team. Click <b>Buy Now</b> to place order via standard checkout!
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              cart.buyNow({
                                id: co.linked_product_id || co._id,
                                name: co.product_type || 'Custom Drinkware',
                                price: co.quoted_price || 299,
                                image: co.selected_preview || co.proof_images?.[0] || co.design_img_url,
                                slug: 'custom-print',
                                qikink_sku: co.qikink_sku || 'UMCM-Wh-11oz',
                                custom_order_id: co._id
                              }, co.quantity || 1);
                              router.push('/checkout');
                            }}
                            className="btn"
                            style={{padding: '10px 24px', borderRadius: 99, fontSize: '0.9rem', fontWeight: 800, background: '#16a34a', color: '#fff', border: 0, whiteSpace: 'nowrap', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8}}
                          >
                            🛒 Buy Now ({inr(co.quoted_price)}) ↗
                          </button>
                        </div>
                      ) : status === 'processing' ? (
                        <div style={{marginTop: 14, padding: '14px 20px', borderRadius: 14, background: '#eff6ff', border: '1px solid #bfdbfe', color: '#1e40af', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', lineHeight: 1.5}}>
                          <div style={{display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 260}}>
                            <div style={{width: 36, height: 36, borderRadius: '50%', background: '#dbeafe', flexShrink: 0, display: 'grid', placeItems: 'center'}}>
                              <IconPackage size={18} color="#1e40af" />
                            </div>
                            <div style={{flex: 1}}>
                              <b>Order Processing &amp; Printing!</b> {co.qikink_order_id ? `Linked Qikink ID: ${co.qikink_order_id}. ` : ''}Your order is currently being printed and prepared for dispatch.
                            </div>
                          </div>
                          {co.order_id ? (
                            <Link href={`/order/${co.order_id}`} className="btn" style={{padding: '8px 18px', borderRadius: 99, fontSize: '0.84rem', fontWeight: 700, whiteSpace: 'nowrap'}}>
                              Track Order ↗
                            </Link>
                          ) : (
                            <button type="button" onClick={() => setActiveTab('orders')} className="btn" style={{padding: '8px 18px', borderRadius: 99, fontSize: '0.84rem', fontWeight: 700, whiteSpace: 'nowrap'}}>
                              Track Order ↗
                            </button>
                          )}
                        </div>
                      ) : (status === 'order_placed' || Boolean(co.order_id)) ? (
                        <div style={{marginTop: 14, padding: '14px 20px', borderRadius: 14, background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', lineHeight: 1.5}}>
                          <div style={{display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 260}}>
                            <div style={{width: 36, height: 36, borderRadius: '50%', background: '#dcfce7', flexShrink: 0, display: 'grid', placeItems: 'center'}}>
                              <IconPackage size={18} color="#166534" />
                            </div>
                            <div style={{flex: 1}}>
                              <b>Order Confirmed!</b> We&apos;re carefully preparing your Sipware and getting it ready for dispatch.
                            </div>
                          </div>
                          {co.order_id ? (
                            <Link href={`/order/${co.order_id}`} className="btn" style={{padding: '8px 18px', borderRadius: 99, fontSize: '0.84rem', fontWeight: 700, whiteSpace: 'nowrap'}}>
                              Track Order ↗
                            </Link>
                          ) : (
                            <button type="button" onClick={() => setActiveTab('orders')} className="btn" style={{padding: '8px 18px', borderRadius: 99, fontSize: '0.84rem', fontWeight: 700, whiteSpace: 'nowrap'}}>
                              Track Order ↗
                            </button>
                          )}
                        </div>
                      ) : (
                        <>
                          {status === 'pending_review' && (
                            <div style={{marginTop: 14, padding: '14px 20px', borderRadius: 14, background: '#fef9c3', border: '1px solid #fef08a', color: '#854d0e', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 12, lineHeight: 1.5}}>
                              <div style={{width: 36, height: 36, borderRadius: '50%', background: '#fef08a', flexShrink: 0, display: 'grid', placeItems: 'center'}}>
                                <IconClock size={18} color="#854d0e" />
                              </div>
                              <div style={{flex: 1}}>
                                <b>Waiting for Admin Previews:</b> Our design team is preparing your previews (Center, Left, Right angles). Once sent to your email, action buttons will be enabled.
                              </div>
                            </div>
                          )}

                          {status === 'proof_sent' && (
                            <div style={{marginTop: 14, padding: '14px 20px', borderRadius: 14, background: '#ede9fe', border: '1px solid #ddd6fe', color: '#6d28d9', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 12, lineHeight: 1.5}}>
                              <div style={{width: 36, height: 36, borderRadius: '50%', background: '#ddd6fe', flexShrink: 0, display: 'grid', placeItems: 'center'}}>
                                <IconSparkles size={18} color="#6d28d9" />
                              </div>
                              <div style={{flex: 1}}>
                                <b>Design Previews Ready!</b> Please review your design previews below and choose your preferred option to approve or request changes.
                              </div>
                            </div>
                          )}

                          {status === 'approved' && (
                            <div style={{marginTop: 14, padding: '14px 20px', borderRadius: 14, background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 12, lineHeight: 1.5}}>
                              <div style={{width: 36, height: 36, borderRadius: '50%', background: '#dcfce7', flexShrink: 0, display: 'grid', placeItems: 'center'}}>
                                <IconCheck size={18} color="#166534" />
                              </div>
                              <div style={{flex: 1}}>
                                <b>Design Approved!</b> Our team is setting up your private custom product. You can purchase it here shortly!
                              </div>
                            </div>
                          )}

                          {status === 'changes_requested' && (
                            <div style={{marginTop: 14, padding: '14px 20px', borderRadius: 14, background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 12, lineHeight: 1.5}}>
                              <div style={{width: 36, height: 36, borderRadius: '50%', background: '#fee2e2', flexShrink: 0, display: 'grid', placeItems: 'center'}}>
                                <IconRefresh size={18} color="#991b1b" />
                              </div>
                              <div style={{flex: 1}}>
                                <b>Changes Requested:</b> Your revision feedback has been sent to our design team. We are updating your design previews and will notify you soon.
                              </div>
                            </div>
                          )}

                          {status !== 'approved' && (
                            <div className="ac-custom-status" style={{marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--line)', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', flexWrap: 'wrap', gap: 12}}>
                              <div style={{display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap'}}>
                                {(() => {
                                  const isWaiting = status === 'pending_review' || status === 'changes_requested';
                                  return (
                                    <>
                                      <button
                                        type="button"
                                        disabled={isWaiting}
                                        title={isWaiting ? 'Waiting for admin design previews / updates' : ''}
                                        onClick={() => {
                                          if (isWaiting) return;
                                          setApprovalModalOrder(co);
                                          setSelectedPreviewImg(co.proof_images?.[0] || co.design_img_url || '');
                                        }}
                                        className="btn"
                                        style={{
                                          padding: '10px 20px',
                                          borderRadius: 99,
                                          fontSize: '0.86rem',
                                          background: isWaiting ? '#94a3b8' : '#16a34a',
                                          color: '#fff',
                                          border: 0,
                                          fontWeight: 700,
                                          cursor: isWaiting ? 'not-allowed' : 'pointer',
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          gap: 8,
                                          opacity: isWaiting ? 0.65 : 1
                                        }}
                                      >
                                        <IconCheck size={16} color="#fff" /> Approve Design
                                      </button>
                                      <button
                                        type="button"
                                        disabled={isWaiting}
                                        title={isWaiting ? 'Waiting for admin design previews / updates' : ''}
                                        onClick={() => {
                                          if (isWaiting) return;
                                          setFeedbackInputOpen(prev => ({ ...prev, [co._id]: !isFeedbackOpen }));
                                        }}
                                        style={{
                                          padding: '10px 20px',
                                          borderRadius: 99,
                                          fontSize: '0.86rem',
                                          background: '#f1f5f9',
                                          color: isWaiting ? '#94a3b8' : '#334155',
                                          border: '1px solid var(--line)',
                                          fontWeight: 700,
                                          cursor: isWaiting ? 'not-allowed' : 'pointer',
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          gap: 8,
                                          opacity: isWaiting ? 0.65 : 1
                                        }}
                                      >
                                        <IconRefresh size={16} color={isWaiting ? '#94a3b8' : '#334155'} /> {isFeedbackOpen ? 'Cancel' : 'Request Changes'}
                                      </button>
                                    </>
                                  );
                                })()}
                              </div>
                            </div>
                          )}
                        </>
                      )}

                      {isFeedbackOpen && (
                        <div style={{marginTop: 14, padding: 14, borderRadius: 14, background: '#f8fafc', border: '1px solid var(--line)', display: 'grid', gap: 10}}>
                          <label style={{fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink)'}}>What changes would you like in your design?</label>
                          <textarea
                            rows={2}
                            value={orderFeedback[co._id] || ''}
                            onChange={e => setOrderFeedback({ ...orderFeedback, [co._id]: e.target.value })}
                            placeholder="E.g. Please make the text slightly larger or center the logo..."
                            style={{width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--line)', fontSize: '0.9rem'}}
                          />
                          <div style={{textAlign: 'right'}}>
                            <button
                              type="button"
                              onClick={() => handleUpdateCustomOrderStatus(co._id, 'changes_requested', orderFeedback[co._id] || '')}
                              className="btn"
                              style={{padding: '8px 20px', borderRadius: 99, fontSize: '0.84rem', fontWeight: 700}}
                            >
                              Submit Change Request
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
          )}
        </div>
      )}

      {approvalModalOrder && (
        <div style={{position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(4px)', zIndex: 9999, display: 'grid', placeItems: 'center', padding: 16, boxSizing: 'border-box'}}>
              <div className="box ac-approval-card" style={{maxWidth: 500, width: '100%', padding: 28, borderRadius: 24, background: '#fff', display: 'grid', gap: 16, boxSizing: 'border-box'}}>
                {modalSuccessMessage ? (
                  <div style={{textAlign: 'center', padding: '12px 0', display: 'grid', gap: 14, justifyItems: 'center'}}>
                    <div style={{width: 60, height: 60, borderRadius: '50%', background: '#dcfce7', color: '#16a34a', display: 'grid', placeItems: 'center'}}>
                      <IconCheck size={30} />
                    </div>
                    <h3 style={{margin: 0, fontSize: '1.25rem', fontWeight: 800, color: 'var(--ink)'}}>✓ Design Approved!</h3>
                    <p style={{color: 'var(--mute)', fontSize: '0.94rem', lineHeight: 1.55, margin: 0, maxWidth: 420, whiteSpace: 'pre-line'}}>
                      {modalSuccessMessage}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setApprovalModalOrder(null);
                        setModalSuccessMessage('');
                      }}
                      className="btn"
                      style={{padding: '10px 32px', borderRadius: 99, fontWeight: 700, marginTop: 6}}
                    >
                      Done / View Custom Orders
                    </button>
                  </div>
                ) : (
                  <>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                      <h3 style={{margin: 0, fontSize: '1.2rem', fontWeight: 800}}>Select Preferred Design Preview &amp; Approve</h3>
                      <button type="button" onClick={() => setApprovalModalOrder(null)} style={{background: '#f1f5f9', border: 0, width: 32, height: 32, borderRadius: '50%', cursor: 'pointer', fontWeight: 700}}>✕</button>
                    </div>
                    <p style={{color: 'var(--mute)', fontSize: '0.9rem', margin: 0}}>
                      Choose your preferred preview angle/image for <b>{approvalModalOrder.product_type}</b> before confirming your approval:
                    </p>

                    <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(95px, 1fr))', gap: 12}}>
                      {(approvalModalOrder.proof_images && approvalModalOrder.proof_images.length > 0 ? approvalModalOrder.proof_images : [approvalModalOrder.design_img_url]).map((imgUrl, i) => (
                        <div
                          key={i}
                          onClick={() => setSelectedPreviewImg(imgUrl)}
                          style={{
                            border: selectedPreviewImg === imgUrl ? '2px solid var(--blue)' : '2px solid var(--line)',
                            borderRadius: 12,
                            overflow: 'hidden',
                            cursor: 'pointer',
                            background: '#f8fafc',
                            padding: 4,
                            textAlign: 'center'
                          }}
                        >
                          <img src={imgUrl} alt={`Preview ${i+1}`} style={{width: '100%', height: 85, objectFit: 'cover', borderRadius: 8}} />
                          <span style={{fontSize: '0.74rem', fontWeight: 700, color: 'var(--ink)'}}>Option {i+1}</span>
                        </div>
                      ))}
                    </div>

                    <div className="ac-approval-actions" style={{display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10, flexWrap: 'wrap'}}>
                      <button type="button" onClick={() => setApprovalModalOrder(null)} style={{padding: '10px 20px', borderRadius: 99, background: '#f1f5f9', border: 0, fontWeight: 700, cursor: 'pointer'}}>Cancel</button>
                      <button
                        type="button"
                        disabled={isSubmittingStatus}
                        onClick={handleConfirmApproveDesign}
                        className="btn"
                        style={{padding: '10px 24px', borderRadius: 99, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 8, opacity: isSubmittingStatus ? 0.7 : 1}}
                      >
                        <span>{isSubmittingStatus ? 'Approving...' : 'Approve Design'}</span>
                        <IconCheck size={16} color="#fff" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

      {/* Tab 4: Personal Information */}
      {activeTab === 'personal' && (
        <div className="box ac-tab-pane" style={{padding: '32px 36px', borderRadius: 24, width: '100%'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12}}>
            <div>
              <h2 style={{fontSize: '1.35rem', fontWeight: 800, marginBottom: 6, color: 'var(--ink)'}}>
                Personal Information
              </h2>
              <p style={{color: 'var(--mute)', fontSize: '0.92rem', margin: 0}}>
                Update your account details and contact information.
              </p>
            </div>
            {!isEditingPersonal && (
              <button
                type="button"
                onClick={() => setIsEditingPersonal(true)}
                className="btn"
                style={{display: 'inline-flex', alignItems: 'center', gap: 8, padding: '11px 22px', borderRadius: 99, fontWeight: 700, fontSize: '0.9rem'}}
              >
                <IconEdit size={16} color="#fff" /> Edit Details
              </button>
            )}
          </div>

          <form onSubmit={savePersonalInfo} style={{display: 'grid', gap: 18}}>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 18}}>
              <div>
                <label style={{display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: 6, color: 'var(--ink)'}}>
                  Full Name
                </label>
                <input
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  disabled={!isEditingPersonal}
                  required
                  placeholder="Your Full Name"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '13px 16px',
                    borderRadius: 12,
                    border: '1px solid var(--line)',
                    fontSize: '0.96rem',
                    background: isEditingPersonal ? '#fff' : 'var(--bg)',
                    color: isEditingPersonal ? 'var(--ink)' : 'var(--mute)',
                    cursor: isEditingPersonal ? 'text' : 'not-allowed'
                  }}
                />
              </div>

              <div>
                <label style={{display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: 6, color: 'var(--ink)'}}>
                  Phone Number
                </label>
                <input
                  value={editPhone}
                  onChange={e => setEditPhone(e.target.value)}
                  disabled={!isEditingPersonal}
                  placeholder="+91 98765 43210"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '13px 16px',
                    borderRadius: 12,
                    border: '1px solid var(--line)',
                    fontSize: '0.96rem',
                    background: isEditingPersonal ? '#fff' : 'var(--bg)',
                    color: isEditingPersonal ? 'var(--ink)' : 'var(--mute)',
                    cursor: isEditingPersonal ? 'text' : 'not-allowed'
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: 6, color: 'var(--ink)'}}>
                Email Address
              </label>
              <input
                value={user.email}
                disabled
                style={{width: '100%', boxSizing: 'border-box', padding: '13px 16px', borderRadius: 12, border: '1px solid var(--line)', background: 'var(--bg)', color: 'var(--mute)', fontSize: '0.96rem', cursor: 'not-allowed'}}
              />
              <span style={{fontSize: '0.78rem', color: 'var(--mute)', marginTop: 4, display: 'block'}}>
                Email address is linked to your account and cannot be changed directly.
              </span>
            </div>

            {personalMsg && (
              <div style={{
                padding: '12px 16px',
                borderRadius: 12,
                fontSize: '0.9rem',
                fontWeight: 600,
                background: personalMsg.includes('success') ? '#edf7ed' : '#fdf4f4',
                color: personalMsg.includes('success') ? '#1e4620' : '#b3261e'
              }}>
                {personalMsg}
              </div>
            )}

            {isEditingPersonal && (
              <div style={{display: 'flex', justifyContent: 'flex-end', gap: 12}}>
                <button
                  type="button"
                  onClick={() => {
                    setEditName(user.name || '');
                    setEditPhone(user.phone || '');
                    setIsEditingPersonal(false);
                    setPersonalMsg('');
                  }}
                  className="btn ghost"
                  style={{padding: '12px 24px', borderRadius: 99, fontWeight: 700, fontSize: '0.9rem'}}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPersonal}
                  className="btn"
                  style={{padding: '12px 28px', borderRadius: 99, fontWeight: 700, fontSize: '0.9rem'}}
                >
                  {savingPersonal ? 'Saving...' : 'Save Personal Details'}
                </button>
              </div>
            )}
          </form>

          {/* Password & Security Section */}
          <div className="box" style={{marginTop: 28, padding: '24px 28px', borderRadius: 20, background: '#f8fafc', border: '1px solid var(--line)'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16}}>
              <div>
                <h3 style={{fontSize: '1.1rem', fontWeight: 800, margin: '0 0 6px', color: 'var(--ink)'}}>Password &amp; Security</h3>
                <p style={{color: 'var(--mute)', fontSize: '0.9rem', margin: 0}}>
                  Create a password to login faster on future visits without needing email verification codes.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPwStep('request');
                  setResetCode('');
                  setNewPassword('');
                  setPwMsg('');
                  setShowPasswordModal(true);
                }}
                className="btn"
                style={{padding: '10px 22px', borderRadius: 99, fontSize: '0.88rem', fontWeight: 700}}
              >
                Forgot or Change Password
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Manage Addresses */}
      {activeTab === 'addresses' && (
        <div className="ac-tab-pane">
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12}}>
            <div>
              <h2 style={{fontSize: '1.35rem', fontWeight: 800, color: 'var(--ink)', margin: 0}}>
                Shipping Addresses
              </h2>
              <p style={{color: 'var(--mute)', fontSize: '0.92rem', margin: '4px 0 0'}}>
                Manage your saved delivery locations for fast checkout.
              </p>
            </div>

            {!showAddrForm && (
              <button
                onClick={() => {
                  setEditingAddrId(null);
                  setNewTag('');
                  setNewStreet('');
                  setNewCity('');
                  setNewState('');
                  setNewPincode('');
                  setNewPhone('');
                  setIsDefault(false);
                  setShowAddrForm(true);
                }}
                className="btn"
                style={{display: 'inline-flex', alignItems: 'center', gap: 8, padding: '11px 22px', borderRadius: 99, fontWeight: 700, fontSize: '0.9rem'}}
              >
                <IconPlus size={16} /> Add New Address
              </button>
            )}
          </div>

          {/* Add / Edit Address Form */}
          {showAddrForm && (
            <div className="box" style={{padding: '32px 28px', borderRadius: 24, marginBottom: 28, width: '100%'}}>
              <h3 style={{fontSize: '1.15rem', fontWeight: 800, marginBottom: 18, color: 'var(--ink)'}}>
                {editingAddrId ? 'Edit Shipping Address' : 'Add Shipping Address'}
              </h3>

              <form onSubmit={saveAddress} style={{display: 'grid', gap: 16}}>
                <div>
                  <label style={{display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 5, color: 'var(--ink)'}}>
                    Address Name Tag (Mandatory)
                  </label>
                  <input
                    required
                    autoComplete="off"
                    name="address_tag"
                    placeholder="e.g. Home, Office, Home PG"
                    value={newTag}
                    onChange={e => setNewTag(e.target.value)}
                    style={{width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--line)'}}
                  />
                </div>

                <div>
                  <label style={{display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 5, color: 'var(--ink)'}}>
                    Street Address &amp; House/Flat No.
                  </label>
                  <input
                    required
                    autoComplete="street-address"
                    placeholder="e.g. Flat 302, Green Valley Apartments, MG Road"
                    value={newStreet}
                    onChange={e => setNewStreet(e.target.value)}
                    style={{width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--line)'}}
                  />
                </div>

                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14}} className="f2">
                  <div>
                    <label style={{display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 5, color: 'var(--ink)'}}>City</label>
                    <input
                      required
                      autoComplete="address-level2"
                      placeholder="e.g. Mumbai"
                      value={newCity}
                      onChange={e => setNewCity(e.target.value)}
                      style={{width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--line)'}}
                    />
                  </div>
                  <div>
                    <label style={{display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 5, color: 'var(--ink)'}}>State</label>
                    <input
                      required
                      autoComplete="address-level1"
                      placeholder="e.g. Maharashtra"
                      value={newState}
                      onChange={e => setNewState(e.target.value)}
                      style={{width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--line)'}}
                    />
                  </div>
                </div>

                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14}} className="f2">
                  <div>
                    <label style={{display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 5, color: 'var(--ink)'}}>Pincode</label>
                    <input
                      required
                      autoComplete="postal-code"
                      placeholder="e.g. 400001"
                      value={newPincode}
                      onChange={e => setNewPincode(e.target.value)}
                      style={{width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--line)'}}
                    />
                  </div>
                  <div>
                    <label style={{display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 5, color: 'var(--ink)'}}>Phone</label>
                    <input
                      required
                      autoComplete="tel"
                      placeholder="+91 98765 43210"
                      value={newPhone}
                      onChange={e => setNewPhone(e.target.value)}
                      style={{width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--line)'}}
                    />
                  </div>
                </div>

                <div style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 4}}>
                  <input
                    type="checkbox"
                    id="defAddr"
                    checked={isDefault}
                    onChange={e => setIsDefault(e.target.checked)}
                    style={{width: 18, height: 18, cursor: 'pointer'}}
                  />
                  <label htmlFor="defAddr" style={{fontSize: '0.9rem', fontWeight: 600, color: 'var(--ink)', cursor: 'pointer'}}>
                    Set as default shipping address
                  </label>
                </div>

                <div style={{display: 'flex', gap: 12, marginTop: 10}}>
                  <button type="submit" disabled={savingAddr} className="btn" style={{padding: '12px 28px', borderRadius: 99, fontWeight: 700}}>
                    {savingAddr ? 'Saving...' : (editingAddrId ? 'Update Address' : 'Save Address')}
                  </button>
                  <button type="button" onClick={() => { setShowAddrForm(false); setEditingAddrId(null); }} className="btn ghost" style={{padding: '12px 24px', borderRadius: 99, fontWeight: 600}}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* List of Saved Addresses (Hidden while adding/editing form is open) */}
          {!showAddrForm && (
            addresses.length === 0 ? (
              <div className="box ac-empty-box" style={{padding: '48px 24px', textAlign: 'center', borderRadius: 24}}>
                <div className="ac-empty-ic" style={{width: 56, height: 56, background: 'var(--bg)', borderRadius: '50%', display: 'grid', placeItems: 'center', margin: '0 auto 16px', color: 'var(--mute)'}}>
                  <IconMapPin size={24} />
                </div>
                <h3 style={{fontSize: '1.2rem', fontWeight: 700, marginBottom: 8, color: 'var(--ink)'}}>No addresses saved yet</h3>
                <p style={{color: 'var(--mute)', marginBottom: 20, fontSize: '0.95rem'}}>
                  Add your shipping address for quicker checkout on future orders.
                </p>
                <button
                  onClick={() => {
                    setEditingAddrId(null);
                    setNewTag('');
                    setNewStreet('');
                    setNewCity('');
                    setNewState('');
                    setNewPincode('');
                    setNewPhone('');
                    setIsDefault(false);
                    setShowAddrForm(true);
                  }}
                  className="btn"
                  style={{padding: '12px 26px', borderRadius: 99, fontWeight: 700}}
                >
                  + Add Address
                </button>
              </div>
            ) : (
              <div className="ac-address-grid" style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20}}>
                {addresses.map((a, idx) => (
                  <div key={a.id || idx} className="box ac-card-hover" style={{padding: 24, borderRadius: 24, border: '1px solid var(--line)', position: 'relative'}}>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12}}>
                      <div style={{display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap'}}>
                        <b style={{fontSize: '1.05rem', color: 'var(--ink)'}}>{a.tag || `Address #${idx + 1}`}</b>
                        {a.isDefault && (
                          <span style={{fontSize: '0.75rem', fontWeight: 700, background: 'rgba(36,60,143,0.1)', color: 'var(--blue)', padding: '2px 10px', borderRadius: 99}}>
                            DEFAULT
                          </span>
                        )}
                      </div>
                      <div style={{display: 'flex', gap: 10, alignItems: 'center'}}>
                        <button
                          onClick={() => startEditAddress(a)}
                          style={{background: 'none', border: 'none', color: 'var(--blue)', cursor: 'pointer', padding: 4}}
                          title="Edit Address"
                        >
                          <IconEdit size={18} />
                        </button>
                        <button
                          onClick={() => deleteAddress(a.id)}
                          style={{background: 'none', border: 'none', color: '#b3261e', cursor: 'pointer', padding: 4}}
                          title="Delete Address"
                        >
                          <IconTrash size={18} />
                        </button>
                      </div>
                    </div>

                    <p style={{fontSize: '0.95rem', color: 'var(--ink)', lineHeight: 1.5, margin: '0 0 10px'}}>
                      {a.street}
                    </p>
                    <p style={{fontSize: '0.88rem', color: 'var(--mute)', margin: '0 0 6px'}}>
                      {a.city}, {a.state} - <b>{a.pincode}</b>
                    </p>
                    {a.phone && (
                      <p style={{fontSize: '0.85rem', color: 'var(--mute)', margin: 0}}>
                        Phone: {a.phone}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      )}

      {showPasswordModal && (
        <div style={{position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)', zIndex: 9999, display: 'grid', placeItems: 'center', padding: 16, boxSizing: 'border-box'}}>
          <div className="box" style={{maxWidth: 440, width: '100%', padding: 28, borderRadius: 24, background: '#fff', display: 'grid', gap: 16, boxSizing: 'border-box', boxShadow: '0 20px 50px rgba(0,0,0,0.2)'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <h3 style={{margin: 0, fontSize: '1.2rem', fontWeight: 800, color: 'var(--ink)'}}>Change or Create Password</h3>
              <button type="button" onClick={() => { setShowPasswordModal(false); setPwStep('request'); setResetCode(''); setNewPassword(''); setPwMsg(''); }} style={{background: '#f1f5f9', border: 0, width: 32, height: 32, borderRadius: '50%', cursor: 'pointer', fontWeight: 700}}>✕</button>
            </div>

            {pwStep === 'request' ? (
              <div style={{display: 'grid', gap: 14}}>
                <p style={{color: 'var(--mute)', fontSize: '0.92rem', margin: 0, lineHeight: 1.5}}>
                  We will send a 6-digit verification code to your registered email (<b>{user.email}</b>) to change or create your password.
                </p>
                {pwMsg && <div style={{padding: '10px 14px', borderRadius: 10, fontSize: '0.88rem', background: '#fdf4f4', color: '#b3261e'}}>{pwMsg}</div>}
                <div style={{display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6}}>
                  <button
                    type="button"
                    onClick={() => { setShowPasswordModal(false); setPwMsg(''); }}
                    style={{padding: '10px 20px', borderRadius: 99, background: '#f1f5f9', border: 0, fontWeight: 700, cursor: 'pointer'}}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={pwLoading}
                    onClick={async () => {
                      setPwLoading(true);
                      setPwMsg('');
                      try {
                        const res = await fetch('/api/users/send-code', {
                          method: 'POST',
                          headers: {'Content-Type': 'application/json'},
                          body: JSON.stringify({ email: user.email, purpose: 'reset' })
                        });
                        const d = await res.json();
                        if (res.ok) {
                          setPwStep('verify');
                          setPwMsg('');
                        } else {
                          setPwMsg(d.error || 'Failed to send verification code.');
                        }
                      } catch {
                        setPwMsg('An error occurred.');
                      } finally {
                        setPwLoading(false);
                      }
                    }}
                    className="btn"
                    style={{padding: '10px 24px', borderRadius: 99, fontWeight: 700, opacity: pwLoading ? 0.7 : 1}}
                  >
                    {pwLoading ? 'Sending Code...' : 'Send Verification Code'}
                  </button>
                </div>
              </div>
            ) : (
              <div style={{display: 'grid', gap: 14}}>
                <p style={{color: 'var(--mute)', fontSize: '0.92rem', margin: 0, lineHeight: 1.5}}>
                  Enter the 6-digit code sent to <b>{user.email}</b> and your new password.
                </p>
                <div>
                  <label style={{display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 4, color: 'var(--ink)'}}>6-Digit Code</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="123456"
                    value={resetCode}
                    onChange={e => setResetCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    style={{width: '100%', boxSizing: 'border-box', padding: '11px 14px', borderRadius: 10, border: '1.5px solid var(--line)', fontSize: '1rem', letterSpacing: '.15em', fontWeight: 700}}
                  />
                </div>
                <div>
                  <label style={{display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 4, color: 'var(--ink)'}}>New Password (min 8 chars)</label>
                  <input
                    type="password"
                    placeholder="At least 8 characters with letters & numbers"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    style={{width: '100%', boxSizing: 'border-box', padding: '11px 14px', borderRadius: 10, border: '1.5px solid var(--line)', fontSize: '0.95rem'}}
                  />
                </div>
                {pwMsg && <div style={{padding: '10px 14px', borderRadius: 10, fontSize: '0.88rem', background: pwMsg.includes('successfully') ? '#edf7ed' : '#fdf4f4', color: pwMsg.includes('successfully') ? '#1e4620' : '#b3261e'}}>{pwMsg}</div>}
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6}}>
                  <button
                    type="button"
                    onClick={() => setPwStep('request')}
                    style={{background: 'none', border: 0, color: 'var(--blue)', fontWeight: 700, cursor: 'pointer', fontSize: '0.88rem'}}
                  >
                    ← Resend Code
                  </button>
                  <div style={{display: 'flex', gap: 10}}>
                    <button
                      type="button"
                      onClick={() => { setShowPasswordModal(false); setPwStep('request'); setResetCode(''); setNewPassword(''); setPwMsg(''); }}
                      style={{padding: '10px 18px', borderRadius: 99, background: '#f1f5f9', border: 0, fontWeight: 700, cursor: 'pointer'}}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={pwLoading || resetCode.length < 6 || newPassword.length < 8}
                      onClick={async () => {
                        setPwLoading(true);
                        setPwMsg('');
                        try {
                          const vRes = await fetch('/api/users/verify-code', {
                            method: 'POST',
                            headers: {'Content-Type': 'application/json'},
                            body: JSON.stringify({ email: user.email, code: resetCode.trim(), purpose: 'reset' })
                          });
                          const vData = await vRes.json();
                          if (!vRes.ok) {
                            setPwMsg(vData.error || 'Invalid verification code.');
                            setPwLoading(false);
                            return;
                          }
                          const token = vData.verificationToken;

                          const r = await fetch('/api/users/reset-password', {
                            method: 'POST',
                            headers: {'Content-Type': 'application/json'},
                            body: JSON.stringify({ email: user.email, newPassword, verificationToken: token })
                          });
                          const d = await r.json();
                          if (r.ok) {
                            setPwMsg('Password updated successfully!');
                            setTimeout(() => {
                              setShowPasswordModal(false);
                              setPwStep('request');
                              setResetCode('');
                              setNewPassword('');
                              setPwMsg('');
                            }, 2000);
                          } else {
                            setPwMsg(d.error || 'Failed to update password.');
                          }
                        } catch {
                          setPwMsg('An error occurred.');
                        } finally {
                          setPwLoading(false);
                        }
                      }}
                      className="btn"
                      style={{padding: '10px 24px', borderRadius: 99, fontWeight: 700, opacity: (resetCode.length < 6 || newPassword.length < 8) ? 0.6 : 1}}
                    >
                      {pwLoading ? 'Updating...' : 'Update Password'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Centered Card Popup Lightbox Modal via Portal to cover full viewport + header */}
      {mounted && lightboxModal && createPortal(
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(15, 23, 42, 0.78)',
            backdropFilter: 'blur(8px)',
            padding: 24,
            boxSizing: 'border-box'
          }}
        >
          <div
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: 440,
              background: '#fff',
              borderRadius: 20,
              overflow: 'hidden',
              boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.4)',
              border: '1px solid var(--line)',
              display: 'flex',
              flexDirection: 'column',
              padding: 10,
              boxSizing: 'border-box'
            }}
          >
            {/* Close button inside top right */}
            <button
              type="button"
              onClick={() => setLightboxModal(null)}
              style={{
                position: 'absolute',
                top: 10,
                right: 10,
                zIndex: 10,
                width: 32,
                height: 32,
                borderRadius: '50%',
                border: '1px solid rgba(0,0,0,0.1)',
                background: 'rgba(255,255,255,0.92)',
                color: '#0f172a',
                fontSize: 15,
                fontWeight: 700,
                display: 'grid',
                placeItems: 'center',
                cursor: 'pointer',
                backdropFilter: 'blur(4px)',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
              }}
            >
              ✕
            </button>

            {/* Image box */}
            <div style={{
              width: '100%',
              aspectRatio: '1',
              borderRadius: 14,
              overflow: 'hidden',
              background: '#f1f5f9',
              display: 'grid',
              placeItems: 'center',
              position: 'relative'
            }}>
              <img
                src={lightboxModal.images[lightboxModal.index]}
                alt="Design Preview"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />
              {lightboxModal.images.length > 1 && (
                <div style={{
                  position: 'absolute',
                  bottom: 12,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: 'rgba(15, 23, 42, 0.75)',
                  color: '#fff',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  padding: '4px 12px',
                  borderRadius: 99,
                  backdropFilter: 'blur(4px)'
                }}>
                  {lightboxModal.index + 1} / {lightboxModal.images.length}
                </div>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
