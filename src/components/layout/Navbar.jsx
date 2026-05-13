import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
  FiSearch, FiShoppingCart, FiHeart, FiUser, FiMenu,
  FiX, FiChevronDown, FiLogOut, FiSettings, FiPackage,
  FiGrid, FiSun, FiMoon,
} from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { useWishlist } from '../../context/WishlistContext'
import { useTheme } from '../../context/ThemeContext'

const CATEGORIES = [
  'Electronics', 'Clothing', 'Books', 'Home & Kitchen',
  'Sports', 'Beauty', 'Toys', 'Grocery', 'Furniture',
]

export default function Navbar() {
  const [searchQuery, setSearchQuery] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [catMenuOpen, setCatMenuOpen] = useState(false)
  const { user, logout, isAdmin } = useAuth()
  const { cartCount } = useCart()
  const { wishlist } = useWishlist()
  const { isDark, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const userMenuRef = useRef(null)

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Close mobile menu on route change
  useEffect(() => { setMobileMenuOpen(false) }, [location])

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/products?keyword=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  const handleLogout = () => {
    logout()
    setUserMenuOpen(false)
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-50 shadow-md">
      {/* ── Top Bar (dark blue) ────────────────────────── */}
      <div className="bg-amazon-blue text-white">
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center gap-3">

          {/* Logo */}
          <Link to="/" className="flex-shrink-0 flex items-center gap-1.5">
            <span className="text-2xl font-extrabold tracking-tight">
              Shop<span className="text-amazon-orange">Kart</span>
            </span>
          </Link>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex-1 flex max-w-2xl mx-auto">
            <div className="flex w-full rounded-lg overflow-hidden shadow">
              <button
                type="button"
                className="bg-amazon-yellow text-amazon-blue px-3 text-sm font-medium flex items-center gap-1 hover:bg-yellow-400 transition"
                onClick={() => setCatMenuOpen(!catMenuOpen)}
              >
                All <FiChevronDown className="text-xs" />
              </button>
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search ShopKart..."
                className="flex-1 px-4 py-2 text-gray-900 text-sm focus:outline-none"
              />
              <button
                type="submit"
                className="bg-amazon-orange hover:bg-yellow-500 px-4 transition"
              >
                <FiSearch className="text-amazon-blue text-lg" />
              </button>
            </div>
          </form>

          {/* Right Icons */}
          <div className="flex items-center gap-1 ml-auto">

            {/* Dark mode toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-white/10 transition hidden sm:block"
              title="Toggle dark mode"
            >
              {isDark ? <FiSun className="text-amazon-yellow" /> : <FiMoon />}
            </button>

            {/* Wishlist */}
            <Link
              to="/wishlist"
              className="relative p-2 rounded-lg hover:bg-white/10 transition hidden sm:flex items-center gap-1"
            >
              <FiHeart className="text-xl" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-amazon-orange text-amazon-blue text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">
                  {wishlist.length > 9 ? '9+' : wishlist.length}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              to="/cart"
              className="relative p-2 rounded-lg hover:bg-white/10 transition flex items-center gap-1"
            >
              <FiShoppingCart className="text-xl" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-amazon-orange text-amazon-blue text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center font-bold px-1">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
              <span className="hidden md:inline text-sm font-semibold">Cart</span>
            </Link>

            {/* User Menu */}
            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-1.5 p-2 rounded-lg hover:bg-white/10 transition"
                >
                  <div className="w-7 h-7 bg-amazon-orange rounded-full flex items-center justify-center text-amazon-blue font-bold text-sm">
                    {user.name[0].toUpperCase()}
                  </div>
                  <span className="hidden md:inline text-sm font-medium max-w-[80px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                  <FiChevronDown className={`text-xs transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 py-2 animate-fade-in">
                    <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-700">
                      <p className="font-semibold text-gray-900 dark:text-white text-sm">{user.name}</p>
                      <p className="text-xs text-gray-500 truncate">{user.email}</p>
                    </div>
                    <MenuItem to="/profile" icon={<FiUser />} label="My Profile" onClick={() => setUserMenuOpen(false)} />
                    <MenuItem to="/orders" icon={<FiPackage />} label="My Orders" onClick={() => setUserMenuOpen(false)} />
                    <MenuItem to="/wishlist" icon={<FiHeart />} label="Wishlist" onClick={() => setUserMenuOpen(false)} />
                    {isAdmin && (
                      <>
                        <hr className="my-1 border-gray-100 dark:border-gray-700" />
                        <MenuItem to="/admin" icon={<FiGrid />} label="Admin Dashboard" onClick={() => setUserMenuOpen(false)} />
                      </>
                    )}
                    <hr className="my-1 border-gray-100 dark:border-gray-700" />
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition text-sm"
                    >
                      <FiLogOut /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="text-sm font-medium hover:text-amazon-yellow transition hidden sm:block">
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="bg-amazon-orange text-amazon-blue text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-yellow-400 transition"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg hover:bg-white/10 transition sm:hidden"
            >
              {mobileMenuOpen ? <FiX className="text-xl" /> : <FiMenu className="text-xl" />}
            </button>
          </div>
        </div>
      </div>

      {/* ── Category Bar ──────────────────────────────── */}
      <div className="bg-amazon-navy text-white">
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-1 overflow-x-auto py-1 scrollbar-none">
          <Link
            to="/products"
            className="flex-shrink-0 text-xs px-3 py-1.5 rounded hover:bg-white/10 transition whitespace-nowrap font-medium"
          >
            🏪 All Products
          </Link>
          {CATEGORIES.map(cat => (
            <Link
              key={cat}
              to={`/products?category=${cat}`}
              className="flex-shrink-0 text-xs px-3 py-1.5 rounded hover:bg-white/10 transition whitespace-nowrap"
            >
              {cat}
            </Link>
          ))}
          {isAdmin && (
            <Link
              to="/admin"
              className="flex-shrink-0 text-xs px-3 py-1.5 rounded bg-amazon-orange/20 text-amazon-orange hover:bg-amazon-orange/30 transition whitespace-nowrap font-semibold ml-auto"
            >
              ⚙️ Admin
            </Link>
          )}
        </div>
      </div>

      {/* ── Mobile Menu ───────────────────────────────── */}
      {mobileMenuOpen && (
        <div className="bg-amazon-blue text-white border-t border-white/10 animate-slide-up sm:hidden">
          <div className="px-4 py-3 space-y-1">
            <form onSubmit={handleSearch} className="flex mb-3">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="flex-1 px-3 py-2 text-gray-900 rounded-l-lg text-sm focus:outline-none"
              />
              <button type="submit" className="bg-amazon-orange px-3 rounded-r-lg">
                <FiSearch className="text-amazon-blue" />
              </button>
            </form>
            {!user ? (
              <>
                <Link to="/login" className="block py-2 text-sm">Sign In</Link>
                <Link to="/register" className="block py-2 text-sm">Create Account</Link>
              </>
            ) : (
              <>
                <p className="text-xs text-gray-400 py-1">Signed in as {user.name}</p>
                <Link to="/profile" className="block py-2 text-sm">Profile</Link>
                <Link to="/orders" className="block py-2 text-sm">My Orders</Link>
                <Link to="/wishlist" className="block py-2 text-sm">Wishlist</Link>
                {isAdmin && <Link to="/admin" className="block py-2 text-sm text-amazon-orange">Admin Dashboard</Link>}
                <button onClick={handleLogout} className="block py-2 text-sm text-red-400">Logout</button>
              </>
            )}
            <button onClick={toggleTheme} className="flex items-center gap-2 py-2 text-sm">
              {isDark ? <FiSun /> : <FiMoon />} {isDark ? 'Light Mode' : 'Dark Mode'}
            </button>
          </div>
        </div>
      )}
    </header>
  )
}

// Helper: dropdown menu item
function MenuItem({ to, icon, label, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="flex items-center gap-3 px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition text-sm"
    >
      <span className="text-gray-400">{icon}</span>
      {label}
    </Link>
  )
}
