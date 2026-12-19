export default function ShopLoading() {
  return (
    <div className="wrap" style={{ maxWidth: 1440, margin: '0 auto', padding: '32px 20px 80px' }}>
      <style>{`
        @keyframes shopShimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .shop-skel {
          background: linear-gradient(90deg, #e2e8f0 25%, #f1f5f9 37%, #e2e8f0 63%);
          background-size: 200% 100%;
          animation: shopShimmer 1.4s infinite ease-in-out;
        }
      `}</style>

      {/* Shop Header & Title Skeleton */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ height: 42, width: 280, borderRadius: 12, marginBottom: 12 }} className="shop-skel" />
        <div style={{ height: 20, width: 380, borderRadius: 6 }} className="shop-skel" />
      </div>

      {/* Top Banner / Actions Bar Skeleton (Offers & Savings Guide, Christmas Sale, Search, View Switcher) */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap', marginBottom: 36 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ height: 44, width: 160, borderRadius: 99 }} className="shop-skel" />
          <div style={{ height: 44, width: 210, borderRadius: 99 }} className="shop-skel" />
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div style={{ height: 40, width: 120, borderRadius: 12 }} className="shop-skel" />
          <div style={{ height: 40, width: 40, borderRadius: 12 }} className="shop-skel" />
        </div>
      </div>

      {/* Shop Layout: Sidebar Filters + Product Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: 32, alignItems: 'start' }}>

        {/* Sidebar Filters Skeleton */}
        <div style={{ background: '#fff', padding: 20, borderRadius: 24, border: '1px solid #e2e8f0', display: 'grid', gap: 20 }}>
          <div style={{ height: 20, width: 130, borderRadius: 6 }} className="shop-skel" />
          <div style={{ paddingBottom: 16, borderBottom: '1px solid #e2e8f0', display: 'grid', gap: 12 }}>
            <div style={{ height: 16, width: 90, borderRadius: 4 }} className="shop-skel" />
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 22, height: 22, borderRadius: 6 }} className="shop-skel" />
                <div style={{ height: 16, width: `${60 + (i % 3) * 15}%`, borderRadius: 4 }} className="shop-skel" />
              </div>
            ))}
          </div>
          <div style={{ paddingBottom: 16, borderBottom: '1px solid #e2e8f0', display: 'grid', gap: 12 }}>
            <div style={{ height: 16, width: 100, borderRadius: 4 }} className="shop-skel" />
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 22, height: 22, borderRadius: 6 }} className="shop-skel" />
                <div style={{ height: 16, width: `${65 + (i % 3) * 10}%`, borderRadius: 4 }} className="shop-skel" />
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gap: 12 }}>
            <div style={{ height: 16, width: 70, borderRadius: 4 }} className="shop-skel" />
            {[1, 2].map(i => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 18, height: 18, borderRadius: '50%' }} className="shop-skel" />
                <div style={{ height: 16, width: `${70 + i * 10}%`, borderRadius: 4 }} className="shop-skel" />
              </div>
            ))}
          </div>
        </div>

        {/* Product Cards Grid Skeleton (8 Cards in 4 columns) */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: 12
        }}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div key={i} style={{ borderRadius: 24, padding: 14, border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: 14, background: '#fff' }}>
              <div style={{ width: '100%', aspectRatio: '1', borderRadius: 16 }} className="shop-skel" />
              <div style={{ height: 18, width: '80%', borderRadius: 6 }} className="shop-skel" />
              <div style={{ height: 14, width: '45%', borderRadius: 6 }} className="shop-skel" />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                <div style={{ height: 22, width: 80, borderRadius: 6 }} className="shop-skel" />
                <div style={{ height: 36, width: 36, borderRadius: '50%' }} className="shop-skel" />
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
