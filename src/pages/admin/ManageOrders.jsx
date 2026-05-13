import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FiSearch, FiX, FiExternalLink } from 'react-icons/fi'
import api from '../../utils/api'
import { formatPrice, formatDate, statusColor } from '../../utils/helpers'
import Spinner from '../../components/ui/Spinner'
import Pagination from '../../components/ui/Pagination'
import toast from 'react-hot-toast'

const ORDER_STATUSES = ['Processing', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled']

export default function ManageOrders() {
  const [orders, setOrders]         = useState([])
  const [loading, setLoading]       = useState(true)
  const [page, setPage]             = useState(1)
  const [total, setTotal]           = useState(0)
  const [filterStatus, setFilter]   = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  useEffect(() => { fetchOrders() }, [page, filterStatus])

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page, limit: 15 })
      if (filterStatus) params.set('status', filterStatus)
      const { data } = await api.get(`/orders?${params}`)
      setOrders(data.orders)
      setTotal(data.total)
    } catch { /* silent */ }
    finally { setLoading(false) }
  }

  const updateStatus = async (orderId, status) => {
    setUpdatingId(orderId)
    try {
      await api.put(`/orders/${orderId}/status`, { status })
      toast.success(`Order marked as ${status}`)
      fetchOrders()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    finally { setUpdatingId(null) }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manage Orders</h1>
          <p className="text-sm text-gray-500">{total} orders total</p>
        </div>
        {/* Status filter */}
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => { setFilter(''); setPage(1) }}
            className={`text-xs px-3 py-1.5 rounded-full font-medium transition ${!filterStatus ? 'bg-amazon-blue text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200'}`}
          >All</button>
          {ORDER_STATUSES.map(s => (
            <button
              key={s}
              onClick={() => { setFilter(s); setPage(1) }}
              className={`text-xs px-3 py-1.5 rounded-full font-medium transition ${filterStatus === s ? 'bg-amazon-orange text-amazon-blue' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200'}`}
            >{s}</button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700">
                <tr>
                  {['Order ID', 'Customer', 'Items', 'Total', 'Payment', 'Status', 'Date', 'Update Status'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {orders.length === 0 ? (
                  <tr><td colSpan={8} className="px-4 py-10 text-center text-gray-400">No orders found</td></tr>
                ) : orders.map(order => (
                  <tr key={order._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition">
                    <td className="px-4 py-3">
                      <Link to={`/orders/${order._id}`} className="font-mono text-xs text-blue-600 hover:underline flex items-center gap-1">
                        #{order._id.slice(-8).toUpperCase()} <FiExternalLink className="text-[10px]" />
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-800 dark:text-white">{order.user?.name || 'N/A'}</p>
                      <p className="text-xs text-gray-400">{order.user?.email}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400 text-center">
                      {order.orderItems?.length}
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white whitespace-nowrap">
                      {formatPrice(order.totalPrice)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="capitalize text-gray-600 dark:text-gray-400">{order.paymentMethod}</p>
                      <p className={`text-xs font-medium ${order.isPaid ? 'text-green-600' : 'text-amber-600'}`}>
                        {order.isPaid ? '✓ Paid' : 'Pending'}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge text-xs px-2 py-1 ${statusColor(order.orderStatus)}`}>
                        {order.orderStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      {order.orderStatus !== 'Cancelled' && order.orderStatus !== 'Delivered' ? (
                        <select
                          className="text-xs border border-gray-200 dark:border-gray-600 rounded-lg px-2 py-1 bg-white dark:bg-gray-800 focus:outline-none focus:ring-1 focus:ring-amazon-orange"
                          value={order.orderStatus}
                          onChange={e => updateStatus(order._id, e.target.value)}
                          disabled={updatingId === order._id}
                        >
                          {ORDER_STATUSES.filter(s => s !== 'Cancelled').map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-xs text-gray-400 italic">No change</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <Pagination currentPage={page} totalPages={Math.ceil(total / 15)} onPageChange={setPage} />
    </div>
  )
}
