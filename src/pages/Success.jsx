import { useState } from 'react'
import { useStore } from '../store/StoreContext.jsx'
import { formatDateTime, formatWeekday, rupee } from '../lib/money.js'
import { navigate } from '../router.js'

const BITS = Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2
  const d = 80 + (i % 3) * 22
  return { x: Math.round(Math.cos(a) * d), y: Math.round(Math.sin(a) * d), r: (i * 47) % 360, c: ['#c6ff3d', '#ff5a1f', '#6c4cff', '#ff8fd1'][i % 4] }
})

export default function Success() {
  const { state, dispatch } = useStore()
  const o = state.order
  const [shared, setShared] = useState('')
  if (!o) return null
  const share = async () => {
    const text = [`ORBITSCRAP order ${o.id}`, `Paid ${rupee(o.amount)} by ${o.method}`, `Placed ${formatDateTime(new Date(o.placedAt))}`, `Delivery ${formatWeekday(new Date(o.eta))}${o.slot ? `, ${o.slot}` : ""}`, ...o.items.map((i) => `${i.name} (${i.variant}) x ${i.qty}: ${rupee(i.price * i.qty)}`)].join("\n")
    try {
      if (navigator.share) { await navigator.share({ title: `Order ${o.id}`, text }); setShared("Shared") }
      else { await navigator.clipboard.writeText(text); setShared("Receipt copied") }
    } catch { setShared("") }
    setTimeout(() => setShared(""), 2000)
  }
  const done = () => { dispatch({ type: 'finishOrder' }); navigate('/') }
  return (
    <div className="page" id="page" tabIndex={-1}>
      <div className="success">
        <div className="burst" aria-hidden="true">
          <svg viewBox="0 0 150 150">
            <circle className="pop" cx="75" cy="75" r="62" fill="#c6ff3d" stroke="#111" strokeWidth="5" />
            <circle className="ring" cx="75" cy="75" r="54" fill="none" stroke="#111" strokeWidth="4" strokeLinecap="round" transform="rotate(-90 75 75)" />
            <path className="tick" d="M48 78 L68 98 L104 56" fill="none" stroke="#111" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {BITS.map((b, i) => (<span key={i} className="bit" style={{ '--x': `${b.x}px`, '--y': `${b.y}px`, '--r': `${b.r}deg`, background: b.c }} />))}
        </div>
        <h1 className="title">Order placed!</h1>
        <p className="sub" role="status">Your haul is locked in. We'll start packing it right away.</p>

        <section className="panel receipt" aria-label="Order receipt">
          <p className="hint">Amount paid</p>
          <p className="big">{rupee(o.amount)}</p>
          <dl className="kv" style={{ marginTop: 12 }}>
            <div><dt>Order ID</dt><dd>{o.id}</dd></div>
            <div><dt>Payment method</dt><dd>{o.method}</dd></div>
            <div><dt>Placed on</dt><dd>{formatDateTime(new Date(o.placedAt))}</dd></div>
            <div><dt>Estimated delivery</dt><dd>{formatWeekday(new Date(o.eta))}{o.slot ? ` · ${o.slot}` : ""}</dd></div>
            <div><dt>Delivering to</dt><dd>{o.address.name}, {o.address.city} {o.address.pincode}</dd></div>
          </dl>
          <h2 style={{ fontSize: 16, margin: '16px 0 8px', textTransform: 'uppercase' }}>Items</h2>
          <ul className="itemlist">
            {o.items.map((i) => (<li key={`${i.productId}|${i.variant}`}><span>{i.name} <span className="hint">({i.variant}) × {i.qty}</span></span><b className="mono">{rupee(i.price * i.qty)}</b></li>))}
          </ul>
        </section>

        <div className="line__bar no-print" style={{ justifyContent: 'center', marginTop: 14 }}>
          <button type="button" className="btn" onClick={done}>Continue shopping</button>
          <button type="button" className="btn btn--ghost" onClick={() => window.print()}>Save receipt</button>
          <button type="button" className="btn btn--ghost" onClick={share}>{shared || "Share receipt"}</button>
        </div>
      </div>
    </div>
  )
}

