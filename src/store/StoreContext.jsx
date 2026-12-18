import { createContext, useContext, useEffect, useReducer } from 'react'
import products from '../data/products.json'
import coupons from '../data/coupons.json'
import { loadStored, saveStored } from '../lib/storage.js'
import { computeTotals, evaluateCoupon, lineKey, MAX_QTY } from '../lib/pricing.js'
import { rupee } from '../lib/money.js'

export const productsById = Object.fromEntries(products.map((p) => [p.id, p]))
const couponsByCode = Object.fromEntries(coupons.map((c) => [c.code, c]))

export const SAMPLE_ADDRESS = {
  id: 'addr-sample',
  name: 'Sample Shopper',
  phone: '9876543210',
  line: '12, Orbit Lane, Indiranagar',
  city: 'Bengaluru',
  state: 'Karnataka',
  pincode: '560038',
}
const METHODS = ['upi', 'card', 'netbanking', 'cod']

/*
  How the store works, in short:
  1. state holds everything the shopper did (bag, coupon, wishlist, addresses, last order).
  2. A screen calls dispatch({ type: 'add', ... }) to say what happened.
  3. reducer(state, action) returns the new state.
  4. The new state is saved to localStorage, so a refresh keeps the bag.
  5. lines and totals are worked out from the state on every render, so every screen shows the same numbers.
*/

/** Builds the starting state from localStorage, ignoring anything that is no longer valid (unknown product, bad quantity). */
function initState() {
  const raw = loadStored() || {}
  const merged = new Map()
  for (const i of Array.isArray(raw.bag) ? raw.bag : []) {
    const p = productsById[i && i.productId]
    if (!p || !p.variants.options.includes(i.variant)) continue
    const key = lineKey(p.id, i.variant)
    const qty = Math.min(MAX_QTY, Math.max(1, parseInt(i.qty, 10) || 1))
    const prev = merged.get(key)
    merged.set(key, { productId: p.id, variant: i.variant, qty: Math.min(MAX_QTY, (prev ? prev.qty : 0) + qty) })
  }
  const addresses =
    Array.isArray(raw.addresses) && raw.addresses.length && raw.addresses.every((a) => a && typeof a.id === 'string' && typeof a.name === 'string')
      ? raw.addresses
      : [SAMPLE_ADDRESS]
  return {
    bag: [...merged.values()],
    couponCode: couponsByCode[raw.couponCode] ? raw.couponCode : null,
    wishlist: Array.isArray(raw.wishlist) ? raw.wishlist.filter((id) => productsById[id]) : [],
    addresses,
    addressId: addresses.some((a) => a.id === raw.addressId) ? raw.addressId : addresses[0].id,
    lastMethod: METHODS.includes(raw.lastMethod) ? raw.lastMethod : 'upi',
    order: raw.order && typeof raw.order.id === 'string' && Array.isArray(raw.order.items) ? raw.order : null,
    toast: null,
  }
}

let toastId = 0
const toast = (text, undo = null) => ({ id: ++toastId, text, undo })

