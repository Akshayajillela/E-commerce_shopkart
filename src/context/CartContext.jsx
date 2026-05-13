import { createContext, useContext, useState, useEffect } from 'react'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { useAuth } from './AuthContext'

const CartContext = createContext()
export const useCart = () => useContext(CartContext)

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([])
  const [cartTotal, setCartTotal] = useState(0)
  const [cartLoading, setCartLoading] = useState(false)
  const { user } = useAuth()

  // Sync cart whenever user logs in/out
  useEffect(() => {
    if (user) {
      fetchCart()
    } else {
      setCartItems([])
      setCartTotal(0)
    }
  }, [user])

  const fetchCart = async () => {
    setCartLoading(true)
    try {
      const { data } = await api.get('/cart')
      setCartItems(data.items || [])
      setCartTotal(data.total || 0)
    } catch { /* silent */ }
    finally { setCartLoading(false) }
  }

  const addToCart = async (productId, quantity = 1) => {
    if (!user) { toast.error('Please login to add items to cart'); return false }
    try {
      const { data } = await api.post('/cart', { productId, quantity })
      setCartItems(data.items)
      setCartTotal(data.total)
      toast.success('Added to cart! 🛒')
      return true
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart')
      return false
    }
  }

  const updateQuantity = async (productId, quantity) => {
    try {
      const { data } = await api.put(`/cart/${productId}`, { quantity })
      setCartItems(data.items)
      setCartTotal(data.total)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed')
    }
  }

  const removeFromCart = async (productId) => {
    try {
      const { data } = await api.delete(`/cart/${productId}`)
      setCartItems(data.items)
      setCartTotal(data.total)
      toast.success('Removed from cart')
    } catch { toast.error('Failed to remove item') }
  }

  const clearCart = async () => {
    try {
      await api.delete('/cart')
      setCartItems([])
      setCartTotal(0)
    } catch { /* silent */ }
  }

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0)

  return (
    <CartContext.Provider value={{
      cartItems, cartTotal, cartCount, cartLoading,
      addToCart, updateQuantity, removeFromCart, clearCart, fetchCart,
    }}>
      {children}
    </CartContext.Provider>
  )
}
