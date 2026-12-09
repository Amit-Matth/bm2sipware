'use client';

import {useState, useEffect} from 'react';
import Link from 'next/link';

export default function Account(){
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');

  const load = async () => {
    const r = await fetch('/api/users/me');
    const d = await r.json();
    setUser(d.user);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setMsg('');
    if (mode === 'signup') {
      const r = await fetch('/api/users', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({name,email,password}) });
      const d = await r.json();
      if (!r.ok) { setMsg(d.error||'Signup failed'); return; }
      setMode('login');
      setMsg('Signup success, please login');
      return;
    }
    const r = await fetch('/api/users/login', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({email,password}) });
    const d = await r.json();
    if (!r.ok) { setMsg(d.error||'Login failed'); return; }
    await load();
  };

  const logout = async () => {
    await fetch('/api/users/login', { method:'DELETE' });
    setUser(null);
  };

  if (loading) return <div className="wrap" style={{padding:36}}>Loading...</div>;

  if (!user) {
    return (
      <div className="wrap" style={{maxWidth:420, padding:'36px 16px'}}>
        <h1 style={{fontSize:'2rem',fontWeight:800,marginBottom:8}}>{mode==='login'?'Login':'Sign up'}</h1>
        <form onSubmit={submit} style={{display:'grid',gap:12}}>
          {mode==='signup' && <input placeholder="Name" value={name} onChange={e=>setName(e.target.value)} required style={{padding:10,border:'1px solid var(--line)',borderRadius:8}} />}
          <input placeholder="Email" type="email" value={email} onChange={e=>setEmail(e.target.value)} required style={{padding:10,border:'1px solid var(--line)',borderRadius:8}} />
          <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} required style={{padding:10,border:'1px solid var(--line)',borderRadius:8}} />
          <button type="submit" style={{padding:12,background:'var(--blue)',color:'#fff',border:'none',borderRadius:8,fontWeight:700}}>{mode==='login'?'Login':'Sign up'}</button>
        </form>
        {msg && <p style={{marginTop:10,color:'var(--mute)'}}>{msg}</p>}
        <button onClick={()=>setMode(mode==='login'?'signup':'login')} style={{marginTop:12,background:'none',border:'none',color:'var(--blue)',cursor:'pointer'}}>
          {mode==='login'?'Need an account? Sign up':'Have an account? Login'}
        </button>
      </div>
    );
  }

  return (
    <div className="wrap" style={{maxWidth: 1050, padding: '36px 16px'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
        <h1 style={{fontSize:'2rem',fontWeight:800}}>My Account</h1>
        <button onClick={logout} style={{padding:'8px 14px',border:'1px solid var(--line)',borderRadius:8,background:'#fff',cursor:'pointer'}}>Logout</button>
      </div>
      <p><b>Name:</b> {user.name}</p>
      <p><b>Email:</b> {user.email}</p>
      <h2>My Orders</h2>
      {(user.orders||[]).length===0 ? <p>No orders yet</p> : (user.orders||[]).map((o,i)=>(<div key={i}>Order #{o.number||i}</div>))}
      <Link href="/shop">Shop →</Link>
    </div>
  );
}
