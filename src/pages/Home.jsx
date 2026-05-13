import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiArrowRight, FiTruck, FiShield, FiRefreshCw, FiHeadphones } from 'react-icons/fi'
import api from '../utils/api'
import ProductCard from '../components/ui/ProductCard'
import { ProductCardSkeleton } from '../components/ui/Skeleton'
import { formatPrice } from '../utils/helpers'

const CATEGORIES = [
  { name: 'Electronics',    icon: '📱', color: 'from-blue-500 to-blue-600',    bg: 'bg-blue-50 dark:bg-blue-900/20' },
  { name: 'Clothing',       icon: '👗', color: 'from-pink-500 to-rose-500',    bg: 'bg-pink-50 dark:bg-pink-900/20' },
  { name: 'Books',          icon: '📚', color: 'from-amber-500 to-yellow-500', bg: 'bg-amber-50 dark:bg-amber-900/20' },
  { name: 'Home & Kitchen', icon: '🏠', color: 'from-green-500 to-emerald-500',bg: 'bg-green-50 dark:bg-green-900/20' },
  { name: 'Sports',         icon: '⚽', color: 'from-orange-500 to-red-500',   bg: 'bg-orange-50 dark:bg-orange-900/20' },
  { name: 'Beauty',         icon: '💄', color: 'from-purple-500 to-violet-500',bg: 'bg-purple-50 dark:bg-purple-900/20' },
  { name: 'Toys',           icon: '🧸', color: 'from-teal-500 to-cyan-500',    bg: 'bg-teal-50 dark:bg-teal-900/20' },
  { name: 'Grocery',        icon: '🛒', color: 'from-lime-500 to-green-500',   bg: 'bg-lime-50 dark:bg-lime-900/20' },
]

const HERO_SLIDES = [
  {
    title: 'Discover Top Deals',
    subtitle: 'Up to 70% off on Electronics',
    cta: 'Shop Electronics',
    link: '/products?category=Electronics',
    bg: 'from-amazon-blue via-blue-900 to-blue-800',
    emoji: '📱',
  },
  {
    title: 'Fashion Forward',
    subtitle: 'New arrivals every week',
    cta: 'Explore Fashion',
    link: '/products?category=Clothing',
    bg: 'from-purple-900 via-pink-900 to-rose-900',
    emoji: '👗',
  },
  {
    title: 'Kitchen Essentials',
    subtitle: 'Upgrade your home with premium picks',
    cta: 'Shop Home',
    link: '/products?category=Home+%26+Kitchen',
    bg: 'from-emerald-900 via-teal-900 to-cyan-900',
    emoji: '🍳',
  },
]

const PERKS = [
  { icon: <FiTruck />,       label: 'Free Delivery',     desc: 'On orders above ₹499' },
  { icon: <FiShield />,      label: 'Secure Payment',    desc: '100% safe & encrypted' },
  { icon: <FiRefreshCw />,   label: 'Easy Returns',      desc: '30-day return policy' },
  { icon: <FiHeadphones />,  label: '24/7 Support',      desc: 'We\'re here to help' },
]

