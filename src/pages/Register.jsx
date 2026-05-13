import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiEye, FiEyeOff, FiMail, FiLock, FiUser } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const [form, setForm]         = useState({ name: '', email: '', password: '', confirm: '' })
  const [showPass, setShowPass]  = useState(false)
  const [errors, setErrors]      = useState({})
  const { register, loading }    = useAuth()
  const navigate                 = useNavigate()

  const validate = () => {
    const e = {}
    if (!form.name.trim() || form.name.length < 2) e.name = 'Name must be at least 2 characters'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Valid email required'
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters'
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    const result = await register(form.name, form.email, form.password)
    if (result.success) navigate('/')
  }

  const Field = ({ field, label, type = 'text', icon, placeholder, rightEl }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">{icon}</span>
        <input
          type={type}
          value={form[field]}
          onChange={e => { setForm(f => ({ ...f, [field]: e.target.value })); setErrors(er => ({ ...er, [field]: '' })) }}
          placeholder={placeholder}
          className={`input pl-10 ${rightEl ? 'pr-10' : ''} ${errors[field] ? 'border-red-400 focus:ring-red-400' : ''}`}
        />
        {rightEl && <div className="absolute right-3 top-1/2 -translate-y-1/2">{rightEl}</div>}
      </div>
      {errors[field] && <p className="text-xs text-red-500 mt-1">{errors[field]}</p>}
    </div>
  )

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 animate-fade-in">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block">
            <span className="text-3xl font-extrabold">Shop<span className="text-amazon-orange">Kart</span></span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mt-4">Create your account</h1>
          <p className="text-gray-500 mt-1">Shop millions of products today</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <Field field="name"     label="Full Name"        icon={<FiUser />}   placeholder="John Doe" />
            <Field field="email"    label="Email address"    icon={<FiMail />}   placeholder="you@example.com" type="email" />
            <Field
              field="password"
              label="Password"
              icon={<FiLock />}
              placeholder="Min. 6 characters"
              type={showPass ? 'text' : 'password'}
              rightEl={
                <button type="button" onClick={() => setShowPass(!showPass)} className="text-gray-400 hover:text-gray-600">
                  {showPass ? <FiEyeOff /> : <FiEye />}
                </button>
              }
            />
            <Field
              field="confirm"
              label="Confirm Password"
              icon={<FiLock />}
              placeholder="Repeat password"
              type={showPass ? 'text' : 'password'}
            />

            {/* Password strength indicator */}
            {form.password && (
              <div className="space-y-1">
                <div className="flex gap-1">
                  {[1,2,3,4].map(i => (
                    <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${
                      form.password.length >= i * 3
                        ? i <= 1 ? 'bg-red-400' : i <= 2 ? 'bg-amber-400' : i <= 3 ? 'bg-blue-400' : 'bg-green-500'
                        : 'bg-gray-200'
                    }`} />
                  ))}
                </div>
                <p className="text-xs text-gray-400">
                  {form.password.length < 4 ? 'Weak' : form.password.length < 7 ? 'Fair' : form.password.length < 10 ? 'Good' : 'Strong'} password
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 text-base flex items-center justify-center gap-2"
            >
              {loading
                ? <span className="w-5 h-5 border-2 border-amazon-blue border-t-transparent rounded-full animate-spin" />
                : 'Create Account'
              }
            </button>

            <p className="text-xs text-center text-gray-400">
              By creating an account, you agree to our{' '}
              <a href="#" className="text-amazon-orange hover:underline">Terms of Service</a>
            </p>
          </form>

          <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-amazon-orange hover:underline font-semibold">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
