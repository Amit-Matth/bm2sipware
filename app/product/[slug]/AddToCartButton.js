'use client';
import {useState, useRef} from 'react';

const css = `
.atc{position:relative;display:flex;align-items:center;justify-content:center;gap:10px;overflow:hidden;
  border:0;cursor:pointer;color:#fff;font-weight:800;border-radius:14px;
  background:linear-gradient(135deg,#243c8f,#3b5bdb);background-size:200% 200%;
  transition:transform .2s,box-shadow .3s,background-position .6s,border-radius .3s}
.atc:hover{background-position:100% 50%;box-shadow:0 12px 28px -10px rgba(36,60,143,.7);transform:translateY(-2px)}
.atc:active{transform:scale(.96)}
.atc .ico{display:inline-flex;transition:transform .5s cubic-bezier(.5,-.4,.5,1.4)}
.atc.fly .ico{animation:atcFly .7s cubic-bezier(.5,-.3,.6,1) forwards}
@keyframes atcFly{0%{transform:translate(0,0) rotate(0)}40%{transform:translate(-6px,4px) rotate(-12deg)}
  100%{transform:translate(120px,-30px) rotate(20deg) scale(.3);opacity:0}}
.atc .lbl{transition:opacity .25s,transform .25s}
.atc.fly .lbl{opacity:0;transform:translateY(10px)}
.atc.in{background:transparent;color:#ff4d6d;border:2px solid #ff4d6d}
.atc.in:hover{background:#ff4d6d;color:#fff;box-shadow:0 12px 28px -10px rgba(255,77,109,.7)}
.atc.rem{animation:atcRem .35s ease-out}
@keyframes atcRem{0%{transform:scale(1)}40%{transform:scale(0.92) rotate(-2deg)}70%{transform:scale(1.05) rotate(1deg)}100%{transform:scale(1)}}
.atc.rem .ico{animation:atcRemIco .35s ease-out}
@keyframes atcRemIco{0%{transform:scale(1)}40%{transform:scale(0.6) rotate(-15deg)}100%{transform:scale(1)}}
.atc .tick{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none}
.atc .tick svg{width:30px;height:30px;stroke:#fff;stroke-width:3;fill:none;stroke-linecap:round;stroke-linejoin:round;
  stroke-dasharray:30;stroke-dashoffset:30}
.atc.pop .tick svg{animation:atcTick .5s .45s ease forwards}
@keyframes atcTick{to{stroke-dashoffset:0}}
.atc.pop{animation:atcPulse .7s ease}
@keyframes atcPulse{0%{transform:scale(1)}40%{transform:scale(1.07)}100%{transform:scale(1)}}
.atc .ring{position:absolute;left:50%;top:50%;width:10px;height:10px;margin:-5px;border-radius:50%;
  border:3px solid #fff;opacity:0}
.atc.pop .ring{animation:atcRing .7s .35s ease-out}
@keyframes atcRing{0%{opacity:.9;transform:scale(1)}100%{opacity:0;transform:scale(14)}}
.atc-p{position:absolute;left:50%;top:50%;width:7px;height:7px;border-radius:50%;pointer-events:none;
  animation:atcBurst .75s ease-out forwards}
@keyframes atcBurst{from{transform:translate(0,0) scale(1);opacity:1}
  to{transform:translate(var(--x),var(--y)) scale(.2);opacity:0}}
`;

const COLORS = ['#ffb347', '#ff7a59', '#fff', '#6a5cff', '#2ee6a6'];

export default function AddToCartButton({inCart, onAdd, onRemove, style}) {
  const [phase, setPhase] = useState('idle'); // idle | fly | pop | rem
  const [bits, setBits] = useState([]);
  const busy = useRef(false);

  function burst() {
    const arr = Array.from({length: 14}, (_, i) => {
      const a = (i / 14) * Math.PI * 2;
      const d = 50 + Math.random() * 40;
      return {id: i + Math.random(), x: Math.cos(a) * d, y: Math.sin(a) * d, c: COLORS[i % COLORS.length]};
    });
    setBits(arr);
    setTimeout(() => setBits([]), 800);
  }

  function click() {
    if (busy.current) return;
    if (inCart) {
      busy.current = true;
      setPhase('rem');
      setTimeout(() => {
        onRemove && onRemove();
      }, 120);
      setTimeout(() => {
        setPhase('idle');
        busy.current = false;
      }, 380);
      return;
    }
    busy.current = true;
    setPhase('fly');
    setTimeout(() => { setPhase('pop'); burst(); onAdd && onAdd(); }, 450);
    setTimeout(() => { setPhase('idle'); busy.current = false; }, 1400);
  }

  const showTick = phase === 'pop';
  return (
    <>
      <style dangerouslySetInnerHTML={{__html: css}}/>
      <button
        type="button"
        onClick={click}
        className={`atc ${inCart && phase === 'idle' ? 'in' : ''} ${phase === 'fly' ? 'fly' : ''} ${phase === 'pop' ? 'pop' : ''} ${phase === 'rem' ? 'rem' : ''}`}
        style={style}
      >
        <span className="ico">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/>
            <path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 7H6"/>
          </svg>
        </span>
        <span className="lbl">{inCart ? 'Remove from cart' : 'Add to cart'}</span>
        <span className="ring"/>
        {showTick && <span className="tick"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>}
        {bits.map(b => (
          <i key={b.id} className="atc-p" style={{background: b.c, '--x': b.x + 'px', '--y': b.y + 'px'}}/>
        ))}
      </button>
    </>
  );
}
