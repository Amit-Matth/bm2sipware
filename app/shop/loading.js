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
        <div style={{ height: 38, width: 240, borderRadius: 10, marginBottom: 12 }} className="shop-skel" />
        <div style={{ height: 18, width: 340, borderRadius: 6 }} className="shop-skel" />
      </div>

      {/* Category Pills & Search Bar Skeleton */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 36 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ height: 42, width: 100, borderRadius: 99 }} className="shop-skel" />
          <div style={{ height: 42, width: 120, borderRadius: 99 }} className="shop-skel" />
          <div style={{ height: 42, width: 130, borderRadius: 99 }} className="shop-skel" />
          <div style={{ height: 42, width: 110, borderRadius: 99 }} className="shop-skel" />
        </div>
        <div style={{ height: 42, width: 240, borderRadius: 99 }} className="shop-skel" />
      </div>

      {/* Product Cards Grid Skeleton (8 Cards) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
        gap: 20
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
  );
}
