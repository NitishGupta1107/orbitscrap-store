const number = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
const dateOnly = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const dateTime = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true,
})
const weekday = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })

/** 1299 -> "1,299", 1249900 -> "12,49,900" (Indian grouping). */
export const fmt = (n) => number.format(Math.round(n))
export const rupee = (n) => `₹${fmt(n)}`
export const formatDate = (d) => dateOnly.format(d)
export const formatDateTime = (d) => dateTime.format(d)
export const formatWeekday = (d) => weekday.format(d)