function reducer(s, a) {
  switch (a.type) {
    case 'add': {
      const p = productsById[a.productId]
      const key = lineKey(a.productId, a.variant)
      const exists = s.bag.some((i) => lineKey(i.productId, i.variant) === key)
      const bag = exists
        ? s.bag.map((i) => (lineKey(i.productId, i.variant) === key ? { ...i, qty: Math.min(MAX_QTY, i.qty + 1) } : i))
        : [...s.bag, { productId: a.productId, variant: a.variant, qty: 1 }]
      return { ...s, bag, toast: toast(`Added ${p.name} (${a.variant}) to your bag`) }
    }
    case 'setQty':
      return {
        ...s,
        bag: s.bag.map((i) => (lineKey(i.productId, i.variant) === a.key ? { ...i, qty: Math.min(MAX_QTY, Math.max(1, a.qty)) } : i)),
      }
    case 'remove': {
      const index = s.bag.findIndex((i) => lineKey(i.productId, i.variant) === a.key)
      if (index < 0) return s
      const item = s.bag[index]
      return {
        ...s,
        bag: s.bag.filter((_, n) => n !== index),
        toast: toast(`Removed ${productsById[item.productId].name}`, { item, index }),
      }
    }
    case 'undoRemove': {
      const { item, index } = a.undo
      const key = lineKey(item.productId, item.variant)
      if (s.bag.some((i) => lineKey(i.productId, i.variant) === key)) return { ...s, toast: null }
      const bag = [...s.bag]
      bag.splice(Math.min(index, bag.length), 0, item)
      return { ...s, bag, toast: null }
    }
    case 'changeVariant': {
      const from = s.bag.find((i) => lineKey(i.productId, i.variant) === a.key)
      if (!from || from.variant === a.variant) return s
      const targetKey = lineKey(from.productId, a.variant)
      const target = s.bag.find((i) => lineKey(i.productId, i.variant) === targetKey)
      if (target) {
        return {
          ...s,
          bag: s.bag
            .filter((i) => lineKey(i.productId, i.variant) !== a.key)
            .map((i) => (lineKey(i.productId, i.variant) === targetKey ? { ...i, qty: Math.min(MAX_QTY, i.qty + from.qty) } : i)),
        }
      }
      return { ...s, bag: s.bag.map((i) => (lineKey(i.productId, i.variant) === a.key ? { ...i, variant: a.variant } : i)) }
    }
    case 'applyCoupon':
      return { ...s, couponCode: a.code }
    case 'removeCoupon':
      return { ...s, couponCode: null }
    case 'toggleWish':
      return {
        ...s,
        wishlist: s.wishlist.includes(a.productId) ? s.wishlist.filter((id) => id !== a.productId) : [...s.wishlist, a.productId],
      }
    case 'saveForLater': {
      const item = s.bag.find((i) => lineKey(i.productId, i.variant) === a.key)
      if (!item) return s
      return {
        ...s,
        bag: s.bag.filter((i) => lineKey(i.productId, i.variant) !== a.key),
        wishlist: s.wishlist.includes(item.productId) ? s.wishlist : [...s.wishlist, item.productId],
        toast: toast(`${productsById[item.productId].name} moved to your wishlist`),
      }
    }
    case 'addAddress':
      return { ...s, addresses: [...s.addresses, a.address], addressId: a.address.id }
    case 'selectAddress':
      return { ...s, addressId: a.id }
    case 'setMethod':
      return { ...s, lastMethod: a.method }
    case 'placeOrder':
      return { ...s, order: a.order, lastMethod: a.method }
    case 'finishOrder':
      return { ...s, bag: [], couponCode: null, order: null }
    case 'dismissToast':
      return s.toast && s.toast.id === a.id ? { ...s, toast: null } : s
    default:
      return s
  }
}

const Ctx = createContext(null)

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, initState)

  // Save to localStorage after every change (everything except the toast message).
  useEffect(() => {
    const { toast: _t, ...persisted } = state
    saveStored(persisted)
  }, [state])

  // Each bag item together with its product details.
  const lines = state.bag.map((i) => ({ ...i, key: lineKey(i.productId, i.variant), product: productsById[i.productId] }))
  const coupon = state.couponCode ? couponsByCode[state.couponCode] : null
  // Every amount on every screen comes from this one function.
  const totals = computeTotals(lines, coupon)

  /** Applies a coupon typed by the shopper or chosen from the list. Returns { ok, message }. */
  const tryApplyCoupon = (rawCode) => {
    const code = (rawCode || '').trim().toUpperCase()
    if (!code) return { ok: false, message: 'Enter a coupon code' }
    const c = couponsByCode[code]
    if (!c) return { ok: false, message: `"${code}" is not a valid code. Check the spelling and try again.` }
    const r = evaluateCoupon(c, totals.subtotal)
    if (!r.ok) {
      const message =
        r.code === 'min'
          ? `${code} needs a minimum order of ${rupee(c.minOrder)}. ${r.reason}.`
          : `${code} has expired. ${r.reason}.`
      return { ok: false, message }
    }
    dispatch({ type: 'applyCoupon', code })
    return { ok: true, message: `${code} applied. You save ${rupee(r.discount)}.` }
  }

  const value = { state, dispatch, lines, totals, coupon, tryApplyCoupon }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useStore = () => useContext(Ctx)
export { products, coupons, couponsByCode }
