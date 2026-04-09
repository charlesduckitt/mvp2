import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { influencerApi } from '../api'
import { Loader2, CheckCircle, User } from 'lucide-react'

const PLATFORMS = ['instagram', 'tiktok', 'youtube', 'twitter', 'facebook']
const NICHES    = ['fashion', 'beauty', 'lifestyle', 'tech', 'finance', 'gaming',
                   'fitness', 'health', 'food', 'travel', 'education', 'entertainment']
const COUNTRIES = ['South Africa', 'Nigeria', 'Kenya', 'Ghana', 'Tanzania', 'Egypt',
                   'Zimbabwe', 'Uganda', 'Morocco', 'United Kingdom', 'United States', 'Other']

export default function InfluencerSetup() {
  const navigate = useNavigate()
  const [loading,  setLoading]  = useState(false)
  const [fetching, setFetching] = useState(true)
  const [saved,    setSaved]    = useState(false)
  const [error,    setError]    = useState(null)

  const [form, setForm] = useState({
    bio: '', location: '', country: 'South Africa',
    niches: [], platforms: [],
    followers_instagram: 0, followers_tiktok: 0,
    followers_youtube: 0,   followers_twitter: 0,
    engagement_rate: 0,
    portfolio_links: ['', '', ''],
  })

  useEffect(() => {
    influencerApi.getMe()
      .then(({ data }) => {
        if (data) {
          setForm(f => ({
            ...f,
            bio:                  data.bio         || '',
            location:             data.location     || '',
            country:              data.country      || 'South Africa',
            niches:               data.niches       || [],
            platforms:            data.platforms    || [],
            followers_instagram:  data.followers_instagram || 0,
            followers_tiktok:     data.followers_tiktok    || 0,
            followers_youtube:    data.followers_youtube   || 0,
            followers_twitter:    data.followers_twitter   || 0,
            engagement_rate:      data.engagement_rate     || 0,
            portfolio_links:      data.portfolio_links?.length
              ? [...data.portfolio_links, '', '', ''].slice(0, 3)
              : ['', '', ''],
          }))
        }
      })
      .catch(() => {})
      .finally(() => setFetching(false))
  }, [])

  const toggle = (key, val) =>
    setForm(f => ({
      ...f,
      [key]: f[key].includes(val) ? f[key].filter(v => v !== val) : [...f[key], val],
    }))

  const set  = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))
  const setN = (k) => (e) => setForm(f => ({ ...f, [k]: Number(e.target.value) }))
  const setLink = (i) => (e) => setForm(f => {
    const links = [...f.portfolio_links]
    links[i] = e.target.value
    return { ...f, portfolio_links: links }
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError(null); setSaved(false)
    try {
      await influencerApi.updateMe({
        ...form,
        portfolio_links: form.portfolio_links.filter(Boolean),
      })
      setSaved(true)
      setTimeout(() => navigate('/dashboard'), 1200)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save')
    } finally {
      setLoading(false)
    }
  }

  if (fetching) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 size={28} className="animate-spin text-brand-500" />
    </div>
  )

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3 mb-7">
        <div className="w-10 h-10 rounded-xl bg-brand-900/50 border border-brand-700/50 flex items-center justify-center">
          <User size={18} className="text-brand-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-100">Your Creator Profile</h1>
          <p className="text-sm text-gray-400">This is what brands see when you're matched to their campaigns.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-900/30 border border-red-800 rounded-lg px-4 py-3 text-red-300 text-sm">{error}</div>
        )}
        {saved && (
          <div className="bg-green-900/30 border border-green-800 rounded-lg px-4 py-3 text-green-300 text-sm flex items-center gap-2">
            <CheckCircle size={15} /> Profile saved! Redirecting...
          </div>
        )}

        {/* About */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-200">About You</h2>
          <div>
            <label className="label">Bio</label>
            <textarea className="input resize-none" rows={3} value={form.bio} onChange={set('bio')}
              placeholder="I create fashion and lifestyle content for African millennials..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">City / Location</label>
              <input className="input" value={form.location} onChange={set('location')} placeholder="Cape Town" />
            </div>
            <div>
              <label className="label">Country</label>
              <select className="input" value={form.country} onChange={set('country')}>
                {COUNTRIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Platforms */}
        <div className="card space-y-5">
          <h2 className="font-semibold text-gray-200">Platforms & Niches</h2>
          <div>
            <label className="label">Your Platforms *</label>
            <div className="flex flex-wrap gap-2">
              {PLATFORMS.map(p => (
                <button key={p} type="button" onClick={() => toggle('platforms', p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border capitalize transition-all
                    ${form.platforms.includes(p)
                      ? 'border-brand-600 bg-brand-900/30 text-brand-300'
                      : 'border-gray-800 text-gray-400 hover:border-gray-700'
                    }`}>{p}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Content Niches *</label>
            <div className="flex flex-wrap gap-2">
              {NICHES.map(n => (
                <button key={n} type="button" onClick={() => toggle('niches', n)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border capitalize transition-all
                    ${form.niches.includes(n)
                      ? 'border-brand-600 bg-brand-900/30 text-brand-300'
                      : 'border-gray-800 text-gray-400 hover:border-gray-700'
                    }`}>{n}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-200">Audience Stats</h2>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Instagram Followers', key: 'followers_instagram' },
              { label: 'TikTok Followers',    key: 'followers_tiktok' },
              { label: 'YouTube Subscribers', key: 'followers_youtube' },
              { label: 'Twitter Followers',   key: 'followers_twitter' },
            ].map(({ label, key }) => (
              <div key={key}>
                <label className="label">{label}</label>
                <input type="number" className="input" value={form[key]} onChange={setN(key)} min={0} />
              </div>
            ))}
          </div>
          <div>
            <label className="label">Avg Engagement Rate (%) *</label>
            <input type="number" step="0.1" className="input" value={form.engagement_rate}
              onChange={setN('engagement_rate')} min={0} max={100}
              placeholder="e.g. 4.5 means 4.5%" />
            <p className="text-xs text-gray-600 mt-1">Avg likes+comments ÷ followers × 100</p>
          </div>
        </div>

        {/* Portfolio */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-200">Portfolio Links</h2>
          <p className="text-xs text-gray-500">Link to your best content — TikTok videos, Instagram posts, YouTube videos.</p>
          {form.portfolio_links.map((link, i) => (
            <div key={i}>
              <label className="label">Link {i + 1}</label>
              <input type="url" className="input" value={link} onChange={setLink(i)}
                placeholder="https://www.tiktok.com/@you/video/..." />
            </div>
          ))}
        </div>

        <div className="flex gap-3 pb-8">
          <button type="button" onClick={() => navigate('/dashboard')} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
            {loading ? <><Loader2 size={15} className="animate-spin" /> Saving...</> : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  )
}
