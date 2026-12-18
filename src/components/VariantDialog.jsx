import { useEffect, useId, useRef, useState } from 'react'
import ProductArt from './ProductArt.jsx'
import { rupee } from '../lib/money.js'

export default function VariantDialog({ product, onClose, onConfirm }) {
  const ref = useRef(null)
  const [choice, setChoice] = useState('')
  const name = useId()
  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
  }, [])
  const v = product.variants
  return (
    <dialog ref={ref} className="sheet" aria-labelledby={`${name}-t`} onClose={onClose} onClick={(e) => { if (e.target === ref.current) ref.current.close() }}>
      <form method="dialog" className="sheet__in" onSubmit={(e) => { e.preventDefault(); if (choice) onConfirm(choice) }}>
        <div className="sheet__head">
          <ProductArt product={product} />
          <div>
            <div className="brand">{product.brand}</div>
            <h2 id={`${name}-t`} className="pname">{product.name}</h2>
            <div className="price">{rupee(product.price)}</div>
          </div>
        </div>
        <fieldset>
          <legend className="legend" style={{ marginBottom: 8 }}>Choose {v.label.toLowerCase()}</legend>
          <div className="opts">
            {v.options.map((o) => (
              <label key={o} className="opt">
                <input type="radio" name={name} value={o} checked={choice === o} onChange={() => setChoice(o)} />
                <span>{o}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="grid2">
          <button type="button" className="btn btn--ghost" onClick={() => ref.current.close()}>Cancel</button>
          <button type="submit" className="btn" disabled={!choice}>{choice ? 'Add to bag' : `Select ${v.label.toLowerCase()}`}</button>
        </div>
      </form>
    </dialog>
  )
}
