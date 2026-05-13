import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FiPackage, FiChevronRight, FiRefreshCw } from 'react-icons/fi'
import api from '../utils/api'
import { formatPrice, formatDate, statusColor } from '../utils/helpers'
import { OrderCardSkeleton } from '../components/ui/Skeleton'

export default function OrderHistory() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get('/orders/my-orders')
        setOrders(data.orders)
      } catch { /* silent */ }
      finally { setLoading(false) }
    }
    fetch()
  }, [])

  if (loading) return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
      <div className="skeleton h-8 w-40 rounded mb-6" />
      {[...Array(3)].map((_, i) => <OrderCardSkeleton key={i} />)}
    </div>
  )

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Orders</h1>
        <span className="text-sm text-gray-500">{orders.length} orders</span>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-7xl mb-4">📦</div>
          <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-2">No orders yet</h3>
          <p className="text-gray-500 mb-8">When you place orders, they'll appear here</p>
          <Link to="/products" className="btn-primary px-8 py-3 text-base">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <Link key={order._id} to={`/orders/${order._id}`}>
              <div className="card p-5 hover:shadow-md transition-shadow hover:border-amazon-orange/30 border border-transparent">
                {/* Order header */}
                <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
                  <div>
                    <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Order ID</p>
                    <p className="font-mono text-sm text-gray-700 dark:text-gray-300">#{order._id.slice(-10).toUpperCase()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400">{formatDate(order.createdAt)}</p>
                    <span className={`badge mt-1 text-xs font-semibold px-2.5 py-1 ${statusColor(order.orderStatus)}`}>
                      {order.orderStatus}
                    </span>
                  </div>
                </div>

                {/* Items preview */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex -space-x-2">
                    {order.orderItems.slice(0, 3).map((item, i) => (
                      <img
                        key={i}
                        src={item.image || 'https://placehold.co/50x50/f3f3f3/999?text=Item'}
                        alt={item.name}
                        className="w-12 h-12 rounded-lg border-2 border-white dark:border-gray-800 object-contain bg-gray-50 dark:bg-gray-700 p-1"
                        onError={e => { e.target.src = 'https://placehold.co/50x50/f3f3f3/999?text=Item' }}
                      />
                    ))}
                    {order.orderItems.length > 3 && (
                      <div className="w-12 h-12 rounded-lg border-2 border-white dark:border-gray-800 bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-xs text-gray-500 font-medium">
                        +{order.orderItems.length - 3}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 dark:text-white truncate">
                      {order.orderItems[0]?.name}
                      {order.orderItems.length > 1 && ` +${order.orderItems.length - 1} more`}
                    </p>
                    <p className="text-xs text-gray-500">{order.orderItems.reduce((a, i) => a + i.quantity, 0)} items</p>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-700 pt-3">
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="text-xs text-gray-400">Total</p>
                      <p className="font-bold text-gray-900 dark:text-white">{formatPrice(order.totalPrice)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">Payment</p>
                      <p className="text-sm font-medium capitalize text-gray-700 dark:text-gray-300">
                        {order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod}
                        {order.isPaid && <span className="text-green-600 ml-1">✓ Paid</span>}
                      </p>
                    </div>
                  </div>
                  <span className="flex items-center gap-1 text-amazon-orange text-sm font-semibold">
                    Details <FiChevronRight />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
