import { useState, useEffect } from 'react'
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiX, FiImage } from 'react-icons/fi'
import api from '../../utils/api'
import { formatPrice } from '../../utils/helpers'
import Spinner from '../../components/ui/Spinner'
import Pagination from '../../components/ui/Pagination'
import toast from 'react-hot-toast'

const CATEGORIES = ['Electronics','Clothing','Books','Home & Kitchen','Sports','Beauty','Toys','Grocery','Furniture','Automotive','Other']
const EMPTY_FORM = {
  name: '', description: '', price: '', discountPrice: '', category: 'Electronics',
  brand: '', stock: '', seller: 'ShopKart', featured: false, tags: '',
  images: [{ url: '' }],
}

export default function ManageProducts() {
  const [products, setProducts]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [search, setSearch]       = useState('')
  const [page, setPage]           = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal]         = useState(0)
  const [modal, setModal]         = useState(null)  // null | 'create' | 'edit'
  const [editProduct, setEditProduct] = useState(null)
  const [form, setForm]           = useState(EMPTY_FORM)
  const [saving, setSaving]       = useState(false)
  const [deleting, setDeleting]   = useState(null)

  useEffect(() => { fetchProducts() }, [page, search])

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page, limit: 10 })
      if (search) params.set('keyword', search)
      const { data } = await api.get(`/products?${params}`)
      setProducts(data.products)
      setTotalPages(data.totalPages)
      setTotal(data.total)
    } catch { /* silent */ }
    finally { setLoading(false) }
  }

  const openCreate = () => {
    setForm(EMPTY_FORM)
    setEditProduct(null)
    setModal('create')
  }

  const openEdit = (product) => {
    setEditProduct(product)
    setForm({
      name:          product.name,
      description:   product.description,
      price:         product.price,
      discountPrice: product.discountPrice || '',
      category:      product.category,
      brand:         product.brand,
      stock:         product.stock,
      seller:        product.seller,
      featured:      product.featured || false,
      tags:          (product.tags || []).join(', '),
      images:        product.images?.length > 0 ? product.images : [{ url: '' }],
    })
    setModal('edit')
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)

    const payload = {
      ...form,
      price:         Number(form.price),
      discountPrice: form.discountPrice ? Number(form.discountPrice) : 0,
      stock:         Number(form.stock),
      tags:          form.tags.split(',').map(t => t.trim()).filter(Boolean),
      images:        form.images.filter(img => img.url),
    }

    try {
      if (modal === 'create') {
        await api.post('/products', payload)
        toast.success('Product created!')
      } else {
        await api.put(`/products/${editProduct._id}`, payload)
        toast.success('Product updated!')
      }
      setModal(null)
      fetchProducts()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product')
    } finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product? This cannot be undone.')) return
    setDeleting(id)
    try {
      await api.delete(`/products/${id}`)
      toast.success('Product deleted')
      fetchProducts()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    finally { setDeleting(null) }
  }

  const updateImage = (index, url) => {
    setForm(f => {
      const imgs = [...f.images]
      imgs[index] = { url }
      return { ...f, images: imgs }
    })
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manage Products</h1>
          <p className="text-sm text-gray-500">{total} products total</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <FiPlus /> Add Product
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6 max-w-md">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1) }}
          className="input pl-10"
        />
        {search && (
          <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
            <FiX />
          </button>
        )}
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700">
                <tr>
                  {['Product', 'Category', 'Price', 'Stock', 'Rating', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {products.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-10 text-center text-gray-400">No products found</td></tr>
                ) : products.map(p => (
                  <tr key={p._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images?.[0]?.url || 'https://placehold.co/48x48/f3f3f3/999?text=P'}
                          alt={p.name}
                          className="w-10 h-10 rounded-lg object-contain bg-gray-50 border border-gray-100 p-0.5"
                          onError={e => { e.target.src = 'https://placehold.co/48x48/f3f3f3/999?text=P' }}
                        />
                        <div className="max-w-[200px]">
                          <p className="font-medium text-gray-900 dark:text-white truncate">{p.name}</p>
                          <p className="text-xs text-gray-400">{p.brand}</p>
                          {p.featured && <span className="text-[10px] text-amazon-orange font-bold">✦ Featured</span>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{p.category}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gray-900 dark:text-white">{formatPrice(p.discountPrice || p.price)}</p>
                      {p.discountPrice > 0 && <p className="text-xs text-gray-400 line-through">{formatPrice(p.price)}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`font-semibold ${p.stock === 0 ? 'text-red-500' : p.stock <= 5 ? 'text-amber-500' : 'text-green-600'}`}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-amazon-orange font-semibold">★ {p.ratings.toFixed(1)}</span>
                      <p className="text-xs text-gray-400">({p.numReviews})</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEdit(p)}
                          className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition"
                          title="Edit"
                        >
                          <FiEdit2 />
                        </button>
                        <button
                          onClick={() => handleDelete(p._id)}
                          disabled={deleting === p._id}
                          className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition disabled:opacity-40"
                          title="Delete"
                        >
                          {deleting === p._id ? <span className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin block" /> : <FiTrash2 />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      {/* ── Create/Edit Modal ─────────────────────────── */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm overflow-y-auto py-8 px-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl animate-slide-up">
            <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {modal === 'create' ? '➕ Add New Product' : '✏️ Edit Product'}
              </h2>
              <button onClick={() => setModal(null)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition">
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5 overflow-y-auto max-h-[80vh]">
              {/* Name */}
              <div>
                <label className="label-style">Product Name *</label>
                <input required className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="iPhone 15 Pro" />
              </div>

              {/* Description */}
              <div>
                <label className="label-style">Description *</label>
                <textarea required className="input resize-none" rows={3} value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Detailed product description..." />
              </div>

              {/* Price row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-style">Original Price (₹) *</label>
                  <input required type="number" min="0" className="input" value={form.price}
                    onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="10000" />
                </div>
                <div>
                  <label className="label-style">Discounted Price (₹)</label>
                  <input type="number" min="0" className="input" value={form.discountPrice}
                    onChange={e => setForm(f => ({ ...f, discountPrice: e.target.value }))} placeholder="Optional" />
                </div>
              </div>

              {/* Category, Brand, Stock, Seller */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-style">Category *</label>
                  <select required className="input" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label-style">Brand *</label>
                  <input required className="input" value={form.brand} onChange={e => setForm(f => ({ ...f, brand: e.target.value }))} placeholder="Apple" />
                </div>
                <div>
                  <label className="label-style">Stock *</label>
                  <input required type="number" min="0" className="input" value={form.stock}
                    onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} placeholder="50" />
                </div>
                <div>
                  <label className="label-style">Seller</label>
                  <input className="input" value={form.seller} onChange={e => setForm(f => ({ ...f, seller: e.target.value }))} placeholder="ShopKart" />
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="label-style">Tags (comma separated)</label>
                <input className="input" value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} placeholder="smartphone, apple, 5g" />
              </div>

              {/* Images */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="label-style mb-0">Image URLs</label>
                  <button type="button" onClick={() => setForm(f => ({ ...f, images: [...f.images, { url: '' }] }))}
                    className="text-xs text-amazon-orange hover:underline flex items-center gap-1">
                    <FiPlus /> Add Image
                  </button>
                </div>
                <div className="space-y-2">
                  {form.images.map((img, i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <FiImage className="text-gray-400 flex-shrink-0" />
                      <input
                        type="url"
                        className="input flex-1 text-sm py-2"
                        placeholder="https://example.com/image.jpg"
                        value={img.url}
                        onChange={e => updateImage(i, e.target.value)}
                      />
                      {form.images.length > 1 && (
                        <button type="button" onClick={() => setForm(f => ({ ...f, images: f.images.filter((_, j) => j !== i) }))}
                          className="p-2 text-red-400 hover:text-red-600">
                          <FiX />
                        </button>
                      )}
                    </div>
                  ))}
                  <p className="text-xs text-gray-400">Use direct image URLs from Unsplash, Cloudinary, etc.</p>
                </div>
              </div>

              {/* Featured */}
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={form.featured} onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))} className="w-4 h-4 accent-amazon-orange" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Mark as Featured Product</span>
              </label>

              {/* Image preview */}
              {form.images[0]?.url && (
                <div className="flex gap-2 flex-wrap">
                  {form.images.filter(i => i.url).slice(0, 4).map((img, i) => (
                    <img key={i} src={img.url} alt="" className="w-16 h-16 object-contain rounded-lg border border-gray-200 bg-gray-50 p-1"
                      onError={e => { e.target.style.display = 'none' }} />
                  ))}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-2 border-t border-gray-100 dark:border-gray-700">
                <button type="submit" disabled={saving} className="btn-primary flex-1 py-3 text-base flex items-center justify-center gap-2">
                  {saving
                    ? <><span className="w-5 h-5 border-2 border-amazon-blue border-t-transparent rounded-full animate-spin" /> Saving...</>
                    : modal === 'create' ? '➕ Create Product' : '💾 Save Changes'
                  }
                </button>
                <button type="button" onClick={() => setModal(null)} className="btn-outline px-6">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
