import { createContext, useContext, useState, useCallback } from 'react'
import api from '../utils/api'
import toast from 'react-hot-toast'

const AuthContext = createContext()
export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')) } catch { return null }
  })
  const [loading, setLoading] = useState(false)

  const saveUser = (userData, token) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
  }

  const login = async (email, password) => {
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', { email, password })
      saveUser(data.user, data.token)
      toast.success(`Welcome back, ${data.user.name}! 👋`)
      return { success: true, role: data.user.role }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
      return { success: false }
    } finally { setLoading(false) }
  }

  const register = async (name, email, password) => {
    setLoading(true)
    try {
      const { data } = await api.post('/auth/register', { name, email, password })
      saveUser(data.user, data.token)
      toast.success('Account created successfully! 🎉')
      return { success: true }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
      return { success: false }
    } finally { setLoading(false) }
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    toast.success('Logged out successfully')
  }

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me')
      const token = localStorage.getItem('token')
      saveUser(data.user, token)
    } catch {}
  }, [])

  return (
    <AuthContext.Provider value={{
      user, loading,
      login, register, logout, refreshUser,
      isAdmin: user?.role === 'admin',
      isLoggedIn: !!user,
    }}>
      {children}
    </AuthContext.Provider>
  )
}
