'use client';

function IconPalette({ size = 24, color = "var(--blue)" }) {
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

function IconMug({ size = 24, color = "var(--blue)" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8h1a4 4 0 0 1 0 8h-1"></path>
      <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path>
      <line x1="6" y1="1" x2="6" y2="4"></line>
      <line x1="10" y1="1" x2="10" y2="4"></line>
      <line x1="14" y1="1" x2="14" y2="4"></line>
    </svg>
  );
}

function IconSparkles({ size = 24, color = "var(--blue)" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"></path>
      <path d="M5 3v4"></path>
      <path d="M19 17v4"></path>
      <path d="M3 5h4"></path>
      <path d="M17 19h4"></path>
    </svg>
  );
}

function IconGlobe({ size = 24, color = "var(--blue)" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="2" y1="12" x2="22" y2="12"></line>
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
    </svg>
  );
}

/* Decorative hero mug (no text) */
function HeroMug() {
  return (
    <svg viewBox="0 0 360 380" width="100%" style={{ maxWidth: 380, display: 'block' }} aria-hidden="true">
      <defs>
        <linearGradient id="abMugBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3a56c4" />
          <stop offset="100%" stopColor="#243c8f" />
        </linearGradient>
        <clipPath id="abMugClip">
          <path d="M60 130h200v120a60 60 0 0 1-60 60h-80a60 60 0 0 1-60-60z" />
        </clipPath>
      </defs>
      {/* shadow */}
      <ellipse cx="160" cy="338" rx="120" ry="14" fill="rgba(22,32,43,0.12)" />
      {/* handle */}
      <path d="M260 160h14a42 42 0 0 1 0 84h-14" fill="none" stroke="url(#abMugBody)" strokeWidth="22" strokeLinecap="round" />
      {/* body */}
      <path d="M60 130h200v120a60 60 0 0 1-60 60h-80a60 60 0 0 1-60-60z" fill="url(#abMugBody)" />
      {/* print pattern on the body, clipped */}
      <g clipPath="url(#abMugClip)">
        <circle cx="110" cy="200" r="46" fill="rgba(207,218,208,0.9)" />
        <circle cx="200" cy="262" r="64" fill="rgba(255,255,255,0.16)" />
        <path d="M60 240q50-50 100 0t100 0v80H60z" fill="rgba(207,218,208,0.35)" />
        <path d="M150 150l8 22 22 8-22 8-8 22-8-22-22-8 22-8z" fill="#fff" />
        <rect x="74" y="130" width="18" height="190" fill="rgba(255,255,255,0.12)" />
      </g>
      {/* rim */}
      <ellipse cx="160" cy="130" rx="100" ry="14" fill="#e9efe9" />
      <ellipse cx="160" cy="132" rx="88" ry="9" fill="rgba(22,32,43,0.55)" />
      {/* steam */}
      <g fill="none" stroke="var(--blue)" strokeWidth="5" strokeLinecap="round" opacity="0.55">
        <path className="ab-steam s1" d="M120 96c-14-14 14-26 0-42" />
        <path className="ab-steam s2" d="M160 92c-14-14 14-26 0-44" />
        <path className="ab-steam s3" d="M200 96c-14-14 14-26 0-42" />
      </g>
    </svg>
  );
}

const css = `
.ab-page{position:relative;overflow:hidden;padding:40px 0 96px}
.ab-wrap{max-width:1120px;position:relative;z-index:1}
.ab-glow{position:absolute;top:-6%;left:50%;transform:translateX(-50%);width:100vw;max-width:none;height:520px;background:radial-gradient(circle at 70% 30%,rgba(36,60,143,.08) 0%,rgba(207,218,208,.28) 50%,transparent 75%);pointer-events:none;z-index:0}

/* hero */
.ab-hero{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:24px;align-items:center;padding:24px 0 0}
.ab-hero-copy{padding:20px 0}
.ab-badge{display:inline-flex;align-items:center;gap:8px;padding:8px 20px;background:#fff;border-radius:99px;border:1px solid var(--line);font-size:.88rem;font-weight:700;color:var(--blue);margin-bottom:24px;box-shadow:0 4px 14px rgba(0,0,0,.03);letter-spacing:.01em}
.ab-title{font-size:clamp(2.8rem,7vw,5.4rem);font-weight:800;letter-spacing:-.045em;line-height:1.02;color:var(--ink);margin:0 0 28px}
.ab-divider{display:flex;align-items:center;gap:12px;margin-bottom:0;opacity:.7}
.ab-divider i{display:block;height:1px;background:var(--line)}
.ab-hero-art{position:relative;display:grid;place-items:center;min-height:380px}
.ab-disc{position:absolute;width:86%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0%,rgba(207,218,208,.75) 70%);border:1px solid var(--line);box-shadow:0 30px 70px rgba(36,60,143,.08)}
.ab-hero-art svg.ab-mug{position:relative;z-index:1;filter:drop-shadow(0 18px 24px rgba(36,60,143,.18));transform:rotate(-4deg)}
.ab-chip{position:absolute;z-index:2;width:56px;height:56px;border-radius:18px;background:#fff;border:1px solid var(--line);display:grid;place-items:center;box-shadow:0 10px 24px rgba(0,0,0,.07)}
.ab-chip.c1{top:8%;right:6%;transform:rotate(8deg)}
.ab-chip.c2{bottom:10%;left:2%;transform:rotate(-8deg)}
.ab-steam{stroke-dasharray:60;animation:abSteam 3.6s ease-in-out infinite}
.ab-steam.s2{animation-delay:.6s}.ab-steam.s3{animation-delay:1.2s}
@keyframes abSteam{0%{stroke-dashoffset:60;opacity:0}30%{opacity:1}100%{stroke-dashoffset:-60;opacity:0}}

/* story, overlaps hero */
.ab-story{position:relative;z-index:2;margin:-18px 0 0 0;max-width:820px;background:#fff;border:1px solid var(--line);border-left:6px solid var(--blue);border-radius:10px 32px 32px 10px;padding:34px 38px;box-shadow:0 24px 56px rgba(0,0,0,.05)}
.ab-story p{font-size:1.14rem;color:var(--ink);opacity:.92;margin:0;line-height:1.85;font-weight:400}

/* bento */
.ab-bento{display:grid;grid-template-columns:repeat(12,1fr);gap:24px;margin-top:56px}
.ab-group{grid-column:span 7;background:var(--ink);color:#fff;border-radius:40px 40px 40px 8px;padding:52px 44px;position:relative;overflow:hidden;box-shadow:0 30px 60px rgba(22,32,43,.2)}
.ab-group .ab-mark{position:absolute;right:-70px;bottom:-70px;opacity:.07;pointer-events:none}
.ab-chip-sq{display:inline-grid;place-items:center;width:56px;height:56px;border-radius:18px;background:#fff;margin-bottom:24px}
.ab-group h2{font-size:clamp(1.8rem,4.2vw,2.7rem);font-weight:800;letter-spacing:-.03em;line-height:1.1;margin:0 0 18px;color:#fff}
.ab-group p{font-size:1.05rem;line-height:1.75;margin:0 0 32px;color:rgba(255,255,255,.88);max-width:620px;position:relative;z-index:1}
.ab-group p a{color:#fff;font-weight:700;text-decoration:underline;text-underline-offset:3px}
.ab-btn{display:inline-flex;align-items:center;gap:10px;background:#fff;color:var(--ink);padding:16px 36px;border-radius:99px;font-weight:700;font-size:1rem;text-decoration:none;position:relative;z-index:1;transition:transform .25s ease,box-shadow .25s ease,background .25s ease;box-shadow:0 10px 24px rgba(0,0,0,.25)}
.ab-btn:hover{transform:translateY(-3px);background:var(--bg)}
.ab-btn:focus-visible,.ab-group p a:focus-visible,.ab-story a:focus-visible{outline:3px solid var(--blue);outline-offset:3px}

.ab-craft{grid-column:span 5;background:linear-gradient(160deg,rgba(207,218,208,.7) 0%,#fff 70%);border:1px solid var(--line);border-radius:40px 8px 40px 40px;padding:44px 36px;position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-start;gap:28px;box-shadow:0 20px 48px rgba(0,0,0,.04)}
.ab-craft .ab-mark{position:absolute;right:-30px;top:-30px;opacity:.07;transform:rotate(14deg);pointer-events:none}
.ab-craft-ic{width:60px;height:60px;border-radius:20px;background:#fff;display:grid;place-items:center;border:1px solid var(--line);box-shadow:0 6px 16px rgba(0,0,0,.05);transform:rotate(-6deg)}
.ab-craft h2{font-size:clamp(1.5rem,3.4vw,2rem);font-weight:800;letter-spacing:-.025em;line-height:1.15;color:var(--ink);margin:0 0 16px}
.ab-craft p{font-size:1.02rem;color:var(--mute);line-height:1.75;margin:0}

/* offer */
.ab-offer{margin-top:72px}
.ab-offer-head{display:flex;align-items:center;gap:24px;margin-bottom:40px}
.ab-offer-head h2{font-size:clamp(1.9rem,4.6vw,3rem);font-weight:800;letter-spacing:-.035em;color:var(--ink);margin:0;white-space:nowrap}
.ab-offer-head i{flex:1;height:2px;background:linear-gradient(90deg,var(--line),transparent)}
.ab-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;align-items:start}
.ab-card{background:#fff;border:1px solid var(--line);border-radius:28px;padding:36px 28px 32px;position:relative;overflow:hidden;display:flex;flex-direction:column;gap:56px;box-shadow:0 12px 30px rgba(0,0,0,.035);transition:transform .35s cubic-bezier(.2,.8,.2,1),box-shadow .35s ease,background .35s ease}
.ab-card:nth-child(2){margin-top:40px;border-radius:28px 80px 28px 28px;background:linear-gradient(170deg,rgba(207,218,208,.55),#fff 70%)}
.ab-card:nth-child(3){margin-top:80px}
.ab-card:hover{transform:translateY(-8px) rotate(-.6deg);box-shadow:0 28px 54px rgba(36,60,143,.12)}
.ab-card .ab-ic{width:56px;height:56px;border-radius:18px;background:var(--bg);border:1px solid var(--line);display:grid;place-items:center;transition:background .3s ease,transform .3s ease}
.ab-card:hover .ab-ic{background:var(--blue);transform:rotate(-8deg)}
.ab-card:hover .ab-ic svg{stroke:#fff}
.ab-card:hover .ab-ic svg [fill]:not([fill="none"]){fill:#fff}
.ab-num{position:absolute;top:10px;right:56px;font-size:5.2rem;font-weight:800;letter-spacing:-.06em;line-height:1;color:transparent;-webkit-text-stroke:1.5px var(--blue);opacity:.22;user-select:none}
.ab-card h3{font-weight:800;font-size:1.25rem;color:var(--ink);margin:0 0 10px;letter-spacing:-.015em}
.ab-card p{font-size:.98rem;color:var(--mute);line-height:1.65;margin:0}

/* single page-load sequence */
.ab-in{opacity:0;transform:translateY(18px);animation:abIn .8s cubic-bezier(.2,.8,.2,1) forwards}
.ab-d1{animation-delay:.05s}.ab-d2{animation-delay:.18s}.ab-d3{animation-delay:.3s}.ab-d4{animation-delay:.44s}.ab-d5{animation-delay:.6s}
@keyframes abIn{to{opacity:1;transform:none}}

@media (max-width:900px){
  .ab-hero{grid-template-columns:1fr}
  .ab-hero-art{min-height:300px;order:-1}
  .ab-group,.ab-craft{grid-column:span 12}
  .ab-cards{grid-template-columns:1fr}
  .ab-card:nth-child(2),.ab-card:nth-child(3){margin-top:0}
  .ab-card{gap:40px}
  .ab-story{margin-top:0;padding:26px 24px}
  .ab-offer-head h2{white-space:normal}
}
@media (max-width:520px){
  .ab-group{padding:40px 26px}
  .ab-craft{padding:36px 26px}
  .ab-chip{width:46px;height:46px;border-radius:14px}
}
@media (prefers-reduced-motion:reduce){
  .ab-in{animation:none;opacity:1;transform:none}
  .ab-steam{animation:none;stroke-dasharray:none}
  .ab-card,.ab-btn,.ab-card .ab-ic{transition:none}
}
`;

export default function About() {
  return (
    <div className="ab-page">
      <style suppressHydrationWarning>{css}</style>
      <div className="ab-glow" />

      <div className="wrap ab-wrap">
        {/* Hero */}
        <div className="ab-hero">
          <div className="ab-hero-copy">
            <div className="ab-badge ab-in ab-d1">
              <span>✨</span> Handcrafted &amp; Sustainable
            </div>

            <h1 className="ab-title ab-in ab-d2">
              Our Story &amp;{' '}
              <span className="grad">
                Vision
                <svg viewBox="0 0 100 14" preserveAspectRatio="none" fill="none">
                  <path d="M2 9 Q 15 1, 28 8 T 54 8 T 80 7 T 98 5" stroke="var(--sage)" strokeWidth="4" strokeLinecap="round"/>
                </svg>
              </span>
            </h1>

            <div className="ab-divider ab-in ab-d3">
              <i style={{ width: 44 }} />
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 2v6c0 1.25.75 2 2 2h3c0 4-2 6-4 6z"></path>
                <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 2v6c0 1.25.75 2 2 2h3c0 4-2 6-4 6z"></path>
              </svg>
              <i style={{ width: 44 }} />
            </div>
          </div>

          <div className="ab-hero-art ab-in ab-d3">
            <div className="ab-disc" />
            <div className="ab-chip c1"><IconSparkles size={26} /></div>
            <div className="ab-chip c2"><IconPalette size={26} /></div>
            <div className="ab-mug" style={{ position: 'relative', zIndex: 1, width: '78%', maxWidth: 380 }}>
              <HeroMug />
            </div>
          </div>
        </div>

        {/* Story Paragraph */}
        <div className="ab-story ab-in ab-d4">
          <p>
            We believe gifting is about emotions, connections and little things that make people smile. At <b>BM2 Sipware</b> (<a href="https://sipware.bm2group.in" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--blue)', fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: 4 }}>sipware.bm2group.in</a>), we bring together creative designs and everyday essentials to make gifting more expressive, personal and memorable.
          </p>
        </div>

        {/* Bento: BM2 Group + Crafting */}
        <div className="ab-bento ab-in ab-d5">
          {/* BM2 Group Family Card */}
          <div className="ab-group">
            <div className="ab-mark"><IconGlobe size={360} color="#ffffff" /></div>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div className="ab-chip-sq">
                <IconGlobe size={28} color="var(--blue)" />
              </div>

              <h2>Part of the BM2 Group Family</h2>

              <p>
                We operate proudly under the <b>BM2 Group</b> (<a href="https://bm2group.in" target="_blank" rel="noopener noreferrer">bm2group.in</a>) umbrella{'\u00A0'}—{' '}a vision dedicated to building something bigger than profits. Driven by our core values, Sipware brings this vision to life by combining bold, expressive artwork with sustainable ceramic craftsmanship to turn everyday items into special moments.
              </p>

              <a href="https://bm2group.in/" target="_blank" rel="noopener noreferrer" className="btn ab-btn">
                Know more &rarr;
              </a>
            </div>
          </div>

          {/* Crafting Section */}
          <div className="ab-craft">
            <div className="ab-mark"><IconPalette size={260} color="var(--blue)" /></div>
            <div className="ab-craft-ic" style={{ position: 'relative' }}>
              <IconPalette size={28} color="var(--blue)" />
            </div>
            <div style={{ position: 'relative' }}>
              <h2>How We Craft Your Drinkware</h2>
              <p>
                Engineered for curved surfaces. Crisp vector lines, vivid color accuracy, and zero-fade durability—printed on demand in small batches via Quikink to eliminate waste. Freshly printed, thoroughly inspected, and sustainably produced.
              </p>
            </div>
          </div>
        </div>

        {/* What We Offer Section */}
        <div className="ab-offer">
          <div className="ab-offer-head">
            <h2>What We Offer</h2>
            <i />
          </div>

          <div className="ab-cards">
            {[
              {
                num: '01',
                title: 'Everyday Essentials',
                desc: 'Practical drinkware made for your daily coffee, tea and everything in between.',
                icon: <IconMug size={24} color="var(--blue)" />
              },
              {
                num: '02',
                title: 'Creative Designs',
                desc: 'Fun, expressive and thoughtful designs that add personality to everyday essentials.',
                icon: <IconSparkles size={24} color="var(--blue)" />
              },
              {
                num: '03',
                title: 'Custom Prints',
                desc: 'Personalized mugs and drinkware made to match your style, celebrate special moments or create meaningful gifts.',
                icon: <IconPalette size={24} color="var(--blue)" />
              },
            ].map((item) => (
              <div key={item.title} className="ab-card showcase-card">
                <span className="ab-num">{item.num}</span>
                <div className="ab-ic">{item.icon}</div>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
