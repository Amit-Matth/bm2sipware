export default function CircularLoader({ text = 'Loading...' }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      gap: 20
    }}>
      <style>{`
        @keyframes ldSpin { to { transform: rotate(360deg); } }
        @keyframes ldDraw { 0% { stroke-dashoffset: 339.3; } 55% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -339.3; } }
        @keyframes ldPulse { 0%, 100% { transform: scale(0.88); opacity: 0.7; } 50% { transform: scale(1.08); opacity: 1; } }
      `}</style>
      <div style={{ position: 'relative', width: 110, height: 110, display: 'grid', placeItems: 'center' }}>
        <span style={{ position: 'absolute', width: '150%', height: '150%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(207,218,208,0.95) 0%, rgba(207,218,208,0.35) 45%, transparent 70%)', animation: 'ldPulse 3.2s ease-in-out infinite' }} />
        <span style={{ position: 'absolute', inset: -10, borderRadius: '50%', border: '1.5px dashed rgba(143,170,150,0.6)', animation: 'ldSpin 14s linear infinite' }} />
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', transform: 'rotate(-90deg)' }} viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(36,60,143,0.1)" strokeWidth="4" />
          <circle cx="60" cy="60" r="54" fill="none" stroke="#243c8f" strokeWidth="4" strokeLinecap="round" strokeDasharray="339.3" strokeDashoffset="339.3" style={{ animation: 'ldDraw 2.6s cubic-bezier(.65,0,.35,1) infinite' }} />
        </svg>
        <div style={{ position: 'relative', width: 56, height: 56, borderRadius: '50%', background: '#fff', display: 'grid', placeItems: 'center', boxShadow: '0 10px 25px rgba(36,60,143,0.18)' }}>
          <b style={{ fontSize: '1rem', fontWeight: 800, color: '#243c8f', letterSpacing: '-0.04em' }}>BM2</b>
        </div>
      </div>
      <p style={{ margin: 0, fontSize: '0.96rem', fontWeight: 700, color: 'var(--ink)' }}>{text}</p>
    </div>
  );
}
