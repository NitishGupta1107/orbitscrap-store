export const onlyDigits = (s) => (s || '').replace(/\D/g, '')

export function detectCardBrand(number) {
  const d = onlyDigits(number)
  if (!d) return null
  if (d[0] === '4') return 'Visa'
  if (/^(60|65|81|82|508)/.test(d)) return 'RuPay'
  if (/^5[1-5]/.test(d)) return 'Mastercard'
  if (d.length >= 4) {
    const n = parseInt(d.slice(0, 4), 10)
    if (n >= 2221 && n <= 2720) return 'Mastercard'
  }
  return null
}

export const formatCardNumber = (s) => onlyDigits(s).slice(0, 16).replace(/(.{4})(?=.)/g, '$1 ')

export function formatExpiry(s) {
  const d = onlyDigits(s).slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}

export const UPI_ID_PATTERN = /^[a-z0-9._-]{2,256}@[a-z][a-z0-9]{1,63}$/i
export const FAIL_UPI_ID = 'fail@upi'

export function validateCard({ number, expiry, cvv, name }, now = new Date()) {
  const errors = {}
  const digits = onlyDigits(number)
  if (!digits) errors.number = 'Enter your card number'
  else if (!detectCardBrand(digits)) errors.number = 'We accept Visa, Mastercard and RuPay cards'
  else if (digits.length !== 16) errors.number = 'Card number must be 16 digits'

  const m = /^(\d{2})\/(\d{2})$/.exec(expiry || '')
  if (!expiry) errors.expiry = 'Enter the expiry as MM/YY'
  else if (!m || +m[1] < 1 || +m[1] > 12) errors.expiry = 'Use a valid MM/YY, like 08/29'
  else {
    const year = 2000 + +m[2]
    const month = +m[1]
    if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) {
      errors.expiry = 'This card has expired'
    }
  }

  if (!cvv) errors.cvv = 'Enter the 3-digit CVV'
  else if (!/^\d{3}$/.test(cvv)) errors.cvv = 'CVV is 3 digits'

  const n = (name || '').trim()
  if (!n) errors.name = 'Enter the name on the card'
  else if (n.length < 2 || !/^[A-Za-z][A-Za-z .'-]*$/.test(n)) errors.name = 'Use letters only for the name'
  return errors
}

export function validateSavedCard({ cvv }) {
  const errors = {}
  if (!cvv) errors.cvv = 'Enter the 3-digit CVV'
  else if (!/^\d{3}$/.test(cvv)) errors.cvv = 'CVV is 3 digits'
  return errors
}

export function validateUpi({ app, id }) {
  const errors = {}
  const trimmed = (id || '').trim()
  if (trimmed) {
    if (!UPI_ID_PATTERN.test(trimmed)) errors.id = 'Enter a valid UPI ID, like name@okbank'
  } else if (!app) {
    errors.app = 'Choose a UPI app or enter your UPI ID'
  }
  return errors
}

/** Returns { valid, errors } for the chosen payment method. */
export function validatePayment(method, { upi, card, bank }, now = new Date()) {
  let errors = {}
  if (method === 'upi') errors = validateUpi(upi)
  else if (method === 'card') errors = card.saved ? validateSavedCard(card) : validateCard(card, now)
  else if (method === 'netbanking') {
    if (!bank) errors.bank = 'Choose your bank'
  } else if (method !== 'cod') errors.method = 'Choose a payment method'
  return { valid: Object.keys(errors).length === 0, errors }
}

export const isFailingUpi = (id) => (id || '').trim().toLowerCase() === FAIL_UPI_ID

export function validateAddress(a) {
  const errors = {}
  if (!a.name.trim()) errors.name = 'Enter the full name'
  if (!/^[6-9]\d{9}$/.test(a.phone.trim())) errors.phone = 'Enter a 10-digit mobile number'
  if (!a.line.trim()) errors.line = 'Enter the street address'
  if (!a.city.trim()) errors.city = 'Enter the city'
  if (!a.state.trim()) errors.state = 'Enter the state'
  if (!/^[1-9]\d{5}$/.test(a.pincode.trim())) errors.pincode = 'Enter a 6-digit pincode'
  return errors
}
