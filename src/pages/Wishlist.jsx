import { Link } from 'react-router-dom'
import { FiHeart, FiShoppingCart, FiTrash2 } from 'react-icons/fi'
import { useWishlist } from '../context/WishlistContext'
import { useCart } from '../context/CartContext'
import { formatPrice, calcDiscount } from '../utils/helpers'
import StarRating from '../components/ui/StarRating'

export default function Wishlist() {
  const { wishlist, toggleWishlist } = useWishlist()
  const { addToCart } = useCart()

  if (wishlist.length === 0) return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center animate-fade-in">
      <div className="text-7xl mb-6">❤️</div>
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Your wishlist is empty</h2>
      <p className="text-gray-500 mb-8">Save items you love by clicking the heart icon</p>
      <Link to="/products" className="btn-primary text-base px-8 py-3">Discover Products</Link>
    </div>
  )

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
        <FiHeart className="text-red-500" />
        My Wishlist
        <span className="text-gray-400 font-normal text-lg">({wishlist.length})</span>
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {wishlist.map(product => {
          if (!product._id) return null
          const discount = product.discountPrice ? calcDiscount(product.price, product.discountPrice) : 0
          const displayPrice = product.discountPrice || product.price

          return (
            <div key={product._id} className="card overflow-hidden group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
              {/* Image */}
              <Link to={`/products/${product._id}`} className="block relative overflow-hidden bg-gray-50 dark:bg-gray-700 aspect-square">
                <img
                  src={product.images?.[0]?.url || `https://placehold.co/300x300/f3f3f3/999?text=${encodeURIComponent(product.name?.slice(0,10))}`}
                  alt={product.name}
                  className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-500"
                  onError={e => { e.target.src = 'https://placehold.co/300x300/f3f3f3/999?text=Item' }}
                />
                {discount > 0 && (
                  <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    -{discount}%
                  </span>
                )}
              </Link>

              {/* Info */}
              <div className="p-3">
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">{product.brand}</p>
                <Link to={`/products/${product._id}`}>
                  <h3 className="text-sm font-medium text-gray-800 dark:text-white line-clamp-2 hover:text-amazon-orange transition-colors mb-2">
                    {product.name}
                  </h3>
                </Link>
                <StarRating rating={product.ratings} numReviews={product.numReviews} />
                <div className="flex items-baseline gap-2 mt-2 mb-3">
                  <span className="text-lg font-bold text-gray-900 dark:text-white">{formatPrice(displayPrice)}</span>
                  {discount > 0 && <span className="text-xs text-gray-400 line-through">{formatPrice(product.price)}</span>}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => addToCart(product._id)}
                    disabled={product.stock === 0}
                    className="flex-1 btn-primary py-2 text-xs flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    <FiShoppingCart />
                    {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                  </button>
                  <button
                    onClick={() => toggleWishlist(product._id)}
                    className="p-2 rounded-lg border border-gray-200 dark:border-gray-600 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition"
                    title="Remove from wishlist"
                  >
                    <FiTrash2 className="text-sm" />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
