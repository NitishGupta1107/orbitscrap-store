import { useState } from 'react'
import { useStore } from '../store/StoreContext.jsx'
import { validateAddress } from '../lib/payment.js'

const EMPTY = { name: '', phone: '', line: '', city: '', state: '', pincode: '' }
const FIELDS = [
  ['name', 'Full name', 'name', 'wide'],
  ['phone', 'Mobile number', 'tel', ''],
  ['pincode', 'Pincode', 'postal-code', ''],
  ['line', 'Street address', 'street-address', 'wide'],
  ['city', 'City', 'address-level2', ''],
  ['state', 'State', 'address-level1', ''],
]

export default function AddressSection() {
  const { state, dispatch } = useStore()
  const [open, setOpen] = useState(false)
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [touched, setTouched] = useState({})
  const selected = state.addresses.find((a) => a.id === state.addressId)
  const errors = validateAddress(form)

  const save = (e) => {
    e.preventDefault()
    setTouched(Object.fromEntries(FIELDS.map(([k]) => [k, true])))
    if (Object.keys(errors).length) return
    dispatch({ type: 'addAddress', address: { id: `addr-${Date.now()}`, ...Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()])) } })
    setForm(EMPTY); setTouched({}); setAdding(false); setOpen(false)
  }

  return (
    <section className="panel" aria-labelledby="addr-h">
      <h2 id="addr-h">1 · Delivery address</h2>
      {selected && (
        <div className="line__bar" style={{ alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div className="addr">
            <b>{selected.name}</b>
            <span>{selected.line}</span>
            <span>{selected.city}, {selected.state} {selected.pincode}</span>
            <span className="mono">+91 {selected.phone}</span>
          </div>
          <button type="button" className="btn btn--ghost btn--sm" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Done' : 'Change'}</button>
        </div>
      )}
      {open && (
        <>
          <fieldset className="addrlist">
            <legend className="sr-only">Saved addresses</legend>
            {state.addresses.map((a) => (
              <label key={a.id} className="addropt">
                <input type="radio" name="address" checked={a.id === state.addressId} onChange={() => dispatch({ type: 'selectAddress', id: a.id })} />
                <span><b>{a.name}</b><br />{a.line}, {a.city}, {a.state} {a.pincode}</span>
              </label>
            ))}
          </fieldset>
          {!adding ? (
            <button type="button" className="btn btn--ghost btn--sm" style={{ marginTop: 12 }} onClick={() => setAdding(true)}>+ Add a new address</button>
          ) : (
            <form className="grid2" style={{ marginTop: 14 }} onSubmit={save} noValidate>
              {FIELDS.map(([k, label, ac, cls]) => (
                <div key={k} className={`field ${cls}`}>
                  <label htmlFor={`a-${k}`}>{label}</label>
                  <input id={`a-${k}`} className="input" autoComplete={ac} inputMode={k === 'phone' || k === 'pincode' ? 'numeric' : undefined} maxLength={k === 'phone' ? 10 : k === 'pincode' ? 6 : undefined}
                    value={form[k]} aria-invalid={!!(touched[k] && errors[k])} aria-describedby={touched[k] && errors[k] ? `a-${k}-e` : undefined}
                    onChange={(e) => setForm({ ...form, [k]: k === 'phone' || k === 'pincode' ? e.target.value.replace(/\D/g, '') : e.target.value })}
                    onBlur={() => setTouched({ ...touched, [k]: true })} />
                  {touched[k] && errors[k] && <span id={`a-${k}-e`} className="err">{errors[k]}</span>}
                </div>
              ))}
              <div className="wide line__bar">
                <button type="submit" className="btn">Save address</button>
                <button type="button" className="btn btn--ghost" onClick={() => { setAdding(false); setForm(EMPTY); setTouched({}) }}>Cancel</button>
              </div>
            </form>
          )}
        </>
      )}
    </section>
  )
}
