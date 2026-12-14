import Link from 'next/link';
import {list, col} from '@/lib/db';
import ProductCard,{Img} from '@/components/ProductCard';
import WhatWeSellSection from '@/components/WhatWeSellSection';

export const dynamic='force-dynamic';

const urlEndpoint = 'https://ik.imagekit.io/bm2sipware';
const getImgUrl = (src) => {
  if (!src) return '';
  let str = '';
  if (typeof src === 'string') {
    str = src;
  } else if (typeof src === 'object' && src !== null) {
    str = src.url || src.filePath || src.thumbnailUrl || src.src || src.secure_url || src.path || '';
    if (typeof str === 'object' && str !== null) {
      str = str.url || str.filePath || str.src || '';
    }
  }
  str = String(str || '').trim();
  if (!str || str === '[object Object]') return '';
  if (str.startsWith('http://') || str.startsWith('https://') || str.startsWith('data:')) return str;
  if (str.includes('ik.imagekit.io')) return str;
  if (str.startsWith('/')) return `${urlEndpoint}${str}`;
  return `${urlEndpoint}/${str}`;
};

/* ------------------------------------------------------------------
   Scoped under .hp -> global CSS, colors, hero + logo and ProductCard stay exactly as they were.
   Scroll reveal uses CSS scroll-driven animations (Chrome / Edge / Safari 26+).
   Unsupported browsers just show everything normally.
------------------------------------------------------------------- */
const css = `
@keyframes hpup{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}

@supports (animation-timeline:view()){
  .hp-rv{animation:hpup linear both;animation-timeline:view();animation-range:entry 0% entry 55%}
}
@media (prefers-reduced-motion:reduce){.hp *,.hp *::before,.hp *::after{animation:none!important;transition:none!important}}

/* buttons: same colors, softer lift on hover */
.hp .btn{transition:transform .25s ease,box-shadow .25s ease}
.hp .btn:hover{transform:translateY(-2px);box-shadow:0 12px 28px rgba(36,60,143,.28)}

/* ===== CATEGORIES ===== */
.hp-catgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:24px}
.hp-cat{position:relative;overflow:hidden;background:#fff;border-radius:22px;padding:32px;border:1px solid var(--line);
  display:flex;flex-direction:column;justify-content:space-between;min-height:290px;text-decoration:none;
  transition:transform .35s cubic-bezier(.2,.7,.2,1),box-shadow .35s ease,border-color .35s ease}
.hp-cat::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;
  background:linear-gradient(90deg,#243C8F,#5b7bff);transform:scaleX(0);transform-origin:left;transition:transform .45s ease}
.hp-cat::after{content:"";position:absolute;top:-90px;right:-90px;width:220px;height:220px;border-radius:50%;
  background:radial-gradient(circle,rgba(36,60,143,.14),transparent 70%);opacity:0;transition:opacity .4s ease;pointer-events:none}
.hp-cat:hover{transform:translateY(-6px);border-color:rgba(36,60,143,.30);box-shadow:0 22px 44px rgba(36,60,143,.14)}
.hp-cat:hover::before{transform:scaleX(1)}
.hp-cat:hover::after{opacity:1}
.hp-caticon{width:54px;height:54px;border-radius:16px;display:grid;place-items:center;margin-bottom:22px;
  background:rgba(36,60,143,.07);border:1px solid rgba(36,60,143,.14);transition:background .3s ease,box-shadow .3s ease}
.hp-cat:hover .hp-caticon{background:var(--blue);box-shadow:0 10px 24px rgba(36,60,143,.35)}
.hp-cat:hover .hp-caticon svg{stroke:#fff}
.hp-catfoot{margin-top:26px;padding-top:18px;border-top:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;
  font-weight:700;font-size:.9rem;color:var(--ink)}
.hp-arrow{display:inline-block;transition:transform .3s ease}
.hp-cat:hover .hp-arrow{transform:translateX(6px)}

/* ===== REWARD ===== */
.hp-steps{position:relative;display:flex;flex-direction:column;gap:24px}
.hp-steps::before{content:"";position:absolute;left:21px;top:22px;bottom:22px;width:1px;
  background:linear-gradient(180deg,rgba(250,204,21,.7),rgba(250,204,21,.05))}
.hp-step{position:relative;display:flex;align-items:center;gap:16px;transition:transform .3s ease}
.hp-step:hover{transform:translateX(6px)}
.hp-stepic{position:relative;z-index:1;width:44px;height:44px;border-radius:50%;flex-shrink:0;display:grid;place-items:center;
  background:#18223a;border:1px solid rgba(250,204,21,.45)}

/* ===== WHY CHOOSE US ===== */
.hp-whygrid{display:grid;grid-template-columns:repeat(4,1fr);gap:36px 32px;max-width:1080px;margin:0 auto}
.hp-why-item{position:relative;padding-top:24px;border-top:1px solid var(--line)}
.hp-why-item::before{content:"";position:absolute;left:0;top:-1px;height:2px;width:0;background:linear-gradient(90deg,#243C8F,#5b7bff);transition:width .45s ease}
.hp-why-item:hover::before{width:100%}
.hp-why-ic{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;margin-bottom:16px;
  background:rgba(36,60,143,.07);border:1px solid rgba(36,60,143,.14);transition:background .3s ease,box-shadow .3s ease}
.hp-why-item:hover .hp-why-ic{background:var(--blue);box-shadow:0 10px 22px rgba(36,60,143,.32)}
.hp-why-item:hover .hp-why-ic svg{stroke:#fff}
@media (max-width:960px){.hp-whygrid{grid-template-columns:repeat(2,1fr)}}
@media (max-width:480px){.hp-whygrid{grid-template-columns:1fr}}
`;

