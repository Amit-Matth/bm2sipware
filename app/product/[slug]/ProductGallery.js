'use client';
import {useState, useRef} from 'react';

const css = `
.pg{position:relative;display:flex;flex-direction:column;gap:14px}
.pg-stage{position:relative;aspect-ratio:1/1;border-radius:32px;overflow:hidden;cursor:zoom-in;
  background:radial-gradient(120% 90% at 30% 10%,#eceef2 0%,#cfd3da 60%,#b9bec8 100%);
  box-shadow:0 30px 60px -30px rgba(40,50,90,.45),inset 0 0 0 1px rgba(255,255,255,.6);
  perspective:1000px;touch-action:pan-y}
.pg-stage.z{cursor:zoom-out}
.pg-glow{position:absolute;inset:auto 10% 8% 10%;height:30%;border-radius:50%;
  background:radial-gradient(closest-side,rgba(106,92,255,.35),transparent);filter:blur(24px);pointer-events:none;
  animation:pgGlow 5s ease-in-out infinite}
@keyframes pgGlow{0%,100%{opacity:.6;transform:scaleX(.9)}50%{opacity:1;transform:scaleX(1.05)}}
.pg-ring{position:absolute;inset:14px;border-radius:22px;border:1px dashed rgba(255,255,255,.7);pointer-events:none}

.pg-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;user-select:none;
  transition:transform .35s cubic-bezier(.2,.8,.2,1);will-change:transform;animation:pgIn .55s cubic-bezier(.2,.8,.2,1)}
.pg-stage.f .pg-img{animation:pgIn .55s cubic-bezier(.2,.8,.2,1),pgFloat 6s 0.6s ease-in-out infinite}
@keyframes pgIn{from{opacity:0;transform:scale(1.06)}to{opacity:1}}
@keyframes pgFloat{0%,100%{translate:0 0}50%{translate:0 -6px}}

.pg-arrow{position:absolute;top:50%;width:46px;height:46px;margin-top:-23px;border-radius:50%;border:1px solid rgba(255,255,255,.7);
  background:rgba(255,255,255,.55);backdrop-filter:blur(10px);font-size:22px;font-weight:700;cursor:pointer;
  display:grid;place-items:center;color:#1b1f3b;transition:transform .25s,background .25s,opacity .25s;opacity:.85;z-index:3}
.pg-arrow:hover{background:#fff;transform:scale(1.12);opacity:1}
.pg-arrow.l{left:14px}.pg-arrow.r{right:14px}

.pg-count{position:absolute;top:16px;left:16px;z-index:3;font-size:.75rem;font-weight:800;letter-spacing:.08em;
  padding:6px 12px;border-radius:999px;background:rgba(20,22,40,.7);color:#fff;backdrop-filter:blur(8px)}
.pg-zoom{position:absolute;right:16px;bottom:16px;z-index:3;display:flex;align-items:center;gap:8px;
  padding:10px 16px;border-radius:999px;border:0;cursor:pointer;font-weight:800;font-size:.85rem;color:#fff;
  background:linear-gradient(135deg,#ff7a59,#6a5cff);box-shadow:0 10px 24px -10px rgba(106,92,255,.8);
  transition:transform .2s}
.pg-zoom:hover{transform:translateY(-2px) scale(1.04)}

.pg-thumbs{display:flex;gap:10px;overflow-x:auto;padding:4px 2px;scrollbar-width:none}
.pg-thumbs::-webkit-scrollbar{display:none}
.pg-th{flex:0 0 74px;height:74px;border-radius:16px;overflow:hidden;padding:0;cursor:pointer;border:2px solid transparent;
  opacity:.6;transition:all .3s;background:#cfd3da}
.pg-th img{width:100%;height:100%;object-fit:cover;display:block}
.pg-th:hover{opacity:1;transform:translateY(-3px)}
.pg-th.on{opacity:1;border-color:#6a5cff;box-shadow:0 8px 18px -8px rgba(106,92,255,.8)}
@media(max-width:640px){.pg-stage{border-radius:24px}.pg-arrow{width:38px;height:38px}.pg-th{flex-basis:60px;height:60px}}
@media(prefers-reduced-motion:reduce){.pg *{animation:none!important}}
`;

export default function ProductGallery({images = [], alt = ''}) {
  const list = images.filter(Boolean);
  const n = list.length;
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [o, setO] = useState({x: 50, y: 50, rx: 0, ry: 0});
  const touch = useRef(null);
  if (!n) return null;

  const go = d => { setZoom(false); setI(v => (v + d + n) % n); };

  function move(e) {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setO({x: px * 100, y: py * 100, rx: (0.5 - py) * 8, ry: (px - 0.5) * 8});
  }

  const imgStyle = zoom
    ? {transform: 'scale(2.2)', transformOrigin: `${o.x}% ${o.y}%`}
    : {transform: `rotateX(${o.rx}deg) rotateY(${o.ry}deg) scale(1.02)`};

  return (
    <div className="pg">
      <style dangerouslySetInnerHTML={{__html: css}}/>
      <div
        className={`pg-stage ${zoom ? 'z' : 'f'}`}
        onMouseMove={move}
        onMouseLeave={() => setO({x: 50, y: 50, rx: 0, ry: 0})}
        onClick={() => setZoom(z => !z)}
        onTouchStart={e => (touch.current = e.touches[0].clientX)}
        onTouchEnd={e => {
          if (touch.current == null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          touch.current = null;
        }}
      >
        <div className="pg-glow"/>
        <img key={i} className="pg-img" src={list[i]} alt={alt} draggable={false} style={imgStyle}/>
        <div className="pg-ring"/>
        {n > 1 && <span className="pg-count">{i + 1} / {n}</span>}
        {n > 1 && (
          <>
            <button type="button" className="pg-arrow l" aria-label="Previous" onClick={e => { e.stopPropagation(); go(-1); }}>‹</button>
            <button type="button" className="pg-arrow r" aria-label="Next" onClick={e => { e.stopPropagation(); go(1); }}>›</button>
          </>
        )}
        <button type="button" className="pg-zoom" onClick={e => { e.stopPropagation(); setZoom(z => !z); }}>
          {zoom ? 'Zoom Out' : 'Zoom In'}
        </button>
      </div>

      {n > 1 && (
        <div className="pg-thumbs">
          {list.map((src, k) => (
            <button type="button" key={k} className={`pg-th ${k === i ? 'on' : ''}`} onClick={() => { setZoom(false); setI(k); }}>
              <img src={src} alt=""/>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
