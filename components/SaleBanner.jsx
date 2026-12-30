import Link from 'next/link';

const pad = (n) => String(n).padStart(2, '0');

const css = `
.sb{position:relative;overflow:hidden;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 18px;padding:9px 16px;color:#fff;font-size:.8rem;font-weight:700;background:linear-gradient(100deg,#312e81,#7e22ce,#be185d,#312e81);background-size:300% 100%;animation:sb-flow 10s ease infinite;background-image:linear-gradient(100deg,#17212b,#1f5c48,#17212b)}
.sb::after{content:"";position:absolute;top:0;bottom:0;left:-30%;width:18%;transform:skewX(-20deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.3),transparent);animation:sb-shine 4.5s ease-in-out infinite;pointer-events:none}
.sb-offer b{color:#bfe3cc;font-size:.95rem}
.sb-sale{display:inline-flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px}
.sb-clock{display:inline-flex;align-items:center;gap:4px;white-space:nowrap}
.sb-box{min-width:34px;padding:3px 5px;border-radius:6px;background:#eef2ec;color:#17212b;text-align:center;line-height:1.1;font-variant-numeric:tabular-nums;box-shadow:0 2px 0 #8fbfa3}
.sb-box strong{display:block;font-size:.85rem}
.sb-box small{display:block;font-size:.55rem;font-weight:700}
.sb .sb-btn{position:relative;z-index:1;padding:5px 14px;border-radius:999px;background:#dbe5da;color:#17212b;text-decoration:none;transition:transform .2s,box-shadow .2s}
.sb .sb-btn:hover{transform:scale(1.06);box-shadow:0 0 14px #dbe5da}
.sb .sb-btn:focus-visible{outline:2px solid #fff;outline-offset:2px}
@keyframes sb-flow{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
@keyframes sb-shine{0%{left:-30%}60%,100%{left:130%}}
@media (prefers-reduced-motion:reduce){.sb,.sb::after{animation:none}}
.sb-short{display:none}
@media (max-width:600px){
  .sb{flex-direction:column;gap:6px;padding:8px 12px;font-size:.75rem;animation:none}
  .sb::after{display:none}
  .sb-full{display:none}
  .sb-short{display:inline}
  .sb-offer{text-align:center;width:100%}
  .sb-offer b{font-size:.8rem}
  .sb-sale{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 10px;width:100%}
  .sb-clock{display:inline-flex;align-items:center;gap:3px;white-space:nowrap}
  .sb-box{display:inline-flex;align-items:baseline;gap:2px;min-width:0;padding:2px 5px;background:rgba(255,255,255,0.15);border-radius:4px;box-shadow:none;color:#fff}
  .sb-box strong{display:inline;font-size:.75rem}
  .sb-box small{display:inline;font-size:.6rem;font-weight:600;opacity:0.9}
  .sb .sb-btn{padding:3px 10px;font-size:.75rem}
}
.sb{background-image:linear-gradient(100deg,#151b26,#263f8f,#151b26)}
.sb-offer b{color:#bfdbfe}
`;

export default function SaleBanner({ saleConfig, timeLeft }) {
  const units = timeLeft
    ? [
        ...(timeLeft.days > 0 ? [['days', timeLeft.days]] : []),
        ['hrs', timeLeft.hours],
        ['min', timeLeft.minutes],
        ['sec', timeLeft.seconds],
      ]
    : [];

  return (
    <div className="sb">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <span className="sb-offer">
        <span className="sb-full">⚡ Extra <b>₹50 OFF</b> on all Online / Prepaid Orders + <b>FREE</b> Pan-India Shipping!</span>
        <span className="sb-short">⚡ <b>₹50 OFF</b> prepaid + <b>FREE</b> shipping</span>
      </span>
      {timeLeft && (
        <span className="sb-sale">
          <span className="sb-full">🔥 {saleConfig.sale_title || 'New Year Sale'} ends in</span>
          <span className="sb-short">Ends in</span>
          <span className="sb-clock">
            {units.map(([label, value]) => (
              <span key={label} className="sb-box">
                <strong>{pad(value)}</strong>
                <small>{label}</small>
              </span>
            ))}
          </span>
          <Link href="/deals" className="sb-btn">View offers</Link>
        </span>
      )}
    </div>
  );
}
