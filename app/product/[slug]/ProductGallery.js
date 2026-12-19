'use client';
import {useState, useRef, useEffect} from 'react';
import {createPortal} from 'react-dom';

const css = `
.pg{position:relative;display:flex;flex-direction:column;gap:14px}
.pg-stage{position:relative;aspect-ratio:1/1;border-radius:32px;overflow:hidden;
  background:radial-gradient(120% 90% at 30% 10%,#eceef2 0%,#cfd3da 60%,#b9bec8 100%);
  box-shadow:0 30px 60px -30px rgba(40,50,90,.45),inset 0 0 0 1px rgba(255,255,255,.6);
  perspective:1000px;touch-action:pan-y;user-select:none;cursor:pointer}
.pg-stage.z-active{cursor:zoom-out}
.pg-stage.z-mode{cursor:crosshair}
.pg-glow{position:absolute;inset:auto 10% 8% 10%;height:30%;border-radius:50%;
  background:radial-gradient(closest-side,rgba(106,92,255,.35),transparent);filter:blur(24px);pointer-events:none;
  animation:pgGlow 5s ease-in-out infinite}
@keyframes pgGlow{0%,100%{opacity:.6;transform:scaleX(.9)}50%{opacity:1;transform:scaleX(1.05)}}
.pg-ring{position:absolute;inset:14px;border-radius:22px;border:1px dashed rgba(255,255,255,.7);pointer-events:none}

.pg-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;user-select:none;
  transition:transform .35s cubic-bezier(.2,.8,.2,1);will-change:transform;animation:pgIn .55s cubic-bezier(.2,.8,.2,1)}
.pg-stage.f .pg-img{animation:pgIn .55s cubic-bezier(.2,.8,.2,1),pgFloat 6s 0.6s ease-in-out infinite}
@keyframes pgIn{from{opacity:0;transform:scale(1.04)}to{opacity:1}}
@keyframes pgFloat{0%,100%{translate:0 0}50%{translate:0 -5px}}

.pg-arrow{position:absolute;top:50%;width:46px;height:46px;margin-top:-23px;border-radius:50%;border:1.5px solid rgba(255,255,255,.8);
  background:rgba(18,22,40,.75);backdrop-filter:blur(10px);font-size:22px;font-weight:700;cursor:pointer;
  display:grid;place-items:center;color:#ffffff;transition:transform .25s,background .25s,opacity .25s,color .25s;
  box-shadow:0 8px 20px rgba(0,0,0,.3);opacity:.9;z-index:3}
.pg-arrow:hover{background:#ffffff;color:#0f172a;transform:scale(1.12);opacity:1;box-shadow:0 10px 24px rgba(255,255,255,.3)}
.pg-arrow.l{left:14px}.pg-arrow.r{right:14px}

.pg-count{position:absolute;top:16px;left:16px;z-index:3;font-size:.75rem;font-weight:800;letter-spacing:.08em;
  padding:6px 12px;border-radius:999px;background:rgba(18,22,40,.75);border:1px solid rgba(255,255,255,.3);color:#fff;backdrop-filter:blur(8px)}

/* Ultra-Cool Glassmorphic Zoom Toggle Button */
.pg-zoom-btn{position:absolute;right:16px;bottom:16px;z-index:3;display:flex;align-items:center;gap:10px;
  padding:8px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.4);cursor:pointer;font-weight:800;font-size:.82rem;
  color:#fff;background:rgba(18,22,40,.68);backdrop-filter:blur(12px) saturate(160%);
  transition:all .25s cubic-bezier(.2,.8,.2,1);box-shadow:0 8px 24px rgba(0,0,0,.28);user-select:none}
.pg-zoom-btn:hover{transform:translateY(-2px) scale(1.03);background:rgba(18,22,40,.88);border-color:rgba(255,255,255,.8);box-shadow:0 12px 30px rgba(0,0,0,.38)}
.pg-zoom-btn.active{background:linear-gradient(135deg,#3b82f6 0%,#6366f1 50%,#8b5cf6 100%);border-color:rgba(255,255,255,.9);box-shadow:0 12px 28px rgba(99,102,241,.55)}
.pg-zoom-switch{width:28px;height:16px;border-radius:99px;background:rgba(255,255,255,.2);position:relative;transition:background .25s ease;display:inline-block;flex-shrink:0}
.pg-zoom-switch::after{content:'';position:absolute;top:2px;left:2px;width:12px;height:12px;border-radius:50%;background:#fff;transition:transform .25s cubic-bezier(.2,.8,.2,1);box-shadow:0 2px 4px rgba(0,0,0,.2)}
.pg-zoom-btn.active .pg-zoom-switch{background:rgba(255,255,255,.4)}
.pg-zoom-btn.active .pg-zoom-switch::after{transform:translateX(12px);background:#fff}

.pg-thumbs{display:flex;gap:10px;overflow-x:auto;padding:4px 2px;scrollbar-width:none}
.pg-thumbs::-webkit-scrollbar{display:none}
.pg-th{flex:0 0 74px;height:74px;border-radius:16px;overflow:hidden;padding:0;cursor:pointer;border:2px solid transparent;
  opacity:.6;transition:all .3s;background:#cfd3da}
.pg-th img{width:100%;height:100%;object-fit:cover;display:block}
.pg-th:hover{opacity:1;transform:translateY(-3px)}
.pg-th.on{opacity:1;border-color:#6a5cff;box-shadow:0 8px 18px -8px rgba(106,92,255,.8)}

/* Fullscreen Modal Lightbox (rendered via Portal) */
.pg-modal{position:fixed;inset:0;z-index:999999;display:flex;align-items:center;justify-content:center;
  background:rgba(8,10,20,.94);backdrop-filter:blur(16px);animation:pgModalFade .25s ease-out;padding:24px;box-sizing:border-box}
@keyframes pgModalFade{from{opacity:0;transform:scale(.98)}to{opacity:1;transform:scale(1)}}
.pg-modal-close{position:absolute;top:20px;right:20px;z-index:1000001;width:44px;height:44px;border-radius:50%;
  border:1.5px solid rgba(255,255,255,.45);background:rgba(18,22,40,.85);color:#fff;font-size:20px;font-weight:700;
  display:grid;place-items:center;cursor:pointer;backdrop-filter:blur(12px);transition:all .22s cubic-bezier(.2,.8,.2,1);
  box-shadow:0 10px 28px rgba(0,0,0,.45)}
.pg-modal-close:hover{background:#ef4444;color:#fff;border-color:#fca5a5;transform:scale(1.12);box-shadow:0 12px 30px rgba(239,68,68,.45)}
.pg-modal-img{max-width:92vw;max-height:86vh;width:auto;height:auto;object-fit:contain;border-radius:16px;
  box-shadow:0 30px 90px rgba(0,0,0,.7);user-select:none}
.pg-modal-count{position:absolute;top:24px;left:24px;z-index:1000001;font-size:.85rem;font-weight:800;letter-spacing:.08em;
  padding:8px 18px;border-radius:999px;border:1.5px solid rgba(255,255,255,.35);background:rgba(18,22,40,.85);color:#fff;
  backdrop-filter:blur(12px);box-shadow:0 8px 24px rgba(0,0,0,.35)}
.pg-modal-arrow{position:absolute;top:50%;width:52px;height:52px;margin-top:-26px;border-radius:50%;
  border:1.5px solid rgba(255,255,255,.5);background:rgba(18,22,40,.85);color:#ffffff;font-size:28px;font-weight:700;
  display:grid;place-items:center;cursor:pointer;backdrop-filter:blur(12px);transition:all .22s cubic-bezier(.2,.8,.2,1);
  box-shadow:0 10px 28px rgba(0,0,0,.45);z-index:1000001}
.pg-modal-arrow:hover{background:#ffffff;color:#0f172a;border-color:#ffffff;transform:scale(1.12);box-shadow:0 12px 32px rgba(255,255,255,.3)}
.pg-modal-arrow.l{left:24px}.pg-modal-arrow.r{right:24px}

@media(max-width:640px){
  .pg-stage{border-radius:24px}
  .pg-arrow{width:38px;height:38px}
  .pg-th{flex-basis:60px;height:60px}
  .pg-modal-img{max-width:96vw;max-height:80vh;border-radius:12px}
  .pg-modal-arrow{width:42px;height:42px;margin-top:-21px;font-size:22px}
  .pg-modal-arrow.l{left:10px}.pg-modal-arrow.r{right:10px}
  .pg-modal-close{top:16px;right:16px;width:38px;height:38px;font-size:18px}
  .pg-modal-count{top:16px;left:16px;font-size:.78rem;padding:6px 12px}
}
@media(prefers-reduced-motion:reduce){.pg *{animation:none!important}}
`;

