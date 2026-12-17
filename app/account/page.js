'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Loading from '@/app/loading';

/* ---------- validation ---------- */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
const TYPOS = {
  'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmail.con': 'gmail.com',
  'gamil.com': 'gmail.com', 'gmail.co': 'gmail.com', 'yahho.com': 'yahoo.com',
  'yaho.com': 'yahoo.com', 'hotmial.com': 'hotmail.com', 'outlok.com': 'outlook.com',
};

function checkName(value) {
  const v = value.trim();
  if (!v) return 'Enter your full name.';
  if (v.length < 2) return 'Name needs at least 2 characters.';
  if (v.length > 40) return 'Name can be 40 characters at most.';
  if (!/^[A-Za-z][A-Za-z .'-]*$/.test(v)) return 'Use letters only.';
  return '';
}
function checkEmail(value) {
  const v = value.trim();
  if (!v) return 'Enter your email.';
  if (/\s/.test(v)) return 'Email can’t contain spaces.';
  if (!v.includes('@')) return 'Email must include “@”.';
  if (!EMAIL_RE.test(v)) return 'Enter a valid email like name@example.com.';
  const dom = v.split('@')[1].toLowerCase();
  if (TYPOS[dom]) return `Did you mean ${v.split('@')[0]}@${TYPOS[dom]}?`;
  return '';
}
function checkLoginPassword(value) {
  if (!value) return 'Enter your password.';
  if (value.length < 6) return 'Password must be at least 6 characters.';
  return '';
}
function checkNewPassword(value) {
  if (!value) return 'Create a password.';
  if (value.length < 8) return 'Password must be at least 8 characters.';
  if (!/[A-Za-z]/.test(value)) return 'Password must include at least one letter.';
  if (!/\d/.test(value)) return 'Password must include at least one number.';
  return '';
}
function checkCode(value) {
  return /^\d{6}$/.test(value.trim()) ? '' : 'Enter the 6-digit code from your email.';
}

/* ---------- api helper ---------- */
async function api(url, body) {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    let data = {};
    try { data = await res.json(); } catch { data = {}; }
    if (!res.ok) {
      return { ok: false, status: res.status, code: data.code, error: data.error || 'Something went wrong. Try again.' };
    }
    return { ok: true, data };
  } catch {
    return { ok: false, error: 'Can’t reach the server. Check your connection and try again.' };
  }
}

/* ---------- icons ---------- */
const EyeIcon = ({ off }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
    {off && <path d="M4 4l16 16" />}
  </svg>
);

/* ---------- Field Component (Outside Account to prevent re-mounting) ---------- */
function Field({ id, label, error, children }) {
  return (
    <div className={'lg-field' + (error ? ' bad' : '')}>
      <label className="lg-label" htmlFor={id}>{label}</label>
      {children}
      {error ? <p className="lg-err" role="alert">{error}</p> : null}
    </div>
  );
}

/* ---------- page ---------- */
export default function Account() {
  const router = useRouter();

  const [authChecking, setAuthChecking] = useState(true);
  const [userData, setUserData] = useState(null);
  const [activeTab, setActiveTab] = useState('custom-orders');

  const [mode, setMode] = useState('login'); // login | signup | forgot
  const [step, setStep] = useState('details'); // details | code | password
  const [vals, setVals] = useState({ name: '', email: '', password: '', code: '' });
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState(null); // { type:'err'|'ok', text, linkLabel?, linkMode? }
  const [showPw, setShowPw] = useState(false);
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [token, setToken] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    if (tab) setActiveTab(tab);

    fetch('/api/users/me', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (d.user) {
          setUserData(d.user);
          const params = new URLSearchParams(window.location.search);
          const returnUrl = params.get('return');
          if (returnUrl) {
            setRedirecting(true);
            router.push(returnUrl);
            return;
          }
        }
        setAuthChecking(false);
      })
      .catch(() => {
        setAuthChecking(false);
      });
  }, [router]);

  async function handleSignOut() {
    setAuthChecking(true);
    await fetch('/api/users/logout', { method: 'POST' }).catch(() => {});
    window.dispatchEvent(new Event('bm2-auth-change'));
    setUserData(null);
    setAuthChecking(false);
    router.refresh();
  }

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => {
      setMsg(null);
    }, 5000);
    return () => clearTimeout(t);
  }, [msg]);

  const handleCodePaste = (e) => {
    const pasteData = (e.clipboardData || window.clipboardData)?.getData('text') || '';
    const match = pasteData.match(/\d{6}/) || pasteData.replace(/\D/g, '');
    const digits = typeof match === 'string' ? match : (match[0] || '');
    if (digits) {
      e.preventDefault();
      const cleanDigits = digits.slice(0, 6);
      setVals((s) => ({ ...s, code: cleanDigits }));
      setErrors((er) => ({ ...er, code: '' }));
      setMsg(null);
    }
  };

  const setV = (k) => (e) => {
    let value = e.target.value;
    if (k === 'code') {
      const match = value.match(/\d{6}/);
      value = match ? match[0] : value.replace(/\D/g, '').slice(0, 6);
    }
    setVals((s) => ({ ...s, [k]: value }));
    setErrors((er) => ({ ...er, [k]: '' }));
    setMsg(null);
    if (k === 'email' && step !== 'details') { setStep('details'); setToken(''); setVals((s) => ({ ...s, code: '', password: '' })); }
  };

  const handleBlur = (field) => () => {
    let err = '';
    if (field === 'name') err = checkName(vals.name);
    else if (field === 'email') err = checkEmail(vals.email);
    else if (field === 'password') err = (mode === 'login' ? checkLoginPassword(vals.password) : checkNewPassword(vals.password));
    else if (field === 'code') err = checkCode(vals.code);
    setErrors((e) => ({ ...e, [field]: err }));
  };

  const goMode = (m) => {
    setMode(m); setStep('details'); setErrors({}); setMsg(null);
    setToken(''); setCooldown(0); setShowPw(false); setTerms(false);
    setVals((s) => ({ ...s, password: '', code: '' }));
  };

  /* --- form validation status for button disabled state --- */
  const isFormValid = (() => {
    if (mode === 'login') {
      return Boolean(vals.email.trim() && vals.password && vals.password.length >= 6 && !checkEmail(vals.email));
    }
    if (step === 'details') {
      if (mode === 'signup') {
        return Boolean(vals.name.trim() && vals.email.trim() && terms && !checkName(vals.name) && !checkEmail(vals.email));
      } else {
        return Boolean(vals.email.trim() && !checkEmail(vals.email));
      }
    }
    if (step === 'code') {
      return Boolean(vals.code.trim().length === 6);
    }
    if (step === 'password') {
      return Boolean(vals.password && !checkNewPassword(vals.password));
    }
    return false;
  })();

  /* --- actions --- */
  async function doLogin() {
    const eErr = checkEmail(vals.email); const pErr = checkLoginPassword(vals.password);
    if (eErr || pErr) return setErrors({ email: eErr, password: pErr });
    setBusy(true);
    const r = await api('/api/users/login', { email: vals.email, password: vals.password });
    if (r.ok) {
      setRedirecting(true);
      window.dispatchEvent(new Event('bm2-auth-change'));
      const params = new URLSearchParams(window.location.search);
      const returnUrl = params.get('return') || '/';
      router.push(returnUrl);
      router.refresh();
      return;
    }
    setBusy(false);
    if (r.code === 'USER_NOT_FOUND') return setMsg({ type: 'err', text: 'No account uses this email.', linkLabel: 'Create one', linkMode: 'signup' });
    if (r.status === 401) return setErrors({ password: 'Incorrect password.' });
    if (r.status === 429) return setMsg({ type: 'err', text: 'Too many attempts. Wait a few minutes and try again.' });
    setMsg({ type: 'err', text: r.error });
  }

  async function sendCode(purpose) {
    const r = await api('/api/users/send-code', { email: vals.email, purpose });
    if (r.ok) { setStep('code'); setCooldown(60); setMsg({ type: 'ok', text: `We sent a 6-digit code to ${vals.email.trim()}. It expires in 10 minutes.` }); return true; }
    if (r.status === 409) setMsg({ type: 'err', text: 'This email already has an account.', linkLabel: 'Sign in', linkMode: 'login' });
    else if (r.status === 404) setMsg({ type: 'err', text: 'No account found with this email.', linkLabel: 'Create one', linkMode: 'signup' });
    else if (r.status === 429) { const s = (r.error.match(/(\d+)s/) || [])[1]; if (s) setCooldown(Number(s)); setMsg({ type: 'err', text: r.error }); }
    else setMsg({ type: 'err', text: r.error });
    return false;
  }

  async function doDetails() {
    const purpose = mode === 'signup' ? 'signup' : 'reset';
    const nErr = mode === 'signup' ? checkName(vals.name) : '';
    const eErr = checkEmail(vals.email);
    if (nErr || eErr) return setErrors({ name: nErr, email: eErr });
    if (mode === 'signup' && !terms) return setErrors({ terms: 'Accept the Terms & Conditions to continue.' });
    setBusy(true); await sendCode(purpose); setBusy(false);
  }

  async function doCode() {
    const cErr = checkCode(vals.code);
    if (cErr) return setErrors({ code: cErr });
    setBusy(true);
    const r = await api('/api/users/verify-code', { email: vals.email, code: vals.code, purpose: mode === 'signup' ? 'signup' : 'reset' });
    setBusy(false);
    if (r.ok) { setToken(r.data.verificationToken); setStep('password'); setMsg({ type: 'ok', text: 'Email verified.' }); return; }
    setErrors({ code: r.error });
  }

  async function doPassword() {
    const pErr = checkNewPassword(vals.password);
    if (pErr) return setErrors({ password: pErr });
    setBusy(true);
    const r = mode === 'signup'
      ? await api('/api/users', { name: vals.name.trim(), email: vals.email, password: vals.password, newPassword: vals.password, verificationToken: token, termsAccepted: true })
      : await api('/api/users/reset-password', { email: vals.email, password: vals.password, newPassword: vals.password, verificationToken: token });
    if (r.ok) {
      if (mode === 'signup') {
        setRedirecting(true);
        window.dispatchEvent(new Event('bm2-auth-change'));
        setMsg({ type: 'ok', text: 'Account created successfully! Redirecting...' });
        setTimeout(() => {
          const params = new URLSearchParams(window.location.search);
          const returnUrl = params.get('return') || '/';
          router.push(returnUrl);
          router.refresh();
        }, 700);
        return;
      }
      setBusy(false);
      goMode('login');
      setMsg({ type: 'ok', text: 'Password updated. Sign in with your new password.' });
      return;
    }
    setBusy(false);
    if (r.status === 403) { setStep('details'); setToken(''); setVals((s) => ({ ...s, code: '' })); return setMsg({ type: 'err', text: 'Your email verification expired. Request a new code.' }); }
    setMsg({ type: 'err', text: r.error });
  }

  const submit = (e) => {
    e.preventDefault();
    if (busy || !isFormValid) return;
    if (mode === 'login') return doLogin();
    if (step === 'details') return doDetails();
    if (step === 'code') return doCode();
    return doPassword();
  };

  const resend = async () => {
    if (cooldown > 0 || busy) return;
    setBusy(true); await sendCode(mode === 'signup' ? 'signup' : 'reset'); setBusy(false);
  };

  /* --- copy --- */
  const title = mode === 'login' ? 'Welcome back'
    : mode === 'signup' ? (step === 'password' ? 'Set your password' : 'Create your account')
    : (step === 'password' ? 'Choose a new password' : 'Reset your password');

  const sub = mode === 'login' ? 'Your favourite designs are just a sign-in away. Pick up where you left off!'
    : mode === 'signup' ? (step === 'password' ? 'Create a secure password to protect your account.' : 'Be part of a new era of gifting. Create your account and make every purchase more personal.')
    : (step === 'password' ? 'Choose a new password for your account.' : "It happens! Enter your registered email address and we'll send you a link to reset your password.");

  const btn = busy ? (mode === 'signup' && step === 'password' ? 'Creating account…' : 'Please wait…')
    : mode === 'login' ? 'Sign in'
    : step === 'details' ? (mode === 'signup' ? 'Send verification code' : 'Send reset code')
    : step === 'code' ? 'Verify code'
    : mode === 'signup' ? 'Create account' : 'Update password';

  if (authChecking || redirecting) {
    return <Loading />;
  }

  if (userData) {
    const customOrders = userData.customOrders || [];
    const orders = userData.orders || [];

    return (
      <div className="wrap" style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 20px 80px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 20, marginBottom: 32, paddingBottom: 24, borderBottom: '1px solid var(--line)' }}>
          <div>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--blue)', textTransform: 'uppercase', letterSpacing: '.06em' }}>Account Dashboard</span>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--ink)', margin: '4px 0 0' }}>{userData.name || 'Valued Customer'}</h1>
            <p style={{ color: 'var(--mute)', fontSize: '0.92rem', margin: '4px 0 0' }}>{userData.email}</p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            style={{
              padding: '10px 22px',
              borderRadius: 99,
              background: '#fee2e2',
              color: '#dc2626',
              fontWeight: 700,
              fontSize: '0.9rem',
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(220,38,38,0.12)'
            }}
          >
            Sign Out
          </button>
        </div>

        {/* Tabs Header */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 32, borderBottom: '1px solid var(--line)', paddingBottom: 12 }}>
          <button
            type="button"
            onClick={() => setActiveTab('custom-orders')}
            style={{
              padding: '10px 20px',
              borderRadius: 99,
              fontWeight: 700,
              fontSize: '0.92rem',
              background: activeTab === 'custom-orders' ? 'var(--blue)' : 'var(--bg)',
              color: activeTab === 'custom-orders' ? '#fff' : 'var(--ink)',
              border: activeTab === 'custom-orders' ? 'none' : '1px solid var(--line)',
              cursor: 'pointer'
            }}
          >
            Custom Orders ({customOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            style={{
              padding: '10px 20px',
              borderRadius: 99,
              fontWeight: 700,
              fontSize: '0.92rem',
              background: activeTab === 'orders' ? 'var(--blue)' : 'var(--bg)',
              color: activeTab === 'orders' ? '#fff' : 'var(--ink)',
              border: activeTab === 'orders' ? 'none' : '1px solid var(--line)',
              cursor: 'pointer'
            }}
          >
            Store Orders ({orders.length})
          </button>
        </div>

        {/* Tab Content: Custom Orders */}
        {activeTab === 'custom-orders' && (
          <div>
            {customOrders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', background: 'var(--bg)', borderRadius: 24, border: '1px dashed var(--line)' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--ink)', marginBottom: 8 }}>No custom orders yet</h3>
                <p style={{ color: 'var(--mute)', maxWidth: 440, margin: '0 auto 24px', fontSize: '0.92rem' }}>Upload your own photos or custom designs on drinkware and we will craft them specially for you.</p>
                <Link href="/custom-print" className="btn" style={{ padding: '12px 28px', borderRadius: 99, background: 'var(--blue)', color: '#fff', textDecoration: 'none', fontWeight: 700 }}>
                  Create Custom Drinkware &rarr;
                </Link>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 20 }}>
                {customOrders.map((co) => (
                  <div key={co._id} style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: 20, padding: 24, display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 4px 16px rgba(0,0,0,0.03)' }}>
                    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                      {co.design_img_url && (
                        <img src={co.design_img_url} alt="" style={{ width: 72, height: 72, borderRadius: 14, objectFit: 'cover', border: '1px solid var(--line)' }} />
                      )}
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                          <span style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', background: 'rgba(36,60,143,0.08)', color: 'var(--blue)', padding: '2px 8px', borderRadius: 99 }}>
                            {co.product_type}
                          </span>
                          <span style={{ fontSize: '0.85rem', color: 'var(--mute)', fontWeight: 600 }}>
                            Qty: {co.quantity || 1}
                          </span>
                        </div>
                        <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--ink)', margin: 0 }}>{co.product_type} Custom Print</h4>
                        <p style={{ fontSize: '0.85rem', color: 'var(--mute)', margin: '4px 0 0' }}>Requested on {new Date(co.created_at || Date.now()).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--ink)' }}>₹{co.quoted_price || 0}</div>
                        <span style={{
                          display: 'inline-block',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          padding: '4px 10px',
                          borderRadius: 99,
                          marginTop: 4,
                          background: co.status === 'proof_sent' ? '#dcfce7' : co.status === 'order_placed' ? '#e0f2fe' : '#fef3c7',
                          color: co.status === 'proof_sent' ? '#166534' : co.status === 'order_placed' ? '#0369a1' : '#b45309'
                        }}>
                          {co.status === 'proof_sent' ? '🎨 Preview Ready!' : co.status === 'order_placed' ? '✓ Order Placed' : '⏳ Pending Review'}
                        </span>
                      </div>
                      <Link href={`/order/${co._id}`} style={{ padding: '10px 18px', borderRadius: 99, background: 'var(--bg)', border: '1px solid var(--line)', color: 'var(--ink)', fontWeight: 700, fontSize: '0.85rem', textDecoration: 'none' }}>
                        View Details &rarr;
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab Content: Store Orders */}
        {activeTab === 'orders' && (
          <div>
            {orders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', background: 'var(--bg)', borderRadius: 24, border: '1px dashed var(--line)' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--ink)', marginBottom: 8 }}>No store orders yet</h3>
                <p style={{ color: 'var(--mute)', maxWidth: 440, margin: '0 auto 24px', fontSize: '0.92rem' }}>Explore our collection of original art mugs and insulated bottles.</p>
                <Link href="/shop" className="btn" style={{ padding: '12px 28px', borderRadius: 99, background: 'var(--blue)', color: '#fff', textDecoration: 'none', fontWeight: 700 }}>
                  Explore Shop &rarr;
                </Link>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 20 }}>
                {orders.map((o) => (
                  <div key={o._id || o.id} style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: 20, padding: 24, display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 4px 16px rgba(0,0,0,0.03)' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', background: 'rgba(36,60,143,0.08)', color: 'var(--blue)', padding: '2px 8px', borderRadius: 99 }}>
                          Order #{o.number || o.id}
                        </span>
                      </div>
                      <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--ink)', margin: 0 }}>{o.items?.length || 1} item(s)</h4>
                      <p style={{ fontSize: '0.85rem', color: 'var(--mute)', margin: '4px 0 0' }}>Placed on {new Date(o.created_at || Date.now()).toLocaleDateString()}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--ink)' }}>₹{o.total || 0}</div>
                        <span style={{
                          display: 'inline-block',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          padding: '4px 10px',
                          borderRadius: 99,
                          marginTop: 4,
                          background: '#dcfce7',
                          color: '#166534'
                        }}>
                          {o.status || 'Placed'}
                        </span>
                      </div>
                      <Link href={`/order/${o.id || o._id}`} style={{ padding: '10px 18px', borderRadius: 99, background: 'var(--bg)', border: '1px solid var(--line)', color: 'var(--ink)', fontWeight: 700, fontSize: '0.85rem', textDecoration: 'none' }}>
                        View Order &rarr;
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="lg-root">
      <div className="lg-grid">
        <aside className="lg-art">
          <picture className="lg-art-pic">
            <source media="(max-width: 900px)" srcSet="https://ik.imagekit.io/bm2sipware/login-art-phones.png?updatedAt=1797467706919" />
            <img src="https://ik.imagekit.io/bm2sipware/login-art.png?updatedAt=1797428430134" alt="BM2 Sipware bottles and mugs" />
          </picture>
        </aside>

        <main className="lg-main">
          <h1 className="lg-title">{title}</h1>
          {sub && <p className="lg-sub">{sub}</p>}

          {msg && (
            <div className={'lg-msg ' + msg.type} role={msg.type === 'err' ? 'alert' : 'status'}>
              {msg.text}{' '}
              {msg.linkLabel && <button type="button" className="lg-link" onClick={() => goMode(msg.linkMode)}>{msg.linkLabel}</button>}
            </div>
          )}

          <form onSubmit={submit} noValidate>
            {mode === 'signup' && step === 'details' && (
              <Field id="lg-name" label="Full name" error={errors.name}>
                <input id="lg-name" className="lg-input" type="text" autoComplete="name" placeholder="Your name" value={vals.name} onChange={setV('name')} onBlur={handleBlur('name')} />
              </Field>
            )}

            <Field id="lg-email" label="Email" error={errors.email}>
              <input id="lg-email" className="lg-input" type="email" inputMode="email" autoComplete="email" placeholder="name@example.com" value={vals.email} onChange={setV('email')} onBlur={handleBlur('email')} />
            </Field>

            {step === 'code' && mode !== 'login' && (
              <Field id="lg-code" label="Verification code" error={errors.code}>
                <input id="lg-code" className="lg-input lg-code" type="text" inputMode="numeric" pattern="[0-9]*" maxLength={6} autoComplete="one-time-code" placeholder="••••••" value={vals.code} onChange={setV('code')} onPaste={handleCodePaste} onBlur={handleBlur('code')} autoFocus />
                <div style={{ marginTop: 8 }}>
                  <button type="button" className="lg-link" onClick={resend} disabled={cooldown > 0 || busy}>
                    {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
                  </button>
                </div>
              </Field>
            )}

            {(mode === 'login' || step === 'password') && (
              <Field id="lg-pw" label="Password" error={errors.password}>
                <div className="lg-inwrap">
                  <input
                    id="lg-pw" className="lg-input" type={showPw ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    placeholder={mode === 'login' ? 'Enter your password' : 'Min. 8 characters (1 letter, 1 number)'}
                    value={vals.password} onChange={setV('password')} onBlur={handleBlur('password')}
                  />
                  <button type="button" className="lg-eye" onClick={() => setShowPw((s) => !s)} aria-label={showPw ? 'Hide password' : 'Show password'}>
                    <EyeIcon off={showPw} />
                  </button>
                </div>
              </Field>
            )}

            {mode === 'login' && (
              <div className="lg-row">
                <span />
                <button type="button" className="lg-link" onClick={() => goMode('forgot')}>Forgot password?</button>
              </div>
            )}

            {mode === 'signup' && step === 'details' && (
              <>
                <label className="lg-terms">
                  <input type="checkbox" checked={terms} onChange={(e) => { setTerms(e.target.checked); setErrors((x) => ({ ...x, terms: '' })); }} />
                  <span>I agree to the <Link href="/terms" target="_blank" rel="noopener noreferrer">Terms &amp; Conditions</Link> and acknowledge the <Link href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</Link>.</span>
                </label>
                {errors.terms && <p className="lg-err" role="alert" style={{ marginTop: -12, marginBottom: 14 }}>{errors.terms}</p>}
              </>
            )}

            <button type="submit" className="lg-btn" disabled={!isFormValid || busy}>{btn}</button>
          </form>

          <p className="lg-switch">
            {mode === 'login' && <>New to BM2 Sipware?<button type="button" className="lg-link" onClick={() => goMode('signup')}>Create an account</button></>}
            {mode === 'signup' && <>Already have an account?<button type="button" className="lg-link" onClick={() => goMode('login')}>Sign in</button></>}
            {mode === 'forgot' && <>Remembered it?<button type="button" className="lg-link" onClick={() => goMode('login')}>Back to sign in</button></>}
          </p>
        </main>
      </div>
    </div>
  );
}
