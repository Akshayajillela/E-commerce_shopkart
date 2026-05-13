// ── Currency formatting ─────────────────────────────────────
export const formatPrice = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)

// ── Date formatting ─────────────────────────────────────────
export const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString('en-IN', {
    year: 'numeric', month: 'long', day: 'numeric',
  })

export const formatDateTime = (dateStr) =>
  new Date(dateStr).toLocaleString('en-IN', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })

// ── Calculate discount percent ──────────────────────────────
export const calcDiscount = (original, discounted) =>
  Math.round(((original - discounted) / original) * 100)

// ── Truncate text ───────────────────────────────────────────
export const truncate = (str, n = 60) =>
  str.length > n ? str.slice(0, n) + '...' : str

// ── Order status color ──────────────────────────────────────
export const statusColor = (status) => {
  const map = {
    Processing: 'bg-yellow-100 text-yellow-800',
    Confirmed:  'bg-blue-100 text-blue-800',
    Shipped:    'bg-purple-100 text-purple-800',
    Delivered:  'bg-green-100 text-green-800',
    Cancelled:  'bg-red-100 text-red-800',
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

// ── Star rating helpers ─────────────────────────────────────
export const ratingToStars = (rating) => {
  const full  = Math.floor(rating)
  const half  = rating % 1 >= 0.5 ? 1 : 0
  const empty = 5 - full - half
  return { full, half, empty }
}

// ── Get error message from axios error ─────────────────────
export const getErrorMsg = (err) =>
  err?.response?.data?.message || err?.message || 'Something went wrong'

// ── Generate price breakdown for cart ──────────────────────
export const calcCartBreakdown = (items) => {
  const itemsPrice   = items.reduce((acc, item) => {
    const price = item.product?.discountPrice || item.product?.price || item.price
    return acc + price * item.quantity
  }, 0)
  const taxPrice      = Math.round(itemsPrice * 0.18)   // 18% GST
  const shippingPrice = itemsPrice > 499 ? 0 : 49       // Free above ₹499
  const totalPrice    = itemsPrice + taxPrice + shippingPrice

  return { itemsPrice, taxPrice, shippingPrice, totalPrice }
}
