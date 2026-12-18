import ProductArt from '../components/ProductArt.jsx'
import PriceBreakdown from '../components/PriceBreakdown.jsx'
import { useStore } from '../store/StoreContext.jsx'
import { FREE_DELIVERY_ABOVE, MAX_QTY } from '../lib/pricing.js'
import { rupee } from '../lib/money.js'

export default function Bag() {
  const { state, dispatch, lines, totals } = useStore()
  const t = totals

  if (lines.length === 0) {
    return (
      <div className="page" id="page" tabIndex={-1}>
        <h1 className="title">Your bag</h1>
        <div className="empty">
          <svg viewBox="0 0 120 90" aria-hidden="true"><path d="M30 30 H90 L96 80 H24 Z" fill="#c6ff3d" stroke="#f6f4ff" strokeWidth="3" strokeLinejoin="round" /><path d="M44 30 V22 Q44 10 60 10 Q76 10 76 22 V30" fill="none" stroke="#f6f4ff" strokeWidth="3" /><circle cx="50" cy="52" r="3" fill="#f6f4ff" /><circle cx="70" cy="52" r="3" fill="#f6f4ff" /></svg>
          <h2>Floating in zero gravity</h2>
          <p className="sub">Your bag is empty. Go grab some orbital junk.</p>
          <a className="btn" href="#/">Back to shopping</a>
        </div>
      </div>
    )
  }

  const progress = Math.min(100, Math.round((t.subtotal / (FREE_DELIVERY_ABOVE + 1)) * 100))
  const status = t.couponStatus
  const couponBroken = state.couponCode && status && !status.ok

  return (
    <div className="page with-bar" id="page" tabIndex={-1}>
      <a className="back" href="#/">← Keep shopping</a>
      <h1 className="title">Your bag <span className="mono" style={{ fontSize: '.4em' }}>({t.count})</span></h1>
      <div className="split">
        <section className="panel" aria-label="Items in your bag">
          <h2 className="sr-only">Items in your bag</h2>
          {lines.map((l) => {
            const p = l.product
            return (
              <div className="line" key={l.key}>
                <div className="line__img"><ProductArt product={p} /></div>
                <div className="line__main">
                  <div><div className="brand">{p.brand}</div><h3 className="pname">{p.name}</h3></div>
                  <div className="line__bar">
                    <label className="sr-only" htmlFor={`v-${l.key}`}>{p.variants.label} for {p.name}</label>
                    <select id={`v-${l.key}`} className="vsel" value={l.variant} onChange={(e) => dispatch({ type: 'changeVariant', key: l.key, variant: e.target.value })}>
                      {p.variants.options.map((o) => (<option key={o} value={o}>{p.variants.label}: {o}</option>))}
                    </select>
                    <span className="price">{rupee(p.price)}</span><span className="mrp">{rupee(p.mrp)}</span>
                  </div>
                  <div className="line__bar">
                    <div className="step" role="group" aria-label={`Quantity of ${p.name}`}>
                      <button type="button" aria-label="Decrease quantity" disabled={l.qty <= 1} onClick={() => dispatch({ type: 'setQty', key: l.key, qty: l.qty - 1 })}>−</button>
                      <output aria-live="polite">{l.qty}</output>
                      <button type="button" aria-label="Increase quantity" disabled={l.qty >= MAX_QTY} onClick={() => dispatch({ type: 'setQty', key: l.key, qty: l.qty + 1 })}>+</button>
                    </div>
                    <button type="button" className="linkbtn" onClick={() => dispatch({ type: 'remove', key: l.key })}>Remove<span className="sr-only"> {p.name}</span></button>
                    <button type="button" className="linkbtn" onClick={() => dispatch({ type: 'saveForLater', key: l.key })}>Move to wishlist</button>
                    <span className="line__total" aria-label={`Line total ${rupee(p.price * l.qty)}`}>{rupee(p.price * l.qty)}</span>
                  </div>
                  {l.qty >= MAX_QTY && <p className="hint">Maximum {MAX_QTY} per item.</p>}
                </div>
              </div>
            )
          })}
        </section>

        <aside className="aside panel" aria-label="Price details">
          <h2>Price details</h2>
          {t.freeDeliveryGap > 0 ? (
            <div style={{ marginBottom: 14 }}>
              <p><b>Add {rupee(t.freeDeliveryGap)} more for free delivery</b></p>
              <div className="meter" aria-hidden="true"><i style={{ width: `${progress}%` }} /></div>
            </div>
          ) : (<p style={{ marginBottom: 14 }}><b>✓ You unlocked free delivery</b></p>)}

          <div className="couponrow">
            {state.couponCode && !couponBroken ? (
              <>
                <span><b className="mono">{state.couponCode}</b> applied · saves {rupee(t.couponDiscount)}</span>
                <span><a href="#/coupons">Change</a> · <button type="button" className="linkbtn" onClick={() => dispatch({ type: 'removeCoupon' })}>Remove<span className="sr-only"> coupon</span></button></span>
              </>
            ) : (<><span>Have a coupon?</span><a className="btn btn--sm btn--ghost" href="#/coupons">View coupons</a></>)}
          </div>
          {couponBroken && (
            <div className="warn" role="alert">
              {state.couponCode} no longer applies: {status.reason}. <button type="button" className="linkbtn" onClick={() => dispatch({ type: 'removeCoupon' })}>Remove it</button>
            </div>
          )}

          <PriceBreakdown totals={t} couponCode={state.couponCode} />
          {t.savings > 0 && <p className="save">You're saving {rupee(t.savings)} on this order</p>}
          <a className="btn btn--block desk" style={{ marginTop: 16 }} href="#/checkout">Checkout · {rupee(t.payable)}</a>
        </aside>
      </div>

      <div className="bar">
        <div className="bar__amt"><small>Amount payable</small><b>{rupee(t.payable)}</b></div>
        <a className="btn" href="#/checkout">Checkout</a>
      </div>
    </div>
  )
}
