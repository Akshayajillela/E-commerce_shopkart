import { Link, useNavigate } from 'react-router-dom'
import { FiTrash2, FiShoppingBag, FiArrowRight, FiTag } from 'react-icons/fi'
import { useCart } from '../context/CartContext'
import { formatPrice, calcCartBreakdown } from '../utils/helpers'
import Spinner from '../components/ui/Spinner'

export default function Cart() {
  const { cartItems, cartLoading, updateQuantity, removeFromCart, clearCart } = useCart()
  const navigate = useNavigate()
  const breakdown = calcCartBreakdown(cartItems)

  if (cartLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center animate-fade-in">
        <div className="text-8xl mb-6">🛒</div>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Your cart is empty</h2>
        <p className="text-gray-500 mb-8">Looks like you haven't added anything yet.</p>
        <Link to="/products" className="btn-primary text-base px-8 py-3 inline-flex items-center gap-2">
          <FiShoppingBag /> Start Shopping
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Shopping Cart <span className="text-gray-400 font-normal text-lg">({cartItems.length} items)</span>
        </h1>
        <button
          onClick={clearCart}
          className="text-sm text-red-500 hover:text-red-700 hover:underline transition flex items-center gap-1"
        >
          <FiTrash2 className="text-xs" /> Clear All
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ── Cart Items ─────────────────────────────── */}
        <div className="lg:col-span-2 space-y-3">
          {cartItems.map((item) => {
            const product = item.product
            if (!product) return null
            const price = product.discountPrice || product.price
            const imgSrc = product.images?.[0]?.url || `https://placehold.co/100x100/f3f3f3/999?text=${encodeURIComponent(product.name?.slice(0,8) || 'Item')}`

            return (
              <div key={item._id || product._id} className="card p-4 flex gap-4 animate-fade-in">
                {/* Product image */}
                <Link to={`/products/${product._id}`} className="flex-shrink-0">
                  <img
                    src={imgSrc}
                    alt={product.name}
                    className="w-24 h-24 sm:w-28 sm:h-28 object-contain rounded-lg bg-gray-50 dark:bg-gray-700 p-2"
                    onError={e => { e.target.src = 'https://placehold.co/100x100/f3f3f3/999?text=Item' }}
                  />
                </Link>

                {/* Product details */}
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/products/${product._id}`}
                    className="font-semibold text-gray-800 dark:text-white hover:text-amazon-orange transition line-clamp-2 text-sm sm:text-base"
                  >
                    {product.name}
                  </Link>
                  <p className="text-xs text-gray-400 mt-0.5">{product.brand}</p>

                  {product.stock > 0 ? (
                    <p className="text-xs text-green-600 font-medium mt-1">✓ In Stock</p>
                  ) : (
                    <p className="text-xs text-red-500 font-medium mt-1">⚠ Out of Stock</p>
                  )}

                  <div className="flex items-center justify-between mt-3 flex-wrap gap-3">
                    {/* Price */}
                    <div>
                      <span className="text-lg font-bold text-gray-900 dark:text-white">
                        {formatPrice(price * item.quantity)}
                      </span>
                      {item.quantity > 1 && (
                        <span className="text-xs text-gray-400 ml-2">
                          ({formatPrice(price)} each)
                        </span>
                      )}
                    </div>

                    {/* Quantity + Remove */}
                    <div className="flex items-center gap-3">
                      {/* Qty control */}
                      <div className="flex items-center border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden">
                        <button
                          onClick={() => {
                            if (item.quantity === 1) removeFromCart(product._id)
                            else updateQuantity(product._id, item.quantity - 1)
                          }}
                          className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 transition font-bold text-lg"
                        >−</button>
                        <span className="px-3 text-sm font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(product._id, item.quantity + 1)}
                          disabled={item.quantity >= product.stock}
                          className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 transition font-bold text-lg disabled:opacity-30"
                        >+</button>
                      </div>

                      <button
                        onClick={() => removeFromCart(product._id)}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
                        title="Remove"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* ── Order Summary ─────────────────────────── */}
        <div className="lg:col-span-1">
          <div className="card p-5 sticky top-24 space-y-4">
            <h2 className="font-bold text-lg text-gray-900 dark:text-white">Order Summary</h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">
                  Items ({cartItems.reduce((a, i) => a + i.quantity, 0)})
                </span>
                <span>{formatPrice(breakdown.itemsPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Delivery</span>
                <span className={breakdown.shippingPrice === 0 ? 'text-green-600 font-medium' : ''}>
                  {breakdown.shippingPrice === 0 ? 'FREE' : formatPrice(breakdown.shippingPrice)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">GST (18%)</span>
                <span>{formatPrice(breakdown.taxPrice)}</span>
              </div>

              {breakdown.shippingPrice === 0 && (
                <div className="flex items-center gap-1.5 text-green-600 text-xs bg-green-50 dark:bg-green-900/20 rounded-lg px-3 py-2">
                  <FiTag /> You saved on delivery!
                </div>
              )}

              <div className="border-t border-gray-100 dark:border-gray-700 pt-3">
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-amazon-orange">{formatPrice(breakdown.totalPrice)}</span>
                </div>
                <p className="text-xs text-gray-400 mt-1">Inclusive of all taxes</p>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="btn-primary w-full py-3 text-base flex items-center justify-center gap-2"
            >
              Proceed to Checkout <FiArrowRight />
            </button>

            <Link
              to="/products"
              className="block text-center text-sm text-amazon-orange hover:underline"
            >
              ← Continue Shopping
            </Link>

            {/* Trust badges */}
            <div className="flex items-center justify-center gap-4 pt-2 border-t border-gray-100 dark:border-gray-700">
              <div className="flex items-center gap-1 text-xs text-gray-400">
                🔒 Secure checkout
              </div>
              <div className="flex items-center gap-1 text-xs text-gray-400">
                🛡️ Buyer protection
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
