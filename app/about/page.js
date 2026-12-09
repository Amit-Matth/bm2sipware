'use client';

function IconPalette({size=22, color="var(--blue)"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="13.5" cy="6.5" r=".5" fill={color}></circle>
      <circle cx="17.5" cy="10.5" r=".5" fill={color}></circle>
      <circle cx="8.5" cy="7.5" r=".5" fill={color}></circle>
      <circle cx="6.5" cy="12.5" r=".5" fill={color}></circle>
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.92 0 1.7-.71 1.7-1.63 0-.44-.18-.85-.46-1.16-.27-.31-.44-.73-.44-1.21 0-.92.78-1.67 1.7-1.67h2.2c3.1 0 5.6-2.5 5.6-5.6 0-4.8-4.1-8.7-9.3-8.7z"></path>
    </svg>
  );
}

function IconMug({size=22, color="var(--blue)"}) {
  return <i className="fa-solid fa-mug-hot" style={{ fontSize: size, color }} />;
}

function IconSparkles({size=22, color="var(--blue)"}) {
  return <i className="fa-solid fa-wand-magic-sparkles" style={{ fontSize: size, color }} />;
}

function IconLightning({size=22, color="var(--blue)"}) {
  return <i className="fa-solid fa-bolt" style={{ fontSize: size, color }} />;
}

function IconTruck({size=22, color="var(--blue)"}) {
  return <i className="fa-solid fa-truck" style={{ fontSize: size, color }} />;
}

export default function About(){
  return (
    <div className="wrap" style={{maxWidth: 1050, padding: '36px 16px'}}>
      {/* Hero Header */}
      <div style={{textAlign: 'center', marginBottom: 36}}>
        <h1 style={{fontSize: 'clamp(2.2rem, 5vw, 3.6rem)', fontWeight: 800, letterSpacing: '-.03em', marginBottom: 16}}>Our Story &amp; Vision</h1>
        <p style={{fontSize: '1.05rem', color: 'var(--mute)', maxWidth: 680, margin: '0 auto', lineHeight: 1.6}}>
          We believe gifting is about emotions, connections and little things that make people smile. At <b>BM2 Sipware</b> (<a href="https://sipware.bm2group.in" target="_blank" rel="noopener noreferrer" style={{color: 'var(--blue)', fontWeight: 600}}>sipware.bm2group.in</a>), we bring together creative designs and everyday essentials to make gifting more expressive, personal and memorable.
        </p>
      </div>

      {/* BM2 Group Family Card */}
      <div style={{background: 'var(--sage)', borderRadius: '20px', padding: '32px 20px', marginBottom: 32, border: '1px solid var(--line)', boxShadow: '0 10px 30px rgba(0,0,0,0.03)', textAlign: 'center'}}>
        <h2 style={{fontSize: 'clamp(1.5rem, 4vw, 2rem)', fontWeight: 800, marginBottom: 12, letterSpacing: '-.02em', color: 'var(--ink)'}}>Part of the BM2 Group Family</h2>
        <p style={{color: 'var(--ink)', fontSize: '0.95rem', lineHeight: 1.6, maxWidth: 760, margin: '0 auto 20px'}}>
          We operate proudly under the <b>BM2 Group</b> (<a href="https://bm2group.in" target="_blank" rel="noopener noreferrer" style={{color: 'var(--ink)', fontWeight: 700, textDecoration: 'underline'}}>bm2group.in</a>) umbrella — a vision dedicated to building something bigger than profits. Driven by our core values, Sipware brings this vision to life by combining bold, expressive artwork with sustainable ceramic craftsmanship to turn everyday items into special moments.
        </p>
        <div>
          <a href="https://bm2group.in/" target="_blank" rel="noopener noreferrer" style={{background: 'var(--ink)', color: '#fff', padding: '12px 28px', borderRadius: 99, fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8, boxShadow: '0 8px 20px rgba(0,0,0,0.12)'}}>
            Know more &rarr;
          </a>
        </div>
      </div>

      {/* Crafting Section */}
      <div style={{background: '#fff', borderRadius: '20px', padding: '32px 20px', border: '1px solid var(--line)', marginBottom: 32, boxShadow: '0 10px 30px rgba(0,0,0,0.02)'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12}}>
          <div style={{width: 38, height: 38, borderRadius: 10, background: 'var(--bg)', display: 'grid', placeItems: 'center', border: '1px solid var(--line)'}}>
            <IconPalette size={20} color="var(--blue)" />
          </div>
          <h2 style={{fontSize: 'clamp(1.4rem, 4vw, 1.8rem)', fontWeight: 800, letterSpacing: '-.02em'}}>How We Craft Your Drinkware</h2>
        </div>
        <p style={{fontSize: '0.98rem', color: 'var(--mute)', lineHeight: 1.6}}>
          Engineered for curved surfaces. Crisp vector lines, vivid color accuracy, and zero-fade durability—printed on demand in small batches via Quikink to eliminate waste. Freshly printed, thoroughly inspected, and sustainably produced.
        </p>
      </div>
{/* We Provide Section */}
      <div style={{background: '#fff', borderRadius: '20px', padding: '32px 20px', border: '1px solid var(--line)', marginBottom: 32, boxShadow: '0 10px 30px rgba(0,0,0,0.02)'}}>
        <h2 style={{fontSize: 'clamp(1.4rem, 4vw, 1.8rem)', fontWeight: 800, letterSpacing: '-.02em', marginBottom: 16}}>We Provide</h2>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 16}}>
          {['Simple Products', 'Crazy Designs', 'Custom Prints'].map(item => (
            <div key={item} style={{background: 'var(--bg)', padding: 20, borderRadius: 14, border: '1px solid var(--line)', textAlign: 'center', fontWeight: 700}}>{item}</div>
          ))}
        </div>
      </div>
    </div>
  );
}
