import {one, list} from '@/lib/db';
import {notFound} from 'next/navigation';
import Link from 'next/link';
import Buy from './Buy';
import ProductCard from '@/components/ProductCard';

export const dynamic = 'force-dynamic';

const css = `
.pdp{position:relative;isolation:isolate;width:100%;max-width:1440px;margin:0 auto;box-sizing:border-box;overflow-x:clip}
.pdp *,.pdp *::before,.pdp *::after{box-sizing:border-box}
.pdp::before,.pdp::after{content:"";position:absolute;z-index:-1;border-radius:50%;filter:blur(90px);opacity:.3;pointer-events:none}
.pdp::before{width:380px;height:380px;top:-60px;left:-120px;background:radial-gradient(circle,#ff7a59,transparent 70%);animation:pdpFloat 12s ease-in-out infinite}
.pdp::after{width:420px;height:420px;top:260px;right:-140px;background:radial-gradient(circle,#6a5cff,transparent 70%);animation:pdpFloat 15s ease-in-out infinite reverse}
@keyframes pdpFloat{0%,100%{transform:translate(0,0)}50%{transform:translate(30px,40px)}}

/* ---------- responsive fix for the Buy.js two-column layout ---------- */
.pdp .pd{min-width:0}
.pdp .pd > *{min-width:0}
@media(max-width:900px){
  .pdp .pd{grid-template-columns:minmax(0,1fr)!important;gap:24px!important;padding:12px 0!important}
}
@media(max-width:480px){
  .pdp .pd h1{font-size:1.6rem!important}
  .pdp .pd .qty{width:100%;justify-content:space-between}
}

/* ---------- sections ---------- */
.pdp-sec{position:relative;margin-top:32px;padding:34px 24px 36px;border-radius:30px;width:100%;overflow:hidden;
  border:1px solid var(--line,#e2e8f0);box-shadow:0 14px 40px -24px rgba(36,60,143,.25)}
.pdp-sec.a{background:linear-gradient(135deg,#fff6f1 0%,#ffffff 45%,#f2f0ff 100%)}
.pdp-sec.b{background:#fff}
.pdp-sec::before{content:"";position:absolute;inset:0 0 auto 0;height:4px;
  background:linear-gradient(90deg,#ff7a59,#ffb347,#6a5cff,#ff7a59);background-size:200% 100%;animation:pdpBar 6s linear infinite}
.pdp-sec::after{content:"";position:absolute;width:300px;height:300px;border-radius:50%;pointer-events:none;filter:blur(60px);opacity:.18}
.pdp-sec.a::after{right:-90px;top:-120px;background:#6a5cff}
.pdp-sec.b::after{left:-90px;bottom:-140px;background:#ff7a59}
@keyframes pdpBar{to{background-position:200% 0}}

.pdp-head{position:relative;z-index:1;display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:24px}
.pdp-tag{display:inline-flex;align-items:center;gap:8px;font-size:.7rem;font-weight:800;letter-spacing:.18em;text-transform:uppercase;
  padding:5px 12px;border-radius:999px;margin-bottom:10px;color:#ff7a59;border:1px solid currentColor;background:rgba(255,255,255,.7)}
.pdp-tag i{width:6px;height:6px;border-radius:50%;background:currentColor;animation:pdpPulse 1.6s ease-in-out infinite}
@keyframes pdpPulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.8);opacity:.4}}
.pdp-title{font-size:clamp(1.4rem,3.4vw,2.2rem);font-weight:800;margin:0 0 4px;letter-spacing:-.02em;line-height:1.15}
.pdp-sub{color:var(--mute);font-size:.9rem;margin:0}
.pdp-all{display:inline-flex;align-items:center;gap:8px;padding:10px 18px;border-radius:999px;font-weight:800;font-size:.85rem;
  text-decoration:none;color:var(--blue,#243c8f);border:1.5px solid var(--blue,#243c8f);background:#fff;
  transition:all .25s cubic-bezier(.2,.8,.2,1);white-space:nowrap}
.pdp-all span{display:inline-block;transition:transform .25s}
.pdp-all:hover{background:var(--blue,#243c8f);color:#fff;box-shadow:0 10px 22px -10px rgba(36,60,143,.7)}
.pdp-all:hover span{transform:translateX(4px)}

/* 4 products across, full width & symmetric stretch height */
.pdp-grid{position:relative;z-index:1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px;width:100%;align-items:stretch}
.pdp-cell{min-width:0;width:100%;height:100%;display:flex;flex-direction:column;border-radius:20px;opacity:0;transform:translateY(26px) scale(.97);
  animation:pdpIn .6s cubic-bezier(.2,.8,.2,1) forwards;
  transition:transform .35s cubic-bezier(.2,.8,.2,1),box-shadow .35s,filter .35s}
.pdp-cell:nth-child(1){animation-delay:.05s}.pdp-cell:nth-child(2){animation-delay:.15s}
.pdp-cell:nth-child(3){animation-delay:.25s}.pdp-cell:nth-child(4){animation-delay:.35s}
@keyframes pdpIn{to{opacity:1;transform:none}}
.pdp-grid:hover .pdp-cell{filter:saturate(.85) brightness(.97)}
.pdp-grid .pdp-cell:hover{filter:none;transform:translateY(-8px);box-shadow:0 24px 44px -20px rgba(106,92,255,.45)}
.pdp-empty{color:var(--mute);position:relative;z-index:1}

@media(max-width:1100px){.pdp-grid{gap:14px}}
@media(max-width:820px){.pdp-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:540px){
  .pdp-sec{padding:26px 14px 28px;border-radius:22px;margin-top:24px}
  .pdp-grid{gap:10px}
  .pdp-head{margin-bottom:18px}
  .pdp-all{padding:8px 14px;font-size:.8rem}
}
@media(prefers-reduced-motion:reduce){.pdp *,.pdp::before,.pdp::after{animation:none!important;opacity:1!important;transform:none!important}}
`;

