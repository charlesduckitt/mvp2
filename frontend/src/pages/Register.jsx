import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Sparkles, Loader2, Building2, Star } from 'lucide-react'

export default function Register() {
  const { register, loading } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const [form, setForm] = useState({
    name: '', email: '', password: '',
    user_type: params.get('type') === 'influencer' ? 'influencer' : 'brand',
  })
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    try {
      await register(form)
      navigate(form.user_type === 'influencer' ? '/setup' : '/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed')
    }
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
              <Sparkles size={15} className="text-white" />
            </div>
            <span className="font-bold text-lg">Sponsor AI</span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-100">Create your account</h1>
          <p className="text-sm text-gray-400 mt-1">Free forever. No credit card needed.</p>
        </div>

        {/* Type selector */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {[
            { val: 'brand',      label: 'Brand / Sponsor', Icon: Building2 },
            { val: 'influencer', label: 'Creator',          Icon: Star },
          ].map(({ val, label, Icon }) => (
            <button
              key={val}
              type="button"
              onClick={() => setForm((f) => ({ ...f, user_type: val }))}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border text-sm font-medium transition-all
                ${form.user_type === val
                  ? 'border-brand-600 bg-brand-900/30 text-brand-300'
                  : 'border-gray-800 bg-gray-900 text-gray-400 hover:border-gray-700'
                }`}
            >
              <Icon size={20} />
              {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4">
          {error && (
            <div className="bg-red-900/30 border border-red-800 rounded-lg px-3 py-2 text-red-300 text-sm">{error}</div>
          )}
          <div>
            <label className="label">{form.user_type === 'brand' ? 'Company / Brand name' : 'Your name'}</label>
            <input className="input" value={form.name} onChange={set('name')} required
              placeholder={form.user_type === 'brand' ? 'Cape Brew Co.' : 'Amara Osei'} />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" className="input" value={form.email} onChange={set('email')}
              required placeholder="you@example.com" />
          </div>
          <div>
            <label className="label">Password</label>
            <input type="password" className="input" value={form.password} onChange={set('password')}
              required placeholder="Min 8 characters" minLength={8} />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5 mt-1">
            {loading ? <Loader2 size={15} className="animate-spin" /> : 'Create account'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-5">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-400 hover:text-brand-300">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
