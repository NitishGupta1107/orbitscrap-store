import { useEffect, useMemo, useState } from 'react'
import { products, useStore } from '../store/StoreContext.jsx'
import ProductCard from '../components/ProductCard.jsx'
import VariantDialog from '../components/VariantDialog.jsx'
import { discountPercent } from '../lib/pricing.js'

let loadedOnce = false
const WISH = '__wishlist'
const CATEGORIES = ['All', ...new Set(products.map((p) => p.category))]
const SORTS = [
  ['featured', 'Featured'],
  ['price-asc', 'Price: low to high'],
  ['price-desc', 'Price: high to low'],
  ['discount', 'Discount: high to low'],
]
const BANDS = [
  ['all', 'Any price', () => true],
  ['u500', 'Under ₹500', (p) => p < 500],
  ['b1', '₹500 to ₹1,500', (p) => p >= 500 && p <= 1500],
  ['b2', '₹1,500 to ₹5,000', (p) => p > 1500 && p <= 5000],
  ['b3', 'Above ₹5,000', (p) => p > 5000],
]

export default function Listing() {
  const { state, dispatch } = useStore()
  const [loading, setLoading] = useState(!loadedOnce)
  const [category, setCategory] = useState('All')
  const [band, setBand] = useState('all')
  const [sort, setSort] = useState('featured')
  const [query, setQuery] = useState('')
  const [picking, setPicking] = useState(null)

  useEffect(() => {
    if (loadedOnce) return undefined
    const id = setTimeout(() => { loadedOnce = true; setLoading(false) }, 700)
    return () => clearTimeout(id)
  }, [])

  const shown = useMemo(() => {
    const test = BANDS.find((b) => b[0] === band)[2]
    const q = query.trim().toLowerCase()
    const list = products.filter(
      (p) => (category === 'All' || (category === WISH ? state.wishlist.includes(p.id) : p.category === category)) && test(p.price) && (!q || `${p.name} ${p.brand}`.toLowerCase().includes(q)),
    )
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') list.sort((a, b) => b.price - a.price)
    if (sort === 'discount') list.sort((a, b) => discountPercent(b) - discountPercent(a))
    return list
  }, [category, band, sort, query, state.wishlist])

  const reset = () => { setCategory('All'); setBand('all'); setQuery(''); setSort('featured') }

  return (
    <>
      <div className="ticker" aria-hidden="true">
        <div className="ticker__in">
          {[0, 1].map((k) => (
            <span key={k}>
              <span>★ FREE DELIVERY ABOVE ₹999</span><span>★ SALVAGED FROM LOW EARTH ORBIT</span><span>★ COD UNDER ₹5,000</span><span>★ ONE COUPON PER ORDER</span><span>★ NO REFUNDS ON BLACK HOLES</span>
            </span>
          ))}
        </div>
      </div>
      <div className="page" id="page" tabIndex={-1}>
        <section className="hero" aria-labelledby="hero-h">
          <div className="hero__copy">
            <span className="eyebrow">Salvaged · Tested · Shipped</span>
            <h1 id="hero-h">Junk from<br /><span className="grad">the sky.</span></h1>
            <p className="lead">Gear, snacks and oddities pulled out of low Earth orbit, for people who think gravity is optional.</p>
            <div className="hero__perks">
              <span className="perk">Free delivery above ₹999</span>
              <span className="perk">Cash on delivery under ₹5,000</span>
              <span className="perk">One coupon per order, real savings</span>
            </div>
            <button type="button" className="btn" onClick={() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })}>Shop the haul ↓</button>
          </div>
          <div className="hero__art" aria-hidden="true">
            <svg viewBox="0 0 300 300">
              <defs>
                <radialGradient id="hp" cx=".3" cy=".28" r=".9"><stop offset="0" stopColor="#fff" stopOpacity=".9" /><stop offset=".25" stopColor="#c6ff3d" /><stop offset=".7" stopColor="#6dd400" /><stop offset="1" stopColor="#1b5e20" /></radialGradient>
                <radialGradient id="hg" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#c6ff3d" stopOpacity=".45" /><stop offset="1" stopColor="#c6ff3d" stopOpacity="0" /></radialGradient>
              </defs>
              <circle cx="150" cy="150" r="146" fill="url(#hg)" />
              <ellipse cx="150" cy="150" rx="140" ry="34" fill="none" stroke="#ff6bd6" strokeWidth="5" transform="rotate(-22 150 150)" strokeOpacity=".85" />
              <circle cx="150" cy="150" r="82" fill="url(#hp)" />
              <path d="M96 140 Q150 118 204 146" fill="none" stroke="#0a0918" strokeOpacity=".25" strokeWidth="8" strokeLinecap="round" />
              <path d="M104 172 Q150 160 196 176" fill="none" stroke="#0a0918" strokeOpacity=".2" strokeWidth="6" strokeLinecap="round" />
              <g className="hero__orbit"><circle cx="150" cy="22" r="9" fill="#ff8a3d" /><circle cx="272" cy="170" r="6" fill="#8b6dff" /></g>
              <circle cx="40" cy="60" r="3" fill="#fff" /><circle cx="262" cy="80" r="2.5" fill="#fff" /><circle cx="60" cy="250" r="2" fill="#fff" /><circle cx="248" cy="252" r="3" fill="#fff" />
            </svg>
          </div>
        </section>

        <section className="controls" id="shop" aria-label="Filter and sort">
          <div className="chips" role="group" aria-label="Category">
            {CATEGORIES.map((c) => (<button key={c} type="button" className="chip" aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>))}
            <button type="button" className="chip" aria-pressed={category === WISH} onClick={() => setCategory(WISH)}>♥ Wishlist ({state.wishlist.length})</button>
          </div>
          <div className="controls__row">
            <div className="field search"><label htmlFor="q">Search</label><input id="q" className="input" type="search" placeholder="Try “boots” or “lunar”" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
            <div className="field"><label htmlFor="band">Price</label>
              <select id="band" className="select" value={band} onChange={(e) => setBand(e.target.value)}>{BANDS.map(([id, label]) => (<option key={id} value={id}>{label}</option>))}</select></div>
            <div className="field"><label htmlFor="sort">Sort by</label>
              <select id="sort" className="select" value={sort} onChange={(e) => setSort(e.target.value)}>{SORTS.map(([id, label]) => (<option key={id} value={id}>{label}</option>))}</select></div>
          </div>
          <p className="count" aria-live="polite">{loading ? 'Loading the shelf…' : `${shown.length} ${shown.length === 1 ? 'item' : 'items'}`}</p>
        </section>

        <h2 className="sr-only">Products</h2>
        {loading ? (
          <div className="grid" aria-busy="true" aria-label="Loading products">{Array.from({ length: 8 }, (_, i) => (<div key={i} className="skeleton" />))}</div>
        ) : shown.length === 0 ? (
          <div className="empty">
            <svg viewBox="0 0 120 80" aria-hidden="true"><circle cx="60" cy="40" r="26" fill="#c6ff3d" stroke="#f6f4ff" strokeWidth="3" /><ellipse cx="60" cy="40" rx="48" ry="8" fill="none" stroke="#f6f4ff" strokeWidth="3" /></svg>
            <h2>{category === WISH && !state.wishlist.length ? 'Your wishlist is empty' : 'Nothing out here'}</h2>
            <p className="sub">{category === WISH && !state.wishlist.length ? 'Tap the heart on any product to save it for later.' : 'No products match those filters. Space is big, but not that big.'}</p>
            <button type="button" className="btn" onClick={reset}>Clear filters</button>
          </div>
        ) : (
          <div className="grid">
            {shown.map((p) => (
              <ProductCard key={p.id} product={p} wished={state.wishlist.includes(p.id)} onToggleWish={() => dispatch({ type: 'toggleWish', productId: p.id })} onAdd={() => setPicking(p)} />
            ))}
          </div>
        )}
      </div>
      {picking && (
        <VariantDialog
          key={picking.id}
          product={picking}
          onClose={() => setPicking(null)}
          onConfirm={(variant) => { dispatch({ type: 'add', productId: picking.id, variant }); setPicking(null) }}
        />
      )}
    </>
  )
}
