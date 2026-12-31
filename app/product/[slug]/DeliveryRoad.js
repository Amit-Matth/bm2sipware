'use client';

const LOGO = '/favicon.png';

export default function DeliveryRoad() {
  return (
    <div className="road-card">
      <div className="scene" aria-hidden="true">
        {/* Factory / Studio SVG Landmark */}
        <span className="place start" title="BM2 Studio">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#243c8f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 20h20" />
            <path d="M6 20V10l4 2v-2l4 2v-2l4 2v8" />
            <rect x="18" y="14" width="4" height="6" fill="#243c8f" stroke="none" />
            <circle cx="14" cy="4" r="1" fill="#243c8f" />
            <circle cx="18" cy="2" r="1" fill="#243c8f" />
          </svg>
        </span>

        {/* Home SVG Landmark */}
        <span className="place end" title="Your Doorstep">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#243c8f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        </span>

        <div className="road" />
        <div className="truck">
          <svg width="112" height="62" viewBox="0 0 112 62">
            <rect x="2" y="6" width="68" height="40" rx="6" fill="#fff" stroke="#243c8f" strokeWidth="2" />
            <image href={LOGO} x="14" y="10" width="44" height="32" preserveAspectRatio="xMidYMid meet" />
            <path d="M73 18h20l15 16v12H73z" fill="#ff8a1f" />
            <path d="M79 23h12l9 10H79z" fill="#dbe6ff" />
            {[22, 90].map(x => (
              <g key={x} className="wheel">
                <circle cx={x} cy="49" r="11" fill="#0d1533" stroke="#fff" strokeWidth="2" />
                <path d={`M${x - 7} 49h14M${x} 42v14`} stroke="#fff" strokeWidth="2" />
              </g>
            ))}
          </svg>
          <i /><i /><i />
        </div>
      </div>

      <ul>
        <li><b>3–8 business days</b>Delivery across India</li>
        <li><b>Cash on Delivery</b>Available at checkout</li>
        <li><b>₹50 cashback</b>For a genuine review after delivery</li>
      </ul>

      <style jsx>{`
        .road-card {
          overflow: hidden;
          border-radius: 24px;
          border: 1px solid var(--line);
          background: #fff;
          color: var(--ink);
        }
        .scene { position: relative; height: 110px; }
        .place { position: absolute; bottom: 22px; display: flex; align-items: center; justify-content: center; }
        .start { left: 18px; }
        .end { right: 18px; }
        .road {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 16px;
          height: 4px;
          background: repeating-linear-gradient(90deg, #ffb45c 0 22px, transparent 22px 40px);
          animation: road 0.6s linear infinite;
        }
        .truck {
          position: absolute;
          bottom: 17px;
          left: -130px;
          animation: drive 7s linear infinite;
        }
        .truck svg { display: block; animation: bump 0.4s ease-in-out infinite alternate; }
        .wheel { transform-box: fill-box; transform-origin: center; animation: spin 0.6s linear infinite; }
        .truck i {
          position: absolute;
          right: 100%;
          width: 26px;
          height: 3px;
          border-radius: 3px;
          background: #b9c2dd;
          animation: wind 0.5s linear infinite;
        }
        .truck i:nth-of-type(1) { top: 14px; }
        .truck i:nth-of-type(2) { top: 28px; animation-delay: 0.15s; }
        .truck i:nth-of-type(3) { top: 42px; animation-delay: 0.3s; }
        ul {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
          margin: 0;
          padding: 18px 20px;
          list-style: none;
          border-top: 1px solid var(--line);
          font-size: 0.82rem;
        }
        li b { display: block; font-size: 1.05rem; color: var(--blue); }
        @keyframes drive { to { left: 100%; } }
        @keyframes road { to { background-position: -40px 0; } }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes bump { to { transform: translateY(-2px); } }
        @keyframes wind { from { opacity: 1; transform: translateX(0); } to { opacity: 0; transform: translateX(-20px); } }
        @media (max-width: 600px) { ul { grid-template-columns: 1fr; gap: 10px; } }
        @media (prefers-reduced-motion: reduce) {
          .road, .truck, .truck svg, .wheel, .truck i { animation: none; }
          .truck { left: calc(50% - 56px); }
        }
      `}</style>
    </div>
  );
}