function IconSparkles({size=16, color="var(--blue)"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{display: 'inline-block', verticalAlign: 'middle', marginRight: 6}}>
      <path d="M12 3l1.91 5.8 5.8 1.91-5.8 1.91L12 18.42l-1.91-5.8-5.8-1.91 5.8-1.91L12 3z"></path>
    </svg>
  );
}

function IconWheat({size=24, color="var(--blue)"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 22s5-4 5-10"></path>
      <path d="M7 12a5 5 0 0 1 5-5s-1 3-5 5z"></path>
      <path d="M7 17a5 5 0 0 1 5-5s-1 3-5 5z"></path>
      <path d="M2 17a5 5 0 0 1 5-5s-1 3-5 5z"></path>
      <path d="M7 7a5 5 0 0 1 5-5s-1 3-5 5z"></path>
    </svg>
  );
}

function IconTrendingUp({size=24, color="var(--blue)"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
      <polyline points="17 6 23 6 23 12"></polyline>
    </svg>
  );
}

function IconHeart({size=24, color="var(--blue)"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
    </svg>
  );
}

function IconLaptop({size=24, color="var(--blue)"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
      <line x1="2" y1="20" x2="22" y2="20"></line>
    </svg>
  );
}

function IconHeadphones({size=16, color="currentColor"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{display: 'inline-block', verticalAlign: 'middle', marginRight: 6}}>
      <path d="M3 18v-6a9 9 0 0 1 18 0v6"></path>
      <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path>
    </svg>
  );
}

const shuffle = (arr) => {
 const copy = [...arr];
 for (let i = copy.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [copy[i], copy[j]] = [copy[j], copy[i]];
 }
 return copy;
};

