const css = `
.ckh{display:flex;align-items:center;justify-content:space-between;gap:24px;margin-bottom:28px;padding:24px 32px;border-radius:24px;color:#fff;background:linear-gradient(120deg,#151b26,#263f8f);box-shadow:0 18px 36px -22px rgba(36,60,143,.6)}
.ckh h1{margin:0 0 14px;font-size:clamp(1.8rem,4vw,2.6rem);line-height:1;letter-spacing:-.03em;color:#fff}
.ckh-steps{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0;padding:0;list-style:none;font-size:.8rem;font-weight:700}
.ckh-steps li{display:flex;align-items:center;gap:8px;color:rgba(255,255,255,.65)}
.ckh-steps li+li::before{content:"";width:22px;height:2px;background:rgba(255,255,255,.3)}
.ckh-steps span{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;border:2px solid currentColor;font-size:.7rem}
.ckh-steps .done span{background:#bfdbfe;border-color:#bfdbfe;color:#151b26}
.ckh-steps [aria-current]{color:#fff}
.ckh-steps [aria-current] span{background:#fff;border-color:#fff;color:#263f8f}
.ckh-timer{flex:none;display:flex;align-items:center;gap:14px;padding:10px 12px 10px 18px;border-radius:16px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2)}
.ckh-label{font-size:.8rem;font-weight:700;display:inline-flex;align-items:center;gap:6px}
.ckh-time{padding:8px 14px;border-radius:10px;background:#fff;color:#151b26;font-size:1.5rem;font-weight:800;line-height:1;font-variant-numeric:tabular-nums}
.ckh-timer.low{border-color:#fca5a5;background:rgba(220,38,38,.25)}
.ckh-timer.low .ckh-time{color:#b91c1c}
@media (max-width:700px){
  .ckh{flex-direction:column;align-items:stretch;gap:14px;padding:18px 16px;border-radius:18px}
  .ckh h1{margin-bottom:10px}
  .ckh-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:0;font-size:.68rem}
  .ckh-steps.is-buynow{grid-template-columns:repeat(2,1fr)}
  .ckh-steps li{position:relative;flex-direction:column;gap:5px;text-align:center}
  .ckh-steps li+li::before{position:absolute;top:10px;right:calc(50% + 17px);width:calc(100% - 34px)}
}
`;

export default function CheckoutHeader({ tm, ts, lowTime, isBuyNow = false }) {
  return (
    <div className="ckh">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div>
        <h1>Checkout</h1>
        <ol className={`ckh-steps ${isBuyNow ? 'is-buynow' : ''}`}>
          {isBuyNow ? (
            <>
              <li aria-current="step"><span>1</span>Details &amp; Payment</li>
              <li><span>2</span>Order Placed</li>
            </>
          ) : (
            <>
              <li className="done">
                <span>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                Cart
              </li>
              <li aria-current="step"><span>2</span>Details &amp; Payment</li>
              <li><span>3</span>Order Placed</li>
            </>
          )}
        </ol>
      </div>
      <div className={'ckh-timer' + (lowTime ? ' low' : '')}>
        <span className="ckh-label">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          Session expires in
        </span>
        <b className="ckh-time">{tm}:{ts}</b>
      </div>
    </div>
  );
}
