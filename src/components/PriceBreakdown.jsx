import { rupee } from '../lib/money.js'

export default function PriceBreakdown({ totals, couponCode }) {
  const t = totals
  return (
    <dl className="rows">
      <div><dt>Total MRP</dt><dd>{rupee(t.totalMrp)}</dd></div>
      <div className="good"><dt>Discount</dt><dd>− {rupee(t.productDiscount)}</dd></div>
      {t.couponDiscount > 0 && (<div className="good"><dt>Coupon ({couponCode})</dt><dd>− {rupee(t.couponDiscount)}</dd></div>)}
      <div><dt>Delivery</dt><dd>{t.delivery === 0 ? 'FREE' : rupee(t.delivery)}</dd></div>
      <div className="total"><dt>Amount payable</dt><dd>{rupee(t.payable)}</dd></div>
    </dl>
  )
}
