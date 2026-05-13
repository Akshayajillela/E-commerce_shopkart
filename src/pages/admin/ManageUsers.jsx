import { useState, useEffect } from 'react'
import { FiSearch, FiShield, FiTrash2, FiX, FiUser } from 'react-icons/fi'
import api from '../../utils/api'
import { formatDate } from '../../utils/helpers'
import Spinner from '../../components/ui/Spinner'
import Pagination from '../../components/ui/Pagination'
import toast from 'react-hot-toast'

export default function ManageUsers() {
  const [users, setUsers]   = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage]     = useState(1)
  const [total, setTotal]   = useState(0)
  const [deleting, setDeleting] = useState(null)

  useEffect(() => { fetchUsers() }, [page, search])

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page, limit: 20 })
      if (search) params.set('search', search)
      const { data } = await api.get(`/admin/users?${params}`)
      setUsers(data.users)
      setTotal(data.total)
    } catch { /* silent */ }
    finally { setLoading(false) }
  }

  const changeRole = async (id, currentRole) => {
    const newRole = currentRole === 'admin' ? 'customer' : 'admin'
    if (!window.confirm(`Change this user's role to ${newRole}?`)) return
    try {
      await api.put(`/admin/users/${id}/role`, { role: newRole })
      toast.success(`Role changed to ${newRole}`)
      fetchUsers()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  const deleteUser = async (id) => {
    if (!window.confirm('Permanently delete this user?')) return
    setDeleting(id)
    try {
      await api.delete(`/admin/users/${id}`)
      toast.success('User deleted')
      fetchUsers()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    finally { setDeleting(null) }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manage Users</h1>
          <p className="text-sm text-gray-500">{total} customers registered</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-6 max-w-md">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1) }}
          placeholder="Search by name or email..."
          className="input pl-10 pr-10"
        />
        {search && (
          <button onClick={() => { setSearch(''); setPage(1) }} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
            <FiX />
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700">
                <tr>
                  {['User', 'Role', 'Phone', 'Addresses', 'Wishlist', 'Joined', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {users.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-10 text-center text-gray-400">No users found</td></tr>
                ) : users.map(u => (
                  <tr key={u._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amazon-orange to-yellow-400 flex items-center justify-center text-amazon-blue font-extrabold text-sm flex-shrink-0">
                          {u.name[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">{u.name}</p>
                          <p className="text-xs text-gray-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge text-xs font-bold px-2.5 py-1 ${
                        u.role === 'admin'
                          ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300'
                          : 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300'
                      }`}>
                        {u.role === 'admin' ? '👑 Admin' : '👤 Customer'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400 text-xs">
                      {u.phone || <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-4 py-3 text-center text-gray-600 dark:text-gray-400">
                      {u.addresses?.length || 0}
                    </td>
                    <td className="px-4 py-3 text-center text-gray-600 dark:text-gray-400">
                      {u.wishlist?.length || 0}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                      {formatDate(u.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => changeRole(u._id, u.role)}
                          title={u.role === 'admin' ? 'Demote to customer' : 'Promote to admin'}
                          className="p-2 text-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg transition"
                        >
                          <FiShield className="text-sm" />
                        </button>
                        <button
                          onClick={() => deleteUser(u._id)}
                          disabled={deleting === u._id}
                          title="Delete user"
                          className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition disabled:opacity-40"
                        >
                          {deleting === u._id
                            ? <span className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin block" />
                            : <FiTrash2 className="text-sm" />
                          }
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

      <Pagination currentPage={page} totalPages={Math.ceil(total / 20)} onPageChange={setPage} />
    </div>
  )
}
