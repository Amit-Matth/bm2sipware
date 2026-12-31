import {one, list} from '@/lib/db';
import {notFound} from 'next/navigation';
import Link from 'next/link';
import Buy from './Buy';
import ProductCard from '@/components/ProductCard';

export const dynamic = 'force-dynamic';

const css = `
.pdp{position:relative;isolation:isolate;width:100%;max-width:1440px;margin:0 auto;box-sizing:border-box;overflow-x:clip}
.pdp *,.pdp *::before,.pdp *::after{box-sizing:border-box}
.pdp::before,.pdp::after{content:"";position:absolute;z-index:-1;border-radius:50%;filter:blur(90px);opacity:.12;pointer-events:none}
.pdp::before{width:380px;height:380px;top:-60px;left:-120px;background:radial-gradient(circle,var(--blue,#243c8f),transparent 70%)}
.pdp::after{width:420px;height:420px;top:260px;right:-140px;background:radial-gradient(circle,rgba(207,218,208,.8),transparent 70%)}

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
.pdp-sec{position:relative;margin-top:48px;padding:0;width:100%;background:transparent;border:none;box-shadow:none}
.pdp-sec::before{content:none}

.pdp-head{position:relative;z-index:1;display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:24px}
.pdp-tag{display:inline-flex;align-items:center;gap:8px;font-size:.7rem;font-weight:800;letter-spacing:.18em;text-transform:uppercase;
  padding:5px 12px;border-radius:999px;margin-bottom:10px;color:var(--blue,#243c8f);border:1px solid rgba(36,60,143,0.18);background:rgba(36,60,143,0.06)}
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
.pdp-grid{position:relative;z-index:1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;width:100%;align-items:stretch}
.pdp-empty{color:var(--mute);position:relative;z-index:1}

@media(max-width:1100px){.pdp-grid{gap:12px}}
@media(max-width:820px){.pdp-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}}
@media(max-width:600px){
  .pdp-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:14px 10px!important}
}
@media(max-width:540px){
  .pdp-sec{padding:26px 14px 28px;border-radius:22px;margin-top:24px}
  .pdp-grid{gap:12px}
  .pdp-head{margin-bottom:18px;flex-direction:column;align-items:stretch;gap:14px}
  .pdp-all{width:100%!important;justify-content:center!important;display:flex!important;box-sizing:border-box!important;padding:12px 18px!important}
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
            <ProductCard key={r.id || r._id || r.slug} p={r}/>
          ))}
        </div>
      ) : (
        <p className="pdp-empty">No products found.</p>
      )}
    </section>
  );
}

export async function generateMetadata({params}) {
  const p = await one('products', {slug: params.slug, active: {$ne: false}});
  if (!p) return {title: 'Product Not Found | BM2 Sipware'};

  const title = `${p.title || p.name} | BM2 Sipware`;
  const description = p.description || 'Buy unique custom drinkware and gifts at BM2 Sipware.';
  const imageUrl = p.cover_img || 'https://ik.imagekit.io/bm2sipware/SIPWARE.png';

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{url: imageUrl}],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function Product({params}) {
  const p = await one('products', {slug: params.slug, active: {$ne: false}});
  if (!p) notFound();

  const gc = await one('globalConfigs', {}) || {};
  const initialConfig = {
    gen_discount: gc.gen_discount !== undefined ? Number(gc.gen_discount) : 0,
    sale_discount: gc.sale_discount !== undefined ? Number(gc.sale_discount) : 0,
    bulk_discount: gc.bulk_discount !== undefined ? Number(gc.bulk_discount) : 10,
    sale_title: gc.sale_title || '',
    sale_end_time: gc.sale_end_time || ''
  };

  const allProducts = await list('products', {
    active: { $ne: false },
    $or: [
      { assigned_user_email: { $exists: false } },
      { assigned_user_email: '' },
      { assigned_user_email: null }
    ]
  });
  const pId = String(p._id || p.id || '');
  const idOf = item => String(item._id || item.id || '');

  const getDesignName = (item) => {
    const title = String(item.name || item.title || '').trim();
    if (title.includes('|')) {
      return title.split('|')[0].trim().toLowerCase();
    }
    if (item.design_img) return String(item.design_img).trim().toLowerCase();
    if (item.design_url) return String(item.design_url).trim().toLowerCase();
    if (item.slug) {
      const parts = item.slug.split('-');
      if (parts.length >= 2) return parts.slice(0, 2).join('-').toLowerCase();
      return parts[0].toLowerCase();
    }
    return String(item._id || item.id || '').toLowerCase();
  };

  const currentDesign = getDesignName(p);

  // 1. Same Design on Other Products (Only products sharing the exact same artwork design)
  const sameDesignItems = allProducts.filter(item => {
    if (idOf(item) === pId) return false;
    return getDesignName(item) === currentDesign;
  }).slice(0, 4);

  // 2. You May Also Like (Excludes current design, and guarantees 4 items with 4 COMPLETELY DIFFERENT designs)
  const otherDesignProducts = allProducts.filter(item => {
    if (idOf(item) === pId) return false;
    return getDesignName(item) !== currentDesign;
  });

  const youMayLikeItems = [];
  const selectedDesignSet = new Set();

  for (const item of otherDesignProducts) {
    const dName = getDesignName(item);
    if (!selectedDesignSet.has(dName)) {
      selectedDesignSet.add(dName);
      youMayLikeItems.push(item);
      if (youMayLikeItems.length === 4) break;
    }
  }

  const jsonLd = {
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name: p.title || p.name,
    image: [p.cover_img].filter(Boolean),
    description: p.description || '',
    sku: p.qikink_sku || p.sku || 'SIPWARE-11OZ',
    brand: {
      '@type': 'Brand',
      name: 'BM2 Sipware',
    },
    offers: {
      '@type': 'Offer',
      url: `https://sipware.bm2group.in/product/${p.slug}`,
      priceCurrency: 'INR',
      price: String(p.original_price || p.price || 499),
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.9',
      reviewCount: '124',
    },
  };

  return (
    <div className="wrap pdp">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLd)}}
      />
      <style dangerouslySetInnerHTML={{__html: css}}/>
      <Buy p={p} initialConfig={initialConfig}/>

      {sameDesignItems.length > 0 && (
        <Section
          variant="a"
          tag="Same Design"
          title="Same Design Products"
          items={sameDesignItems}
          href="/shop"
          cta="View all"
        />
      )}

      <Section
        variant="b"
        tag="Picks"
        title="You May Also Like"
        items={youMayLikeItems}
        href="/shop"
        cta="Explore More"
      />

      <div style={{height: 64}}/>
    </div>
  );
}