export default async function Home(){
 const all=await list('products',{active: {$ne: false}});
 const c = await col('RatingReviews');
 const reviews = await c.find({ approved: { $ne: false } }).sort({ created_at: -1 }).limit(6).toArray();
 // Keep curated featured products first, then fill with newest active products.
 const featured=[...shuffle(all.filter(p=>p.featured)),...shuffle(all.filter(p=>!p.featured))].slice(0,4);
 const cats=[...new Set(all.map(p=>p.category).filter(Boolean))];
 const Sec=({t,l})=>l.length?<section><div className="wrap"><div className="row"><h2>{t}</h2><Link className="link" href="/shop">View all</Link></div><div className="grid">{l.map(p=><ProductCard key={p.id} p={p}/>)}</div></div></section>:null;
 return <div className="hp">
 <style dangerouslySetInnerHTML={{__html: css}} />

 {/* ================= HERO (original, logo untouched) ================= */}
 <div className="wrap hero">
 <img src="/sipware-logo.png" alt="SIPWARE"/>
 <div>
  <span style={{display:'inline-block',background:'var(--sage)',color:'var(--ink)',padding:'6px 14px',borderRadius:99,fontWeight:600,fontSize:'0.85rem',marginBottom:16}}>New Era of Gifting</span>
  <h1 style={{fontSize:'clamp(2.4rem,5vw,4.2rem)',fontWeight:800,lineHeight:1.1,marginBottom:20}}>Gifts That Get Your Vibe</h1>
  <p style={{color:'var(--mute)',fontSize:'1.18rem',lineHeight:1.65,marginBottom:28,maxWidth:'44ch'}}>Because every event deserves something special. <b>BM2 Sipware</b> delivers vibrant, durable, print-on-demand artwork that is personal, expressive, and built to turn everyday items into special moments.</p>
  <div style={{display:'flex',gap:14,flexWrap:'wrap'}}><Link className="btn" href="/shop">Visit Shop</Link><Link className="btn ghost" href="/policy/shipping">About Shipping</Link></div>
 </div>
</div>

 {/* ================= FEATURED (ProductCard untouched) ================= */}
 <section>
  <div className="wrap hp-rv">
   <div className="row">
    <h2>Featured Collection</h2>
    <Link className="link" href="/shop">View all</Link>
   </div>
   {featured.length > 0 ? (
    <div className="grid">
     {featured.map(p => <ProductCard key={p.id || p._id} p={p}/>)}
    </div>
   ) : (
    <div style={{background:'#fff',border:'1px solid var(--line)',borderRadius:16,padding:'36px 20px',textAlign:'center',color:'var(--mute)',fontSize:'0.95rem'}}>
     No products found.
    </div>
   )}
  </div>
 </section>

 {/* ================= CATEGORIES ================= */}
 <section className="soft" style={{padding:'64px 0'}}>
  <div className="wrap">
   <div className="hp-rv" style={{textAlign:'center',marginBottom:40}}>
    <span style={{display:'inline-block',background:'#fff',color:'var(--ink)',padding:'6px 16px',borderRadius:99,fontWeight:600,fontSize:'0.85rem',marginBottom:12,boxShadow:'0 4px 14px rgba(36,60,143,0.08)'}}>
      <IconSparkles size={16} color="var(--blue)" /> A Little Gift. A Lasting Memory.
    </span>
    <h2 style={{fontSize:'clamp(1.8rem,4vw,2.8rem)',fontWeight:800}}>Shop by Category</h2>
   </div>
   <div className="hp-catgrid">
    {[
      {title:'ROOTS', sub:'Culture. Pride. Identity.', desc:'For those who never forget where they come from.', cat:'Roots', icon:<IconWheat size={24} color="var(--blue)" />},
      {title:'WEALTH', sub:'Think. Trade. Grow.', desc:'For the dreamers, hustlers and market minds.', cat:'Wealth', icon:<IconTrendingUp size={24} color="var(--blue)" />},
      {title:'RELATIONSHIPS', sub:'Love. Bonds. Memories.', desc:'For the people who make every moment meaningful.', cat:'Relationships', icon:<IconHeart size={24} color="var(--blue)" />},
      {title:'TECHNOLOGY', sub:'Code. Create. Innovate.', desc:'For the builders, thinkers and tech enthusiasts.', cat:'Technology', icon:<IconLaptop size={24} color="var(--blue)" />}
    ].map(item => (
      <Link key={item.title} href={`/shop?cat=${encodeURIComponent(item.cat)}`} className="hp-cat hp-rv">
        <div style={{position:'relative',zIndex:1}}>
          <div className="hp-caticon">{item.icon}</div>
          <h3 style={{fontSize:'1.4rem',fontWeight:800,marginBottom:8,letterSpacing:'-.01em',color:'var(--ink)'}}>{item.title}</h3>
          <p style={{fontSize:'0.95rem',fontWeight:700,color:'var(--blue)',marginBottom:12}}>{item.sub}</p>
          <p style={{fontSize:'0.9rem',color:'var(--mute)',lineHeight:1.6}}>{item.desc}</p>
        </div>
        <div className="hp-catfoot" style={{position:'relative',zIndex:1}}>
          <span>Explore collection</span> <span className="hp-arrow">&rarr;</span>
        </div>
      </Link>
    ))}
   </div>
  </div>
 </section>

 <WhatWeSellSection />

 {/* ================= REVIEWS / REWARD ================= */}
 <section className="soft" style={{padding:'64px 0'}}>
  <div className="wrap">
   <div className="hp-rv" style={{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:12,marginBottom:10}}>
    <h2 style={{fontSize:'clamp(1.6rem, 3.5vw, 2.2rem)',fontWeight:800,margin:0}}>What customers say</h2>
    <span style={{background:'#dcfce7',color:'#166534',padding:'6px 14px',borderRadius:99,fontSize:'0.82rem',fontWeight:700,letterSpacing:'0.02em'}}>Early Bird Offer</span>
   </div>
   <p className="hp-rv" style={{color:'var(--mute)',fontSize:'1rem',marginBottom:28,maxWidth:'60ch',lineHeight:1.6}}>Every review counts! Be among our early customers and get rewarded for sharing your honest experience.</p>

   {/* Display Approved Customer Reviews */}
   {reviews.length > 0 && (
    <div className="hp-rv" style={{display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(280px, 1fr))',gap:20,marginBottom:32}}>
     {reviews.map(rev => (
      <div key={rev._id.toString()} style={{background:'#fff',borderRadius:20,padding:24,border:'1px solid var(--line)',boxShadow:'0 4px 16px rgba(0,0,0,0.03)',display:'flex',flexDirection:'column',gap:12}}>
       <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <div style={{fontWeight:800,fontSize:'1rem',color:'var(--ink)'}}>{rev.name || 'Customer'}</div>
        <div style={{color:'#f59e0b',fontSize:'0.9rem'}}>
         {'★'.repeat(Number(rev.rating || 5))}{'☆'.repeat(5 - Number(rev.rating || 5))}
        </div>
       </div>
       <p style={{margin:0,fontSize:'0.92rem',color:'var(--mute)',lineHeight:1.55}}>{rev.message}</p>
       {rev.photos && Array.isArray(rev.photos) && rev.photos.length > 0 && (
        <div style={{display:'flex',gap:8,marginTop:10}}>
         {rev.photos.map((p, i) => (
          <Img
            key={i}
            src={p}
            alt=""
            style={{width:56,height:56,objectFit:'cover',borderRadius:10,border:'1px solid var(--line)'}}
          />
         ))}
        </div>
       )}
      </div>
     ))}
    </div>
   )}

   <div className="hp-rv" style={{
    background:'linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #16202B 100%)',
    color:'#fff',
    borderRadius:26,
    padding:'clamp(28px, 4vw, 48px)',
    position:'relative',
    overflow:'hidden',
    border:'1px solid rgba(255,255,255,0.08)',
    boxShadow:'0 24px 60px rgba(15, 23, 42, 0.22)'
   }}>
    <div style={{position:'absolute',top:-80,right:-60,width:260,height:260,background:'radial-gradient(circle, rgba(250,204,21,0.16) 0%, transparent 70%)',pointerEvents:'none'}}/>
    <div style={{position:'absolute',bottom:-90,left:-40,width:240,height:240,background:'radial-gradient(circle, rgba(34,197,94,0.12) 0%, transparent 70%)',pointerEvents:'none'}}/>

    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(260px, 1fr))',gap:48,alignItems:'center',position:'relative'}}>
     <div>
      <span style={{display:'inline-flex',alignItems:'center',gap:6,background:'rgba(250,204,21,0.14)',color:'#facc15',border:'1px solid rgba(250,204,21,0.28)',padding:'5px 14px',borderRadius:99,fontSize:'0.75rem',fontWeight:800,letterSpacing:'0.05em',marginBottom:18}}>
       WE JUST LAUNCHED
      </span>
      <h3 style={{fontSize:'clamp(1.6rem, 3vw, 2.2rem)',fontWeight:800,margin:'0 0 10px',lineHeight:1.18,letterSpacing:'-0.02em'}}>Love Your Sipware? Get Rewarded.</h3>
      <p style={{color:'rgba(255,255,255,0.68)',fontSize:'0.92rem',lineHeight:1.55,margin:'0 0 22px',maxWidth:'38ch'}}>A small thank-you from our team for supporting us from day one.</p>
      <div style={{display:'inline-flex',alignItems:'center',gap:16,background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:18,padding:'14px 22px'}}>
       <span style={{fontSize:'clamp(2rem, 4vw, 2.8rem)',fontWeight:900,color:'#facc15',lineHeight:1}}>₹50</span>
       <div style={{borderLeft:'1px solid rgba(255,255,255,0.15)',paddingLeft:16}}>
        <div style={{fontSize:'0.95rem',fontWeight:800,letterSpacing:'0.06em',color:'#fff'}}>FLAT CASHBACK</div>
        <div style={{fontSize:'0.85rem',color:'rgba(255,255,255,0.7)',marginTop:2}}>Sent straight to your UPI</div>
       </div>
      </div>
     </div>

     <div className="hp-steps">
      <div className="hp-step">
       <div className="hp-stepic">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#facc15" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
       </div>
       <div>
        <div style={{fontWeight:700,fontSize:'0.95rem',color:'#fff'}}>Order any product</div>
        <div style={{fontSize:'0.82rem',color:'rgba(255,255,255,0.65)',marginTop:2}}>Pick your favourite mug or bottle from our shop</div>
       </div>
      </div>

      <div className="hp-step">
       <div className="hp-stepic">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#facc15" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
       </div>
       <div>
        <div style={{fontWeight:700,fontSize:'0.95rem',color:'#fff'}}>Share your honest product review</div>
        <div style={{fontSize:'0.82rem',color:'rgba(255,255,255,0.65)',marginTop:2}}>Tell us what you loved about your Sipware</div>
       </div>
      </div>

      <div className="hp-step">
       <div className="hp-stepic">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#facc15" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
       </div>
       <div>
        <div style={{fontWeight:700,fontSize:'0.95rem',color:'#fff'}}>Get Flat ₹50 cashback</div>
        <div style={{fontSize:'0.82rem',color:'rgba(255,255,255,0.65)',marginTop:2}}>Instant reward sent directly to your UPI</div>
       </div>
      </div>
     </div>
    </div>
   </div>

   <p style={{textAlign:'center',color:'var(--mute)',fontSize:'0.88rem',marginTop:20,display:'flex',alignItems:'center',justifyContent:'center',gap:6}}>
    <span style={{color:'#ef4444'}}>&#9825;</span> Thank you for being part of our journey.
   </p>
  </div>
 </section>

 {/* ================= WHY CHOOSE US ================= */}
 <section style={{padding:'72px 0'}}>
  <div className="wrap">
   <div className="hp-rv" style={{textAlign:'center',marginBottom:48}}>
    <span style={{display:'inline-block',background:'var(--sage)',color:'var(--ink)',padding:'6px 16px',borderRadius:99,fontWeight:600,fontSize:'0.85rem',marginBottom:12}}>
     The BM2 Sipware Promise
    </span>
    <h2 style={{fontSize:'clamp(1.8rem, 4vw, 2.6rem)',fontWeight:800,margin:'0 0 10px'}}>Why Choose Us</h2>
    <p style={{color:'var(--mute)',fontSize:'1rem',maxWidth:'52ch',margin:'0 auto',lineHeight:1.6}}>Crafted with care from print to doorstep so every sip feels personal.</p>
   </div>
   <div className="hp-whygrid">
    {[
     {label:'Built for Daily Use', desc:'Durable, everyday sipware crafted to endure.', icon:(<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7v9a4 4 0 0 0 4 4h10a4 4 0 0 0 4-4V7z"/><path d="M1 7h14"/><path d="M1 11h8"/><path d="M9 11h6"/></svg>)},
     {label:'Gift-Ready Packaging', desc:'Signature boxes ready to make any moment special.', icon:(<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/><path d="M16 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V2"/><polyline points="8 10 12 14 16 10"/></svg>)},
     {label:'Microwave Safe Mug', desc:'Heat without worry — crafted for daily convenience.', icon:(<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="18" rx="2"/><line x1="6" y1="6" x2="18" y2="6"/><path d="M16 16v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2"/></svg>)},
     {label:'Fast Delivery', desc:'Swift, reliable dispatch straight to your doorstep.', icon:(<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="17 9 12 14 7 9"/><path d="M3 18h18a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>)},
     {label:'Leak-Proof Sipper', desc:'Spill-resistant lids designed for on-the-go life.', icon:(<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 7h10v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V7z"/><path d="M7 7v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V7z"/><path d="M9 7h6"/><circle cx="12" cy="12" r="1"/></svg>)},
     {label:'Premium Quality', desc:'Top-tier materials and vibrant, fade-proof prints.', icon:(<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/><line x1="12" y1="20" x2="12" y2="8"/></svg>)},
     {label:'Perfect for Gifting', desc:'Personalized touches that show you truly care.', icon:(<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="10 13 11 9 20 9"/><path d="M18 16V8a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v8z"/><line x1="12" y1="16" x2="12" y2="8"/><line x1="8" y1="10" x2="16" y2="10"/></svg>)},
     {label:'Long-Lasting Finish', desc:'Fade-resistant, dishwasher-friendly craftsmanship.', icon:(<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>)}
    ].map(item => (
     <div key={item.label} className="hp-why-item hp-rv">
      <div className="hp-why-ic">{item.icon}</div>
      <h3 style={{fontSize:'1.05rem',fontWeight:800,margin:'0 0 6px',color:'var(--ink)',letterSpacing:'-.01em'}}>{item.label}</h3>
      <p style={{fontSize:'0.88rem',color:'var(--mute)',lineHeight:1.55,margin:0,maxWidth:220}}>{item.desc}</p>
     </div>
    ))}
   </div>
  </div>
 </section>

 {/* ================= CTA ================= */}
 <section style={{padding:'48px 0'}}>
  <div className="wrap hp-rv">
   <div style={{background:'linear-gradient(135deg, #16202B, #243C8F)',color:'#fff',borderRadius:'26px',padding:'56px 24px',textAlign:'center',position:'relative',overflow:'hidden',boxShadow:'0 20px 50px rgba(36,60,143,0.25)'}}>
    <div style={{position:'absolute',top:-50,right:-50,width:200,height:200,background:'rgba(255,255,255,0.05)',borderRadius:'50%',pointerEvents:'none'}}/>
    <div style={{position:'absolute',bottom:-80,left:-60,width:240,height:240,background:'radial-gradient(circle, rgba(91,123,255,0.30), transparent 70%)',borderRadius:'50%',pointerEvents:'none'}}/>
    <span style={{display:'inline-block',background:'rgba(255,255,255,0.1)',color:'#fff',padding:'6px 16px',borderRadius:99,fontWeight:600,fontSize:'0.85rem',marginBottom:16,position:'relative'}}>
      <IconHeadphones size={16} color="#fff" /> We&apos;re Here For You
    </span>
    <h2 style={{fontSize:'clamp(1.8rem, 4vw, 3rem)',fontWeight:800,marginBottom:16,letterSpacing:'-.02em',position:'relative'}}>Get in Touch</h2>
    <p style={{color:'rgba(255,255,255,0.85)',fontSize:'1.05rem',maxWidth:480,margin:'0 auto 28px',lineHeight:1.6,position:'relative'}}>Have feedback, need help with an order, or want a custom design printed? We&apos;re here to make your BM2 Sipware experience better!</p>
    <Link className="btn" href="/contact" style={{background:'rgba(255,255,255,0.14)',color:'#fff',border:'1px solid rgba(255,255,255,0.28)',backdropFilter:'blur(8px)',padding:'12px 28px',fontSize:'0.95rem',fontWeight:600,borderRadius:99,boxShadow:'0 8px 20px rgba(0,0,0,0.15)',position:'relative'}}>Contact Support &rarr;</Link>
   </div>
  </div>
 </section></div>
}
