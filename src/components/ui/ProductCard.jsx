import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiHeart, FiShoppingCart, FiEye } from 'react-icons/fi'
import { FaHeart } from 'react-icons/fa'
import { useCart } from '../../context/CartContext'
import { useWishlist } from '../../context/WishlistContext'
import { formatPrice, calcDiscount } from '../../utils/helpers'
import StarRating from './StarRating'

export default function ProductCard({ product }) {
  const [imgError, setImgError] = useState(false)
  const [addingToCart, setAddingToCart] = useState(false)
  const { addToCart } = useCart()
  const { toggleWishlist, isInWishlist } = useWishlist()

  const inWishlist = isInWishlist(product._id)
  const displayPrice = product.discountPrice || product.price
  const discount = product.discountPrice ? calcDiscount(product.price, product.discountPrice) : 0
  const imgSrc = !imgError && product.images?.[0]?.url
    ? product.images[0].url
    : `https://placehold.co/300x300/f3f3f3/999?text=${encodeURIComponent(product.name.slice(0, 12))}`

  const handleAddToCart = async (e) => {
    e.preventDefault()
    setAddingToCart(true)
    await addToCart(product._id, 1)
    setAddingToCart(false)
  }

  const handleWishlist = (e) => {
    e.preventDefault()
    toggleWishlist(product._id)
  }

  return (
    <Link to={`/products/${product._id}`} className="group block">
      <div className="card overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1 h-full flex flex-col">

        {/* Image container */}
        <div className="relative overflow-hidden bg-gray-50 dark:bg-gray-700 aspect-square">
          <img
            src={imgSrc}
            alt={product.name}
            onError={() => setImgError(true)}
            className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {discount > 0 && (
              <span className="badge bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5">
                -{discount}%
              </span>
            )}
            {product.featured && (
              <span className="badge bg-amazon-orange text-amazon-blue text-[10px] font-bold px-1.5 py-0.5">
                ✦ Featured
              </span>
            )}
            {product.stock === 0 && (
              <span className="badge bg-gray-500 text-white text-[10px] px-1.5 py-0.5">
                Out of Stock
              </span>
            )}
          </div>

          {/* Hover actions */}
          <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 transition-all duration-300">
            <button
              onClick={handleWishlist}
              className={`w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center hover:scale-110 transition-transform ${
                inWishlist ? 'text-red-500' : 'text-gray-400 hover:text-red-400'
              }`}
              title={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              {inWishlist ? <FaHeart className="text-sm" /> : <FiHeart className="text-sm" />}
            </button>
            <Link
              to={`/products/${product._id}`}
              onClick={e => e.stopPropagation()}
              className="w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center text-gray-400 hover:text-amazon-orange hover:scale-110 transition-transform"
              title="Quick view"
            >
              <FiEye className="text-sm" />
            </Link>
          </div>

          {/* Stock low warning */}
          {product.stock > 0 && product.stock <= 5 && (
            <div className="absolute bottom-0 left-0 right-0 bg-red-500 text-white text-[10px] text-center py-0.5 font-medium">
              Only {product.stock} left!
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-3 flex flex-col flex-1">
          {/* Brand */}
          <p className="text-[11px] text-gray-400 dark:text-gray-500 uppercase tracking-wide font-medium mb-1">
            {product.brand}
          </p>

          {/* Name */}
          <h3 className="text-sm font-medium text-gray-800 dark:text-gray-100 line-clamp-2 leading-snug mb-2 flex-1 group-hover:text-amazon-orange transition-colors">
            {product.name}
          </h3>

          {/* Rating */}
          <div className="mb-2">
            <StarRating rating={product.ratings} numReviews={product.numReviews} />
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-lg font-bold text-gray-900 dark:text-white">
              {formatPrice(displayPrice)}
            </span>
            {discount > 0 && (
              <span className="text-xs text-gray-400 line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          {/* Add to cart button */}
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0 || addingToCart}
            className={`w-full py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 ${
              product.stock === 0
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed dark:bg-gray-700'
                : 'bg-amazon-orange hover:bg-yellow-400 text-amazon-blue shadow-sm hover:shadow-md'
            }`}
          >
            {addingToCart ? (
              <span className="w-4 h-4 border-2 border-amazon-blue border-t-transparent rounded-full animate-spin" />
            ) : (
              <FiShoppingCart className="text-base" />
            )}
            {product.stock === 0 ? 'Out of Stock' : addingToCart ? 'Adding...' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </Link>
  )
}
