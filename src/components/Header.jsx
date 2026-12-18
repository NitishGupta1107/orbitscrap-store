import { useEffect, useRef } from 'react'
import { useStore } from '../store/StoreContext.jsx'

const STEPS = [['/', 'Shop'], ['/bag', 'Bag'], ['/coupons', 'Coupons'], ['/checkout', 'Checkout'], ['/success', 'Done']]

export default function Header({ path }) {
  const { totals } = useStore()
  const n = totals.count
  const ref = useRef(null)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    const el = ref.current
    if (!el) return
    el.classList.remove('bump')
    void el.offsetWidth
    el.classList.add('bump')
  }, [n])
  return (
    <header className="header">
      <div className="header__row">
        <a className="logo" href="#/" aria-label="ORBITSCRAP home"><span className="logo__dot" aria-hidden="true" />ORBITSCRAP</a>
        <nav className="stepper-nav" aria-label="Progress">
          {STEPS.map(([p, l]) => (<span key={p} className={p === path ? 'is-now' : ''} aria-current={p === path ? 'step' : undefined}>{l}</span>))}
        </nav>
        <span className="header__sp" />
        <a className="bagbtn" href="#/bag" aria-label={`Bag, ${n} ${n === 1 ? 'item' : 'items'}`}>
          <span aria-hidden="true">Bag</span>
          <span ref={ref} className="bagbtn__n" aria-live="polite">{n}</span>
        </a>
      </div>
    </header>
  )
}
