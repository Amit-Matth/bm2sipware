export default function ProductLoading() {
  return (
    <div className="wrap" style={{ maxWidth: 1440, margin: '0 auto', padding: '24px 20px 64px' }}>
      <style>{`
        @keyframes pdpShimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .pdp-skel {
          background: linear-gradient(90deg, #e2e8f0 25%, #f1f5f9 37%, #e2e8f0 63%);
          background-size: 200% 100%;
          animation: pdpShimmer 1.4s infinite ease-in-out;
        }
      `}</style>

      {/* Main PDP Grid: Left Image, Right Details */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: 40,
        marginBottom: 48
      }}>
        {/* Left: Product Image Skeleton */}
        <div style={{
          width: '100%',
          aspectRatio: '1',
          borderRadius: 24,
          border: '1px solid #e2e8f0'
        }} className="pdp-skel" />

        {/* Right: Details Skeleton */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ height: 22, width: 120, borderRadius: 99 }} className="pdp-skel" />
          <div style={{ height: 40, width: '80%', borderRadius: 12 }} className="pdp-skel" />
          <div style={{ height: 28, width: 140, borderRadius: 8 }} className="pdp-skel" />
          <div style={{ height: 80, width: '100%', borderRadius: 16 }} className="pdp-skel" />

          {/* Size / Type options skeleton */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
            <div style={{ height: 44, width: 110, borderRadius: 99 }} className="pdp-skel" />
            <div style={{ height: 44, width: 110, borderRadius: 99 }} className="pdp-skel" />
            <div style={{ height: 44, width: 110, borderRadius: 99 }} className="pdp-skel" />
          </div>

          {/* Quantity & CTA Buttons Skeleton */}
          <div style={{ display: 'flex', gap: 14, marginTop: 16 }}>
            <div style={{ height: 54, width: 120, borderRadius: 99 }} className="pdp-skel" />
            <div style={{ height: 54, flex: 1, borderRadius: 99 }} className="pdp-skel" />
          </div>

          {/* Guarantee Badges Skeleton */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 20 }}>
            <div style={{ height: 60, borderRadius: 16 }} className="pdp-skel" />
            <div style={{ height: 60, borderRadius: 16 }} className="pdp-skel" />
            <div style={{ height: 60, borderRadius: 16 }} className="pdp-skel" />
          </div>
        </div>
      </div>

      {/* Bottom Section: Related Products Grid Skeleton */}
      <div style={{ marginTop: 60, padding: '34px 24px', borderRadius: 30, border: '1px solid #e2e8f0' }}>
        <div style={{ height: 28, width: 220, borderRadius: 8, marginBottom: 24 }} className="pdp-skel" />
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 18
        }}>
          {[1, 2, 3, 4].map(i => (
            <div key={i} style={{ borderRadius: 20, padding: 12, border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ width: '100%', aspectRatio: '1', borderRadius: 14 }} className="pdp-skel" />
              <div style={{ height: 18, width: '75%', borderRadius: 6 }} className="pdp-skel" />
              <div style={{ height: 14, width: '40%', borderRadius: 6 }} className="pdp-skel" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
