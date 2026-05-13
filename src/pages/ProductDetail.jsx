import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  FiHeart, FiShoppingCart, FiShare2, FiTruck, FiShield,
  FiRefreshCw, FiStar, FiChevronLeft, FiChevronRight,
} from 'react-icons/fi'
import { FaHeart } from 'react-icons/fa'
import api from '../utils/api'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import { useAuth } from '../context/AuthContext'
import { formatPrice, formatDate, calcDiscount } from '../utils/helpers'
import StarRating from '../components/ui/StarRating'
import { ProductDetailSkeleton } from '../components/ui/Skeleton'
import ProductCard from '../components/ui/ProductCard'
import toast from 'react-hot-toast'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const { toggleWishlist, isInWishlist } = useWishlist()
  const { user } = useAuth()

  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [activeImg, setActiveImg] = useState(0)
  const [addingToCart, setAddingToCart] = useState(false)
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' })
  const [submittingReview, setSubmittingReview] = useState(false)
  const [activeTab, setActiveTab] = useState('description')

  useEffect(() => {
    fetchProduct()
    window.scrollTo(0, 0)
  }, [id])

  const fetchProduct = async () => {
    setLoading(true)
    try {
      const { data } = await api.get(`/products/${id}`)
      setProduct(data.product)
      setActiveImg(0)
      // Fetch related products by category
      if (data.product?.category) {
        const rel = await api.get(`/products?category=${data.product.category}&limit=4`)
        setRelated(rel.data.products.filter(p => p._id !== id))
      }
    } catch {
      navigate('/products')
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = async () => {
    setAddingToCart(true)
    await addToCart(product._id, quantity)
    setAddingToCart(false)
  }

  const handleBuyNow = async () => {
    const success = await addToCart(product._id, quantity)
    if (success !== false) navigate('/cart')
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    if (!user) { toast.error('Please login to submit a review'); return }
    if (!reviewForm.comment.trim()) { toast.error('Please write a comment'); return }
    setSubmittingReview(true)
    try {
      await api.post(`/products/${id}/reviews`, reviewForm)
      toast.success('Review submitted!')
      setReviewForm({ rating: 5, comment: '' })
      fetchProduct()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review')
    } finally { setSubmittingReview(false) }
  }

  if (loading) return <ProductDetailSkeleton />
  if (!product) return null

  const images = product.images?.length > 0
    ? product.images
    : [{ url: `https://placehold.co/600x600/f3f3f3/999?text=${encodeURIComponent(product.name)}` }]

  const discount = product.discountPrice ? calcDiscount(product.price, product.discountPrice) : 0
  const displayPrice = product.discountPrice || product.price
  const inWishlist = isInWishlist(product._id)

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in">

      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 mb-6 flex items-center gap-1 flex-wrap">
        <Link to="/" className="hover:text-amazon-orange transition">Home</Link>
        <span>/</span>
        <Link to="/products" className="hover:text-amazon-orange transition">Products</Link>
        <span>/</span>
        <Link to={`/products?category=${product.category}`} className="hover:text-amazon-orange transition">{product.category}</Link>
        <span>/</span>
        <span className="text-gray-700 dark:text-gray-300 truncate max-w-[200px]">{product.name}</span>
      </nav>

      {/* ── Main Section ─────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-12">

        {/* Image Gallery */}
        <div className="space-y-3">
          {/* Main image */}
          <div className="relative bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700 aspect-square group">
            <img
              src={images[activeImg]?.url}
              alt={product.name}
              className="w-full h-full object-contain p-6 transition-transform duration-300 group-hover:scale-105"
              onError={e => { e.target.src = `https://placehold.co/600x600/f3f3f3/999?text=No+Image` }}
            />

            {/* Nav arrows for multiple images */}
            {images.length > 1 && (
              <>
                <button
                  onClick={() => setActiveImg(i => (i - 1 + images.length) % images.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/80 rounded-full shadow flex items-center justify-center hover:bg-white transition opacity-0 group-hover:opacity-100"
                >
                  <FiChevronLeft />
                </button>
                <button
                  onClick={() => setActiveImg(i => (i + 1) % images.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/80 rounded-full shadow flex items-center justify-center hover:bg-white transition opacity-0 group-hover:opacity-100"
                >
                  <FiChevronRight />
                </button>
              </>
            )}

            {/* Discount badge */}
            {discount > 0 && (
              <div className="absolute top-4 left-4 bg-red-500 text-white text-sm font-bold px-3 py-1 rounded-full">
                -{discount}% OFF
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition ${
                    i === activeImg ? 'border-amazon-orange' : 'border-gray-200 dark:border-gray-700'
                  }`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-contain p-1" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-5">
          {/* Brand & name */}
          <div>
            <p className="text-sm text-amazon-teal font-semibold hover:underline cursor-pointer">
              {product.brand}
            </p>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mt-1 leading-tight">
              {product.name}
            </h1>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-3 flex-wrap">
            <StarRating rating={product.ratings} numReviews={product.numReviews} size="md" />
            <span className="text-sm text-gray-500">·</span>
            <span className="text-sm text-gray-500">Sold by <span className="font-medium text-gray-700 dark:text-gray-300">{product.seller}</span></span>
          </div>

          {/* Price */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-3xl font-extrabold text-gray-900 dark:text-white">
                {formatPrice(displayPrice)}
              </span>
              {discount > 0 && (
                <>
                  <span className="text-lg text-gray-400 line-through">{formatPrice(product.price)}</span>
                  <span className="text-green-600 font-semibold text-sm">
                    Save {formatPrice(product.price - displayPrice)} ({discount}%)
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-1">Inclusive of all taxes · Free delivery on orders above ₹499</p>
          </div>

          {/* Stock status */}
          <div className={`flex items-center gap-2 font-semibold text-sm ${
            product.stock > 0 ? 'text-green-600' : 'text-red-500'
          }`}>
            <div className={`w-2 h-2 rounded-full ${product.stock > 0 ? 'bg-green-500' : 'bg-red-500'}`} />
            {product.stock > 0
              ? product.stock <= 5
                ? `Only ${product.stock} left in stock!`
                : 'In Stock'
              : 'Out of Stock'}
          </div>

          {/* Quantity selector */}
          {product.stock > 0 && (
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Qty:</span>
              <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition font-bold text-lg"
                >−</button>
                <span className="px-4 py-2 font-semibold text-gray-900 dark:text-white min-w-[40px] text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                  className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition font-bold text-lg"
                >+</button>
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex gap-3 flex-wrap">
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0 || addingToCart}
              className="flex-1 min-w-[140px] flex items-center justify-center gap-2 bg-amazon-orange hover:bg-yellow-400 text-amazon-blue font-bold py-3 px-6 rounded-xl transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow"
            >
              {addingToCart
                ? <span className="w-5 h-5 border-2 border-amazon-blue border-t-transparent rounded-full animate-spin" />
                : <FiShoppingCart className="text-lg" />
              }
              {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>

            <button
              onClick={handleBuyNow}
              disabled={product.stock === 0}
              className="flex-1 min-w-[140px] btn-secondary py-3 px-6 rounded-xl disabled:opacity-50"
            >
              Buy Now
            </button>

            <button
              onClick={() => toggleWishlist(product._id)}
              className={`p-3 rounded-xl border-2 transition ${
                inWishlist
                  ? 'border-red-400 text-red-500 bg-red-50 dark:bg-red-900/20'
                  : 'border-gray-300 dark:border-gray-600 text-gray-500 hover:border-red-400 hover:text-red-500'
              }`}
              title={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              {inWishlist ? <FaHeart /> : <FiHeart />}
            </button>

            <button
              onClick={() => { navigator.clipboard?.writeText(window.location.href); toast.success('Link copied!') }}
              className="p-3 rounded-xl border-2 border-gray-300 dark:border-gray-600 text-gray-500 hover:border-gray-500 transition"
              title="Share"
            >
              <FiShare2 />
            </button>
          </div>

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: <FiTruck className="text-green-600" />, label: 'Free Delivery' },
              { icon: <FiShield className="text-blue-600" />, label: 'Secure Payment' },
              { icon: <FiRefreshCw className="text-orange-500" />, label: 'Easy Returns' },
            ].map(({ icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-1 bg-gray-50 dark:bg-gray-800 rounded-lg p-3 text-center">
                <span className="text-xl">{icon}</span>
                <span className="text-[11px] text-gray-600 dark:text-gray-400 font-medium">{label}</span>
              </div>
            ))}
          </div>

          {/* Tags */}
          {product.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {product.tags.map(tag => (
                <span key={tag} className="badge bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs px-2 py-1">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Tabs: Description / Specs / Reviews ─────────── */}
      <div className="card mb-10">
        <div className="flex border-b border-gray-100 dark:border-gray-700 overflow-x-auto">
          {[
            { key: 'description', label: 'Description' },
            { key: 'specs',       label: 'Specifications' },
            { key: 'reviews',     label: `Reviews (${product.numReviews})` },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-6 py-4 text-sm font-semibold whitespace-nowrap transition border-b-2 -mb-px ${
                activeTab === tab.key
                  ? 'border-amazon-orange text-amazon-orange'
                  : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* Description tab */}
          {activeTab === 'description' && (
            <div className="prose dark:prose-invert max-w-none">
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>
          )}

          {/* Specs tab */}
          {activeTab === 'specs' && (
            <div>
              {product.specifications && Object.keys(product.specifications).length > 0 ? (
                <table className="w-full text-sm">
                  <tbody>
                    {[...product.specifications.entries()].map(([key, val]) => (
                      <tr key={key} className="border-b border-gray-100 dark:border-gray-700">
                        <td className="py-3 pr-4 font-semibold text-gray-700 dark:text-gray-300 w-1/3">{key}</td>
                        <td className="py-3 text-gray-600 dark:text-gray-400">{val}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table className="w-full text-sm">
                  <tbody>
                    {[
                      ['Brand', product.brand],
                      ['Category', product.category],
                      ['Seller', product.seller],
                      ['Stock', `${product.stock} units`],
                    ].map(([k, v]) => (
                      <tr key={k} className="border-b border-gray-100 dark:border-gray-700">
                        <td className="py-3 pr-4 font-semibold text-gray-700 dark:text-gray-300 w-1/3">{k}</td>
                        <td className="py-3 text-gray-600 dark:text-gray-400">{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* Reviews tab */}
          {activeTab === 'reviews' && (
            <div className="space-y-6">
              {/* Rating summary */}
              <div className="flex items-center gap-6 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                <div className="text-center">
                  <div className="text-5xl font-extrabold text-gray-900 dark:text-white">
                    {product.ratings.toFixed(1)}
                  </div>
                  <StarRating rating={product.ratings} showCount={false} size="md" />
                  <p className="text-sm text-gray-500 mt-1">{product.numReviews} reviews</p>
                </div>
                <div className="flex-1 space-y-1">
                  {[5, 4, 3, 2, 1].map(star => {
                    const count = product.reviews?.filter(r => Math.floor(r.rating) === star).length || 0
                    const pct = product.numReviews ? (count / product.numReviews) * 100 : 0
                    return (
                      <div key={star} className="flex items-center gap-2 text-sm">
                        <span className="w-4 text-gray-500">{star}</span>
                        <span className="text-amazon-orange">★</span>
                        <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div className="bg-amazon-orange h-2 rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-gray-500 w-6">{count}</span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Write a review */}
              {user ? (
                <form onSubmit={handleReviewSubmit} className="card p-4 space-y-3">
                  <h4 className="font-semibold text-gray-900 dark:text-white">Write a Review</h4>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Rating</label>
                    <div className="flex gap-2">
                      {[1,2,3,4,5].map(star => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewForm(f => ({ ...f, rating: star }))}
                          className={`text-2xl transition-transform hover:scale-110 ${
                            star <= reviewForm.rating ? 'text-amazon-orange' : 'text-gray-300'
                          }`}
                        >★</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Comment</label>
                    <textarea
                      value={reviewForm.comment}
                      onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                      rows={3}
                      placeholder="Share your experience..."
                      className="input resize-none"
                      maxLength={500}
                    />
                    <p className="text-xs text-gray-400 mt-1 text-right">{reviewForm.comment.length}/500</p>
                  </div>
                  <button type="submit" disabled={submittingReview} className="btn-primary">
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              ) : (
                <div className="text-center py-6 text-sm text-gray-500">
                  <Link to="/login" className="text-amazon-orange hover:underline">Login</Link> to write a review
                </div>
              )}

              {/* Reviews list */}
              {product.reviews?.length > 0 ? (
                <div className="space-y-4">
                  {[...product.reviews].reverse().map(review => (
                    <div key={review._id} className="border-b border-gray-100 dark:border-gray-700 pb-4">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-full bg-amazon-orange/20 flex items-center justify-center text-amazon-orange font-bold flex-shrink-0">
                          {review.name?.[0]?.toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <span className="font-semibold text-sm text-gray-900 dark:text-white">{review.name}</span>
                            <span className="text-xs text-gray-400">{formatDate(review.createdAt)}</span>
                          </div>
                          <StarRating rating={review.rating} showCount={false} />
                          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{review.comment}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <div className="text-4xl mb-2">💬</div>
                  <p>No reviews yet. Be the first to review!</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Related Products ─────────────────────────── */}
      {related.length > 0 && (
        <section>
          <h2 className="section-title mb-6">Related Products</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {related.slice(0, 4).map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  )
}
