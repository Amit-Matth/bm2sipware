import Link from 'next/link';
import {list, col, one} from '@/lib/db';
import ProductCard,{Img} from '@/components/ProductCard';
import HomeHero from '@/components/HomeHero';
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

export const revalidate = 0;

const shuffle = (arr) => {
  const res = [...arr];
  for (let i = res.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [res[i], res[j]] = [res[j], res[i]];
  }
  return res;
};

function getCanonicalNiche(p) {
  const n = (p.niche || p.category || p.product_type || '').trim().toLowerCase();
  if (n.includes('root')) return 'roots';
  if (n.includes('tech')) return 'technology';
  if (n.includes('wealth')) return 'wealth';
  if (n.includes('relat')) return 'relationships';
  return null;
}

function isBaseProduct(p) {
  if (!p) return true;
  if (p.is_base === true) return true;
  const combined = `${p.niche || ''} ${p.category || ''} ${p.product_type || ''} ${p.slug || ''} ${p.title || ''} ${p.name || ''}`.toLowerCase();
  return combined.includes('base') || combined.includes('plain');
}

function getProductType(p) {
  if (!p) return 'other';
  const pt = (p.product_type || p.category || '').trim().toLowerCase();
  const name = (p.name || p.title || '').trim().toLowerCase();

  if (pt.includes('black ceramic') || name.includes('black ceramic') || name.includes('black mug')) return 'black_mug';
  if (pt.includes('white ceramic') || name.includes('white ceramic') || name.includes('white mug')) return 'white_mug';
  if (pt.includes('enamel') || name.includes('enamel')) return 'enamel_mug';
  if (pt.includes('stainless') || name.includes('stainless') || name.includes('steel bottle')) return 'steel_bottle';
  if (pt.includes('sipper') || pt.includes('aluminium') || name.includes('sipper') || name.includes('aluminium')) return 'sipper_bottle';
  return pt || name || 'other';
}

