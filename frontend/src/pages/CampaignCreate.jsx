import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { campaignApi } from '../api'
import { Loader2, Megaphone, ChevronRight } from 'lucide-react'

const PLATFORMS = ['instagram', 'tiktok', 'youtube', 'twitter', 'facebook']
const NICHES    = ['fashion', 'beauty', 'lifestyle', 'tech', 'finance', 'gaming',
                   'fitness', 'health', 'food', 'travel', 'education', 'entertainment']
const GOALS     = ['awareness', 'sales', 'engagement', 'followers']
const COUNTRIES = ['South Africa', 'Nigeria', 'Kenya', 'Ghana', 'Tanzania', 'Egypt',
                   'Global', 'United Kingdom', 'United States']

export default function CampaignCreate() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)

  const [form, setForm] = useState({
    title: '', description: '',
    budget_min: 5000, budget_max: 20000,
    target_platforms: [], target_niches: [],
    target_country: 'South Africa',
    target_age_min: 18, target_age_max: 35,
    goal: 'awareness',
  })

  const toggle = (key, val) =>
    setForm(f => ({
      ...f,
      [key]: f[key].includes(val) ? f[key].filter(v => v !== val) : [...f[key], val],
    }))

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))
  const setN = (k) => (e) => setForm(f => ({ ...f, [k]: Number(e.target.value) }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.target_platforms.length === 0) return setError('Select at least one platform')
    if (form.target_niches.length === 0)    return setError('Select at least one niche')
    setLoading(true); setError(null)
    try {
      const { data } = await campaignApi.create(form)
      navigate(`/campaigns/${data.id}`)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create campaign')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <span>Dashboard</span><ChevronRight size={14} /><span className="text-gray-300">New Campaign</span>
      </div>

      <div className="flex items-center gap-3 mb-7">
        <div className="w-10 h-10 rounded-xl bg-brand-900/50 border border-brand-700/50 flex items-center justify-center">
          <Megaphone size={18} className="text-brand-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-100">Create Campaign</h1>
          <p className="text-sm text-gray-400">AI will match you with the best creators automatically.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-900/30 border border-red-800 rounded-lg px-4 py-3 text-red-300 text-sm">{error}</div>
        )}

        {/* Basic info */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-200">Campaign Details</h2>
          <div>
            <label className="label">Campaign Title *</label>
            <input className="input" value={form.title} onChange={set('title')} required
              placeholder="e.g. Summer Collection Launch" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input resize-none" rows={3} value={form.description} onChange={set('description')}
              placeholder="Describe your campaign goals, product, target audience..." />
          </div>
          <div>
            <label className="label">Campaign Goal</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {GOALS.map(g => (
                <button key={g} type="button" onClick={() => setForm(f => ({ ...f, goal: g }))}
                  className={`py-2 rounded-lg text-xs font-medium border capitalize transition-all
                    ${form.goal === g
                      ? 'border-brand-600 bg-brand-900/30 text-brand-300'
                      : 'border-gray-800 text-gray-400 hover:border-gray-700'
                    }`}>
                  {g}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Budget */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-200">Budget (ZAR)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Minimum (R)</label>
              <input type="number" className="input" value={form.budget_min} onChange={setN('budget_min')} min={500} />
            </div>
            <div>
              <label className="label">Maximum (R)</label>
              <input type="number" className="input" value={form.budget_max} onChange={setN('budget_max')} />
            </div>
          </div>
          <div className="bg-gray-800/50 rounded-lg px-4 py-2 flex justify-between items-center">
            <span className="text-xs text-gray-500">Budget range</span>
            <span className="text-sm font-semibold text-brand-400">
              R{Number(form.budget_min).toLocaleString()} – R{Number(form.budget_max).toLocaleString()}
            </span>
          </div>
        </div>

        {/* Targeting */}
        <div className="card space-y-5">
          <h2 className="font-semibold text-gray-200">Targeting</h2>

          <div>
            <label className="label">Platforms *</label>
            <div className="flex flex-wrap gap-2">
              {PLATFORMS.map(p => (
                <button key={p} type="button" onClick={() => toggle('target_platforms', p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border capitalize transition-all
                    ${form.target_platforms.includes(p)
                      ? 'border-brand-600 bg-brand-900/30 text-brand-300'
                      : 'border-gray-800 text-gray-400 hover:border-gray-700'
                    }`}>
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Content Niches *</label>
            <div className="flex flex-wrap gap-2">
              {NICHES.map(n => (
                <button key={n} type="button" onClick={() => toggle('target_niches', n)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border capitalize transition-all
                    ${form.target_niches.includes(n)
                      ? 'border-brand-600 bg-brand-900/30 text-brand-300'
                      : 'border-gray-800 text-gray-400 hover:border-gray-700'
                    }`}>
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Target Country</label>
              <select className="input" value={form.target_country} onChange={set('target_country')}>
                {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Age Range</label>
              <div className="flex items-center gap-2">
                <input type="number" className="input" value={form.target_age_min} onChange={setN('target_age_min')} min={13} max={65} />
                <span className="text-gray-500 shrink-0">–</span>
                <input type="number" className="input" value={form.target_age_max} onChange={setN('target_age_max')} min={13} max={65} />
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3 pb-8">
          <button type="button" onClick={() => navigate('/dashboard')} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
            {loading ? <><Loader2 size={15} className="animate-spin" /> Creating...</> : 'Create Campaign & Run AI Matching'}
          </button>
        </div>
      </form>
    </div>
  )
}
