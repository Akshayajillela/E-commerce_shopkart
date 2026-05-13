import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { FiUser, FiMail, FiPhone, FiLock, FiMapPin, FiPlus, FiTrash2 } from 'react-icons/fi'

const TABS = ['Profile', 'Addresses', 'Security']

export default function Profile() {
  const { user, refreshUser } = useAuth()
  const [tab, setTab] = useState(0)
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '' })
  const [passForm, setPassForm]       = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [addrForm, setAddrForm]       = useState({ name: '', phone: '', street: '', city: '', state: '', pincode: '', country: 'India', isDefault: false })
  const [saving, setSaving]           = useState(false)
  const [showAddrForm, setShowAddrForm] = useState(false)

  const saveProfile = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.put('/auth/profile', profileForm)
      await refreshUser()
      toast.success('Profile updated!')
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed') }
    finally { setSaving(false) }
  }

  const changePassword = async (e) => {
    e.preventDefault()
    if (passForm.newPassword !== passForm.confirm) { toast.error('Passwords do not match'); return }
    if (passForm.newPassword.length < 6) { toast.error('Password must be at least 6 chars'); return }
    setSaving(true)
    try {
      await api.put('/auth/change-password', { currentPassword: passForm.currentPassword, newPassword: passForm.newPassword })
      toast.success('Password changed!')
      setPassForm({ currentPassword: '', newPassword: '', confirm: '' })
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  const addAddress = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post('/auth/address', addrForm)
      await refreshUser()
      toast.success('Address added!')
      setShowAddrForm(false)
      setAddrForm({ name: '', phone: '', street: '', city: '', state: '', pincode: '', country: 'India', isDefault: false })
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  const deleteAddress = async (id) => {
    if (!window.confirm('Delete this address?')) return
    try {
      await api.delete(`/auth/address/${id}`)
      await refreshUser()
      toast.success('Address deleted')
    } catch { toast.error('Failed') }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-16 h-16 rounded-full bg-amazon-orange flex items-center justify-center text-amazon-blue text-2xl font-extrabold">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{user?.name}</h1>
          <p className="text-gray-500">{user?.email}</p>
          <span className={`badge text-xs mt-1 ${user?.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>
            {user?.role === 'admin' ? '👑 Admin' : '👤 Customer'}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-700 mb-6 overflow-x-auto">
        {TABS.map((t, i) => (
          <button
            key={t}
            onClick={() => setTab(i)}
            className={`px-5 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition -mb-px ${
              i === tab ? 'border-amazon-orange text-amazon-orange' : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* PROFILE TAB */}
      {tab === 0 && (
        <form onSubmit={saveProfile} className="card p-6 space-y-5 animate-fade-in">
          <h2 className="font-bold text-lg text-gray-900 dark:text-white">Personal Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <LabelInput label="Full Name" icon={<FiUser />} value={profileForm.name}
              onChange={v => setProfileForm(f => ({ ...f, name: v }))} placeholder="Your name" />
            <LabelInput label="Email" icon={<FiMail />} value={profileForm.email} type="email"
              onChange={v => setProfileForm(f => ({ ...f, email: v }))} placeholder="email@example.com" />
            <LabelInput label="Phone" icon={<FiPhone />} value={profileForm.phone}
              onChange={v => setProfileForm(f => ({ ...f, phone: v }))} placeholder="10-digit phone" />
          </div>
          <button type="submit" disabled={saving} className="btn-primary px-8 py-2.5">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      )}

      {/* ADDRESSES TAB */}
      {tab === 1 && (
        <div className="space-y-4 animate-fade-in">
          {user?.addresses?.length > 0 ? (
            <div className="space-y-3">
              {user.addresses.map(addr => (
                <div key={addr._id} className="card p-4 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <FiMapPin className="text-amazon-orange mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-sm text-gray-900 dark:text-white">
                        {addr.name} · {addr.phone}
                        {addr.isDefault && <span className="ml-2 text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full">Default</span>}
                      </p>
                      <p className="text-sm text-gray-500">{addr.street}, {addr.city}, {addr.state} - {addr.pincode}</p>
                      <p className="text-xs text-gray-400">{addr.country}</p>
                    </div>
                  </div>
                  <button onClick={() => deleteAddress(addr._id)} className="p-2 text-gray-400 hover:text-red-500 transition flex-shrink-0">
                    <FiTrash2 />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <FiMapPin className="text-3xl mx-auto mb-2 text-gray-300" />
              <p>No saved addresses yet</p>
            </div>
          )}

          {!showAddrForm ? (
            <button onClick={() => setShowAddrForm(true)} className="btn-outline flex items-center gap-2">
              <FiPlus /> Add New Address
            </button>
          ) : (
            <form onSubmit={addAddress} className="card p-5 space-y-4 animate-slide-up">
              <h3 className="font-semibold text-gray-900 dark:text-white">New Address</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { field: 'name', label: 'Full Name', placeholder: 'Name' },
                  { field: 'phone', label: 'Phone', placeholder: '10-digit' },
                  { field: 'street', label: 'Street', placeholder: 'Street, area', full: true },
                  { field: 'city', label: 'City', placeholder: 'City' },
                  { field: 'state', label: 'State', placeholder: 'State' },
                  { field: 'pincode', label: 'Pincode', placeholder: '6-digit' },
                ].map(({ field, label, placeholder, full }) => (
                  <div key={field} className={full ? 'sm:col-span-2' : ''}>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">{label}</label>
                    <input
                      className="input text-sm py-2"
                      placeholder={placeholder}
                      value={addrForm[field]}
                      onChange={e => setAddrForm(f => ({ ...f, [field]: e.target.value }))}
                      required
                    />
                  </div>
                ))}
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={addrForm.isDefault} onChange={e => setAddrForm(f => ({ ...f, isDefault: e.target.checked }))} className="accent-amazon-orange" />
                Set as default address
              </label>
              <div className="flex gap-3">
                <button type="submit" disabled={saving} className="btn-primary px-6 py-2">
                  {saving ? 'Saving...' : 'Save Address'}
                </button>
                <button type="button" onClick={() => setShowAddrForm(false)} className="btn-outline px-6 py-2">
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* SECURITY TAB */}
      {tab === 2 && (
        <form onSubmit={changePassword} className="card p-6 space-y-5 animate-fade-in">
          <h2 className="font-bold text-lg text-gray-900 dark:text-white">Change Password</h2>
          {[
            { field: 'currentPassword', label: 'Current Password' },
            { field: 'newPassword', label: 'New Password' },
            { field: 'confirm', label: 'Confirm New Password' },
          ].map(({ field, label }) => (
            <div key={field}>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
              <input
                type="password"
                value={passForm[field]}
                onChange={e => setPassForm(f => ({ ...f, [field]: e.target.value }))}
                className="input"
                placeholder="••••••••"
                required
              />
            </div>
          ))}
          <button type="submit" disabled={saving} className="btn-primary px-8 py-2.5">
            {saving ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      )}
    </div>
  )
}

function LabelInput({ label, icon, value, onChange, placeholder, type = 'text' }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">{icon}</span>
        <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="input pl-10" />
      </div>
    </div>
  )
}