export default function ProductGallery({images = [], alt = ''}) {
  const list = images.filter(Boolean);
  const n = list.length;
  const [i, setI] = useState(0);
  const [zoomMode, setZoomMode] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [o, setO] = useState({x: 50, y: 50, rx: 0, ry: 0});
  const touch = useRef(null);
  const modalTouch = useRef(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!n) return null;

  const go = d => {
    setZoomed(false);
    setI(v => (v + d + n) % n);
  };

  function move(e) {
    if (!zoomMode && !zoomed) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setO({x: px * 100, y: py * 100, rx: (0.5 - py) * 8, ry: (px - 0.5) * 8});
  }

  const toggleZoomMode = (e) => {
    e.stopPropagation();
    if (zoomMode) {
      setZoomMode(false);
      setZoomed(false);
    } else {
      setZoomMode(true);
    }
  };

  const handleStageClick = () => {
    if (zoomMode) {
      setZoomed(z => !z);
    } else {
      setShowModal(true);
    }
  };

  // Close modal or navigate with keyboard & lock body scroll
  useEffect(() => {
    if (!showModal) return;
    const origOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setShowModal(false);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = origOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [showModal, n]);

  const imgStyle = zoomed
    ? {transform: 'scale(2.2)', transformOrigin: `${o.x}% ${o.y}%`}
    : {transform: `rotateX(${o.rx}deg) rotateY(${o.ry}deg) scale(1.02)`};

  const modalJSX = showModal ? (
    <div
      className="pg-modal"
      onTouchStart={e => (modalTouch.current = e.touches[0].clientX)}
      onTouchEnd={e => {
        if (modalTouch.current == null) return;
        const dx = e.changedTouches[0].clientX - modalTouch.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        modalTouch.current = null;
      }}
    >
      <button
        type="button"
        className="pg-modal-close"
        onClick={() => setShowModal(false)}
        aria-label="Close Preview"
      >
        ✕
      </button>
      {n > 1 && <span className="pg-modal-count">{i + 1} / {n}</span>}
      {n > 1 && (
        <>
          <button
            type="button"
            className="pg-modal-arrow l"
            aria-label="Previous image"
            onClick={e => { e.stopPropagation(); go(-1); }}
          >
            ‹
          </button>
          <button
            type="button"
            className="pg-modal-arrow r"
            aria-label="Next image"
            onClick={e => { e.stopPropagation(); go(1); }}
          >
            ›
          </button>
        </>
      )}
      <img
        className="pg-modal-img"
        src={list[i]}
        alt={alt}
        draggable={false}
      />
    </div>
  ) : null;

  return (
    <div className="pg">
      <style dangerouslySetInnerHTML={{__html: css}}/>
      <div
        className={`pg-stage ${zoomed ? 'z-active' : zoomMode ? 'z-mode' : 'f'}`}
        onMouseMove={move}
        onMouseLeave={() => setO({x: 50, y: 50, rx: 0, ry: 0})}
        onClick={handleStageClick}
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
        <button
          type="button"
          className={`pg-zoom-btn ${zoomMode ? 'active' : ''}`}
          onClick={toggleZoomMode}
          title={zoomMode ? 'Disable Zoom Mode' : 'Enable Zoom Mode'}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            {zoomMode ? <line x1="11" y1="8" x2="11" y2="14"/> : null}
            {zoomMode ? <line x1="8" y1="11" x2="14" y2="11"/> : null}
          </svg>
          <span>{zoomMode ? 'Zoom: ON' : 'Zoom: OFF'}</span>
          <span className="pg-zoom-switch"/>
        </button>
      </div>

      {n > 1 && (
        <div className="pg-thumbs">
          {list.map((src, k) => (
            <button type="button" key={k} className={`pg-th ${k === i ? 'on' : ''}`} onClick={() => { setZoomed(false); setI(k); }}>
              <img src={src} alt=""/>
            </button>
          ))}
        </div>
      )}

      {/* Render Lightbox Modal via Portal directly into document.body */}
      {mounted && modalJSX ? createPortal(modalJSX, document.body) : null}
    </div>
  );
}
