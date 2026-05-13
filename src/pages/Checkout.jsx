import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiCreditCard, FiSmartphone, FiPackage, FiCheck, FiChevronRight } from 'react-icons/fi'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import { formatPrice, calcCartBreakdown } from '../utils/helpers'
import toast from 'react-hot-toast'

const STEPS = ['Address', 'Payment', 'Confirm']

const PAYMENT_METHODS = [
  { id: 'razorpay', label: 'Pay Online',        desc: 'Card, UPI, Net Banking, Wallet', icon: <FiCreditCard className="text-blue-600" />, badge: 'Recommended' },
  { id: 'cod',      label: 'Cash on Delivery',  desc: 'Pay when delivered',              icon: <FiPackage className="text-green-600" /> },
]

const INDIAN_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat',
  'Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh',
  'Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab',
  'Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh',
  'Uttarakhand','West Bengal','Delhi','Jammu & Kashmir','Ladakh',
]

const emptyAddress = {
  name: '', phone: '', street: '', city: '', state: '', pincode: '', country: 'India'
}

export default function Checkout() {
  const { cartItems, cartTotal, clearCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState(0)
  const [address, setAddress] = useState(() => {
    const def = user?.addresses?.find(a => a.isDefault)
    return def || emptyAddress
  })
  const [savedAddresses] = useState(user?.addresses || [])
  const [paymentMethod, setPaymentMethod] = useState('razorpay')
  const [placing, setPlacing] = useState(false)

  const breakdown = calcCartBreakdown(cartItems)

  const handleAddressChange = (e) => {
    setAddress(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const validateAddress = () => {
    const required = ['name', 'phone', 'street', 'city', 'state', 'pincode']
    for (const field of required) {
      if (!address[field]?.trim()) {
        toast.error(`Please fill in ${field}`)
        return false
      }
    }
    if (!/^\d{10}$/.test(address.phone)) {
      toast.error('Please enter a valid 10-digit phone number')
      return false
    }
    if (!/^\d{6}$/.test(address.pincode)) {
      toast.error('Please enter a valid 6-digit pincode')
      return false
    }
    return true
  }

  const handleNextStep = () => {
    if (step === 0 && !validateAddress()) return
    setStep(s => s + 1)
  }

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)
      document.body.appendChild(script)
    })
  }

  const handlePlaceOrder = async () => {
    setPlacing(true)

    const orderData = {
      orderItems: cartItems.map(item => ({
        product: item.product._id,
        name:    item.product.name,
        image:   item.product.images?.[0]?.url || '',
        price:   item.product.discountPrice || item.product.price,
        quantity: item.quantity,
      })),
      shippingAddress: address,
      paymentMethod,
      itemsPrice:    breakdown.itemsPrice,
      taxPrice:      breakdown.taxPrice,
      shippingPrice: breakdown.shippingPrice,
      totalPrice:    breakdown.totalPrice,
    }

    try {
      if (paymentMethod === 'cod') {
        // COD: create order directly
        const { data } = await api.post('/orders', orderData)
        toast.success('🎉 Order placed successfully!')
        navigate(`/orders/${data.order._id}`)
        return
      }

      // Razorpay online payment flow
      const loaded = await loadRazorpay()
      if (!loaded) {
        toast.error('Payment gateway failed to load. Try COD.')
        setPlacing(false)
        return
      }

      // 1. Create Razorpay order
      const { data: rpData } = await api.post('/payment/razorpay/create-order', {
        amount: breakdown.totalPrice
      })

      if (rpData.order.isDummy) {
        // Dummy mode (no real credentials) - simulate success
        const { data } = await api.post('/orders', orderData)
        await api.put(`/orders/${data.order._id}/pay`, {
          id: 'pay_dummy_' + Date.now(),
          status: 'captured',
          update_time: new Date().toISOString(),
          email_address: user.email,
        })
        toast.success('🎉 Order placed! (Test mode)')
        navigate(`/orders/${data.order._id}`)
        return
      }

      // 2. Open real Razorpay checkout
      const rzpOptions = {
        key: rpData.key,
        amount: rpData.order.amount,
        currency: 'INR',
        name: 'ShopKart',
        description: `Order Payment`,
        order_id: rpData.order.id,
        prefill: {
          name: user.name,
          email: user.email,
          contact: address.phone,
        },
        theme: { color: '#ff9900' },
        handler: async (response) => {
          try {
            // 3. Verify payment
            await api.post('/payment/razorpay/verify', {
              razorpay_order_id:   response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature:  response.razorpay_signature,
            })

            // 4. Create order in our DB
            const { data } = await api.post('/orders', orderData)

            // 5. Mark as paid
            await api.put(`/orders/${data.order._id}/pay`, {
              id:            response.razorpay_payment_id,
              status:        'captured',
              update_time:   new Date().toISOString(),
              email_address: user.email,
            })

            toast.success('🎉 Payment successful! Order placed.')
            navigate(`/orders/${data.order._id}`)
          } catch {
            toast.error('Payment verified but order creation failed. Contact support.')
          }
        },
        modal: {
          ondismiss: () => {
            toast.error('Payment cancelled')
            setPlacing(false)
          }
        }
      }

      const rzp = new window.Razorpay(rzpOptions)
      rzp.open()

    } catch (err) {
      toast.error(err.response?.data?.message || 'Order placement failed')
    } finally {
      setPlacing(false)
    }
  }

  if (cartItems.length === 0) {
    navigate('/cart')
    return null
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">Checkout</h1>

      {/* Step indicator */}
      <div className="flex items-center mb-10">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${
                i < step  ? 'bg-green-500 text-white' :
                i === step ? 'bg-amazon-orange text-amazon-blue' :
                             'bg-gray-200 dark:bg-gray-700 text-gray-400'
              }`}>
                {i < step ? <FiCheck /> : i + 1}
              </div>
              <span className={`text-xs mt-1 font-medium ${
                i === step ? 'text-amazon-orange' : 'text-gray-400'
              }`}>{s}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-2 mb-4 transition-colors ${
                i < step ? 'bg-green-500' : 'bg-gray-200 dark:bg-gray-700'
              }`} />
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* ── Left: Step Content ─────────────────────── */}
        <div className="lg:col-span-2">

          {/* STEP 0: Address */}
          {step === 0 && (
            <div className="card p-6 space-y-5 animate-slide-up">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Delivery Address</h2>

              {/* Saved addresses */}
              {savedAddresses.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Saved Addresses</p>
                  {savedAddresses.map((addr, i) => (
                    <label key={i} className="flex items-start gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-xl cursor-pointer hover:border-amazon-orange transition">
                      <input
                        type="radio"
                        name="savedAddr"
                        checked={JSON.stringify(address) === JSON.stringify({ ...addr, _id: undefined, isDefault: undefined })}
                        onChange={() => setAddress({ name: addr.name, phone: addr.phone, street: addr.street, city: addr.city, state: addr.state, pincode: addr.pincode, country: addr.country || 'India' })}
                        className="accent-amazon-orange mt-0.5"
                      />
                      <div className="text-sm">
                        <p className="font-semibold">{addr.name} · {addr.phone}</p>
                        <p className="text-gray-500">{addr.street}, {addr.city}, {addr.state} - {addr.pincode}</p>
                        {addr.isDefault && <span className="text-xs text-amazon-orange">Default</span>}
                      </div>
                    </label>
                  ))}
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 pt-2">Or enter a new address:</p>
                </div>
              )}

              {/* Address form */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Full Name *" name="name" value={address.name} onChange={handleAddressChange} placeholder="John Doe" />
                <FormField label="Phone *" name="phone" value={address.phone} onChange={handleAddressChange} placeholder="10-digit number" type="tel" />
                <div className="sm:col-span-2">
                  <FormField label="Street Address *" name="street" value={address.street} onChange={handleAddressChange} placeholder="House no, building, street, area" />
                </div>
                <FormField label="City *" name="city" value={address.city} onChange={handleAddressChange} placeholder="City" />
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">State *</label>
                  <select name="state" value={address.state} onChange={handleAddressChange} className="input">
                    <option value="">Select State</option>
                    {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <FormField label="Pincode *" name="pincode" value={address.pincode} onChange={handleAddressChange} placeholder="6-digit pincode" />
                <FormField label="Country" name="country" value={address.country} onChange={handleAddressChange} disabled />
              </div>

              <button onClick={handleNextStep} className="btn-primary flex items-center gap-2 py-3 px-8">
                Deliver Here <FiChevronRight />
              </button>
            </div>
          )}

          {/* STEP 1: Payment */}
          {step === 1 && (
            <div className="card p-6 space-y-5 animate-slide-up">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Payment Method</h2>

              <div className="space-y-3">
                {PAYMENT_METHODS.map(method => (
                  <label
                    key={method.id}
                    className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition ${
                      paymentMethod === method.id
                        ? 'border-amazon-orange bg-amazon-orange/5'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={method.id}
                      checked={paymentMethod === method.id}
                      onChange={() => setPaymentMethod(method.id)}
                      className="accent-amazon-orange"
                    />
                    <span className="text-2xl">{method.icon}</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-900 dark:text-white">{method.label}</span>
                        {method.badge && (
                          <span className="text-[10px] bg-green-100 text-green-700 font-bold px-2 py-0.5 rounded-full">
                            {method.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">{method.desc}</p>
                    </div>
                  </label>
                ))}
              </div>

              {paymentMethod === 'razorpay' && (
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 text-sm text-blue-700 dark:text-blue-300 space-y-1">
                  <p className="font-semibold">Accepted payment modes:</p>
                  <p>💳 Credit/Debit Cards &nbsp;·&nbsp; 📱 UPI (GPay, PhonePe, Paytm) &nbsp;·&nbsp; 🏦 Net Banking &nbsp;·&nbsp; 👛 Wallets</p>
                  <p className="text-xs opacity-70">In test mode: use card 4111 1111 1111 1111, any future expiry, any CVV</p>
                </div>
              )}

              <div className="flex gap-3">
                <button onClick={() => setStep(0)} className="btn-outline px-6 py-3">
                  ← Back
                </button>
                <button onClick={handleNextStep} className="btn-primary flex items-center gap-2 py-3 px-8">
                  Continue <FiChevronRight />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Confirm */}
          {step === 2 && (
            <div className="card p-6 space-y-5 animate-slide-up">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Order Confirmation</h2>

              {/* Address summary */}
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-2">Delivering to</p>
                <p className="font-semibold text-gray-900 dark:text-white">{address.name} · {address.phone}</p>
                <p className="text-sm text-gray-500">{address.street}, {address.city}, {address.state} - {address.pincode}</p>
              </div>

              {/* Payment summary */}
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-2">Payment</p>
                <p className="font-semibold text-gray-900 dark:text-white capitalize">
                  {paymentMethod === 'cod' ? '💰 Cash on Delivery' : '💳 Online Payment (Razorpay)'}
                </p>
              </div>

              {/* Items */}
              <div>
                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-3">Items ({cartItems.length})</p>
                <div className="space-y-3">
                  {cartItems.map(item => (
                    <div key={item._id} className="flex items-center gap-3">
                      <img
                        src={item.product?.images?.[0]?.url || 'https://placehold.co/50x50/f3f3f3/999?text=Item'}
                        alt={item.product?.name}
                        className="w-12 h-12 rounded-lg object-contain bg-white border border-gray-100 p-1"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 dark:text-white truncate">{item.product?.name}</p>
                        <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-semibold text-sm text-gray-900 dark:text-white">
                        {formatPrice((item.product?.discountPrice || item.product?.price) * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="btn-outline px-6 py-3">
                  ← Back
                </button>
                <button
                  onClick={handlePlaceOrder}
                  disabled={placing}
                  className="btn-primary flex-1 py-3 flex items-center justify-center gap-2 text-base"
                >
                  {placing ? (
                    <>
                      <span className="w-5 h-5 border-2 border-amazon-blue border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </>
                  ) : (
                    `🎉 Place Order · ${formatPrice(breakdown.totalPrice)}`
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── Order Summary Sidebar ─────────────────── */}
        <div>
          <div className="card p-5 sticky top-24 space-y-4">
            <h3 className="font-bold text-gray-900 dark:text-white">Price Details</h3>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Price ({cartItems.length} items)</span>
                <span>{formatPrice(breakdown.itemsPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Delivery Charges</span>
                <span className={breakdown.shippingPrice === 0 ? 'text-green-600' : ''}>
                  {breakdown.shippingPrice === 0 ? 'FREE' : formatPrice(breakdown.shippingPrice)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">GST (18%)</span>
                <span>{formatPrice(breakdown.taxPrice)}</span>
              </div>
              <div className="border-t border-dashed border-gray-200 dark:border-gray-700 pt-2 flex justify-between font-bold text-base">
                <span>Total Amount</span>
                <span className="text-amazon-orange">{formatPrice(breakdown.totalPrice)}</span>
              </div>
            </div>

            {/* Mini items preview */}
            <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-gray-700">
              {cartItems.slice(0, 3).map(item => (
                <div key={item._id} className="flex items-center gap-2 text-xs text-gray-500">
                  <div className="w-2 h-2 rounded-full bg-gray-300 flex-shrink-0" />
                  <span className="truncate">{item.product?.name}</span>
                  <span className="flex-shrink-0 font-medium">×{item.quantity}</span>
                </div>
              ))}
              {cartItems.length > 3 && (
                <p className="text-xs text-gray-400">+{cartItems.length - 3} more items</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function FormField({ label, name, value, onChange, placeholder, type = 'text', disabled }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className="input disabled:bg-gray-100 dark:disabled:bg-gray-700 disabled:cursor-not-allowed"
      />
    </div>
  )
}