function Section({variant, tag, title, sub, items, href, cta}) {
  return (
    <section className={`pdp-sec ${variant}`}>
      <div className="pdp-head">
        <div>
          <span className="pdp-tag"><i/>{tag}</span>
          <h2 className="pdp-title">{title}</h2>
          {sub && <p className="pdp-sub">{sub}</p>}
        </div>
        {href && <Link href={href} className="pdp-all">{cta} <span>&rarr;</span></Link>}
      </div>
      {items.length > 0 ? (
        <div className="pdp-grid">
          {items.map(r => (
            <div className="pdp-cell" key={r.id || r._id || r.slug}>
              <ProductCard p={r}/>
            </div>
          ))}
        </div>
      ) : (
        <p className="pdp-empty">No products found.</p>
      )}
    </section>
  );
}

export default async function Product({params}) {
  const p = await one('products', {slug: params.slug, active: {$ne: false}});
  if (!p) notFound();

  const allProducts = await list('products', {active: {$ne: false}});
  const pId = String(p._id || p.id || '');
  const idOf = item => String(item._id || item.id || '');

  const getDesignKey = (item) => {
    if (item.design_img) return item.design_img;
    if (item.design_url) return item.design_url;
    if (item.slug) {
      const parts = item.slug.split('-');
      if (parts.length >= 2) return parts.slice(0, 2).join('-');
      return parts[0];
    }
    return String(item._id || item.id || item.title || '');
  };

  const currentDesignKey = getDesignKey(p);

  // 1. Same Design on Other Products
  const sameDesignProducts = allProducts.filter(item => {
    if (idOf(item) === pId) return false;
    if (p.design_img && item.design_img && item.design_img === p.design_img) return true;
    if (p.design_url && item.design_url && item.design_url === p.design_url) return true;
    if (p.qikink_sku && item.qikink_sku && item.qikink_sku === p.qikink_sku) return true;
    if (p.slug && item.slug) {
      const pParts = p.slug.split('-');
      const itemParts = item.slug.split('-');
      if (pParts.length >= 2 && itemParts.length >= 2 && pParts[0] === itemParts[0] && pParts[1] === itemParts[1]) {
        return true;
      }
    }
    return false;
  });

  const fallbacksSameDesign = allProducts.filter(item =>
    idOf(item) !== pId && item.product_type !== p.product_type && !sameDesignProducts.some(s => idOf(s) === idOf(item))
  );
  const sameDesignItems = [...sameDesignProducts, ...fallbacksSameDesign].slice(0, 4);
  const usedSameDesignIds = new Set([pId, ...sameDesignItems.map(idOf)]);

  // 2. You May Also Like (Excludes current product AND current design, and guarantees 4 UNIQUE designs)
  const youMayLikePool = allProducts.filter(item => {
    if (usedSameDesignIds.has(idOf(item))) return false;
    const dKey = getDesignKey(item);
    if (dKey === currentDesignKey) return false;
    return true;
  });

  const nicheMatches = youMayLikePool.filter(item => (item.niche && p.niche && item.niche === p.niche) || (item.category && p.category && item.category === p.category));
  const remainingMatches = youMayLikePool.filter(item => !nicheMatches.some(n => idOf(n) === idOf(item)));
  const combinedCandidates = [...nicheMatches, ...remainingMatches];

  const youMayLikeItems = [];
  const seenDesignKeys = new Set();

  for (const item of combinedCandidates) {
    const dKey = getDesignKey(item);
    if (!seenDesignKeys.has(dKey)) {
      seenDesignKeys.add(dKey);
      youMayLikeItems.push(item);
      if (youMayLikeItems.length === 4) break;
    }
  }

  if (youMayLikeItems.length < 4) {
    for (const item of combinedCandidates) {
      if (!youMayLikeItems.some(existing => idOf(existing) === idOf(item))) {
        youMayLikeItems.push(item);
        if (youMayLikeItems.length === 4) break;
      }
    }
  }

  return (
    <div className="wrap pdp">
      <style dangerouslySetInnerHTML={{__html: css}}/>
      <Buy p={p}/>

      <Section
        variant="a"
        tag="Same Design"
        title="Same Design on Other Products"
        sub="Get this artwork printed on mugs, enamel cups, or water bottles"
        items={sameDesignItems}
        href="/shop"
        cta="View all"
      />

      <Section
        variant="b"
        tag="Picks"
        title="You May Also Like"
        items={youMayLikeItems}
        href="/shop"
        cta="Shop all"
      />

      <div style={{height: 64}}/>
    </div>
  );
}
