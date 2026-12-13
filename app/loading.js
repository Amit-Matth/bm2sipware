// BM2 Sipware loading screen
// Mug (left) + bottle (right, mirrored spacing around the beaker) tilt, shake and pour into a beaker below.
// Beaker fills with the mixed colours, then everything resets and loops.

const WAVE = `M-96 0 q8 -5 16 0 ${'t16 0 '.repeat(30)}V400 H-96 Z`;

const MUG_BODY = 'M44 50 H100 V102 a10 10 0 0 1 -10 10 H54 a10 10 0 0 1 -10 -10 Z';
const BOTTLE_BODY =
  'M250 50 h14 v12 c0 8 13 12 13 28 v48 a10 10 0 0 1 -10 10 H247 a10 10 0 0 1 -10 -10 V90 c0 -16 13 -20 13 -28 z';
const BEAKER_BODY = 'M140 140 H210 V240 a10 10 0 0 1 -10 10 H150 a10 10 0 0 1 -10 -10 Z';

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading"
      style={{
        minHeight: '70vh',
        display: 'grid',
        placeItems: 'center',
        padding: '40px 20px'
      }}
    >
      <style>{`
        .sip-wrap {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          opacity: 0;
          animation: sipFadeIn 0.2s ease-out 0.15s forwards;
        }

        @keyframes sipFadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .sip-scene {
          width: min(380px, 90vw);
          height: auto;
          overflow: visible;
        }

        .sip-mug-lvl { transform: translateY(62px); }
        .sip-bottle-lvl { transform: translateY(76px); }
        .sip-beaker-lvl { transform: translateY(248px); }

        .sip-mug-rot, .sip-mug-wob, .sip-mug-ctr { transform-origin: 100px 50px; }
        .sip-bottle-rot, .sip-bottle-wob, .sip-bottle-ctr { transform-origin: 250px 50px; }

        .sip-mug-rot { animation: sipRotMug 2.8s ease-in-out infinite; }
        .sip-mug-ctr { animation: sipCtrMug 2.8s ease-in-out infinite; }
        .sip-mug-wob { animation: sipWobMug 2.8s ease-in-out infinite; }
        .sip-mug-lvl { animation: sipLvlMug 2.8s ease-in-out infinite; }

        .sip-bottle-rot { animation: sipRotBottle 2.8s ease-in-out infinite; }
        .sip-bottle-ctr { animation: sipCtrBottle 2.8s ease-in-out infinite; }
        .sip-bottle-wob { animation: sipWobBottle 2.8s ease-in-out infinite; }
        .sip-bottle-lvl { animation: sipLvlBottle 2.8s ease-in-out infinite; }

        .sip-beaker-lvl { animation: sipLvlBeaker 2.8s ease-in-out infinite; }
        .sip-stream { animation: sipStream 2.8s ease-in-out infinite; }
        .sip-shimmer { animation: sipShimmer 2.8s ease-in-out infinite, sipFlow 0.5s linear infinite; }

        .sip-wave { animation: sipWave 1.1s linear infinite; }
        .sip-bubble { animation: sipBubble 1.6s ease-in infinite; }
        .sip-bubble.b2 { animation-delay: -0.5s; }
        .sip-bubble.b3 { animation-delay: -1s; }

        .sip-text {
          margin: 0;
          font-size: 14px;
          letter-spacing: 0.02em;
          color: #243c8f;
          opacity: 0.75;
          animation: sipText 1.8s ease-in-out infinite;
        }

        @keyframes sipRotMug {
          0% { transform: rotate(0deg); }
          18%, 62% { transform: rotate(50deg); }
          82%, 100% { transform: rotate(0deg); }
        }
        @keyframes sipCtrMug {
          0% { transform: rotate(0deg); }
          18%, 62% { transform: rotate(-50deg); }
          82%, 100% { transform: rotate(0deg); }
        }
        @keyframes sipRotBottle {
          0% { transform: rotate(0deg); }
          18%, 62% { transform: rotate(-60deg); }
          82%, 100% { transform: rotate(0deg); }
        }
        @keyframes sipCtrBottle {
          0% { transform: rotate(0deg); }
          18%, 62% { transform: rotate(60deg); }
          82%, 100% { transform: rotate(0deg); }
        }

        @keyframes sipWobMug {
          0%, 18%, 60%, 100% { transform: rotate(0deg); }
          22% { transform: rotate(3deg); }
          26% { transform: rotate(-3deg); }
          30% { transform: rotate(3deg); }
          34% { transform: rotate(-3deg); }
          38% { transform: rotate(3deg); }
          42% { transform: rotate(-3deg); }
          46% { transform: rotate(3deg); }
          50% { transform: rotate(-3deg); }
          54% { transform: rotate(3deg); }
          58% { transform: rotate(-3deg); }
        }
        @keyframes sipWobBottle {
          0%, 18%, 60%, 100% { transform: rotate(0deg); }
          22% { transform: rotate(-3deg); }
          26% { transform: rotate(3deg); }
          30% { transform: rotate(-3deg); }
          34% { transform: rotate(3deg); }
          38% { transform: rotate(-3deg); }
          42% { transform: rotate(3deg); }
          46% { transform: rotate(-3deg); }
          50% { transform: rotate(3deg); }
          54% { transform: rotate(-3deg); }
          58% { transform: rotate(3deg); }
        }

        @keyframes sipLvlMug {
          0% { transform: translateY(62px); opacity: 1; }
          18% { transform: translateY(52px); opacity: 1; }
          60% { transform: translateY(90px); opacity: 1; }
          68% { transform: translateY(92px); opacity: 0; }
          78% { transform: translateY(114px); opacity: 0; }
          82% { transform: translateY(114px); opacity: 1; }
          100% { transform: translateY(62px); opacity: 1; }
        }
        @keyframes sipLvlBottle {
          0% { transform: translateY(76px); opacity: 1; }
          18% { transform: translateY(54px); opacity: 1; }
          60% { transform: translateY(108px); opacity: 1; }
          68% { transform: translateY(110px); opacity: 0; }
          78% { transform: translateY(152px); opacity: 0; }
          82% { transform: translateY(152px); opacity: 1; }
          100% { transform: translateY(76px); opacity: 1; }
        }
        @keyframes sipLvlBeaker {
          0%, 16% { transform: translateY(248px); }
          60% { transform: translateY(172px); }
          78% { transform: translateY(172px); }
          100% { transform: translateY(248px); }
        }

        @keyframes sipStream {
          0%, 10% { stroke-dashoffset: 100; }
          20%, 60% { stroke-dashoffset: 0; }
          68%, 100% { stroke-dashoffset: -100; }
        }
        @keyframes sipShimmer {
          0%, 20% { opacity: 0; }
          24%, 58% { opacity: 0.55; }
          64%, 100% { opacity: 0; }
        }
        @keyframes sipFlow {
          from { stroke-dashoffset: 0; }
          to { stroke-dashoffset: -9; }
        }
        @keyframes sipWave {
          from { transform: translateX(0); }
          to { transform: translateX(32px); }
        }
        @keyframes sipBubble {
          0% { transform: translateY(70px); opacity: 0; }
          20% { opacity: 0.7; }
          100% { transform: translateY(8px); opacity: 0; }
        }
        @keyframes sipText {
          0%, 100% { opacity: 0.45; }
          50% { opacity: 0.85; }
        }

        @media (prefers-reduced-motion: reduce) {
          .sip-wrap { opacity: 1; animation: none; }
          .sip-mug-rot, .sip-mug-ctr, .sip-mug-wob, .sip-mug-lvl,
          .sip-bottle-rot, .sip-bottle-ctr, .sip-bottle-wob, .sip-bottle-lvl,
          .sip-beaker-lvl, .sip-stream, .sip-shimmer, .sip-wave,
          .sip-bubble, .sip-text { animation: none; }
          .sip-stream, .sip-shimmer { opacity: 0; }
          .sip-beaker-lvl { transform: translateY(200px); }
        }
      `}</style>

      <div className="sip-wrap">
        <svg
          className="sip-scene"
          viewBox="-10 0 380 280"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <clipPath id="sipMugClip">
              <path d={MUG_BODY} />
            </clipPath>
            <clipPath id="sipBottleClip">
              <path d={BOTTLE_BODY} />
            </clipPath>
            <clipPath id="sipBeakerClip">
              <path d={BEAKER_BODY} />
            </clipPath>
            <linearGradient id="sipMix" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0.476" stopColor="#7b6dff" />
              <stop offset="0.617" stopColor="#2f4bb8" />
            </linearGradient>
          </defs>

          <path className="sip-stream" d="M102 52 C 122 54, 154 90, 158 244" pathLength="100" stroke="#7b6dff" strokeWidth="4" strokeLinecap="round" strokeDasharray="100 100" strokeDashoffset="100" />
          <path className="sip-shimmer" d="M102 52 C 122 54, 154 90, 158 244" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="3 6" opacity="0" />
          <path className="sip-stream" d="M248 52 C 228 54, 196 90, 192 244" pathLength="100" stroke="#2f4bb8" strokeWidth="4" strokeLinecap="round" strokeDasharray="100 100" strokeDashoffset="100" />
          <path className="sip-shimmer" d="M248 52 C 228 54, 196 90, 192 244" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="3 6" opacity="0" />

          <path d={BEAKER_BODY} fill="rgba(36, 60, 143, 0.06)" />

          <g clipPath="url(#sipBeakerClip)">
            <g className="sip-beaker-lvl">
              <g className="sip-wave">
                <path d={WAVE} fill="url(#sipMix)" />
              </g>
              <circle className="sip-bubble" cx="158" cy="20" r="2.5" fill="#fff" opacity="0" />
              <circle className="sip-bubble b2" cx="176" cy="30" r="2" fill="#fff" opacity="0" />
              <circle className="sip-bubble b3" cx="192" cy="22" r="3" fill="#fff" opacity="0" />
            </g>
          </g>

          <path d="M140 140 V240 a10 10 0 0 0 10 10 h50 a10 10 0 0 0 10 -10 V140" stroke="#243c8f" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M135 140 H215" stroke="#243c8f" strokeWidth="5" strokeLinecap="round" />
          <g stroke="#243c8f" strokeWidth="2.5" strokeLinecap="round" opacity="0.8">
            <path d="M210 170 h-12" />
            <path d="M210 185 h-7" />
            <path d="M210 200 h-12" />
            <path d="M210 215 h-7" />
            <path d="M210 230 h-12" />
          </g>

          <g className="sip-mug-rot">
            <g className="sip-mug-wob">
              <path d={MUG_BODY} fill="rgba(36, 60, 143, 0.06)" />

              <g clipPath="url(#sipMugClip)">
                <g className="sip-mug-ctr">
                  <g className="sip-mug-lvl">
                    <g className="sip-wave">
                      <path d={WAVE} fill="#7b6dff" />
                    </g>
                  </g>
                </g>
              </g>

              <path d="M44 50 V102 a10 10 0 0 0 10 10 H90 a10 10 0 0 0 10 -10 V50" stroke="#243c8f" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M40 50 H104" stroke="#243c8f" strokeWidth="5" strokeLinecap="round" />
              <path d="M44 66 h-6 a14 14 0 0 0 0 28 h6" stroke="#243c8f" strokeWidth="4" strokeLinecap="round" />
            </g>
          </g>

          <g className="sip-bottle-rot">
            <g className="sip-bottle-wob">
              <path d={BOTTLE_BODY} fill="rgba(36, 60, 143, 0.06)" />

              <g clipPath="url(#sipBottleClip)">
                <g className="sip-bottle-ctr">
                  <g className="sip-bottle-lvl">
                    <g className="sip-wave">
                      <path d={WAVE} fill="#2f4bb8" />
                    </g>
                  </g>
                </g>
              </g>

              <path d={BOTTLE_BODY} stroke="#243c8f" strokeWidth="4" strokeLinejoin="round" />
              <rect x="247" y="46" width="20" height="6" rx="3" fill="#243c8f" />
            </g>
          </g>
        </svg>

        <p className="sip-text">Brewing your page…</p>
      </div>
    </div>
  );
}

