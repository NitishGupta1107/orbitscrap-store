import { useMemo, useState } from 'react'
import { coupons, useStore } from '../store/StoreContext.jsx'
import { evaluateCoupon } from '../lib/pricing.js'
import { formatDate, rupee } from '../lib/money.js'
import { navigate } from '../router.js'

function CouponCard({ c, result, best, applied, onApply, onRemove }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(c.code); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { /* clipboard blocked */ }
  }
  return (
    <article className={`coupon ${result.ok ? '' : 'is-off'}`}>
      <div className="coupon__top">
        <span className="coupon__code">{c.code}</span>
        {best && <span className="tag">BEST OFFER</span>}
      </div>
      <h3>{c.title}</h3>
      <p>{c.description}</p>
      <p className="hint">Minimum order {rupee(c.minOrder)} · Expires {formatDate(new Date(`${c.expires}T00:00:00`))}</p>
      {!result.ok && <p className="coupon__why">{result.reason}</p>}
      {result.ok && <p className="off">You save {rupee(result.discount)} on this bag</p>}
      <details><summary>Terms</summary><p className="hint" style={{ marginTop: 6 }}>{c.terms}</p></details>
      <div className="line__bar">
        {result.ok && (applied
          ? <button type="button" className="btn btn--ghost" onClick={onRemove}>Applied · Remove</button>
          : <button type="button" className="btn" onClick={onApply}>Apply</button>)}
        <button type="button" className="btn btn--ghost btn--sm" onClick={copy}>{copied ? 'Copied ✓' : 'Copy code'}</button>
      </div>
    </article>
  )
}

export default function Coupons() {
  const { state, dispatch, totals, tryApplyCoupon } = useStore()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  const rated = useMemo(() => coupons.map((c) => ({ c, r: evaluateCoupon(c, totals.subtotal) })), [totals.subtotal])
  const available = rated.filter((x) => x.r.ok).sort((a, b) => b.r.discount - a.r.discount)
  const unavailable = rated.filter((x) => !x.r.ok)
  const bestCode = available.length && available[0].r.discount > 0 ? available[0].c.code : null

  const apply = (value) => {
    const res = tryApplyCoupon(value)
    if (!res.ok) { setError(res.message); return }
    navigate('/bag')
  }

  return (
    <div className="page" id="page" tabIndex={-1}>
      <a className="back" href="#/bag">← Back to bag</a>
      <h1 className="title">Coupons</h1>
      <p className="sub">Bag value after discounts: <b className="mono">{rupee(totals.subtotal)}</b>. One coupon at a time.</p>

      <form className="panel" style={{ marginTop: 18 }} onSubmit={(e) => { e.preventDefault(); apply(code) }} noValidate>
        <div className="field">
          <label htmlFor="code">Have a code?</label>
          <div className="line__bar" style={{ flexWrap: 'nowrap' }}>
            <input id="code" className="input mono" value={code} autoComplete="off" autoCapitalize="characters" placeholder="ENTER CODE" aria-invalid={!!error} aria-describedby={error ? 'code-err' : undefined} onChange={(e) => { setCode(e.target.value.toUpperCase()); setError('') }} />
            <button type="submit" className="btn">Apply</button>
          </div>
          {error && <p id="code-err" className="err" role="alert">{error}</p>}
        </div>
      </form>

      <h2 className="sectionhead">Available ({available.length})</h2>
      {available.length === 0 && <p className="hint">Nothing unlocked yet. Add more to your bag to unlock offers.</p>}
      <div className="couponlist">
        {available.map(({ c, r }) => (<CouponCard key={c.code} c={c} result={r} best={c.code === bestCode} applied={state.couponCode === c.code} onApply={() => apply(c.code)} onRemove={() => dispatch({ type: 'removeCoupon' })} />))}
      </div>

      <h2 className="sectionhead">Unavailable ({unavailable.length})</h2>
      <div className="couponlist">
        {unavailable.map(({ c, r }) => (<CouponCard key={c.code} c={c} result={r} />))}
      </div>
    </div>
  )
}
