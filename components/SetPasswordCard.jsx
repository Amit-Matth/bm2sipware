'use client';

import { useState, useEffect } from 'react';

export default function SetPasswordCard() {
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    setMounted(true);
    fetch('/api/users/me', { cache: 'no-store' })
      .then(res => res.json())
      .then(data => {
        setUser(data.user || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (!mounted || loading || !user || user.has_password) {
    return null;
  }

  if (success) {
    return (
      <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 24, padding: 26, marginBottom: 24 }}>
        <h4 style={{ fontSize: '1rem', fontWeight: 800, color: '#166534', marginBottom: 6 }}>✓ Password Set Successfully!</h4>
        <p style={{ fontSize: '0.88rem', color: '#15803d', margin: 0 }}>You can now sign in to your account using your email and new password anytime.</p>
      </div>
    );
  }

  async function handleSetPassword(e) {
    e.preventDefault();
    if (password.length < 8) {
      setMsg({ type: 'err', text: 'Password must be at least 8 characters long.' });
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch('/api/users/set-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSuccess(true);
      } else {
        setMsg({ type: 'err', text: data.error || 'Failed to set password.' });
      }
    } catch (err) {
      setMsg({ type: 'err', text: 'Network error. Try again.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ background: '#f8fafc', border: '1px solid rgba(15,23,42,0.08)', borderRadius: 24, padding: 26, marginBottom: 24, boxShadow: '0 10px 30px -10px rgba(15,23,42,0.08)' }}>
      <h4 style={{ fontSize: '1.02rem', fontWeight: 800, color: 'var(--ink)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
        <span>🔑</span> Secure Your Account for Future Logins
      </h4>
      <p style={{ fontSize: '0.9rem', color: 'var(--mute)', marginBottom: 16, lineHeight: 1.5 }}>
        You checked out as a guest. Set a password for your email so you can easily sign in to your account, track orders, and view custom designs anytime.
      </p>

      <form onSubmit={handleSetPassword} style={{ display: 'grid', gap: 12 }}>
        <div>
          <input
            type="password"
            placeholder="Create password (min. 8 characters)"
            value={password}
            onChange={e => setPassword(e.target.value)}
            style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: '1px solid rgba(15,23,42,0.15)', fontSize: '0.92rem', outline: 'none' }}
            maxLength={128}
          />
        </div>
        {msg && <div style={{ fontSize: '0.84rem', fontWeight: 600, color: msg.type === 'err' ? '#dc2626' : '#166534' }}>{msg.text}</div>}
        <button
          type="submit"
          disabled={busy || !password}
          style={{ padding: '12px 24px', borderRadius: 99, background: 'var(--blue)', color: '#fff', fontWeight: 800, border: 'none', cursor: busy ? 'wait' : 'pointer', fontSize: '0.9rem', width: 'fit-content' }}
        >
          {busy ? 'Saving Password...' : 'Save Password'}
        </button>
      </form>
    </div>
  );
}