export default async function Home(){
 const all = await list('products', {
  active: { $ne: false },
  $or: [
    { assigned_user_email: { $exists: false } },
    { assigned_user_email: '' },
    { assigned_user_email: null }
  ]
 });
 const c = await col('RatingReviews');
 const reviews = await c.find({ approved: { $ne: false } }).sort({ created_at: -1 }).limit(6).toArray();

 let initialSaleConfig = { sale_title: '', sale_discount: 0, gen_discount: 0, sale_end_time: '' };
 try {
  const gc = await one('globalConfigs', {});
  if (gc) {
   initialSaleConfig = {
    sale_title: gc.sale_title || '',
    sale_discount: Number(gc.sale_discount || 0),
    gen_discount: Number(gc.gen_discount || 0),
    sale_end_time: gc.sale_end_time || ''
   };
  }
 } catch {}

 const activeProducts = all.filter(p => p && (p.slug || p._id));
 const canonicalNiches = ['roots', 'technology', 'wealth', 'relationships'];

 // Filter strictly to valid non-base products matching our 4 official niches
 const validProducts = activeProducts.filter(p => {
  if (isBaseProduct(p)) return false;
  return getCanonicalNiche(p) !== null;
 });

 const featured = [];
 const pickedIds = new Set();
 const pickedTypes = new Set();

 // Pick exactly 1 product for each of the 4 canonical niches, ensuring different product types
 for (const canonical of canonicalNiches) {
  const nicheProducts = validProducts.filter(p => getCanonicalNiche(p) === canonical);
  if (nicheProducts.length > 0) {
   const featInNiche = nicheProducts.filter(p => p.featured);
   const pool = featInNiche.length > 0 ? shuffle(featInNiche) : shuffle(nicheProducts);
   const chosen = pool.find(p => !pickedIds.has(String(p.id || p._id)) && !pickedTypes.has(getProductType(p)))
               || pool.find(p => !pickedIds.has(String(p.id || p._id)))
               || pool[0];
   if (chosen) {
    pickedIds.add(String(chosen.id || chosen._id));
    pickedTypes.add(getProductType(chosen));
    featured.push(chosen);
   }
  }
 }

 // Fallback safety if any niche has 0 products: fill up to 4 distinct non-base products
 if (featured.length < 4) {
  const remaining = shuffle(validProducts.filter(p => !pickedIds.has(String(p.id || p._id))));
  for (const p of remaining) {
   featured.push(p);
   pickedIds.add(String(p.id || p._id));
   if (featured.length === 4) break;
  }
 }
 // Hero products: pass all valid active products with images so HomeHero can populate each niche correctly
 const heroProducts = validProducts
  .filter(p => p.cover_img || p.design_img)
  .map(p => ({
   _id: String(p._id || p.id || ''),
   id: String(p.id || p._id || ''),
   slug: p.slug || '',
   title: p.title || p.name || '',
   name: p.name || p.title || '',
   niche: p.niche || p.category || '',
   product_type: p.product_type || '',
   original_price: Number(p.original_price ?? p.price ?? 0),
   price: Number(p.price ?? p.original_price ?? 0),
   cover_img: p.cover_img || '',
   design_img: p.design_img || ''
  }));

 const cats=[...new Set(all.map(p=>p.category).filter(Boolean))];
 const Sec=({t,l})=>l.length?<section><div className="wrap"><div className="row"><h2>{t}</h2><Link className="link" href="/shop">View all</Link></div><div className="grid">{l.map(p=><ProductCard key={p.id} p={p}/>)}</div></div></section>:null;
 return <div className="hp">
 <style dangerouslySetInnerHTML={{__html: css}} />

 {/* ================= HERO (Mobile-first 3-slide carousel with real products & real countdown) ================= */}
 <style dangerouslySetInnerHTML={{__html: `
  @media(max-width:900px){
    .hp-reward-grid{grid-template-columns:1fr!important}
    .hp-reward-visual{order:-1!important;clip-path:none!important;border-radius:22px 22px 0 0!important;min-height:220px!important;padding:20px!important}
    .hp-reward-copy { text-align: center !important; align-items: center !important; }
    .hp-reward-copy > div { display: flex !important; flex-direction: column !important; align-items: center !important; }
  }
  @media(max-width:768px){
    .wrap.hp-rv .grid {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 20px 12px !important;
    }
  }
 `}} />

 <HomeHero heroProducts={heroProducts} initialSaleConfig={initialSaleConfig} />

 {/* ================= FEATURED (upgraded ProductCard with Quick Add) ================= */}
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

 {/* ================= CLASSIC BRAND HERO (original design kept, shifted below Featured) ================= */}
 <section className="hp-rv" style={{padding:'24px 0 40px',borderTop:'1px solid var(--line)',background:'var(--bg)'}}>
  <style dangerouslySetInnerHTML={{__html: `
    .sx-hero{position:relative;max-width:1280px;margin:0 auto;height:calc(100vh - 90px);height:calc(100svh - 90px);min-height:520px;max-height:760px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);align-items:center;gap:clamp(20px,4vw,64px);padding:clamp(12px,2.5vh,30px) clamp(18px,3vw,40px);overflow:hidden}

    .sx-text{position:relative;z-index:6;text-align:left}
    .sx-badge{display:inline-flex;align-items:center;gap:8px;background:var(--sage);color:var(--ink);padding:7px 16px;border-radius:99px;font-weight:600;font-size:.85rem;margin-bottom:clamp(10px,2vh,20px);box-shadow:0 6px 18px rgba(0,0,0,.08);animation:sxSlide .7s ease both}
    .sx-dot{width:8px;height:8px;border-radius:50%;background:var(--ink);position:relative}
    .sx-dot::after{content:"";position:absolute;inset:0;border-radius:50%;background:var(--ink);animation:sxPing 1.8s ease-out infinite}
    .sx-h1{font-size:clamp(2.4rem,min(5.6vw,9vh),4.8rem);font-weight:800;line-height:1.02;letter-spacing:-.035em;margin:0 0 clamp(12px,2.4vh,24px);animation:sxSlide .8s .1s ease both}
    .sx-h1 .grad{position:relative;display:inline-block;padding-bottom:.14em;background:linear-gradient(100deg,var(--ink) 0%,#2f8f6b 45%,var(--ink) 90%);background-size:220% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:sxShine 5s linear infinite}
    .sx-h1 .grad svg{position:absolute;left:0;bottom:0;width:100%;height:.16em;overflow:visible}
    .sx-h1 .grad path{stroke-dasharray:260;stroke-dashoffset:260;animation:sxDraw 1.4s .9s ease forwards}
    .sx-p{margin:0;max-width:46ch;color:var(--mute);font-size:clamp(1rem,2.1vh,1.18rem);line-height:1.7;padding-left:16px;border-left:3px solid var(--sage);animation:sxSlide .8s .25s ease both}
    .sx-p b{color:var(--ink);background:linear-gradient(transparent 60%,var(--sage) 60%);padding:0 3px}

    .sx-stage{position:relative;height:100%;min-height:0;container-type:size}
    .sx-in{position:absolute;inset:0;--s:min(78cqh,74cqw)}
    .sx-blob{position:absolute;inset:0;margin:auto;width:calc(var(--s)*1.45);height:calc(var(--s)*1.45);border-radius:42% 58% 55% 45%/48% 42% 58% 52%;background:radial-gradient(circle at 35% 30%,var(--sage),transparent 72%);opacity:.7;animation:sxMorph 12s ease-in-out infinite}
    .sx-ring{position:absolute;inset:0;margin:auto;border-radius:50%}
    .sx-ring.r1{width:calc(var(--s)*1.3);height:calc(var(--s)*1.3);border:2px dashed var(--sage);animation:sxSpin 45s linear infinite}
    .sx-ring.r2{width:calc(var(--s)*1.58);height:calc(var(--s)*1.58);border:2px dotted var(--sage);opacity:.5;animation:sxSpin 70s linear infinite reverse}
    .sx-orbit{position:absolute;inset:0;margin:auto;width:calc(var(--s)*1.3);height:calc(var(--s)*1.3);animation:sxSpin 14s linear infinite;pointer-events:none}
    .sx-orbit i{position:absolute;top:-6px;left:50%;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:var(--sage);box-shadow:0 0 0 5px rgba(160,200,180,.35)}
    .sx-orbit.o2{width:calc(var(--s)*1.58);height:calc(var(--s)*1.58);animation-duration:22s;animation-direction:reverse}
    .sx-orbit.o2 i{background:var(--ink);width:8px;height:8px;margin-left:-4px;top:-4px;box-shadow:none;opacity:.55}
    .sx-curve{position:absolute;inset:0;margin:auto;width:100%;height:calc(var(--s)*1.1);overflow:visible}
    .sx-curve path{stroke-dasharray:900;stroke-dashoffset:900;animation:sxDraw 2.4s .5s ease forwards}
    .sx-curve .c2{animation-delay:1s;opacity:.5}

    .sx-frame{position:absolute;inset:0;margin:auto;z-index:3;height:var(--s);width:fit-content;border-radius:calc(var(--s)*.09);overflow:hidden;border:4px solid #fff;box-shadow:0 24px 44px rgba(0,0,0,.2),0 0 0 1px rgba(0,0,0,.05);background:#0f1a1f;animation:sxFloat 6s ease-in-out infinite}
    .sx-frame img{display:block;height:100%;width:auto}
    .sx-frame::after{content:"";position:absolute;top:0;left:-70%;width:45%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.28),transparent);transform:skewX(-20deg);animation:sxSweep 5s ease-in-out infinite}
    .sx-shadow{position:absolute;left:0;right:0;margin:0 auto;bottom:calc(50% - var(--s)*.62);width:calc(var(--s)*.7);height:12px;border-radius:50%;background:rgba(0,0,0,.16);filter:blur(8px);animation:sxShadow 6s ease-in-out infinite}

    .sx-item{position:absolute;z-index:4;width:calc(var(--s)*.3);min-width:46px;filter:drop-shadow(0 12px 14px rgba(0,0,0,.16))}
    .sx-item.mug{left:2%;top:26%;animation:sxBobL 5.5s ease-in-out infinite}
    .sx-item.bottle{right:2%;top:8%;animation:sxBobR 6.5s ease-in-out infinite}
    .sx-chip{position:absolute;z-index:4;width:42px;height:42px;border-radius:14px;background:#fff;border:1.5px solid rgba(47,143,107,0.3);display:grid;place-items:center;box-shadow:0 10px 24px rgba(0,0,0,.12);animation:sxBobL 4.5s ease-in-out infinite}
    .sx-chip.c1{left:8%;bottom:10%}
    .sx-chip.c2{right:6%;bottom:18%;animation-delay:1.2s}
    .sx-spark{position:absolute;z-index:4;animation:sxTwinkle 3s ease-in-out infinite}
    .sx-bubble{position:absolute;z-index:1;border-radius:50%;border:2px solid var(--sage);background:rgba(255,255,255,.35);animation:sxRise 7s ease-in infinite}

    @media(max-width:900px){
      .sx-hero{grid-template-columns:1fr;height:auto;min-height:0;max-height:none;gap:16px;padding-top:16px}
      .sx-stage{height:340px;order:-1}
      .sx-chip{display:none}
      .sx-h1{font-size:clamp(2.2rem,10vw,3.4rem)}
      .sx-text{text-align:center!important}
      .sx-p{padding-left:0!important;border-left:none!important;margin:0 auto!important}
    }

    @keyframes sxFloat{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-12px) rotate(2deg)}}
    @keyframes sxShadow{0%,100%{transform:scale(1);opacity:.9}50%{transform:scale(.8);opacity:.5}}
    @keyframes sxBobL{0%,100%{transform:translateY(0) rotate(-8deg)}50%{transform:translateY(-14px) rotate(-3deg)}}
    @keyframes sxBobR{0%,100%{transform:translateY(0) rotate(8deg)}50%{transform:translateY(-18px) rotate(3deg)}}
    @keyframes sxSpin{to{transform:rotate(360deg)}}
    @keyframes sxMorph{0%,100%{border-radius:42% 58% 55% 45%/48% 42% 58% 52%;transform:rotate(0)}50%{border-radius:58% 42% 45% 55%/55% 58% 42% 45%;transform:rotate(12deg)}}
    @keyframes sxTwinkle{0%,100%{transform:scale(.6) rotate(0);opacity:.4}50%{transform:scale(1.2) rotate(45deg);opacity:1}}
    @keyframes sxRise{0%{transform:translateY(30px) scale(.6);opacity:0}20%{opacity:.9}100%{transform:translateY(-120px) scale(1.1);opacity:0}}
    @keyframes sxSlide{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
    @keyframes sxShine{to{background-position:220% center}}
    @keyframes sxDraw{to{stroke-dashoffset:0}}
    @keyframes sxPing{0%{transform:scale(1);opacity:.7}100%{transform:scale(3);opacity:0}}
    @keyframes sxSweep{0%,60%{left:-80%}100%{left:140%}}
    @media(prefers-reduced-motion:reduce){.sx-hero *{animation:none!important}.sx-curve path,.sx-h1 .grad path{stroke-dashoffset:0!important}}
  `}} />

  <div className="sx-hero">
    {/* ---- LEFT: text (original words preserved) ---- */}
    <div className="sx-text">
      <span className="sx-badge"><i className="sx-dot" />New Era of Gifting</span>

      <h2 className="sx-h1">
        Gifts That Get Your{' '}
        <span className="grad">
          Vibe
          <svg viewBox="0 0 100 14" preserveAspectRatio="none" fill="none">
            <path d="M2 9 Q 15 1, 28 8 T 54 8 T 80 7 T 98 5" stroke="var(--sage)" strokeWidth="4" strokeLinecap="round"/>
          </svg>
        </span>
      </h2>

      <p className="sx-p">Because every event deserves something special. <b>BM2 Sipware</b> delivers vibrant, durable, print-on-demand artwork that is personal, expressive, and built to turn everyday items into special moments.</p>
    </div>

    {/* ---- RIGHT: original big logo stage ---- */}
    <div className="sx-stage">
      <div className="sx-in">
        <div className="sx-blob" />

        <svg className="sx-curve" viewBox="0 0 500 240" preserveAspectRatio="none" fill="none" strokeLinecap="round">
          <path d="M10 190 C 110 20, 390 20, 490 190" stroke="#2f8f6b" strokeWidth="4" opacity="0.8"/>
          <path className="c2" d="M40 220 C 140 80, 360 80, 460 220" stroke="#10b981" strokeWidth="2.5" strokeDasharray="6 10" opacity="0.7"/>
        </svg>

        <div className="sx-ring r1" />
        <div className="sx-ring r2" />
        <div className="sx-orbit"><i /></div>
        <div className="sx-orbit o2"><i /></div>

        {/* mug */}
        <svg className="sx-item mug" viewBox="0 0 100 100" fill="none">
          <path d="M22 34h46v34a16 16 0 0 1-16 16H38a16 16 0 0 1-16-16z" fill="#ffffff" stroke="#2f8f6b" strokeWidth="3.5"/>
          <path d="M68 42h8a10 10 0 0 1 0 22h-8" stroke="#2f8f6b" strokeWidth="7" strokeLinecap="round"/>
          <ellipse cx="45" cy="34" rx="23" ry="5" fill="#f0f2f5" stroke="#2f8f6b" strokeWidth="2.5"/>
          <path d="M34 24c-5-5 5-8 0-13M58 24c-5-5 5-8 0-13" stroke="#2f8f6b" strokeWidth="3" strokeLinecap="round"/>
          <path d="M46 24c-5-5 5-8 0-13" stroke="#10b981" strokeWidth="3" strokeLinecap="round"/>
        </svg>

        {/* bottle */}
        <svg className="sx-item bottle" viewBox="0 0 100 100" fill="none">
          <rect x="40" y="6" width="20" height="12" rx="4" fill="#2f8f6b" stroke="#2f8f6b" strokeWidth="2.5"/>
          <path d="M42 18h16l6 12v52a8 8 0 0 1-8 8H44a8 8 0 0 1-8-8V30z" fill="#ffffff" stroke="#2f8f6b" strokeWidth="3.5" strokeLinejoin="round"/>
        </svg>

        {/* chips */}
        <div className="sx-chip c1">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2f8f6b" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z"/></svg>
        </div>
        <div className="sx-chip c2">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6C19 16.5 12 21 12 21z"/></svg>
        </div>

        {/* sparkles */}
        <svg className="sx-spark" style={{top:'6%',left:'30%'}} width="22" height="22" viewBox="0 0 24 24"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="var(--sage)"/></svg>
        <svg className="sx-spark" style={{top:'16%',right:'26%',animationDelay:'1s'}} width="16" height="16" viewBox="0 0 24 24"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="var(--ink)" opacity=".6"/></svg>
        <svg className="sx-spark" style={{bottom:'22%',left:'20%',animationDelay:'2s'}} width="12" height="12" viewBox="0 0 24 24"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="var(--sage)"/></svg>
        <svg className="sx-spark" style={{bottom:'34%',right:'18%',animationDelay:'1.5s'}} width="14" height="14" viewBox="0 0 24 24"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="var(--sage)"/></svg>

        {/* bubbles */}
        <span className="sx-bubble" style={{width:14,height:14,left:'36%',bottom:'6%'}} />
        <span className="sx-bubble" style={{width:10,height:10,left:'46%',bottom:'3%',animationDelay:'2s'}} />
        <span className="sx-bubble" style={{width:18,height:18,right:'36%',bottom:'6%',animationDelay:'3.5s'}} />

        {/* original logo image */}
        <div className="sx-frame">
          <img src="https://ik.imagekit.io/bm2sipware/SIPWARE.png?updatedAt=1797350578896" alt="SIPWARE" loading="lazy" />
        </div>
        <div className="sx-shadow" />
      </div>
    </div>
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
 <section className="soft" style={{padding:'64px 0 72px'}}>
  <div className="wrap">
   {/* Section Header */}
   <div className="hp-rv" style={{position:'relative',marginBottom:28}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexWrap:'wrap',gap:16}}>
     <div>
      <h2 style={{fontSize:'clamp(1.8rem, 4vw, 2.8rem)',fontWeight:800,margin:'0 0 10px',color:'#0f172a',letterSpacing:'-0.03em'}}>
       What customers say
      </h2>
      <p style={{color:'var(--mute)',fontSize:'1.02rem',margin:0,maxWidth:'62ch',lineHeight:1.55}}>
       Every review counts! Be among our early customers and get rewarded for sharing your honest experience.
      </p>
     </div>
     {/* Decorative Green Sparkle Burst */}
     <div style={{position:'relative',width:42,height:42,flexShrink:0}}>
      <svg width="42" height="42" viewBox="0 0 42 42" fill="none">
       <line x1="21" y1="4" x2="21" y2="12" stroke="#10b981" strokeWidth="3" strokeLinecap="round" />
       <line x1="8" y1="12" x2="14" y2="18" stroke="#10b981" strokeWidth="3" strokeLinecap="round" />
       <line x1="34" y1="12" x2="28" y2="18" stroke="#10b981" strokeWidth="3" strokeLinecap="round" />
      </svg>
     </div>
    </div>
   </div>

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

   {/* Rewards Banner Card */}
   <div className="hp-rv" style={{
    background:'#eef6f3',
    borderRadius:28,
    padding:'clamp(16px, 2.5vw, 28px)',
    border:'1px solid #d8e8e2',
    boxShadow:'0 16px 40px rgba(16, 185, 129, 0.06)'
   }}>
    <div className="hp-reward-grid" style={{
     display:'grid',
     gridTemplateColumns:'repeat(auto-fit, minmax(320px, 1fr))',
     borderRadius:22,
     overflow:'hidden',
     background:'#fff',
     boxShadow:'0 10px 30px rgba(15, 23, 42, 0.04)'
    }}>
     {/* Left Copy & Offer Container */}
     <div style={{padding:'clamp(24px, 4vw, 44px)',display:'flex',flexDirection:'column',justifyContent:'center'}}>
      <div>
       <span style={{
        display:'inline-block',
        background:'#d1fae5',
        color:'#065f46',
        padding:'6px 16px',
        borderRadius:9999,
        fontSize:'0.76rem',
        fontWeight:800,
        letterSpacing:'0.06em',
        marginBottom:16
       }}>
        WE JUST LAUNCHED
       </span>

       <h3 style={{
        fontSize:'clamp(1.8rem, 3.5vw, 2.6rem)',
        fontWeight:900,
        margin:'0 0 12px',
        color:'#0f172a',
        letterSpacing:'-0.03em',
        lineHeight:1.15
       }}>
        Love Your Sipware?<br />Get <span style={{color:'#10b981'}}>Rewarded.</span>
       </h3>

       <p style={{
        color:'#64748b',
        fontSize:'0.96rem',
        lineHeight:1.55,
        margin:'0 0 24px',
        maxWidth:'38ch'
       }}>
        A small thank-you from our team for supporting us from day one.
       </p>

       <div style={{
        display:'inline-flex',
        alignItems:'center',
        gap:16,
        background:'#d1fae5',
        border:'1px solid #a7f3d0',
        borderRadius:20,
        padding:'14px 22px'
       }}>
        <span style={{fontSize:'clamp(2.1rem, 4vw, 2.8rem)',fontWeight:900,color:'#047857',lineHeight:1}}>₹50</span>
        <div style={{borderLeft:'1px solid #6ee7b7',paddingLeft:16}}>
         <div style={{fontSize:'0.92rem',fontWeight:800,letterSpacing:'0.04em',color:'#064e3b'}}>FLAT CASHBACK</div>
         <div style={{fontSize:'0.82rem',color:'#047857',marginTop:2,fontWeight:600}}>Sent straight to your UPI</div>
        </div>
       </div>
      </div>
     </div>

     {/* Right Art Banner Container */}
     <div className="hp-reward-visual" style={{
      background:'#111827',
      position:'relative',
      display:'flex',
      alignItems:'center',
      justifyContent:'center',
      padding:'24px',
      minHeight:340,
      clipPath:'polygon(8% 0, 100% 0, 100% 100%, 0% 100%)'
     }}>
      {/* Sparkle Icons */}
      <div style={{position:'absolute',top:24,right:32,color:'#10b981',fontSize:'1.4rem'}}>✦</div>
      <div style={{position:'absolute',bottom:36,left:36,color:'#10b981',fontSize:'1.2rem'}}>✦</div>

      {/* Gift Box Graphic */}
      <div style={{position:'relative',width:'100%',maxWidth:280,aspectRatio:'1',margin:'0 auto',display:'grid',placeItems:'center'}}>
       <img
         src="/sipware-gift.svg"
         alt="Gift reward"
         style={{width:'100%',height:'100%',objectFit:'contain',filter:'drop-shadow(0 14px 28px rgba(0,0,0,0.5))'}}
       />
      </div>
     </div>
    </div>

    {/* 3 Steps Row */}
    <div style={{
     display:'grid',
     gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))',
     gap:18,
     marginTop:24,
     paddingTop:8
    }}>
     <div style={{display:'flex',alignItems:'center',gap:14,background:'#fff',padding:'14px 20px',borderRadius:18,border:'1px solid #e2e8f0'}}>
      <div style={{width:42,height:42,borderRadius:'50%',background:'#d1fae5',display:'grid',placeItems:'center',color:'#047857',flexShrink:0}}>
       <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
      </div>
      <span style={{fontWeight:800,fontSize:'0.92rem',color:'#0f172a'}}>Order any product</span>
     </div>

     <div style={{display:'flex',alignItems:'center',gap:14,background:'#fff',padding:'14px 20px',borderRadius:18,border:'1px solid #e2e8f0'}}>
      <div style={{width:42,height:42,borderRadius:'50%',background:'#d1fae5',display:'grid',placeItems:'center',color:'#047857',flexShrink:0}}>
       <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
      </div>
      <span style={{fontWeight:800,fontSize:'0.92rem',color:'#0f172a'}}>Share your honest product review</span>
     </div>

     <div style={{display:'flex',alignItems:'center',gap:14,background:'#fff',padding:'14px 20px',borderRadius:18,border:'1px solid #e2e8f0'}}>
      <div style={{width:42,height:42,borderRadius:'50%',background:'#d1fae5',display:'grid',placeItems:'center',color:'#047857',flexShrink:0}}>
       <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/></svg>
      </div>
      <span style={{fontWeight:800,fontSize:'0.92rem',color:'#0f172a'}}>Get Flat ₹50 cashback</span>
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
     {label:'Safe & Secure Packaging', desc:'Carefully boxed to ensure your custom order arrives intact.', icon:(<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/><path d="M16 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V2"/><polyline points="8 10 12 14 16 10"/></svg>)},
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
 <section style={{ padding: '48px 0' }}>
  <style>{`
    .hp-contact-grid {
      position: relative;
      display: grid;
      grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
      gap: 32px;
      align-items: center;
      text-align: left;
    }
    .hp-contact-visual {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 280px;
    }
    .hp-contact-visual::before {
      content: '';
      position: absolute;
      width: 290px;
      height: 290px;
      border-radius: 50%;
      background: radial-gradient(circle at 35% 30%, #e3f9ec 0%, #b9eed3 100%);
      box-shadow: inset 0 0 0 1px rgba(255,255,255,0.6);
    }
    .hp-contact-visual img {
      position: relative;
      width: 100%;
      max-width: 330px;
      height: auto;
      pointer-events: none;
      user-select: none;
    }
    .hp-contact-btn {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      transition: transform .2s ease, box-shadow .2s ease;
    }
    .hp-contact-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 14px 28px rgba(22,32,43,0.28) !important;
    }
    @media (max-width: 820px) {
      .hp-contact-grid { grid-template-columns: 1fr; gap: 24px; text-align: center; }
      .hp-contact-visual { order: -1; min-height: 200px; margin-bottom: 8px; }
      .hp-contact-visual::before { width: 200px; height: 200px; }
      .hp-contact-visual img { max-width: 240px; }
      .hp-contact-btn { margin: 0 auto; }
    }
    @media (max-width: 640px) {
      .hp-contact-box {
        padding: 36px 20px !important;
        border-radius: 20px !important;
      }
    }
  `}</style>

  <div className="wrap hp-rv">
    <div className="hp-contact-box" style={{
      background: 'linear-gradient(135deg, #f7faf9 0%, #eef7f2 55%, #e6f4ec 100%)',
      color: '#0f1b2d',
      borderRadius: '26px',
      padding: '52px 56px',
      position: 'relative',
      overflow: 'hidden',
      border: '1px solid rgba(15,32,43,0.06)',
      boxShadow: '0 20px 50px rgba(15,32,43,0.08)'
    }}>
      {/* Decorative blobs */}
      <div style={{ position: 'absolute', top: -70, right: 40, width: 220, height: 220, background: 'radial-gradient(circle, rgba(167,243,208,0.55), transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: -90, right: -60, width: 260, height: 260, background: 'radial-gradient(circle, rgba(148,180,170,0.28), transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />

      <div className="hp-contact-grid">
        {/* ---------- LEFT: content ---------- */}
        <div style={{ position: 'relative' }}>
          {/* Pill Badge */}
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            background: '#d6f5e3',
            color: '#14213d',
            padding: '7px 16px',
            borderRadius: 99,
            fontWeight: 600,
            fontSize: '0.85rem',
            marginBottom: 16,
            position: 'relative'
          }}>
            <IconHeadphones size={16} color="#14213d" /> We&apos;re Here For You
          </span>

          {/* Heading */}
          <h2 style={{
            fontSize: 'clamp(1.8rem, 4vw, 3rem)',
            fontWeight: 800,
            color: '#0f1b2d',
            marginBottom: 16,
            letterSpacing: '-.02em',
            position: 'relative'
          }}>
            Get in <span style={{ color: '#1fa463' }}>Touch</span>
          </h2>

          {/* Subtitle / Paragraph */}
          <p style={{
            color: '#334155',
            fontSize: '1.05rem',
            maxWidth: 480,
            margin: '0 0 28px',
            lineHeight: 1.6,
            position: 'relative'
          }}>
            Have feedback, need help with an order, or want a custom design printed? We&apos;re here to make your BM2 Sipware experience better!
          </p>

          {/* Contact Support Button */}
          <Link
            className="btn hp-contact-btn"
            href="/contact"
            style={{
              background: '#16202B',
              color: '#fff',
              border: '1px solid #16202B',
              padding: '13px 28px',
              fontSize: '0.95rem',
              fontWeight: 600,
              borderRadius: 99,
              boxShadow: '0 10px 22px rgba(22,32,43,0.22)',
              position: 'relative'
            }}
          >
            Contact Support &rarr;
          </Link>
        </div>

        {/* ---------- RIGHT: animated svg ---------- */}
        <div className="hp-contact-visual" aria-hidden="true">
          <img src="/contact-envelope.svg" alt="" />
        </div>
      </div>
    </div>
  </div>
 </section></div>
}
