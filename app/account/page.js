'use client';

import {useState, useEffect} from 'react';
import Link from 'next/link';
import Loading from '../loading';

const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

function IconUser({size = 20, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
      <circle cx="12" cy="7" r="4"></circle>
    </svg>
  );
}

function IconMail({size = 18, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
      <polyline points="22,6 12,13 2,6"></polyline>
    </svg>
  );
}

function IconLock({size = 18, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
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

const loginCss = `
.ac-page{position:relative;overflow:hidden;min-height:100vh;display:grid;place-items:center;padding:36px var(--page-gutter,20px)}
.ac-orb{position:absolute;border-radius:50%;pointer-events:none}
.ac-stage{position:relative;z-index:1;width:100%;max-width:var(--page-width,1180px);margin:0 auto;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);align-items:center}

/* art side */
.ac-art-wrap{position:relative;min-height:560px;height:100%;animation:acUnstackArt .75s cubic-bezier(.22,1,.36,1) both}
.ac-art-wrap::before{content:"";position:absolute;inset:16px -16px -16px 16px;border:2px solid rgba(36,60,143,.25);border-radius:36px;pointer-events:none}
.ac-art{position:absolute;inset:0;border-radius:36px;overflow:hidden;background:#cfdad0;box-shadow:0 28px 60px rgba(36,60,143,.14)}
.ac-art img{width:100%;height:100%;object-fit:cover;display:block;position:absolute;inset:0;transform:scale(1.02)}
.ac-art::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent 60%,rgba(255,255,255,.28) 100%);pointer-events:none}

/* floating card */
.ac-card{position:relative;z-index:2;margin-left:-80px;padding:40px 40px 32px;border-radius:32px;background:rgba(255,255,255,.94);backdrop-filter:blur(14px);border:1px solid rgba(222,223,218,.9);box-shadow:0 32px 70px rgba(22,32,43,.12),0 2px 0 rgba(255,255,255,.9) inset;animation:acUnstackCard .75s cubic-bezier(.22,1,.36,1) .08s both;min-height:520px;display:flex;flex-direction:column;justify-content:space-between;box-sizing:border-box}
@keyframes acUnstackArt{0%{opacity:0;transform:translateX(36%) scale(.94) rotate(-2deg)}100%{opacity:1;transform:none}}
@keyframes acUnstackCard{0%{opacity:0;transform:translateX(-36%) scale(.96) rotate(1.5deg)}100%{opacity:1;transform:none}}
@keyframes acFieldSettle{0%{opacity:0;transform:translateY(14px) scale(.98)}100%{opacity:1;transform:none}}
@keyframes acSwap{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.ac-swap{animation:acSwap .35s cubic-bezier(.2,.8,.2,1) both}
.ac-form > *{animation:acFieldSettle .5s cubic-bezier(.22,1,.36,1) both}
.ac-form > *:nth-child(1){animation-delay:.18s}
.ac-form > *:nth-child(2){animation-delay:.24s}
.ac-form > *:nth-child(3){animation-delay:.30s}
.ac-form > *:nth-child(4){animation-delay:.36s}
.ac-form > *:nth-child(5){animation-delay:.42s}
.ac-link-btn{background:none;border:0;padding:0;color:var(--blue);font-size:.82rem;font-weight:700;cursor:pointer;transition:opacity .2s ease}
.ac-link-btn:hover{opacity:.78;text-decoration:underline}
.ac-card h1{font-size:clamp(1.8rem,3.2vw,2.3rem);font-weight:800;letter-spacing:-.035em;line-height:1.08;margin:0 0 8px;color:var(--ink)}
.ac-card .ac-sub{color:var(--mute);font-size:.94rem;margin:0}

/* sliding tabs */
.ac-tabs{position:relative;display:grid;grid-template-columns:1fr 1fr;background:var(--bg);padding:5px;border-radius:99px;margin:20px 0 18px;border:1px solid var(--line)}
.ac-pill{position:absolute;top:5px;bottom:5px;left:5px;width:calc(50% - 5px);border-radius:99px;background:#fff;box-shadow:0 4px 14px rgba(36,60,143,.16);transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.ac-tabs.signup .ac-pill{transform:translateX(100%)}
.ac-tab{position:relative;z-index:1;padding:10px;border:0;background:transparent;border-radius:99px;font-weight:700;cursor:pointer;transition:color .25s ease}

/* fields */
.ac-form{display:grid;gap:14px}
.ac-label{display:block;font-size:.84rem;font-weight:700;margin-bottom:5px;color:var(--ink)}
.ac-field{position:relative}
.ac-field .ac-ic{position:absolute;left:16px;top:50%;transform:translateY(-50%);color:var(--mute);display:flex;pointer-events:none;transition:color .25s ease;z-index:2}
.ac-card input.ac-input,.ac-field input.ac-input{width:100%!important;box-sizing:border-box!important;padding:13px 16px 13px 48px!important;border-radius:99px!important;border:1.5px solid var(--line)!important;background:#fff!important;font-size:.95rem!important;color:var(--ink)!important;outline:none!important;box-shadow:0 2px 8px rgba(0,0,0,.02)!important;transition:border-color .25s ease,box-shadow .25s ease!important}
.ac-card input.ac-input::placeholder{color:var(--mute);opacity:.85}
.ac-card input.ac-input:focus{border-color:var(--blue)!important;box-shadow:0 0 0 5px rgba(36,60,143,.12)!important}
.ac-field:focus-within .ac-ic{color:var(--blue)}
.ac-msg{padding:12px 16px;border-radius:14px;font-size:.88rem;font-weight:600;border-left:4px solid}
.ac-card .ac-submit{position:relative;overflow:hidden;width:100%;padding:15px;border-radius:99px;font-size:1rem;font-weight:700;margin-top:4px;color:#fff;border:0;cursor:pointer;background:linear-gradient(135deg,var(--blue) 0%,#172a6b 100%);box-shadow:0 12px 26px rgba(36,60,143,.3);transition:transform .2s ease,box-shadow .2s ease,opacity .2s ease}
.ac-card .ac-submit::after{content:"";position:absolute;top:0;bottom:0;left:-60%;width:40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.35),transparent);transform:skewX(-20deg);transition:left .6s ease}
.ac-card .ac-submit:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 18px 32px rgba(36,60,143,.36)}
.ac-card .ac-submit:hover:not(:disabled)::after{left:130%}
.ac-card .ac-submit:disabled{opacity:.7;cursor:wait}

/* Dashboard styles */
.ac-nav-tabs{display:flex;gap:10px;margin-bottom:28px;border-bottom:1px solid var(--line);padding-bottom:14px;flex-wrap:wrap}
.ac-nav-btn{display:inline-flex;align-items:center;gap:8px;padding:11px 22px;border-radius:99px;border:1px solid var(--line);background:#fff;font-weight:700;font-size:0.92rem;color:var(--mute);cursor:pointer;transition:all 0.25s ease}
.ac-nav-btn.active{background:var(--ink);color:#fff;border-color:var(--ink);box-shadow:0 4px 14px rgba(22,32,43,0.18)}
.ac-nav-btn:hover:not(.active){background:var(--bg);color:var(--ink)}

@media (max-width:900px){
  .ac-page{padding:20px var(--page-gutter,20px) 40px}
  .ac-stage{grid-template-columns:1fr}
  .ac-art-wrap{min-height:240px;height:240px;animation:acUnstackMobArt .65s cubic-bezier(.22,1,.36,1) both}
  .ac-art-wrap::before{inset:10px -8px -10px 8px;border-radius:32px}
  .ac-art{border-radius:32px}
  .ac-card{margin:-48px 10px 0;padding:36px 24px 28px;min-height:auto;animation:acUnstackMobCard .65s cubic-bezier(.22,1,.36,1) .08s both}
  @keyframes acUnstackMobArt{0%{opacity:0;transform:translateY(24px) scale(.95)}100%{opacity:1;transform:none}}
  @keyframes acUnstackMobCard{0%{opacity:0;transform:translateY(-24px) scale(.96)}100%{opacity:1;transform:none}}
}
@media (prefers-reduced-motion:reduce){
  .ac-art-wrap,.ac-card,.ac-swap,.ac-form > *{animation:none}
  .ac-pill,.ac-card .ac-submit,.ac-card .ac-submit::after,.ac-nav-btn,.ac-link-btn{transition:none}
}
`;

export default function Account() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState('login'); // 'login', 'signup', or 'forgot'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Email verification state for signup & password reset
  const [verificationCodeSent, setVerificationCodeSent] = useState(false);
  const [enteredCode, setEnteredCode] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const [verificationToken, setVerificationToken] = useState('');

  // Authenticated tab & editing state
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'queries' | 'custom-orders' | 'personal' | 'addresses'
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [savingPersonal, setSavingPersonal] = useState(false);
  const [personalMsg, setPersonalMsg] = useState('');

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

  const switchAuthMode = (nextMode) => {
    setMode(nextMode);
    setMsg('');
    setVerificationCodeSent(false);
    setEnteredCode('');
    setIsVerified(false);
    setVerificationToken('');
    if (nextMode === 'forgot') setPassword('');
  };

  const handleGetCode = async () => {
    if (!email) {
      setMsg('Please enter your email address first.');
      return;
    }
    const purpose = mode === 'forgot' ? 'reset' : 'signup';
    setMsg('Sending verification code to your email...');
    try {
      const res = await fetch('/api/users/send-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, purpose })
      });
      const data = await res.json();
      if (res.ok) {
        setVerificationCodeSent(true);
        setMsg(`Verification code sent to ${email}. Please check your inbox.`);
      } else {
        setMsg(data.error || 'Failed to send verification code.');
      }
    } catch (err) {
      setMsg('An error occurred while sending verification code.');
    }
  };

  const handleVerifyCode = async () => {
    if (!enteredCode) {
      setMsg('Please enter the verification code.');
      return;
    }
    const purpose = mode === 'forgot' ? 'reset' : 'signup';
    try {
      const res = await fetch('/api/users/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code: enteredCode, purpose })
      });
      const data = await res.json();
      if (res.ok && data.verified) {
        setIsVerified(true);
        setVerificationToken(data.verificationToken || '');
        setMsg(
          mode === 'forgot'
            ? 'Email verified! Enter your new password below.'
            : 'Email verified successfully! You can now create your account.'
        );
      } else {
        setMsg(data.error || 'Invalid verification code.');
      }
    } catch (err) {
      setMsg('An error occurred during verification.');
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg('');
    try {
      if (mode === 'forgot') {
        if (!isVerified || !verificationToken) {
          setMsg('Please verify your email with the code first.');
          setSubmitting(false);
          return;
        }
        const r = await fetch('/api/users/reset-password', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({email, newPassword: password, verificationToken})
        });
        const d = await r.json();
        if (!r.ok) {
          setMsg(d.error || 'Failed to reset password.');
          setSubmitting(false);
          return;
        }
        switchAuthMode('login');
        setMsg('Password reset successfully! Please sign in with your new password.');
        setSubmitting(false);
        return;
      }

      if (mode === 'signup') {
        if (!isVerified || !verificationToken) {
          setMsg('Please verify your email address with the code before signing up.');
          setSubmitting(false);
          return;
        }

        const r = await fetch('/api/users', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({name, email, password, verificationToken})
        });
        const d = await r.json();
        if (!r.ok) {
          setMsg(d.error || 'Signup failed');
          setSubmitting(false);
          return;
        }
        const loginRes = await fetch('/api/users/login', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({email, password})
        });
        if (loginRes.ok) {
          await load();
          const returnTo = new URLSearchParams(window.location.search).get('return');
          if (returnTo && returnTo.startsWith('/')) {
            window.location.href = returnTo;
            return;
          }
        } else {
          setMode('login');
          setMsg('Signup successful! Please login with your credentials.');
        }
        setSubmitting(false);
        return;
      }

      const r = await fetch('/api/users/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email, password})
      });
      const d = await r.json();
      if (!r.ok) {
        setMsg(d.error || 'Invalid email or password');
        setSubmitting(false);
        return;
      }
      await load();
      const returnTo = new URLSearchParams(window.location.search).get('return');
      if (returnTo && returnTo.startsWith('/')) {
        window.location.href = returnTo;
      }
    } catch (err) {
      setMsg('An error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const logout = async () => {
    await fetch('/api/users/login', { method: 'DELETE' });
    setUser(null);
    setEmail('');
    setPassword('');
    setName('');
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
        setPersonalMsg('Personal details updated successfully!');
      } else {
        setPersonalMsg(d.error || 'Failed to update details');
      }
    } catch (err) {
      setPersonalMsg('An error occurred. Please try again.');
    } finally {
      setSavingPersonal(false);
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

  const saveAddress = async (e) => {
    e.preventDefault();
    setSavingAddr(true);
    try {
      let updatedList = [...addresses];
      const addressData = {
        id: editingAddrId || Date.now().toString(),
        tag: newTag.trim(),
        street: newStreet,
        city: newCity,
        state: newState,
        pincode: newPincode,
        phone: newPhone,
        isDefault: isDefault || addresses.length === 0
      };

      if (addressData.isDefault) {
        updatedList = updatedList.map(a => ({...a, isDefault: false}));
      }

      if (editingAddrId) {
        updatedList = updatedList.map(a => a.id === editingAddrId ? addressData : a);
      } else {
        updatedList.push(addressData);
      }

      // Optimistic update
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

  if (loading) {
    return <Loading />;
  }

  // Unauthenticated: Floating card over art
  if (!user) {
    const isOk = msg.includes('success');
    return (
      <div className="ac-page">
        <style>{loginCss}</style>

        {/* ambient orbs */}
        <div aria-hidden="true" className="ac-orb" style={{top: '-8%', left: '-6%', width: 520, height: 520, background: 'radial-gradient(circle, rgba(207,218,208,.65) 0%, transparent 70%)'}} />
        <div aria-hidden="true" className="ac-orb" style={{bottom: '-12%', right: '-8%', width: 560, height: 560, background: 'radial-gradient(circle, rgba(36,60,143,.12) 0%, transparent 70%)'}} />

        <div className="ac-stage">
          {/* Left Art Panel */}
          <div className="ac-art-wrap">
            <div className="ac-art">
              <img src="/login-art.png" alt="BM2 Sipware Login Art" />
            </div>
          </div>

          {/* Right Floating Form Card */}
          <div className="ac-card">
            <div>
              <div key={mode} className="ac-swap">
                <h1>
                  {mode === 'login' ? 'Welcome Back' : mode === 'signup' ? 'Create Account' : 'Reset Password'}
                </h1>
                <p className="ac-sub">
                  {mode === 'login'
                    ? 'Please enter your details to sign in.'
                    : mode === 'signup'
                    ? 'Fill in your info to get started.'
                    : 'Verify your email to set a new password.'}
                </p>
              </div>

              {/* Mode Tabs */}
              {mode === 'forgot' ? (
                <div style={{margin: '16px 0 18px'}}>
                  <button type="button" className="ac-link-btn" onClick={() => switchAuthMode('login')}>
                    &larr; Back to Sign In
                  </button>
                </div>
              ) : (
                <div className={'ac-tabs ' + mode}>
                  <span className="ac-pill" aria-hidden="true" />
                  <button
                    type="button"
                    className="ac-tab"
                    onClick={() => switchAuthMode('login')}
                    style={{color: mode === 'login' ? 'var(--ink)' : 'var(--mute)'}}
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    className="ac-tab"
                    onClick={() => switchAuthMode('signup')}
                    style={{color: mode === 'signup' ? 'var(--ink)' : 'var(--mute)'}}
                  >
                    Sign Up
                  </button>
                </div>
              )}

              {/* Auth Form */}
              <form onSubmit={submit} className="ac-form">
                {mode === 'signup' && (
                  <div className="ac-swap">
                    <label className="ac-label">Full Name</label>
                    <div className="ac-field">
                      <span className="ac-ic"><IconUser size={18} /></span>
                      <input
                        className="ac-input"
                        placeholder="e.g. Rahul Sharma"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="ac-label">
                    {mode !== 'login' && verificationCodeSent && !isVerified ? 'Enter Verification Code' : 'Email Address'}
                  </label>
                  <div className="ac-field" style={{display: 'flex', gap: 8, alignItems: 'center'}}>
                    <div style={{position: 'relative', flex: 1}}>
                      {mode === 'login' || !verificationCodeSent || isVerified ? (
                        <>
                          <span className="ac-ic"><IconMail size={18} /></span>
                          <input
                            className="ac-input"
                            placeholder="name@example.com"
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                            disabled={mode !== 'login' && isVerified}
                          />
                        </>
                      ) : (
                        <input
                          className="ac-input"
                          placeholder="Enter 4-digit code"
                          value={enteredCode}
                          onChange={e => setEnteredCode(e.target.value)}
                          style={{paddingLeft: '16px !important'}}
                          maxLength={4}
                          required
                        />
                      )}
                    </div>
                    {mode !== 'login' && (
                      <button
                        type="button"
                        onClick={() => {
                          if (!verificationCodeSent) {
                            handleGetCode();
                          } else if (!isVerified) {
                            handleVerifyCode();
                          }
                        }}
                        style={{
                          height: 48,
                          padding: '0 20px',
                          borderRadius: 99,
                          border: '1.5px solid var(--line)',
                          background: isVerified ? '#edf7ed' : (!verificationCodeSent ? 'var(--blue)' : 'var(--ink)'),
                          color: isVerified ? '#1e4620' : '#fff',
                          fontWeight: 700,
                          fontSize: '0.85rem',
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                          flexShrink: 0
                        }}
                        disabled={isVerified}
                      >
                        {isVerified ? '✓ Verified' : (!verificationCodeSent ? 'Get Code' : 'Verify')}
                      </button>
                    )}
                  </div>
                </div>

                {(mode !== 'forgot' || isVerified) && (
                  <div>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5}}>
                      <label className="ac-label" style={{marginBottom: 0}}>
                        {mode === 'forgot' ? 'New Password' : 'Password'}
                      </label>
                      {mode === 'login' && (
                        <button type="button" className="ac-link-btn" onClick={() => switchAuthMode('forgot')}>
                          Forgot Password?
                        </button>
                      )}
                    </div>
                    <div className="ac-field">
                      <span className="ac-ic"><IconLock size={18} /></span>
                      <input
                        className="ac-input"
                        placeholder={mode === 'forgot' ? 'At least 6 characters' : '••••••••'}
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        minLength={mode === 'login' ? undefined : 6}
                        required
                      />
                    </div>
                  </div>
                )}

                {msg && (
                  <div
                    className="ac-msg ac-swap"
                    style={{
                      background: isOk ? '#edf7ed' : '#fdf4f4',
                      color: isOk ? '#1e4620' : '#b3261e',
                      borderLeftColor: isOk ? '#2e7d32' : '#b3261e'
                    }}
                  >
                    {msg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn ac-submit"
                >
                  {submitting
                    ? 'Please wait...'
                    : mode === 'login'
                    ? 'Sign In'
                    : mode === 'signup'
                    ? 'Create Account'
                    : 'Reset Password'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated: Account Dashboard
  return (
    <div className="wrap" style={{maxWidth: 1100, padding: '24px 20px 80px'}}>
      <style>{loginCss}</style>

      {/* Account Section Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 16,
        padding: '20px 26px',
        marginBottom: 22,
        borderRadius: 22,
        background: '#ffffff',
        border: '1px solid var(--line)',
        boxShadow: '0 6px 24px rgba(22, 32, 43, 0.04)'
      }}>
        {/* Profile Avatar & Info */}
        <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
          <div style={{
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
          <div>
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
            <p style={{color: 'var(--mute)', fontSize: '0.88rem', margin: 0, display: 'flex', alignItems: 'center', gap: 6}}>
              <IconMail size={14} color="var(--mute)" /> {user.email}
            </p>
          </div>
        </div>

        {/* Sign Out Button */}
        <div>
          <button
            onClick={logout}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 20px',
              border: '1px solid var(--line)',
              borderRadius: 99,
              background: 'var(--bg)',
              fontWeight: 700,
              fontSize: '0.88rem',
              cursor: 'pointer',
              color: 'var(--ink)',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--ink)';
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.borderColor = 'var(--ink)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'var(--bg)';
              e.currentTarget.style.color = 'var(--ink)';
              e.currentTarget.style.borderColor = 'var(--line)';
            }}
          >
            <IconLogOut size={16} /> Sign Out
          </button>
        </div>
      </div>

      {/* Account Navigation Tabs */}
      <div className="ac-nav-tabs">
        <button
          className={'ac-nav-btn' + (activeTab === 'orders' ? ' active' : '')}
          onClick={() => setActiveTab('orders')}
        >
          <IconPackage size={18} /> Orders &amp; History
        </button>
        <button
          className={'ac-nav-btn' + (activeTab === 'queries' ? ' active' : '')}
          onClick={() => setActiveTab('queries')}
        >
          <IconMessage size={18} /> My Queries
        </button>
        <button
          className={'ac-nav-btn' + (activeTab === 'custom-orders' ? ' active' : '')}
          onClick={() => setActiveTab('custom-orders')}
        >
          <IconSparkles size={18} /> Custom Orders
        </button>
        <button
          className={'ac-nav-btn' + (activeTab === 'personal' ? ' active' : '')}
          onClick={() => setActiveTab('personal')}
        >
          <IconUser size={18} /> Personal Information
        </button>
        <button
          className={'ac-nav-btn' + (activeTab === 'addresses' ? ' active' : '')}
          onClick={() => setActiveTab('addresses')}
        >
          <IconMapPin size={18} /> Manage Addresses
        </button>
      </div>

      {/* Tab 1: Orders Section */}
      {activeTab === 'orders' && (
        <div>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20}}>
            <h2 style={{fontSize: '1.35rem', fontWeight: 800, color: 'var(--ink)', margin: 0}}>
              Order History &amp; Tracking
            </h2>
            <span style={{
              fontSize: '0.82rem',
              color: 'var(--blue)',
              fontWeight: 700,
              background: 'rgba(36,60,143,0.08)',
              padding: '4px 14px',
              borderRadius: 99
            }}>
              {(user.orders || []).length} {(user.orders || []).length === 1 ? 'Order' : 'Orders'}
            </span>
          </div>

          {(user.orders || []).length === 0 ? (
            <div className="box" style={{padding: '52px 24px', textAlign: 'center', borderRadius: 24}}>
              <div style={{width: 60, height: 60, background: 'var(--bg)', borderRadius: '50%', display: 'grid', placeItems: 'center', margin: '0 auto 16px', color: 'var(--mute)'}}>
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
                return (
                  <div key={o.id || idx} className="box" style={{padding: 24, borderRadius: 24, border: '1px solid var(--line)'}}>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, paddingBottom: 16, borderBottom: '1px solid var(--line)'}}>
                      <div>
                        <div style={{display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4}}>
                          <span style={{fontWeight: 800, fontSize: '1.05rem', color: 'var(--ink)'}}>Order #{o.number || 'MUG'}</span>
                          <span style={{
                            padding: '2px 10px',
                            borderRadius: 99,
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            background: o.status === 'delivered' ? '#edf7ed' : '#e0f2fe',
                            color: o.status === 'delivered' ? '#1e4620' : '#0369a1',
                            textTransform: 'uppercase'
                          }}>
                            {o.status || 'placed'}
                          </span>
                        </div>
                        <span style={{fontSize: '0.85rem', color: 'var(--mute)'}}>Placed on {dateStr} · {o.payment_mode === 'cod' ? 'COD' : 'Prepaid'}</span>
                      </div>
                      <div style={{textAlign: 'right'}}>
                        <div style={{fontWeight: 800, fontSize: '1.1rem', color: 'var(--ink)'}}>{inr(o.total)}</div>
                        <span style={{fontSize: '0.8rem', color: isPaid ? '#2e7d32' : '#d93838', fontWeight: 600}}>
                          {o.payment_mode === 'cod' ? 'Pay on Delivery' : o.payment_status}
                        </span>
                      </div>
                    </div>

                    <div style={{paddingTop: 16, paddingBottom: 16, display: 'grid', gap: 12}}>
                      <span style={{fontSize: '0.8rem', fontWeight: 700, color: 'var(--mute)', textTransform: 'uppercase', letterSpacing: '0.05em'}}>Purchased Products</span>
                      {(o.items || []).map((item, iIdx) => (
                        <div key={iIdx} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14}}>
                          <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
                            <img
                              src={item.image || 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=100'}
                              alt={item.name}
                              style={{width: 48, height: 48, objectFit: 'cover', borderRadius: 8, background: '#eee'}}
                            />
                            <div>
                              <div style={{fontWeight: 600, fontSize: '0.95rem', color: 'var(--ink)'}}>{item.name}</div>
                              <span style={{fontSize: '0.85rem', color: 'var(--mute)'}}>Qty: {item.qty} × {inr(item.price)}</span>
                            </div>
                          </div>
                          <div style={{fontWeight: 600, fontSize: '0.9rem', color: 'var(--ink)'}}>
                            {inr(item.price * item.qty)}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div style={{paddingTop: 16, borderTop: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12}}>
                      <span style={{fontSize: '0.85rem', color: 'var(--mute)'}}>
                        Delivery to: <b>{o.address?.city || 'India'}</b> ({o.address?.pincode})
                      </span>
                      <Link href={`/order/${o.id}`} className="btn" style={{padding: '8px 20px', fontSize: '0.85rem', borderRadius: 99, fontWeight: 700}}>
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
        <div>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20}}>
            <h2 style={{fontSize: '1.35rem', fontWeight: 800, color: 'var(--ink)', margin: 0}}>
              Submitted Queries &amp; Support
            </h2>
            <span style={{
              fontSize: '0.82rem',
              color: 'var(--blue)',
              fontWeight: 700,
              background: 'rgba(36,60,143,0.08)',
              padding: '4px 14px',
              borderRadius: 99
            }}>
              {(user.queries || []).length} {(user.queries || []).length === 1 ? 'Query' : 'Queries'}
            </span>
          </div>

          {(user.queries || []).length === 0 ? (
            <div className="box" style={{padding: '52px 24px', textAlign: 'center', borderRadius: 24}}>
              <div style={{width: 60, height: 60, background: 'var(--bg)', borderRadius: '50%', display: 'grid', placeItems: 'center', margin: '0 auto 16px', color: 'var(--mute)'}}>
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
                  <div key={q._id || idx} className="box" style={{padding: 24, borderRadius: 24, border: '1px solid var(--line)'}}>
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

      {/* Tab 3: Custom Orders */}
      {activeTab === 'custom-orders' && (
        <div>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20}}>
            <h2 style={{fontSize: '1.35rem', fontWeight: 800, color: 'var(--ink)', margin: 0}}>
              My Custom Orders &amp; Designs
            </h2>
            <span style={{
              fontSize: '0.82rem',
              color: 'var(--blue)',
              fontWeight: 700,
              background: 'rgba(36,60,143,0.08)',
              padding: '4px 14px',
              borderRadius: 99
            }}>
              {(user.customOrders || []).length} {(user.customOrders || []).length === 1 ? 'Custom Order' : 'Custom Orders'}
            </span>
          </div>

          {(user.customOrders || []).length === 0 ? (
            <div className="box" style={{padding: '52px 24px', textAlign: 'center', borderRadius: 24}}>
              <div style={{width: 60, height: 60, background: 'var(--bg)', borderRadius: '50%', display: 'grid', placeItems: 'center', margin: '0 auto 16px', color: 'var(--mute)'}}>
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
              {(user.customOrders || []).map((co, idx) => {
                const dateStr = co.created_at ? new Date(co.created_at).toLocaleDateString('en-IN', {day: 'numeric', month: 'short', year: 'numeric'}) : 'Recent';
                return (
                  <div key={co._id || idx} className="box" style={{padding: 24, borderRadius: 24, border: '1px solid var(--line)'}}>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, paddingBottom: 16, borderBottom: '1px solid var(--line)'}}>
                      <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
                        {co.design_img_url ? (
                          <img
                            src={co.design_img_url}
                            alt="Custom Design"
                            style={{width: 56, height: 56, objectFit: 'cover', borderRadius: 12, background: '#eee', border: '1px solid var(--line)'}}
                          />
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
                        <div style={{fontWeight: 800, fontSize: '1.1rem', color: 'var(--ink)'}}>{inr(co.quoted_price)}</div>
                        <span style={{fontSize: '0.8rem', color: co.gift_packaging ? '#2e7d32' : 'var(--mute)', fontWeight: 600}}>
                          {co.gift_packaging ? '🎁 Gift Packaging Included' : 'Standard Packaging'}
                        </span>
                      </div>
                    </div>

                    {co.msg_note && (
                      <div style={{paddingTop: 16, fontSize: '0.94rem', color: 'var(--ink)'}}>
                        <b style={{color: 'var(--mute)', fontSize: '0.84rem', textTransform: 'uppercase', display: 'block', marginBottom: 4}}>Custom Note / Instructions:</b>
                        {co.msg_note}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Personal Information */}
      {activeTab === 'personal' && (
        <div className="box" style={{padding: '32px 36px', borderRadius: 24, width: '100%'}}>
          <h2 style={{fontSize: '1.35rem', fontWeight: 800, marginBottom: 6, color: 'var(--ink)'}}>
            Personal Information
          </h2>
          <p style={{color: 'var(--mute)', fontSize: '0.92rem', marginBottom: 24}}>
            Update your account details and contact information.
          </p>

          <form onSubmit={savePersonalInfo} style={{display: 'grid', gap: 18}}>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 18}}>
              <div>
                <label style={{display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: 6, color: 'var(--ink)'}}>
                  Full Name
                </label>
                <input
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  required
                  placeholder="Your Full Name"
                  style={{width: '100%', boxSizing: 'border-box', padding: '13px 16px', borderRadius: 12, border: '1px solid var(--line)', fontSize: '0.96rem'}}
                />
              </div>

              <div>
                <label style={{display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: 6, color: 'var(--ink)'}}>
                  Phone Number
                </label>
                <input
                  value={editPhone}
                  onChange={e => setEditPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  style={{width: '100%', boxSizing: 'border-box', padding: '13px 16px', borderRadius: 12, border: '1px solid var(--line)', fontSize: '0.96rem'}}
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

            <div style={{display: 'flex', justifyContent: 'flex-end'}}>
              <button
                type="submit"
                disabled={savingPersonal}
                className="btn"
                style={{padding: '14px 32px', borderRadius: 99, fontWeight: 700, fontSize: '0.96rem'}}
              >
                {savingPersonal ? 'Saving...' : 'Save Personal Details'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tab 5: Manage Addresses */}
      {activeTab === 'addresses' && (
        <div>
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
            <div className="box" style={{padding: '32px 28px', borderRadius: 24, marginBottom: 28, maxWidth: 640}}>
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
              <div className="box" style={{padding: '48px 24px', textAlign: 'center', borderRadius: 24}}>
                <div style={{width: 56, height: 56, background: 'var(--bg)', borderRadius: '50%', display: 'grid', placeItems: 'center', margin: '0 auto 16px', color: 'var(--mute)'}}>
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
              <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20}}>
                {addresses.map((a, idx) => (
                  <div key={a.id || idx} className="box" style={{padding: 24, borderRadius: 24, border: '1px solid var(--line)', position: 'relative'}}>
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
    </div>
  );
}