export default function Home() {
  const [featured, setFeatured] = useState([])
  const [newArrivals, setNewArrivals] = useState([])
  const [loading, setLoading] = useState(true)
  const [heroIndex, setHeroIndex] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const [featRes, newRes] = await Promise.all([
          api.get('/products/featured'),
          api.get('/products?sort=-createdAt&limit=8'),
        ])
        setFeatured(featRes.data.products)
        setNewArrivals(newRes.data.products)
      } catch { /* silent */ }
      finally { setLoading(false) }
    }
    fetchProducts()
  }, [])

  // Auto-advance hero slides
  useEffect(() => {
    const t = setInterval(() => setHeroIndex(i => (i + 1) % HERO_SLIDES.length), 5000)
    return () => clearInterval(t)
  }, [])

  const slide = HERO_SLIDES[heroIndex]

  return (
    <div className="animate-fade-in">

      {/* ── Hero Banner ─────────────────────────────────── */}
      <section className={`relative bg-gradient-to-r ${slide.bg} text-white overflow-hidden transition-all duration-700`}>
        <div className="max-w-7xl mx-auto px-4 py-16 md:py-24 flex flex-col md:flex-row items-center gap-8">
          <div className="flex-1 animate-slide-up">
            <p className="text-amazon-yellow text-sm font-semibold uppercase tracking-widest mb-3">
              Best Deals 2024
            </p>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-4">
              {slide.title}
            </h1>
            <p className="text-lg md:text-xl text-white/80 mb-8">{slide.subtitle}</p>
            <div className="flex gap-4 flex-wrap">
              <Link
                to={slide.link}
                className="bg-amazon-orange hover:bg-yellow-400 text-amazon-blue font-bold px-8 py-3 rounded-xl text-lg transition-all duration-200 active:scale-95 shadow-lg"
              >
                {slide.cta}
              </Link>
              <Link
                to="/products"
                className="border-2 border-white/40 hover:border-white text-white px-8 py-3 rounded-xl text-lg transition"
              >
                Browse All
              </Link>
            </div>
          </div>
          <div className="text-[120px] md:text-[180px] leading-none select-none opacity-90 animate-pulse-soft">
            {slide.emoji}
          </div>
        </div>

        {/* Slide indicators */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setHeroIndex(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === heroIndex ? 'w-8 bg-amazon-orange' : 'w-3 bg-white/40'
              }`}
            />
          ))}
        </div>
      </section>

      {/* ── Perks Bar ───────────────────────────────────── */}
      <section className="bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-5 grid grid-cols-2 md:grid-cols-4 gap-4">
          {PERKS.map(({ icon, label, desc }) => (
            <div key={label} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amazon-orange/10 flex items-center justify-center text-amazon-orange text-xl flex-shrink-0">
                {icon}
              </div>
              <div>
                <p className="font-semibold text-sm text-gray-800 dark:text-white">{label}</p>
                <p className="text-xs text-gray-500">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Categories Grid ─────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="section-title">Shop by Category</h2>
          <Link to="/products" className="text-sm text-amazon-orange hover:underline flex items-center gap-1">
            View all <FiArrowRight className="text-xs" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {CATEGORIES.map(({ name, icon, bg }) => (
            <Link
              key={name}
              to={`/products?category=${encodeURIComponent(name)}`}
              className={`${bg} rounded-xl p-4 flex flex-col items-center gap-2 hover:scale-105 transition-transform duration-200 cursor-pointer text-center group`}
            >
              <span className="text-3xl">{icon}</span>
              <span className="text-xs font-semibold text-gray-700 dark:text-gray-200 leading-tight group-hover:text-amazon-orange transition-colors">
                {name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Featured Products ────────────────────────────── */}
      <section className="bg-white dark:bg-gray-800/50 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="section-title">✦ Featured Products</h2>
              <p className="text-sm text-gray-500 mt-1">Hand-picked top deals for you</p>
            </div>
            <Link to="/products?featured=true" className="text-sm text-amazon-orange hover:underline flex items-center gap-1">
              See all <FiArrowRight className="text-xs" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {featured.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* ── Promo Banner ─────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gradient-to-r from-orange-500 to-rose-500 rounded-2xl p-8 text-white flex items-center justify-between overflow-hidden relative">
            <div>
              <p className="text-sm font-semibold opacity-80 mb-1">Limited Time</p>
              <h3 className="text-2xl font-extrabold mb-2">Flash Sale 🔥</h3>
              <p className="text-sm opacity-80 mb-4">Up to 60% off on Electronics</p>
              <Link to="/products?category=Electronics" className="bg-white text-orange-600 font-bold text-sm px-5 py-2 rounded-lg hover:bg-orange-50 transition">
                Shop Now
              </Link>
            </div>
            <div className="text-8xl opacity-20 absolute -right-4 -bottom-4">⚡</div>
          </div>
          <div className="bg-gradient-to-r from-violet-600 to-indigo-600 rounded-2xl p-8 text-white flex items-center justify-between overflow-hidden relative">
            <div>
              <p className="text-sm font-semibold opacity-80 mb-1">New Arrivals</p>
              <h3 className="text-2xl font-extrabold mb-2">Fresh Picks 🌟</h3>
              <p className="text-sm opacity-80 mb-4">Explore the latest in fashion & lifestyle</p>
              <Link to="/products?sort=-createdAt" className="bg-white text-violet-600 font-bold text-sm px-5 py-2 rounded-lg hover:bg-violet-50 transition">
                Explore
              </Link>
            </div>
            <div className="text-8xl opacity-20 absolute -right-4 -bottom-4">✨</div>
          </div>
        </div>
      </section>

      {/* ── New Arrivals ─────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 pb-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="section-title">New Arrivals</h2>
            <p className="text-sm text-gray-500 mt-1">Just landed in the store</p>
          </div>
          <Link to="/products?sort=-createdAt" className="text-sm text-amazon-orange hover:underline flex items-center gap-1">
            See all <FiArrowRight className="text-xs" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {newArrivals.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
      </section>
    </div>
  )
}
