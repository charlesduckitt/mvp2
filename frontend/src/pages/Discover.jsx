import { useState, useEffect } from 'react'
import { influencerApi, campaignApi } from '../api'
import { useAuth } from '../context/AuthContext'
import { Search, Loader2, Users, Megaphone } from 'lucide-react'

function fmt(n) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000)     return `${(n / 1_000).toFixed(0)}K`
  return n
}

export default function Discover() {
  const { isBrand } = useAuth()
  const [items,   setItems]   = useState([])
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState('')

  useEffect(() => {
    const fn = isBrand ? influencerApi.list : campaignApi.list
    fn().then(({ data }) => setItems(data)).finally(() => setLoading(false))
  }, [isBrand])

  const filtered = items.filter(item => {
    const q = search.toLowerCase()
    if (isBrand) {
      return (
        item.user?.name?.toLowerCase().includes(q) ||
        item.niches?.some(n => n.toLowerCase().includes(q)) ||
        item.country?.toLowerCase().includes(q)
      )
    }
    return (
      item.title?.toLowerCase().includes(q) ||
      item.brand?.user?.name?.toLowerCase().includes(q) ||
      item.target_niches?.some(n => n.toLowerCase().includes(q))
    )
  })

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-2xl font-bold text-gray-100">
          {isBrand ? 'Discover Creators' : 'Discover Campaigns'}
        </h1>
        <p className="text-gray-400 mt-1 text-sm">
          {isBrand ? 'Browse all influencers on the platform.' : 'Browse all active brand campaigns.'}
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          className="input pl-10"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={isBrand ? 'Search by name, niche, country…' : 'Search by campaign, brand, niche…'}
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <Loader2 size={28} className="animate-spin text-brand-500" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card border-dashed text-center py-12">
          {isBrand ? <Users size={28} className="text-gray-700 mx-auto mb-3" /> : <Megaphone size={28} className="text-gray-700 mx-auto mb-3" />}
          <p className="text-gray-400">Nothing found</p>
        </div>
      ) : isBrand ? (
        /* Influencer grid */
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(inf => (
            <div key={inf.id} className="card hover:border-gray-700 transition-colors space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-brand-800 flex items-center justify-center text-brand-300 font-bold text-lg shrink-0">
                  {inf.user?.name?.[0]}
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-gray-100 truncate">{inf.user?.name}</h3>
                  <p className="text-xs text-gray-400">{inf.location}, {inf.country}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {inf.platforms?.map(p => (
                  <span key={p} className="badge bg-gray-800 text-gray-400 capitalize text-[10px]">{p}</span>
                ))}
                {inf.niches?.map(n => (
                  <span key={n} className="badge bg-brand-900/30 text-brand-400 capitalize text-[10px]">{n}</span>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-800/50 rounded-lg p-2.5 text-center">
                  <p className="text-sm font-bold text-gray-100">{fmt(inf.total_followers)}</p>
                  <p className="text-[10px] text-gray-500">followers</p>
                </div>
                <div className="bg-gray-800/50 rounded-lg p-2.5 text-center">
                  <p className="text-sm font-bold text-gray-100">{inf.engagement_rate}%</p>
                  <p className="text-[10px] text-gray-500">engagement</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Campaign list for influencers */
        <div className="space-y-3">
          {filtered.map(c => (
            <div key={c.id} className="card hover:border-gray-700 transition-colors">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-gray-100">{c.title}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {c.brand?.company_name || c.brand?.user?.name} · {c.goal} · {c.target_country}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {c.target_platforms?.map(p => (
                      <span key={p} className="badge bg-gray-800 text-gray-400 capitalize text-[10px]">{p}</span>
                    ))}
                    {c.target_niches?.map(n => (
                      <span key={n} className="badge bg-brand-900/30 text-brand-400 capitalize text-[10px]">{n}</span>
                    ))}
                  </div>
                </div>
                <div className="sm:text-right shrink-0">
                  <p className="text-base font-bold text-brand-400">
                    R{c.budget_min?.toLocaleString()}–{c.budget_max?.toLocaleString()}
                  </p>
                  <span className="badge bg-green-900/30 text-green-400 text-[10px] mt-1">{c.status}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
