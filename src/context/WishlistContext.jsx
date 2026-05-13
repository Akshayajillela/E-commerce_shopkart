import { createContext, useContext, useState, useEffect } from 'react'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { useAuth } from './AuthContext'

const WishlistContext = createContext()
export const useWishlist = () => useContext(WishlistContext)

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState([])
  const { user } = useAuth()

  useEffect(() => {
    if (user) fetchWishlist()
    else setWishlist([])
  }, [user])

  const fetchWishlist = async () => {
    try {
      const { data } = await api.get('/wishlist')
      setWishlist(data.wishlist || [])
    } catch { /* silent */ }
  }

  const toggleWishlist = async (productId) => {
    if (!user) { toast.error('Please login to save items'); return }
    try {
      const { data } = await api.put(`/wishlist/${productId}`)
      // Refresh full wishlist from server
      fetchWishlist()
      toast.success(data.inWishlist ? '❤️ Added to wishlist' : 'Removed from wishlist')
    } catch { toast.error('Failed to update wishlist') }
  }

  const isInWishlist = (productId) =>
    wishlist.some(p => (p._id || p) === productId)

  return (
    <WishlistContext.Provider value={{ wishlist, toggleWishlist, isInWishlist, fetchWishlist }}>
      {children}
    </WishlistContext.Provider>
  )
}
