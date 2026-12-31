'use client';

export default function ProductHighlights({ items = [] }) {
  if (!items.length) return null;

  // Repeat short lists so a rail never shows an empty gap
  const fill = list => Array.from({ length: Math.ceil(8 / list.length) }, () => list).flat();
  const half = Math.ceil(items.length / 2);
  const rails = [items.slice(0, half), items.slice(half)].filter(r => r.length);

  return (
    <div className="bm2hl" role="group" aria-label="Product highlights">
      <ul className="bm2hl-sr">
        {items.map(t => <li key={t}>{t}</li>)}
      </ul>

      {rails.map((rail, n) => {
        const loop = fill(rail);
        return (
          <div key={n} className="bm2hl-rail" aria-hidden="true">
            <div className={n ? 'bm2hl-track back' : 'bm2hl-track'} style={{ animationDuration: `${loop.length * 3.5}s` }}>
              {[...loop, ...loop].map((text, i) => (
                <span key={i} className={n ? 'bm2hl-chip dark' : 'bm2hl-chip'}>✦ {text}</span>
              ))}
            </div>
          </div>
        );
      })}

      <style jsx>{`
        .bm2hl {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 10px;
          width: 100%;
          min-width: 0;
          margin: 16px 0;
        }
        .bm2hl-sr {
          position: absolute;
          width: 1px;
          height: 1px;
          overflow: hidden;
          clip-path: inset(50%);
        }
        .bm2hl-rail {
          overflow: hidden;
          -webkit-mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
          mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
        }
        .bm2hl-track {
          display: flex;
          width: max-content;
          animation: bm2hl-roll linear infinite;
        }
        .bm2hl-track.back {
          animation-direction: reverse;
        }
        .bm2hl:hover .bm2hl-track {
          animation-play-state: paused;
        }
        .bm2hl-chip {
          margin-right: 10px;
          padding: 10px 16px;
          border-radius: 99px;
          border: 1px solid var(--line, #e2e8f0);
          background: #fff;
          color: var(--blue, #243c8f);
          font-size: 0.82rem;
          font-weight: 700;
          white-space: nowrap;
        }
        .bm2hl-chip.dark {
          background: var(--blue, #243c8f);
          border-color: var(--blue, #243c8f);
          color: #fff;
        }
        @keyframes bm2hl-roll {
          to {
            transform: translateX(-50%);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .bm2hl-track {
            animation: none;
          }
          .bm2hl-rail {
            overflow-x: auto;
          }
        }
      `}</style>
    </div>
  );
}
