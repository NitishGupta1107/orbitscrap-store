import { rupee, formatDate } from './money.js'

export const FREE_DELIVERY_ABOVE = 999
export const DELIVERY_FEE = 49
export const COD_LIMIT = 5000
export const MAX_QTY = 10

export const lineKey = (productId, variant) => `${productId}|${variant}`

export const discountPercent = (p) => Math.round(((p.mrp - p.price) / p.mrp) * 100)

const endOfDay = (yyyyMmDd) => new Date(`${yyyyMmDd}T23:59:59.999`)

/**
 * Checks one coupon against the bag's item total (selling prices, after product discounts).
 * Returns { ok, discount, reason, code }.
 */
export function evaluateCoupon(coupon, subtotal, now = new Date()) {
  const end = endOfDay(coupon.expires)
  if (now > end) {
    return { ok: false, code: 'expired', discount: 0, reason: `Expired on ${formatDate(end)}` }
  }
  if (subtotal < coupon.minOrder) {
    const need = coupon.minOrder - subtotal
    return { ok: false, code: 'min', discount: 0, need, reason: `Add ${rupee(need)} more to unlock` }
  }
  let discount = coupon.type === 'flat' ? coupon.value : Math.floor((subtotal * coupon.value) / 100)
  if (coupon.type === 'percent' && coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount)
  discount = Math.min(discount, subtotal)
  return { ok: true, code: 'ok', discount }
}

/**
 * The single source of truth for every amount on every screen.
 * lines: [{ product, qty }]. Delivery is judged on the item total before the coupon,
 * so applying a coupon never makes a delivery fee appear.
 */
export function computeTotals(lines, coupon = null, now = new Date()) {
  let count = 0
  let totalMrp = 0
  let subtotal = 0
  for (const { product, qty } of lines) {
    count += qty
    totalMrp += product.mrp * qty
    subtotal += product.price * qty
  }
  const couponStatus = coupon ? evaluateCoupon(coupon, subtotal, now) : null
  const couponDiscount = couponStatus && couponStatus.ok ? couponStatus.discount : 0
  const delivery = count === 0 ? 0 : subtotal > FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE
  const freeDeliveryGap = count === 0 ? 0 : Math.max(0, FREE_DELIVERY_ABOVE + 1 - subtotal)
  const productDiscount = totalMrp - subtotal
  return {
    count,
    totalMrp,
    productDiscount,
    subtotal,
    couponStatus,
    couponDiscount,
    delivery,
    freeDeliveryGap,
    payable: subtotal - couponDiscount + delivery,
    savings: productDiscount + couponDiscount,
  }
}
