import ProductArt from './ProductArt.jsx'
import { discountPercent } from '../lib/pricing.js'
import { rupee } from '../lib/money.js'

export default function ProductCard({ product, wished, onToggleWish, onAdd }) {
  return (
    <article className="pcard">
      <div className="pcard__img">
        <ProductArt product={product} />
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
