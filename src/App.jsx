import { Routes, Route } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import Spinner from './components/ui/Spinner'
import ProtectedRoute from './components/auth/ProtectedRoute'
import AdminRoute from './components/auth/AdminRoute'
import ScrollToTop from './components/ui/ScrollToTop'

// Lazy-load pages for code splitting (faster initial load)
const Home          = lazy(() => import('./pages/Home'))
const Products      = lazy(() => import('./pages/Products'))
const ProductDetail = lazy(() => import('./pages/ProductDetail'))
const Cart          = lazy(() => import('./pages/Cart'))
const Wishlist      = lazy(() => import('./pages/Wishlist'))
const Checkout      = lazy(() => import('./pages/Checkout'))
const OrderHistory  = lazy(() => import('./pages/OrderHistory'))
const OrderDetail   = lazy(() => import('./pages/OrderDetail'))
const Login         = lazy(() => import('./pages/Login'))
const Register      = lazy(() => import('./pages/Register'))
const Profile       = lazy(() => import('./pages/Profile'))
const NotFound      = lazy(() => import('./pages/NotFound'))

// Admin pages
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'))
const AdminProducts  = lazy(() => import('./pages/admin/ManageProducts'))
const AdminOrders    = lazy(() => import('./pages/admin/ManageOrders'))
const AdminUsers     = lazy(() => import('./pages/admin/ManageUsers'))

const PageLoader = () => (
  <div className="min-h-[60vh] flex items-center justify-center">
    <Spinner size="lg" />
  </div>
)

export default function App() {
  return (
    <div className="flex flex-col min-h-screen bg-amazon-light dark:bg-gray-950">
      <ScrollToTop />
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public */}
            <Route path="/"                  element={<Home />} />
            <Route path="/products"          element={<Products />} />
            <Route path="/products/:id"      element={<ProductDetail />} />
            <Route path="/login"             element={<Login />} />
            <Route path="/register"          element={<Register />} />

            {/* Protected (must be logged in) */}
            <Route element={<ProtectedRoute />}>
              <Route path="/cart"            element={<Cart />} />
              <Route path="/wishlist"        element={<Wishlist />} />
              <Route path="/checkout"        element={<Checkout />} />
              <Route path="/orders"          element={<OrderHistory />} />
              <Route path="/orders/:id"      element={<OrderDetail />} />
              <Route path="/profile"         element={<Profile />} />
            </Route>

            {/* Admin only */}
            <Route element={<AdminRoute />}>
              <Route path="/admin"           element={<AdminDashboard />} />
              <Route path="/admin/products"  element={<AdminProducts />} />
              <Route path="/admin/orders"    element={<AdminOrders />} />
              <Route path="/admin/users"     element={<AdminUsers />} />
            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}
