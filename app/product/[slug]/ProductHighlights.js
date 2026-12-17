'use client';

const css = `
.phx{
  all:unset;
  display:block;
  position:relative;
  box-sizing:border-box;
  width:100%;
  max-width:100%;
  height:auto;
  min-height:0;
  aspect-ratio:auto;
  margin:20px 0 24px;
  padding:20px;
  border-radius:24px;
  border:1px solid var(--line,#e2e8f0);
  background:#fff;
  overflow:hidden;
  box-shadow:0 4px 20px rgba(0,0,0,.03);
  font-family:inherit;
}
.phx *,.phx *::before,.phx *::after{box-sizing:border-box}

.phx-head{display:flex;align-items:center;justify-content:flex-start;gap:10px;margin:0 0 16px;position:relative;width:100%}
.phx-head h3{margin:0;font-size:1rem;font-weight:800;color:var(--blue,#243c8f);line-height:1.2}
.phx-spark{width:28px;height:28px;border-radius:8px;display:grid;place-items:center;color:#fff;
  background:linear-gradient(135deg,#ff7a59,#6a5cff);flex:0 0 28px}

.phx-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;width:100%;position:relative;
  place-items:stretch;align-items:stretch;justify-content:stretch}

.phx-tile{position:relative;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;
  background:#f8fafc;border:1.5px solid #e2e8f0;font-weight:700;font-size:.84rem;color:#1e293b;
  min-width:0;width:100%;overflow:hidden;cursor:default;
  opacity:0;transform:translateY(12px);animation:phxIn .45s cubic-bezier(.2,.8,.2,1) forwards;
  animation-delay:calc(var(--i)*60ms);
  transition:border-color .2s,background .2s,transform .2s,box-shadow .2s}
@keyframes phxIn{to{opacity:1;transform:none}}
.phx-tile:hover{border-color:var(--blue,#243c8f);background:#fff;transform:translateY(-2px);
  box-shadow:0 6px 16px rgba(36,60,143,.12)}

.phx-ico{flex:0 0 32px;width:32px;height:32px;border-radius:10px;display:grid;place-items:center;color:#fff;
  background:linear-gradient(135deg,var(--a),var(--b));box-shadow:0 4px 10px -4px var(--a);
  transition:transform .35s cubic-bezier(.5,-.4,.5,1.5)}
.phx-tile:hover .phx-ico{transform:rotate(-10deg) scale(1.1)}
.phx-ico svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}

.phx-txt{min-width:0;flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.3}

@media(max-width:580px){.phx-grid{grid-template-columns:minmax(0,1fr)}.phx{padding:16px;border-radius:20px}}
@media(prefers-reduced-motion:reduce){.phx-tile{animation:none;opacity:1;transform:none}}
`;

const P = {
  spark: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z',
  drop: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',
  cup: 'M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V8zM16 10h2a2 2 0 0 1 0 4h-2',
  moon: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
  leaf: 'M5 19c0-8 5-14 15-14 0 10-6 15-14 15M5 19c3-5 6-7 10-9',
  crown: 'M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z',
  shield: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
};

const RULES = [
  [/gloss|shine|finish|silver|rim/i, 'spark', '#ff7a59', '#ffb347'],
  [/fade|print|ink|wash|engrav/i, 'drop', '#6a5cff', '#3aa0ff'],
  [/ceramic|mug|cup|bottle|steel|enamel|alumin/i, 'cup', '#ff6b9a', '#ff9a6b'],
  [/black|white|dark|matte|color|colour/i, 'moon', '#1e2a78', '#6a5cff'],
  [/oeko|eco|safe|certif|food|bpa/i, 'leaf', '#14b87a', '#2ee6a6'],
  [/premium|quality|luxury|best/i, 'crown', '#f5a623', '#ff7a59'],
  [/microwave|dishwasher|heat|durable|strong|leak/i, 'bolt', '#6a5cff', '#ff7a59'],
];

function pick(text) {
  for (const [re, icon, a, b] of RULES) if (re.test(text)) return {icon, a, b};
  return {icon: 'shield', a: '#6a5cff', b: '#3aa0ff'};
}

export default function ProductHighlights({items = [], title = 'Product Highlights'}) {
  const list = items.filter(Boolean).filter(s => String(s).trim().toLowerCase() !== 'durable');
  if (!list.length) return null;

  return (
    <div className="phx">
      <style dangerouslySetInnerHTML={{__html: css}}/>
      <div className="phx-head">
        <span className="phx-spark">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d={P.spark}/>
          </svg>
        </span>
        <h3>{title}</h3>
      </div>
      <div className="phx-grid">
        {list.map((t, i) => {
          const {icon, a, b} = pick(String(t));
          return (
            <div className="phx-tile" key={i} style={{'--i': i, '--a': a, '--b': b}} title={String(t)}>
              <span className="phx-ico">
                <svg viewBox="0 0 24 24"><path d={P[icon]}/></svg>
              </span>
              <span className="phx-txt">{t}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
