import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FiFilter, FiX, FiChevronDown, FiChevronUp, FiGrid, FiList } from 'react-icons/fi'
import api from '../utils/api'
import ProductCard from '../components/ui/ProductCard'
import { ProductCardSkeleton } from '../components/ui/Skeleton'
import Pagination from '../components/ui/Pagination'
import { formatPrice } from '../utils/helpers'

const CATEGORIES = ['Electronics','Clothing','Books','Home & Kitchen','Sports','Beauty','Toys','Grocery','Furniture','Automotive']
const SORT_OPTIONS = [
  { label: 'Newest First',       value: '-createdAt' },
  { label: 'Price: Low to High', value: 'price' },
  { label: 'Price: High to Low', value: '-price' },
  { label: 'Top Rated',          value: '-ratings' },
  { label: 'Most Reviewed',      value: '-numReviews' },
]

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [expandedSections, setExpandedSections] = useState({ category: true, price: true, rating: true })

  // Read current filters from URL params
  const currentCategory = searchParams.get('category') || ''
  const currentKeyword  = searchParams.get('keyword') || ''
  const currentSort     = searchParams.get('sort') || '-createdAt'
  const currentPage     = Number(searchParams.get('page')) || 1
  const currentMin      = searchParams.get('minPrice') || ''
  const currentMax      = searchParams.get('maxPrice') || ''
  const currentRating   = searchParams.get('ratings') || ''

  // Local state for price range inputs
  const [priceRange, setPriceRange] = useState({ min: currentMin, max: currentMax })

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (currentKeyword)  params.set('keyword',  currentKeyword)
      if (currentCategory) params.set('category', currentCategory)
      if (currentSort)     params.set('sort',     currentSort)
      if (currentPage > 1) params.set('page',     currentPage)
      if (currentMin)      params.set('minPrice', currentMin)
      if (currentMax)      params.set('maxPrice', currentMax)
      if (currentRating)   params.set('ratings',  currentRating)
      params.set('limit', '12')

      const { data } = await api.get(`/products?${params.toString()}`)
      setProducts(data.products)
      setTotalPages(data.totalPages)
      setTotal(data.total)
    } catch { /* silent */ }
    finally { setLoading(false) }
  }, [searchParams])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value); else next.delete(key)
    next.delete('page') // reset page on filter change
    setSearchParams(next)
  }

  const applyPriceFilter = () => {
    const next = new URLSearchParams(searchParams)
    if (priceRange.min) next.set('minPrice', priceRange.min); else next.delete('minPrice')
    if (priceRange.max) next.set('maxPrice', priceRange.max); else next.delete('maxPrice')
    next.delete('page')
    setSearchParams(next)
  }

  const clearAllFilters = () => {
    setPriceRange({ min: '', max: '' })
    setSearchParams({})
  }

  const hasActiveFilters = currentCategory || currentMin || currentMax || currentRating

  const toggleSection = (key) =>
    setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }))

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {currentKeyword ? `Results for "${currentKeyword}"` : currentCategory || 'All Products'}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {loading ? 'Loading...' : `${total.toLocaleString()} products found`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Sort */}
          <select
            value={currentSort}
            onChange={e => updateParam('sort', e.target.value)}
            className="input py-2 text-sm w-auto"
          >
            {SORT_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>

          {/* Filter toggle (mobile) */}
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="flex items-center gap-2 btn-outline text-sm py-2 lg:hidden"
          >
            <FiFilter /> Filters
            {hasActiveFilters && (
              <span className="w-2 h-2 rounded-full bg-amazon-orange" />
            )}
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* ── Sidebar Filters ─────────────────────────── */}
        <aside className={`
          lg:block flex-shrink-0 w-64
          ${filtersOpen ? 'block fixed inset-0 z-40 overflow-y-auto' : 'hidden'}
          lg:relative lg:z-auto
        `}>
          {/* Mobile backdrop */}
          {filtersOpen && (
            <div
              className="fixed inset-0 bg-black/50 lg:hidden"
              onClick={() => setFiltersOpen(false)}
            />
          )}

          <div className={`
            card p-4 space-y-5
            ${filtersOpen ? 'fixed right-0 top-0 bottom-0 w-72 z-50 overflow-y-auto rounded-none rounded-l-2xl animate-slide-up' : ''}
            lg:static lg:w-auto lg:rounded-xl
          `}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900 dark:text-white">Filters</h3>
              <div className="flex gap-2">
                {hasActiveFilters && (
                  <button onClick={clearAllFilters} className="text-xs text-amazon-orange hover:underline">
                    Clear all
                  </button>
                )}
                <button onClick={() => setFiltersOpen(false)} className="lg:hidden text-gray-400">
                  <FiX />
                </button>
              </div>
            </div>

            {/* Category filter */}
            <FilterSection
              title="Category"
              expanded={expandedSections.category}
              onToggle={() => toggleSection('category')}
            >
              <div className="space-y-1">
                <label className="flex items-center gap-2 cursor-pointer hover:text-amazon-orange transition">
                  <input
                    type="radio"
                    name="category"
                    checked={!currentCategory}
                    onChange={() => updateParam('category', '')}
                    className="accent-amazon-orange"
                  />
                  <span className="text-sm">All Categories</span>
                </label>
                {CATEGORIES.map(cat => (
                  <label key={cat} className="flex items-center gap-2 cursor-pointer hover:text-amazon-orange transition">
                    <input
                      type="radio"
                      name="category"
                      checked={currentCategory === cat}
                      onChange={() => updateParam('category', cat)}
                      className="accent-amazon-orange"
                    />
                    <span className="text-sm">{cat}</span>
                  </label>
                ))}
              </div>
            </FilterSection>

            {/* Price Range */}
            <FilterSection
              title="Price Range"
              expanded={expandedSections.price}
              onToggle={() => toggleSection('price')}
            >
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Min ₹"
                    value={priceRange.min}
                    onChange={e => setPriceRange(p => ({ ...p, min: e.target.value }))}
                    className="input py-1.5 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Max ₹"
                    value={priceRange.max}
                    onChange={e => setPriceRange(p => ({ ...p, max: e.target.value }))}
                    className="input py-1.5 text-sm"
                  />
                </div>
                <button onClick={applyPriceFilter} className="btn-primary w-full py-1.5 text-sm">
                  Apply
                </button>
                {/* Quick price presets */}
                <div className="flex flex-wrap gap-1 mt-2">
                  {[
                    { label: 'Under ₹500',   min: '', max: '500' },
                    { label: '₹500–₹2000',   min: '500', max: '2000' },
                    { label: '₹2000–₹10000', min: '2000', max: '10000' },
                    { label: 'Above ₹10000', min: '10000', max: '' },
                  ].map(preset => (
                    <button
                      key={preset.label}
                      onClick={() => {
                        setPriceRange({ min: preset.min, max: preset.max })
                        const next = new URLSearchParams(searchParams)
                        preset.min ? next.set('minPrice', preset.min) : next.delete('minPrice')
                        preset.max ? next.set('maxPrice', preset.max) : next.delete('maxPrice')
                        next.delete('page')
                        setSearchParams(next)
                      }}
                      className="text-xs bg-gray-100 dark:bg-gray-700 hover:bg-amazon-orange hover:text-amazon-blue px-2 py-1 rounded-full transition"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </FilterSection>

            {/* Rating Filter */}
            <FilterSection
              title="Minimum Rating"
              expanded={expandedSections.rating}
              onToggle={() => toggleSection('rating')}
            >
              <div className="space-y-1">
                {[4, 3, 2, 1].map(r => (
                  <label key={r} className="flex items-center gap-2 cursor-pointer hover:text-amazon-orange transition">
                    <input
                      type="radio"
                      name="rating"
                      checked={currentRating === String(r)}
                      onChange={() => updateParam('ratings', String(r))}
                      className="accent-amazon-orange"
                    />
                    <span className="text-sm">
                      {'★'.repeat(r)}{'☆'.repeat(5 - r)} & up
                    </span>
                  </label>
                ))}
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="rating"
                    checked={!currentRating}
                    onChange={() => updateParam('ratings', '')}
                    className="accent-amazon-orange"
                  />
                  <span className="text-sm text-gray-500">Any rating</span>
                </label>
              </div>
            </FilterSection>
          </div>
        </aside>

        {/* ── Product Grid ─────────────────────────────── */}
        <div className="flex-1 min-w-0">
          {/* Active filter chips */}
          {hasActiveFilters && (
            <div className="flex flex-wrap gap-2 mb-4">
              {currentCategory && (
                <FilterChip label={currentCategory} onRemove={() => updateParam('category', '')} />
              )}
              {(currentMin || currentMax) && (
                <FilterChip
                  label={`${currentMin ? '₹' + currentMin : ''} – ${currentMax ? '₹' + currentMax : ''}`}
                  onRemove={() => {
                    const next = new URLSearchParams(searchParams)
                    next.delete('minPrice'); next.delete('maxPrice')
                    setSearchParams(next)
                    setPriceRange({ min: '', max: '' })
                  }}
                />
              )}
              {currentRating && (
                <FilterChip label={`${currentRating}★ & up`} onRemove={() => updateParam('ratings', '')} />
              )}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {[...Array(12)].map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-2">No products found</h3>
              <p className="text-gray-500 mb-6">Try adjusting your filters or search terms</p>
              <button onClick={clearAllFilters} className="btn-primary">Clear Filters</button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {products.map(p => <ProductCard key={p._id} product={p} />)}
              </div>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(p) => updateParam('page', p > 1 ? p : '')}
              />
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function FilterSection({ title, expanded, onToggle, children }) {
  return (
    <div className="border-b border-gray-100 dark:border-gray-700 pb-4">
      <button
        onClick={onToggle}
        className="flex items-center justify-between w-full mb-3 text-left"
      >
        <span className="font-semibold text-sm text-gray-800 dark:text-white">{title}</span>
        {expanded ? <FiChevronUp className="text-gray-400 text-sm" /> : <FiChevronDown className="text-gray-400 text-sm" />}
      </button>
      {expanded && children}
    </div>
  )
}

function FilterChip({ label, onRemove }) {
  return (
    <span className="flex items-center gap-1.5 bg-amazon-orange/10 text-amazon-orange text-xs font-medium px-3 py-1.5 rounded-full">
      {label}
      <button onClick={onRemove} className="hover:text-red-500 transition">
        <FiX className="text-xs" />
      </button>
    </span>
  )
}
