'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import './login.css';

const IMG_DESKTOP = 'https://ik.imagekit.io/bm2sipware/login-art.png?updatedAt=1797428430134';
const IMG_MOBILE = 'https://ik.imagekit.io/bm2sipware/login-art-phones.png?updatedAt=1797467706919';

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
  if (!/^\p{L}[\p{L} .'-]*$/u.test(v)) return 'Use letters only.';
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
const checkLoginPassword = (v) => (v ? '' : 'Enter your password.');
function checkNewPassword(v) {
  if (!v) return 'Create a password.';
  if (v.length < 8) return 'Use at least 8 characters.';
  if (v.length > 128) return 'Use 128 characters at most.';
  if (!/[A-Za-z]/.test(v)) return 'Include at least one letter.';
  if (!/\d/.test(v)) return 'Include at least one number.';
  return '';
}
const checkCode = (v) => (/^\d{6}$/.test(v.trim()) ? '' : 'Enter the 6-digit code from your email.');

/* ---------- helpers ---------- */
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
    return { ok: false, status: 0, error: 'Can’t reach the server. Check your connection and try again.' };
  }
}

function nextUrl() {
  try {
    const p = new URLSearchParams(window.location.search);
    const n = p.get('return') || p.get('next');
    if (n && n.startsWith('/') && !n.startsWith('//') && !n.startsWith('/\\')) return n;
  } catch {}
  return null;
}

function goAfterAuth() {
  const n = nextUrl();
  if (n) window.location.replace(n);
  else window.location.reload();
}

