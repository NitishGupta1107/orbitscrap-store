import { describe, it, expect } from 'vitest'
import { fmt, rupee } from './money.js'
import { computeTotals, evaluateCoupon } from './pricing.js'
import { detectCardBrand, formatCardNumber, validateCard, validateSavedCard, validateUpi, validatePayment } from './payment.js'
import coupons from '../data/coupons.json'
import products from '../data/products.json'

const NOW = new Date('2026-12-18T10:00:00')
const by = Object.fromEntries(coupons.map((c) => [c.code, c]))
const p = (id) => products.find((x) => x.id === id)

describe('money', () => {
  it('uses Indian grouping', () => {
    expect(fmt(1299)).toBe('1,299')
    expect(fmt(12499)).toBe('12,499')
    expect(fmt(1249900)).toBe('12,49,900')
    expect(rupee(49)).toBe('₹49')
  })
})

describe('totals', () => {
  it('adds up MRP, discount, delivery and payable', () => {
    const lines = [{ product: p('moon-dust-jar'), qty: 2 }] // 499 x2, mrp 799 x2
    const t = computeTotals(lines, null, NOW)
    expect(t.totalMrp).toBe(1598)
    expect(t.subtotal).toBe(998)
    expect(t.productDiscount).toBe(600)
    expect(t.delivery).toBe(49) // 998 is not above 999
    expect(t.freeDeliveryGap).toBe(2)
    expect(t.payable).toBe(1047)
  })
  it('free delivery above 999', () => {
    const t = computeTotals([{ product: p('moon-dust-jar'), qty: 3 }], null, NOW) // 1497
    expect(t.delivery).toBe(0)
    expect(t.payable).toBe(1497)
  })
  it('empty bag is all zero', () => {
    const t = computeTotals([], by.SAVE15, NOW)
    expect(t.payable).toBe(0)
    expect(t.delivery).toBe(0)
  })
  it('coupon never pushes delivery fee back in', () => {
    const t = computeTotals([{ product: p('moon-dust-jar'), qty: 3 }], by.SAVE15, NOW) // 1497, 15% = 224
    expect(t.couponDiscount).toBe(224)
    expect(t.delivery).toBe(0)
    expect(t.payable).toBe(1273)
  })
})

describe('coupons', () => {
  it('percent coupon is capped', () => {
    const r = evaluateCoupon(by.SAVE15, 5000, NOW)
    expect(r).toMatchObject({ ok: true, discount: 300 })
  })
  it('flat coupon', () => {
    expect(evaluateCoupon(by.WELCOME200, 1500, NOW).discount).toBe(200)
  })
  it('below minimum explains the gap', () => {
    const r = evaluateCoupon(by.WELCOME200, 1259, NOW)
    expect(r.ok).toBe(false)
    expect(r.reason).toBe('Add ₹240 more to unlock')
  })
  it('expired coupon', () => {
    const r = evaluateCoupon(by.NOVEMBER25, 5000, NOW)
    expect(r).toMatchObject({ ok: false, code: 'expired' })
  })
  it('is valid through the end of its expiry day', () => {
    expect(evaluateCoupon(by.NOVEMBER25, 5000, new Date('2026-11-30T23:00:00')).ok).toBe(true)
  })
  it('data has flat and percent coupons, at least 5', () => {
    expect(coupons.length).toBeGreaterThanOrEqual(5)
    expect(new Set(coupons.map((c) => c.type))).toEqual(new Set(['flat', 'percent']))
  })
})

describe('products', () => {
  it('has at least 12 with sane prices', () => {
    expect(products.length).toBeGreaterThanOrEqual(12)
    for (const x of products) expect(x.price).toBeLessThan(x.mrp)
  })
})

describe('payment', () => {
  it('detects brands', () => {
    expect(detectCardBrand('4111 1111 1111 1111')).toBe('Visa')
    expect(detectCardBrand('5555555555554444')).toBe('Mastercard')
    expect(detectCardBrand('2221000000000009')).toBe('Mastercard')
    expect(detectCardBrand('6521000000000000')).toBe('RuPay')
    expect(detectCardBrand('3782')).toBe(null)
  })
  it('groups in fours', () => {
    expect(formatCardNumber('4111111111111111')).toBe('4111 1111 1111 1111')
    expect(formatCardNumber('41111')).toBe('4111 1')
  })
  it('validates a card', () => {
    const ok = { number: '4111 1111 1111 1111', expiry: '08/29', cvv: '123', name: 'A Person' }
    expect(validateCard(ok, NOW)).toEqual({})
    expect(validateCard({ ...ok, expiry: '11/26' }, NOW).expiry).toBe('This card has expired')
    expect(validateCard({ ...ok, expiry: '13/29' }, NOW).expiry).toBeTruthy()
    expect(validateCard({ ...ok, cvv: '12' }, NOW).cvv).toBeTruthy()
    expect(validateCard({ ...ok, number: '4111' }, NOW).number).toBeTruthy()
  })
  it('validates upi', () => {
    expect(validateUpi({ app: '', id: '' }).app).toBeTruthy()
    expect(validateUpi({ app: 'PhonePe', id: '' })).toEqual({})
    expect(validateUpi({ app: '', id: 'name@okhdfc' })).toEqual({})
    expect(validateUpi({ app: 'PhonePe', id: 'bad id' }).id).toBeTruthy()
  })
  it('cod needs nothing, netbanking needs a bank', () => {
    expect(validatePayment('cod', {}).valid).toBe(true)
    expect(validatePayment('netbanking', { bank: '' }).valid).toBe(false)
    expect(validatePayment('netbanking', { bank: 'HDFC Bank' }).valid).toBe(true)
  })
})

describe('saved card', () => {
  it('only needs a valid CVV', () => {
    expect(validateSavedCard({ cvv: '123' })).toEqual({})
    expect(validateSavedCard({ cvv: '' }).cvv).toBeTruthy()
    expect(validateSavedCard({ cvv: '12' }).cvv).toBeTruthy()
  })
  it('is used by validatePayment when the card is marked saved', () => {
    expect(validatePayment('card', { card: { saved: true, cvv: '123' } }).valid).toBe(true)
    expect(validatePayment('card', { card: { saved: true, cvv: '' } }).valid).toBe(false)
    expect(validatePayment('card', { card: { saved: false, number: '', expiry: '', cvv: '123', name: '' } }).valid).toBe(false)
  })
})
