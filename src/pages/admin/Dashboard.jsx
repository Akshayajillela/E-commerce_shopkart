import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { FiUsers, FiPackage, FiShoppingBag, FiDollarSign, FiArrowRight } from 'react-icons/fi'
import api from '../../utils/api'
import { formatPrice, formatDate, statusColor } from '../../utils/helpers'
import Spinner from '../../components/ui/Spinner'

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const PIE_COLORS = ['#ff9900','#232f3e','#067b86','#e74c3c','#3498db','#2ecc71','#9b59b6']

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get('/admin/dashboard')
        setStats(data.data)
      } catch { /* silent */ }
      finally { setLoading(false) }
    }
    fetch()
  }, [])

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>
  if (!stats) return <div className="text-center py-20 text-gray-500">Failed to load dashboard</div>

  const { overview, recentOrders, topProducts, salesByCategory, monthlyRevenue, orderStatusCount } = stats

  // Format monthly revenue for chart
  const revenueData = (monthlyRevenue || []).map(m => ({
    name: `${MONTH_NAMES[m._id.month - 1]} ${m._id.year}`,
    revenue: Math.round(m.revenue),
    orders: m.orders,
  }))

  const statusData = (orderStatusCount || []).map(s => ({ name: s._id, value: s.count }))

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back, here's what's happening</p>
        </div>
        <div className="flex gap-3">
          <Link to="/admin/products" className="btn-primary flex items-center gap-2 py-2">
            <FiPackage /> Manage Products
          </Link>
        </div>
      </div>

      {/* ── KPI Cards ─────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Revenue',  value: formatPrice(overview.totalRevenue), icon: <FiDollarSign />, color: 'text-green-600 bg-green-100', sub: `${overview.paidOrders} paid orders` },
          { label: 'Total Orders',   value: overview.totalOrders,                icon: <FiShoppingBag />,color: 'text-blue-600 bg-blue-100',  sub: 'All time' },
          { label: 'Total Products', value: overview.totalProducts,              icon: <FiPackage />,   color: 'text-purple-600 bg-purple-100', sub: 'In catalog' },
          { label: 'Total Customers',value: overview.totalUsers,                 icon: <FiUsers />,     color: 'text-orange-600 bg-orange-100', sub: 'Registered users' },
        ].map(({ label, value, icon, color, sub }) => (
          <div key={label} className="card p-5">
            <div className="flex items-start justify-between mb-3">
              <div className={`w-11 h-11 rounded-xl ${color} flex items-center justify-center text-xl`}>
                {icon}
              </div>
            </div>
            <p className="text-2xl font-extrabold text-gray-900 dark:text-white">{value}</p>
            <p className="text-sm font-medium text-gray-500 mt-0.5">{label}</p>
            <p className="text-xs text-gray-400 mt-1">{sub}</p>
          </div>
        ))}
      </div>

      {/* ── Charts Row ────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

        {/* Revenue chart */}
        <div className="lg:col-span-2 card p-5">
          <h2 className="font-bold text-gray-900 dark:text-white mb-4">Monthly Revenue</h2>
          {revenueData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-gray-400">No revenue data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip
                  formatter={(v, name) => [name === 'revenue' ? formatPrice(v) : v, name === 'revenue' ? 'Revenue' : 'Orders']}
                  contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#ff9900" strokeWidth={2.5} dot={{ fill: '#ff9900', r: 4 }} />
                <Line type="monotone" dataKey="orders" stroke="#232f3e" strokeWidth={2} dot={{ fill: '#232f3e', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Order status pie */}
        <div className="card p-5">
          <h2 className="font-bold text-gray-900 dark:text-white mb-4">Order Status</h2>
          {statusData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-gray-400">No orders yet</div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                    {statusData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {statusData.map((s, i) => (
                  <div key={s.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                      <span className="text-gray-600 dark:text-gray-400">{s.name}</span>
                    </div>
                    <span className="font-semibold text-gray-900 dark:text-white">{s.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── Sales by Category ─────────────────────────── */}
      {salesByCategory?.length > 0 && (
        <div className="card p-5 mb-8">
          <h2 className="font-bold text-gray-900 dark:text-white mb-4">Revenue by Category</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={salesByCategory.map(c => ({ name: c._id || 'Other', revenue: Math.round(c.revenue) }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={v => formatPrice(v)} contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
              <Bar dataKey="revenue" fill="#ff9900" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* ── Bottom Row ────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Recent Orders */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900 dark:text-white">Recent Orders</h2>
            <Link to="/admin/orders" className="text-sm text-amazon-orange hover:underline flex items-center gap-1">
              View all <FiArrowRight className="text-xs" />
            </Link>
          </div>
          {recentOrders?.length === 0 ? (
            <p className="text-gray-400 text-sm py-4 text-center">No orders yet</p>
          ) : (
            <div className="space-y-3">
              {(recentOrders || []).map(order => (
                <Link key={order._id} to={`/orders/${order._id}`} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-0 hover:opacity-70 transition">
                  <div>
                    <p className="text-sm font-medium text-gray-800 dark:text-white">#{order._id.slice(-8).toUpperCase()}</p>
                    <p className="text-xs text-gray-400">{order.user?.name} · {formatDate(order.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{formatPrice(order.totalPrice)}</p>
                    <span className={`badge text-[10px] px-2 py-0.5 ${statusColor(order.orderStatus)}`}>{order.orderStatus}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Top Products */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900 dark:text-white">Top Selling Products</h2>
            <Link to="/admin/products" className="text-sm text-amazon-orange hover:underline flex items-center gap-1">
              Manage <FiArrowRight className="text-xs" />
            </Link>
          </div>
          {topProducts?.length === 0 ? (
            <p className="text-gray-400 text-sm py-4 text-center">No sales data yet</p>
          ) : (
            <div className="space-y-3">
              {(topProducts || []).map((p, i) => (
                <div key={p._id} className="flex items-center gap-3 py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
                  <span className="w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-700 text-xs font-bold flex items-center justify-center text-gray-500">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 dark:text-white truncate">{p.name}</p>
                    <p className="text-xs text-gray-400">{p.totalSold} units sold</p>
                  </div>
                  <p className="text-sm font-semibold text-green-600">{formatPrice(p.revenue)}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Quick Links ───────────────────────────────── */}
      <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { to: '/admin/products', label: 'Manage Products', icon: '📦', color: 'bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100' },
          { to: '/admin/orders',   label: 'Manage Orders',   icon: '🛒', color: 'bg-green-50 dark:bg-green-900/20 hover:bg-green-100' },
          { to: '/admin/users',    label: 'Manage Users',    icon: '👥', color: 'bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100' },
          { to: '/products',       label: 'View Store',      icon: '🏪', color: 'bg-orange-50 dark:bg-orange-900/20 hover:bg-orange-100' },
        ].map(({ to, label, icon, color }) => (
          <Link key={to} to={to} className={`${color} rounded-xl p-4 text-center transition group`}>
            <div className="text-3xl mb-2">{icon}</div>
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-200 group-hover:text-amazon-orange transition">{label}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