/* ---------- icons ---------- */
const svgProps = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
const MailIcon = () => (<svg width="18" height="18" viewBox="0 0 24 24" {...svgProps}><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M3 7l9 6 9-6" /></svg>);
const UserIcon = () => (<svg width="18" height="18" viewBox="0 0 24 24" {...svgProps}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></svg>);
const LockIcon = () => (<svg width="18" height="18" viewBox="0 0 24 24" {...svgProps}><rect x="4" y="11" width="16" height="10" rx="3" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>);
const KeyIcon = () => (<svg width="18" height="18" viewBox="0 0 24 24" {...svgProps}><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3z" /><path d="M9 12l2 2 4-4" /></svg>);
const ArrowIcon = () => (<svg width="18" height="18" viewBox="0 0 24 24" {...svgProps} strokeWidth="2.4"><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
const EyeIcon = ({ off }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" {...svgProps}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
    {off && <path d="M4 4l16 16" />}
  </svg>
);

function Field({ id, label, error, children }) {
  return (
    <div className={'lg-field' + (error ? ' bad' : '')}>
      <label className="lg-label" htmlFor={id}>{label}</label>
      {children}
      {error ? <p className="lg-err" id={id + '-err'} role="alert">{error}</p> : null}
    </div>
  );
}

function InputWrap({ icon, extra, children }) {
  return (
    <div className="lg-inwrap">
      <span className="lg-ic" aria-hidden="true">{icon}</span>
      {children}
      {extra}
    </div>
  );
}

/* ---------- screen ---------- */
export default function AuthScreen() {
  const [mode, setMode] = useState('login');     // login | signup | forgot
  const [step, setStep] = useState('details');   // details | code | password
  const [loginMethod, setLoginMethod] = useState('code'); // code | password (default OTP code)
  const [vals, setVals] = useState({ name: '', email: '', password: '', code: '' });
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState(null);
  const [showPw, setShowPw] = useState(false);
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [token, setToken] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);

  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 5000);
    return () => clearTimeout(t);
  }, [msg]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const setV = (k) => (e) => {
    const value = k === 'code' ? e.target.value.replace(/\D/g, '').slice(0, 6) : e.target.value;
    setErrors((er) => ({ ...er, [k]: '' }));
    setMsg(null);
    if (k === 'email' && step !== 'details') {
      setStep('details'); setToken('');
      setVals((s) => ({ ...s, email: value, code: '', password: '' }));
      return;
    }
    setVals((s) => ({ ...s, [k]: value }));
  };

  const goMode = (m) => {
    setMode(m); setStep('details'); setErrors({}); setMsg(null);
    setToken(''); setCooldown(0); setShowPw(false); setTerms(false);
    setLoginMethod('code');
    setVals((s) => ({ ...s, password: '', code: '' }));
  };

  /* --- actions --- */
  async function doLogin() {
    const email = vals.email.trim();
    const eErr = checkEmail(vals.email);
    const pErr = checkLoginPassword(vals.password);
    if (eErr || pErr) return setErrors({ email: eErr, password: pErr });
    setBusy(true);
    const r = await api('/api/users/login', { email, password: vals.password });
    if (r.ok) { goAfterAuth(); return; }
    setBusy(false);
    if (r.code === 'USER_NOT_FOUND') return setMsg({ type: 'err', text: 'No account uses this email.', linkLabel: 'Create one', linkMode: 'signup' });
    if (r.status === 401) return setErrors({ password: 'Email or password is incorrect.' });
    setMsg({ type: 'err', text: r.error });
  }

  async function doLoginCode() {
    const cErr = checkCode(vals.code);
    if (cErr) return setErrors({ code: cErr });
    setBusy(true);
    const r = await api('/api/users/verify-code', {
      email: vals.email.trim(), code: vals.code.trim(), purpose: 'login',
    });
    setBusy(false);
    if (r.ok && r.data.verified) {
      goAfterAuth();
      return;
    }
    if (r.status === 429 || /expired|no active/i.test(r.error || '')) setVals((s) => ({ ...s, code: '' }));
    setErrors({ code: r.ok ? 'Verification failed. Request a new code.' : r.error });
  }

  async function sendCode(purpose) {
    const email = vals.email.trim();
    const r = await api('/api/users/send-code', { email, purpose });
    if (r.ok) {
      setStep('code'); setCooldown(60); setVals((s) => ({ ...s, code: '' })); setErrors({});
      setMsg({ type: 'ok', text: `We sent a 6-digit code to ${email}. Check your inbox or spam folder. Expires in 10 minutes.` });
      return;
    }
    if (r.status === 409) setMsg({ type: 'err', text: 'This email already has an account.', linkLabel: 'Sign in', linkMode: 'login' });
    else if (r.status === 404) setMsg({ type: 'err', text: 'No account uses this email.', linkLabel: 'Create one', linkMode: 'signup' });
    else if (r.status === 429) {
      const s = (r.error.match(/wait (\d+)s/) || [])[1];
      if (s) setCooldown(Number(s));
      setMsg({ type: 'err', text: r.error });
    } else setMsg({ type: 'err', text: r.error });
  }

  async function doDetails() {
    const nErr = mode === 'signup' ? checkName(vals.name) : '';
    const eErr = checkEmail(vals.email);
    if (nErr || eErr) return setErrors({ name: nErr, email: eErr });
    if (mode === 'signup' && !terms) return setErrors({ terms: 'Accept the Terms & Conditions to continue.' });
    setBusy(true);
    await sendCode(mode === 'signup' ? 'signup' : 'reset');
    setBusy(false);
  }

  async function doCode() {
    const cErr = checkCode(vals.code);
    if (cErr) return setErrors({ code: cErr });
    setBusy(true);
    const r = await api('/api/users/verify-code', {
      email: vals.email.trim(), code: vals.code.trim(), purpose: mode === 'signup' ? 'signup' : 'reset',
    });
    setBusy(false);
    if (r.ok && r.data.verificationToken) {
      setToken(r.data.verificationToken); setStep('password'); setErrors({});
      setMsg({ type: 'ok', text: 'Email verified.' });
      return;
    }
    if (r.status === 429 || /expired|no active/i.test(r.error || '')) setVals((s) => ({ ...s, code: '' }));
    setErrors({ code: r.ok ? 'Verification failed. Request a new code.' : r.error });
  }

  async function doPassword() {
    const pErr = checkNewPassword(vals.password);
    if (pErr) return setErrors({ password: pErr });
    setBusy(true);
    const email = vals.email.trim();
    const r = mode === 'signup'
      ? await api('/api/users', { name: vals.name.trim(), email, password: vals.password, verificationToken: token, termsAccepted: true })
      : await api('/api/users/reset-password', { email, newPassword: vals.password, verificationToken: token });
    if (r.ok) {
      if (mode === 'signup') { goAfterAuth(); return; }
      setBusy(false);
      goMode('login');
      setMsg({ type: 'ok', text: 'Password updated. Sign in with your new password.' });
      return;
    }
    setBusy(false);
    if (r.status === 403) {
      setStep('details'); setToken(''); setVals((s) => ({ ...s, code: '', password: '' }));
      return setMsg({ type: 'err', text: 'Your email verification expired. Request a new code.' });
    }
    if (r.status === 409) return setMsg({ type: 'err', text: 'This email already has an account.', linkLabel: 'Sign in', linkMode: 'login' });
    setMsg({ type: 'err', text: r.error });
  }

  const submit = (e) => {
    e.preventDefault();
    if (busy) return;
    if (mode === 'login' && loginMethod === 'password') return doLogin();
    if (mode === 'login' && loginMethod === 'code') {
      if (step === 'details') {
        const eErr = checkEmail(vals.email);
        if (eErr) return setErrors({ email: eErr });
        setBusy(true);
        sendCode('login').finally(() => setBusy(false));
      } else {
        doLoginCode();
      }
      return;
    }
    if (step === 'details') return doDetails();
    if (step === 'code') return doCode();
    return doPassword();
  };

  const resend = async () => {
    if (cooldown > 0 || busy) return;
    setBusy(true);
    await sendCode(mode === 'signup' ? 'signup' : (mode === 'login' && loginMethod === 'code' ? 'login' : 'reset'));
    setBusy(false);
  };

  /* --- copy --- */
  const title = mode === 'login' ? 'Welcome back'
    : mode === 'signup' ? (step === 'password' ? 'Set your password' : 'Create your account')
    : (step === 'password' ? 'Choose a new password' : 'Reset your password');
  const hasEmail = Boolean(vals.email.trim());
  const sub = mode === 'login' ? 'Your favourite designs are just a sign-in away. Pick up where you left off.'
    : step === 'details' ? (
        mode === 'signup'
          ? 'Be part of a new era of gifting. Create your account and make every purchase more personal.'
          : hasEmail
            ? 'It happens! We’ll send a verification code to your registered email address to reset your password.'
            : 'It happens! Enter your registered email address and we’ll send you a code to reset your password.'
      )
    : step === 'code' ? 'Enter the code to continue.'
    : 'Use at least 8 characters with a letter and a number.';
  const btn = busy ? 'Please wait…'
    : mode === 'login' && loginMethod === 'code' ? (step === 'details' ? 'Send login code' : 'Sign in with code')
    : mode === 'login' ? 'Sign in'
    : step === 'details' ? (mode === 'signup' ? 'Send verification code' : 'Send reset code')
    : step === 'code' ? 'Verify code'
    : mode === 'signup' ? 'Create account' : 'Update password';

  const describe = (k, id) => (errors[k] ? id + '-err' : undefined);

  return (
    <div className="lg-root">
      <div className="lg-grid">
        <aside className="lg-art">
          <picture>
            <source media="(max-width: 899px)" srcSet={IMG_MOBILE} />
            <img src={IMG_DESKTOP} alt="BM2 Sipware bottles, mugs and gift box" fetchPriority="high" decoding="async" />
          </picture>
        </aside>

        <div className="lg-side">
          <span className="lg-blob b1" aria-hidden="true" />
          <span className="lg-blob b2" aria-hidden="true" />

          <section className="lg-main">
            <h1 className="lg-title" key={title}>{title}</h1>
            <p className="lg-sub">{sub}</p>

            {msg && (
              <div className={'lg-msg ' + msg.type} role={msg.type === 'err' ? 'alert' : 'status'}>
                {msg.text}{' '}
                {msg.linkLabel && <button type="button" className="lg-link" onClick={() => goMode(msg.linkMode)}>{msg.linkLabel}</button>}
              </div>
            )}

            <form className="lg-form" onSubmit={submit} noValidate>
              {mode === 'signup' && step === 'details' && (
                <Field id="lg-name" label="Full name" error={errors.name}>
                  <InputWrap icon={<UserIcon />}>
                    <input id="lg-name" className="lg-input" type="text" autoComplete="name" placeholder="Your name" maxLength={40}
                      value={vals.name} onChange={setV('name')} aria-invalid={!!errors.name} aria-describedby={describe('name', 'lg-name')} />
                  </InputWrap>
                </Field>
              )}

              <Field id="lg-email" label="EMAIL ADDRESS" error={errors.email}>
                <InputWrap icon={<MailIcon />}>
                  <input id="lg-email" className="lg-input" type="email" inputMode="email" autoComplete="email" placeholder="name@example.com" maxLength={80}
                    value={vals.email} onChange={setV('email')} aria-invalid={!!errors.email} aria-describedby={describe('email', 'lg-email')} />
                </InputWrap>
              </Field>

              {((step === 'code' && mode !== 'login') || (mode === 'login' && loginMethod === 'code' && step === 'code')) && (
                <Field id="lg-code" label="Verification code" error={errors.code}>
                  <InputWrap icon={<KeyIcon />}>
                    <input id="lg-code" className="lg-input lg-code" type="text" inputMode="numeric" autoComplete="one-time-code"
                      maxLength={6} placeholder="000000" value={vals.code} onChange={setV('code')}
                      aria-invalid={!!errors.code} aria-describedby={describe('code', 'lg-code')} autoFocus />
                  </InputWrap>
                  <p className="lg-hint">
                    Can&apos;t find the email? Please check your <b>spam</b> or junk folder.
                  </p>
                  <div style={{ marginTop: 8, marginLeft: 16 }}>
                    <button type="button" className="lg-link" onClick={resend} disabled={cooldown > 0 || busy}>
                      {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
                    </button>
                  </div>
                </Field>
              )}

              {((mode === 'login' && loginMethod === 'password') || step === 'password') && (
                <Field id="lg-pw" label={mode === 'login' ? 'Password' : 'New password'} error={errors.password}>
                  <InputWrap
                    icon={<LockIcon />}
                    extra={
                      <button type="button" className="lg-eye" onClick={() => setShowPw((s) => !s)} aria-label={showPw ? 'Hide password' : 'Show password'}>
                        <EyeIcon off={showPw} />
                      </button>
                    }
                  >
                    <input id="lg-pw" className="lg-input has-eye" type={showPw ? 'text' : 'password'}
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      placeholder={mode === 'login' ? 'Enter your password' : 'Min. 8 characters'} maxLength={128}
                      value={vals.password} onChange={setV('password')} aria-invalid={!!errors.password}
                      aria-describedby={describe('password', 'lg-pw')} autoFocus={step === 'password'} />
                  </InputWrap>
                </Field>
              )}

              {mode === 'login' && loginMethod === 'password' && (
                <div className="lg-row">
                  <button type="button" className="lg-link" onClick={() => goMode('forgot')}>Forgot password?</button>
                </div>
              )}

              {mode === 'signup' && step === 'details' && (
                <>
                  <label className="lg-terms">
                    <input type="checkbox" checked={terms} onChange={(e) => { setTerms(e.target.checked); setErrors((x) => ({ ...x, terms: '' })); }} />
                    <span>I agree to the <Link href="/policy/terms" target="_blank">Terms &amp; Conditions</Link> and acknowledge the <Link href="/policy/privacy" target="_blank">Privacy Policy</Link>.</span>
                  </label>
                  {errors.terms && <p className="lg-err" role="alert" style={{ marginTop: -10, marginBottom: 14 }}>{errors.terms}</p>}
                </>
              )}

              <button type="submit" className="lg-btn" disabled={busy}>
                <span>{btn}</span>
                {!busy && <ArrowIcon />}
              </button>

              {mode === 'login' && loginMethod === 'code' && step === 'details' && (
                <div style={{ marginTop: 14, textAlign: 'center' }}>
                  <button
                    type="button"
                    className="lg-link"
                    onClick={() => { setLoginMethod('password'); setStep('details'); setErrors({}); setMsg(null); }}
                    style={{ fontSize: '0.88rem', fontWeight: 600 }}
                  >
                    Prefer a password? Sign in with password
                  </button>
                </div>
              )}

              {mode === 'login' && loginMethod === 'password' && (
                <div style={{ marginTop: 14, textAlign: 'center' }}>
                  <button
                    type="button"
                    className="lg-link"
                    onClick={() => { setLoginMethod('code'); setStep('details'); setErrors({}); setMsg(null); }}
                    style={{ fontSize: '0.88rem', fontWeight: 600 }}
                  >
                    Prefer a code? Sign in with verification code
                  </button>
                </div>
              )}
            </form>

            <p className="lg-switch">
              {mode === 'login' && <>New to BM2 Sipware? <button type="button" className="lg-link" onClick={() => goMode('signup')}>Create an account</button></>}
              {mode === 'signup' && <>Already have an account? <button type="button" className="lg-link" onClick={() => goMode('login')}>Sign in</button></>}
              {mode === 'forgot' && <>Remembered it? <button type="button" className="lg-link" onClick={() => goMode('login')}>Back to sign in</button></>}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
