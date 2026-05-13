import { Link, useNavigate } from 'react-router-dom'
import { FiArrowLeft, FiHome, FiSearch } from 'react-icons/fi'

export default function NotFound() {
  const navigate = useNavigate()
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 animate-fade-in">
      <div className="text-center max-w-md">
        {/* Big 404 */}
        <div className="relative mb-8">
          <p className="text-[120px] font-extrabold text-gray-100 dark:text-gray-800 leading-none select-none">
            404
          </p>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-5xl">🛒</span>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Page Not Found
        </h1>
        <p className="text-gray-500 mb-8">
          Oops! The page you're looking for doesn't exist or has been moved.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate(-1)}
            className="btn-outline flex items-center justify-center gap-2"
          >
            <FiArrowLeft /> Go Back
          </button>
          <Link
            to="/"
            className="btn-primary flex items-center justify-center gap-2"
          >
            <FiHome /> Back to Home
          </Link>
          <Link
            to="/products"
            className="btn-secondary flex items-center justify-center gap-2"
          >
            <FiSearch /> Browse Products
          </Link>
        </div>
      </div>
    </div>
  )
}
