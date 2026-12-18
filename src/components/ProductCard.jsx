import { useRef, useState } from 'react'
import ProductArt from './ProductArt.jsx'
import { discountPercent } from '../lib/pricing.js'
import { rupee } from '../lib/money.js'

const VIEWS = ['front', 'detail']

export default function ProductCard({ product, wished, onToggleWish, onAdd }) {
  const track = useRef(null)
  const [view, setView] = useState(0)

  const go = (i) => {
    setView(i)
    const el = track.current
    if (!el) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ left: i * el.clientWidth, behavior: calm ? 'auto' : 'smooth' })
  }
  const canHover = () => window.matchMedia('(hover: hover)').matches

  return (
    <article className="pcard">
      <div className="pcard__img" onMouseEnter={() => canHover() && go(1)} onMouseLeave={() => canHover() && go(0)}>
        <div
          ref={track}
          className="gallery"
          role="group"
          aria-roledescription="carousel"
          aria-label={`${product.name} images. Use the left and right arrow keys to change image.`}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') { e.preventDefault(); go(1) }
            if (e.key === 'ArrowLeft') { e.preventDefault(); go(0) }
          }}
          onScroll={(e) => setView(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        >
          {VIEWS.map((v) => (
            <div key={v} className="gallery__slide"><ProductArt product={product} view={v} /></div>
          ))}
        </div>
        <div className="dots">
          {VIEWS.map((v, i) => (
            <button key={v} type="button" className="dots__btn" aria-label={`Show image ${i + 1} of ${VIEWS.length} for ${product.name}`} aria-current={view === i} tabIndex={-1} onClick={() => go(i)} />
          ))}
        </div>
        <span className="badge">−{discountPercent(product)}%</span>
        <button type="button" className="heart" aria-pressed={wished} aria-label={`${wished ? 'Remove' : 'Add'} ${product.name} ${wished ? 'from' : 'to'} wishlist`} onClick={onToggleWish}>{wished ? '♥' : '♡'}</button>
      </div>
      <div className="pcard__body">
        <div className="brand">{product.brand}</div>
        <h3 className="pname">{product.name}</h3>
        <div className="prices">
          <span className="price">{rupee(product.price)}</span>
          <span className="mrp"><span className="sr-only">MRP </span>{rupee(product.mrp)}</span>
          <span className="off">{discountPercent(product)}% off</span>
        </div>
        <button type="button" className="btn btn--block" onClick={onAdd}>Add to bag<span className="sr-only">: {product.name}</span></button>
      </div>
    </article>
  )
}
