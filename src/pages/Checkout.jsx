import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store/StoreContext.jsx'
import AddressSection from '../components/AddressSection.jsx'
import PriceBreakdown from '../components/PriceBreakdown.jsx'
import ProductArt from '../components/ProductArt.jsx'
import banks from '../data/banks.json'
import { COD_LIMIT } from '../lib/pricing.js'
import { rupee } from '../lib/money.js'
import { detectCardBrand, formatCardNumber, formatExpiry, isFailingUpi, onlyDigits, validatePayment } from '../lib/payment.js'
import { navigate } from '../router.js'

const UPI_APPS = ['Google Pay', 'PhonePe', 'Paytm']
const METHODS = [['upi', 'UPI'], ['card', 'Credit / debit card'], ['netbanking', 'Net banking'], ['cod', 'Cash on delivery']]

function Field({ id, label, error, shown, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {shown && error && <span id={`${id}-e`} className="err">{error}</span>}
    </div>
  )
}

export default function Checkout() {
  const { state, dispatch, lines, totals } = useStore()
  const t = totals
  const codAllowed = t.payable < COD_LIMIT
  const [method, setMethod] = useState(state.lastMethod === 'cod' && !codAllowed ? 'upi' : state.lastMethod)
  const [upi, setUpi] = useState({ app: '', id: '' })
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' })
  const [bank, setBank] = useState('')
  const [touched, setTouched] = useState({})
  const [status, setStatus] = useState('idle') // idle | processing | failed
  const busy = useRef(false)
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => { if (method === 'cod' && !codAllowed) setMethod('upi') }, [method, codAllowed])

  const touch = (k) => setTouched((s) => ({ ...s, [k]: true }))
  const { valid, errors } = validatePayment(method, { upi, card, bank })
  const address = state.addresses.find((a) => a.id === state.addressId)
  const canPay = valid && !!address && status !== 'processing'
  const brand = detectCardBrand(card.number)
  const why = !address ? 'Add a delivery address to continue' : !valid ? 'Complete your payment details to continue' : ''

  const label = () => {
    if (method === 'upi') return `UPI · ${upi.id.trim() || upi.app}`
    if (method === 'card') return `${brand} card`
    if (method === 'netbanking') return `Net banking · ${bank}`
    return 'Cash on delivery'
  }

  const pay = (e) => {
    e && e.preventDefault()
    if (!canPay || busy.current) return
    busy.current = true
    setStatus('processing')
    timer.current = setTimeout(() => {
      if (method === 'upi' && isFailingUpi(upi.id)) {
        busy.current = false
        setStatus('failed')
        return
      }
      const now = new Date()
      const eta = new Date(now); eta.setDate(eta.getDate() + 4)
      const order = {
        id: `OS${now.getTime().toString(36).toUpperCase()}`,
        placedAt: now.toISOString(),
        eta: eta.toISOString(),
        method: label(),
        amount: t.payable,
        totals: { ...t, couponStatus: null },
        couponCode: state.couponCode,
        address,
        items: lines.map((l) => ({ name: l.product.name, brand: l.product.brand, variant: l.variant, qty: l.qty, price: l.product.price, productId: l.productId })),
      }
      dispatch({ type: 'placeOrder', order, method })
      navigate('/success')
    }, 2200)
  }

  const payLabel = `Pay ${rupee(t.payable)}`
  const payButton = (className = '') => (
    <button type="submit" form="pay-form" className={`btn ${className}`} disabled={!canPay} aria-busy={status === 'processing'}>{payLabel}</button>
  )

  return (
    <div className="page with-bar" id="page" tabIndex={-1}>
      <a className="back" href="#/bag">← Back to bag</a>
      <h1 className="title">Checkout</h1>
      <p className="secure"><span aria-hidden="true">🔒</span> Demo checkout. Payments are simulated and nothing you type is stored or sent.</p>

      <div className="split">
        <div className="stack">
          <AddressSection />

          <form id="pay-form" onSubmit={pay} noValidate>
          <section className="panel" aria-labelledby="pay-h">
            <h2 id="pay-h">2 · Payment method</h2>

            {status === 'failed' && (
              <div className="alert" role="alert" style={{ marginBottom: 12 }}>
                <b>Payment failed</b>
                <span>Your bank did not approve this UPI request. Nothing was charged. Change the UPI ID, pick another method, or retry.</span>
                <div><button type="button" className="btn btn--sm" onClick={pay}>Retry payment</button></div>
              </div>
            )}

            <div role="radiogroup" aria-label="Payment method">
              {METHODS.map(([id, name]) => {
                const off = id === 'cod' && !codAllowed
                const open = method === id
                return (
                  <div key={id} className={`method ${off ? 'method--off' : ''}`} data-open={open}>
                    <button type="button" role="radio" aria-checked={open} aria-disabled={off} className="method__head"
                      onClick={() => { if (!off) { setMethod(id); setStatus('idle') } }}>
                      <span className="method__dot" aria-hidden="true" />
                      <span>{name}</span>
                      {off && <span className="hint" style={{ marginLeft: 'auto' }}>Only for orders under {rupee(COD_LIMIT)}</span>}
                    </button>

                    {open && id === 'upi' && (
                      <div className="method__body">
                        <fieldset>
                          <legend className="legend" style={{ marginBottom: 8 }}>Pay with an app</legend>
                          <div className="tiles">
                            {UPI_APPS.map((a) => (
                              <label key={a} className="opt"><input type="radio" name="upi-app" checked={upi.app === a} onChange={() => setUpi({ ...upi, app: a })} /><span style={{ width: '100%' }}>{a}</span></label>
                            ))}
                          </div>
                        </fieldset>
                        <Field id="upi-id" label="Or enter UPI ID" error={errors.id} shown={touched.upiId}>
                          <input id="upi-id" className="input" value={upi.id} placeholder="name@okbank" autoComplete="off" autoCapitalize="none" spellCheck={false}
                            aria-invalid={!!(touched.upiId && errors.id)} aria-describedby={touched.upiId && errors.id ? 'upi-id-e' : 'upi-hint'}
                            onChange={(e) => setUpi({ ...upi, id: e.target.value })} onBlur={() => touch('upiId')} />
                          <span id="upi-hint" className="hint">Demo: use fail@upi to see a failed payment.</span>
                        </Field>
                      </div>
                    )}

                    {open && id === 'card' && (
                      <div className="method__body">
                        <p className="hint">Demo only. Try 4111 1111 1111 1111, any future expiry and any 3-digit CVV.</p>
                        <Field id="cc-number" label="Card number" error={errors.number} shown={touched.number}>
                          <div className="relative">
                            <input id="cc-number" className="input mono" inputMode="numeric" autoComplete="off" placeholder="0000 0000 0000 0000" value={card.number}
                              aria-invalid={!!(touched.number && errors.number)} aria-describedby={touched.number && errors.number ? 'cc-number-e' : undefined}
                              onChange={(e) => setCard({ ...card, number: formatCardNumber(e.target.value) })} onBlur={() => touch('number')} />
                            {brand && <span className="brandtag">{brand.toUpperCase()}</span>}
                          </div>
                        </Field>
                        <div className="grid2">
                          <Field id="cc-exp" label="Expiry (MM/YY)" error={errors.expiry} shown={touched.expiry}>
                            <input id="cc-exp" className="input mono" inputMode="numeric" autoComplete="off" placeholder="MM/YY" value={card.expiry} aria-invalid={!!(touched.expiry && errors.expiry)}
                              aria-describedby={touched.expiry && errors.expiry ? 'cc-exp-e' : undefined}
                              onChange={(e) => setCard({ ...card, expiry: formatExpiry(e.target.value) })} onBlur={() => touch('expiry')} />
                          </Field>
                          <Field id="cc-cvv" label="CVV" error={errors.cvv} shown={touched.cvv}>
                            <input id="cc-cvv" className="input mono" inputMode="numeric" type="password" autoComplete="off" maxLength={3} placeholder="•••" value={card.cvv} aria-invalid={!!(touched.cvv && errors.cvv)}
                              aria-describedby={touched.cvv && errors.cvv ? 'cc-cvv-e' : undefined}
                              onChange={(e) => setCard({ ...card, cvv: onlyDigits(e.target.value).slice(0, 3) })} onBlur={() => touch('cvv')} />
                          </Field>
                        </div>
                        <Field id="cc-name" label="Name on card" error={errors.name} shown={touched.name}>
                          <input id="cc-name" className="input" autoComplete="off" value={card.name} aria-invalid={!!(touched.name && errors.name)}
                            aria-describedby={touched.name && errors.name ? 'cc-name-e' : undefined}
                            onChange={(e) => setCard({ ...card, name: e.target.value })} onBlur={() => touch('name')} />
                        </Field>
                      </div>
                    )}

                    {open && id === 'netbanking' && (
                      <div className="method__body">
                        <fieldset>
                          <legend className="legend" style={{ marginBottom: 8 }}>Popular banks</legend>
                          <div className="bankgrid">
                            {banks.popular.map((b) => (<label key={b} className="opt"><input type="radio" name="bank" checked={bank === b} onChange={() => setBank(b)} /><span style={{ width: '100%', textAlign: 'center' }}>{b}</span></label>))}
                          </div>
                        </fieldset>
                        <Field id="bank-all" label="Or choose another bank" error={errors.bank} shown={false}>
                          <select id="bank-all" className="select" value={bank} onChange={(e) => setBank(e.target.value)}>
                            <option value="">Select your bank</option>
                            {banks.all.map((b) => (<option key={b} value={b}>{b}</option>))}
                          </select>
                        </Field>
                      </div>
                    )}

                    {open && id === 'cod' && (
                      <div className="method__body">
                        <p>Pay {rupee(t.payable)} in cash when your order arrives. Keep the exact amount handy.</p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
          </form>
        </div>

        <aside className="aside panel" aria-label="Order summary">
          <h2>Order summary</h2>
          <div className="minis">{lines.map((l) => (<div key={l.key} title={`${l.product.name} × ${l.qty}`}><ProductArt product={l.product} /></div>))}</div>
          <p className="hint" style={{ marginBottom: 10 }}>{t.count} {t.count === 1 ? 'item' : 'items'} · <a href="#/bag">Edit bag</a></p>
          <PriceBreakdown totals={t} couponCode={state.couponCode} />
          {t.savings > 0 && <p className="save">You're saving {rupee(t.savings)}</p>}
          <div className="desk" style={{ marginTop: 16 }}>
            {payButton('btn--block')}
            {why && <p className="hint" style={{ marginTop: 8 }}>{why}</p>}
          </div>
        </aside>
      </div>

      <div className="bar" role="region" aria-label="Amount payable">
        <div className="bar__amt"><small>{why || 'Amount payable'}</small><b>{rupee(t.payable)}</b></div>
        {payButton()}
      </div>

      {status === 'processing' && (
        <div className="overlay" role="alertdialog" aria-modal="true" aria-label="Processing payment">
          <div className="overlay__box"><div className="spin" aria-hidden="true" /><p>Processing your payment…</p><p className="hint" style={{ color: '#d8d3c4' }}>Please don't close or refresh this page.</p></div>
        </div>
      )}
    </div>
  )
}
