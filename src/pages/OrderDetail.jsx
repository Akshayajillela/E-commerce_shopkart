import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { FiPackage, FiCheck, FiTruck, FiMapPin, FiX } from 'react-icons/fi'
import api from '../utils/api'
import { formatPrice, formatDate, formatDateTime, statusColor } from '../utils/helpers'
import Spinner from '../components/ui/Spinner'
import toast from 'react-hot-toast'

const STATUS_STEPS = ['Processing', 'Confirmed', 'Shipped', 'Delivered']

export default function OrderDetail() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get(`/orders/${id}`)
        setOrder(data.order)
      } catch { /* silent */ }
      finally { setLoading(false) }
    }
    fetch()
  }, [id])

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return
    setCancelling(true)
    try {
      const { data } = await api.put(`/orders/${id}/cancel`, { reason: 'Cancelled by customer' })
      setOrder(data.order)
      toast.success('Order cancelled')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel this order')
    } finally { setCancelling(false) }
  }

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>
  if (!order) return <div className="text-center py-20 text-gray-500">Order not found</div>

  const currentStep = STATUS_STEPS.indexOf(order.orderStatus)
  const canCancel = !['Shipped', 'Delivered', 'Cancelled'].includes(order.orderStatus)

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
        <div>
          <Link to="/orders" className="text-sm text-amazon-orange hover:underline mb-1 block">
            ← Back to Orders
          </Link>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">
            Order #{order._id.slice(-10).toUpperCase()}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`badge text-sm font-semibold px-3 py-1.5 ${statusColor(order.orderStatus)}`}>
            {order.orderStatus}
          </span>
          {canCancel && (
            <button
              onClick={handleCancel}
              disabled={cancelling}
              className="flex items-center gap-1.5 text-sm text-red-500 border border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20 px-4 py-1.5 rounded-lg transition"
            >
              {cancelling
                ? <span className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                : <FiX />
              }
              Cancel Order
            </button>
          )}
        </div>
      </div>

      {/* ── Status Timeline ───────────────────────── */}
      {order.orderStatus !== 'Cancelled' && (
        <div className="card p-6 mb-6">
          <h2 className="font-bold text-gray-900 dark:text-white mb-6">Order Status</h2>
          <div className="flex items-start justify-between relative">
            {/* Connector line */}
            <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-200 dark:bg-gray-700 mx-8" />
            <div
              className="absolute top-4 left-0 h-0.5 bg-green-500 mx-8 transition-all duration-700"
              style={{ width: `${currentStep > 0 ? (currentStep / (STATUS_STEPS.length - 1)) * 100 : 0}%` }}
            />

            {STATUS_STEPS.map((status, i) => {
              const done    = i < currentStep || (currentStep === STATUS_STEPS.length - 1 && i <= currentStep)
              const current = i === currentStep
              const stepInfo = order.statusHistory?.find(h => h.status === status)
              return (
                <div key={status} className="flex flex-col items-center z-10 flex-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                    done || current
                      ? 'bg-green-500 text-white shadow-lg shadow-green-200'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-400'
                  }`}>
                    {done && !current ? <FiCheck /> : i + 1}
                  </div>
                  <p className={`text-xs mt-2 font-semibold text-center ${
                    done || current ? 'text-gray-900 dark:text-white' : 'text-gray-400'
                  }`}>{status}</p>
                  {stepInfo?.timestamp && (
                    <p className="text-[10px] text-gray-400 text-center mt-0.5">
                      {formatDate(stepInfo.timestamp)}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Shipping Address */}
        <div className="card p-5">
          <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-3">
            <FiMapPin className="text-amazon-orange" /> Delivery Address
          </h3>
          <div className="text-sm space-y-1 text-gray-600 dark:text-gray-300">
            <p className="font-semibold text-gray-900 dark:text-white">{order.shippingAddress.name}</p>
            <p>{order.shippingAddress.phone}</p>
            <p>{order.shippingAddress.street}</p>
            <p>{order.shippingAddress.city}, {order.shippingAddress.state}</p>
            <p>{order.shippingAddress.pincode}, {order.shippingAddress.country}</p>
          </div>
        </div>

        {/* Payment Info */}
        <div className="card p-5">
          <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-3">
            💳 Payment Info
          </h3>
          <div className="text-sm space-y-2 text-gray-600 dark:text-gray-300">
            <div className="flex justify-between">
              <span>Method</span>
              <span className="font-medium capitalize">
                {order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Status</span>
              <span className={`font-semibold ${order.isPaid ? 'text-green-600' : 'text-amber-600'}`}>
                {order.isPaid ? '✓ Paid' : 'Pending'}
              </span>
            </div>
            {order.paidAt && (
              <div className="flex justify-between">
                <span>Paid at</span>
                <span className="font-medium">{formatDate(order.paidAt)}</span>
              </div>
            )}
            {order.paymentResult?.id && (
              <div className="flex justify-between">
                <span>Txn ID</span>
                <span className="font-mono text-xs truncate max-w-[140px]">{order.paymentResult.id}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Order Items */}
      <div className="card mb-6">
        <div className="p-5 border-b border-gray-100 dark:border-gray-700">
          <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <FiPackage className="text-amazon-orange" /> Order Items ({order.orderItems.length})
          </h3>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-700">
          {order.orderItems.map((item, i) => (
            <div key={i} className="flex items-center gap-4 p-4">
              <img
                src={item.image || 'https://placehold.co/80x80/f3f3f3/999?text=Item'}
                alt={item.name}
                className="w-16 h-16 rounded-lg object-contain bg-gray-50 dark:bg-gray-700 p-1 border border-gray-100 dark:border-gray-600"
                onError={e => { e.target.src = 'https://placehold.co/80x80/f3f3f3/999?text=Item' }}
              />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-800 dark:text-white text-sm truncate">{item.name}</p>
                <p className="text-xs text-gray-400 mt-0.5">Qty: {item.quantity} × {formatPrice(item.price)}</p>
              </div>
              <p className="font-bold text-gray-900 dark:text-white">{formatPrice(item.price * item.quantity)}</p>
            </div>
          ))}
        </div>

        {/* Price Breakdown */}
        <div className="p-5 bg-gray-50 dark:bg-gray-800/50 space-y-2 text-sm">
          <div className="flex justify-between text-gray-600 dark:text-gray-400">
            <span>Items Total</span><span>{formatPrice(order.itemsPrice)}</span>
          </div>
          <div className="flex justify-between text-gray-600 dark:text-gray-400">
            <span>Shipping</span>
            <span className={order.shippingPrice === 0 ? 'text-green-600' : ''}>
              {order.shippingPrice === 0 ? 'FREE' : formatPrice(order.shippingPrice)}
            </span>
          </div>
          <div className="flex justify-between text-gray-600 dark:text-gray-400">
            <span>GST</span><span>{formatPrice(order.taxPrice)}</span>
          </div>
          <div className="flex justify-between font-bold text-base border-t border-gray-200 dark:border-gray-700 pt-2">
            <span>Total</span>
            <span className="text-amazon-orange">{formatPrice(order.totalPrice)}</span>
          </div>
        </div>
      </div>

      {/* Status History */}
      {order.statusHistory?.length > 0 && (
        <div className="card p-5">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Activity Log</h3>
          <div className="space-y-3">
            {[...order.statusHistory].reverse().map((event, i) => (
              <div key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-2.5 h-2.5 rounded-full bg-amazon-orange mt-1.5 flex-shrink-0" />
                  {i < order.statusHistory.length - 1 && (
                    <div className="w-0.5 bg-gray-200 dark:bg-gray-700 flex-1 my-1" />
                  )}
                </div>
                <div className="pb-3">
                  <p className="text-sm font-semibold text-gray-800 dark:text-white">{event.status}</p>
                  {event.note && <p className="text-xs text-gray-500">{event.note}</p>}
                  <p className="text-xs text-gray-400 mt-0.5">{formatDateTime(event.timestamp)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
