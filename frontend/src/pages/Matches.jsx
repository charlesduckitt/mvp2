import { useState, useEffect } from 'react'
import { matchingApi } from '../api'
import { useAuth } from '../context/AuthContext'
import { Loader2, Zap } from 'lucide-react'
import ScoreRing from '../components/ScoreRing'

function fmt(n) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000)     return `${(n / 1_000).toFixed(0)}K`
  return String(n)
}

export default function Matches() {
  const { isBrand } = useAuth()
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    matchingApi.myMatches()
      .then(({ data }) => setMatches(data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 size={28} className="animate-spin text-brand-500" />
    </div>
  )

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-2xl font-bold text-gray-100">Your Matches</h1>
        <p className="text-gray-400 mt-1 text-sm">Campaigns that AI has matched you to, ranked by score.</p>
      </div>

      {matches.length === 0 ? (
        <div className="card border-dashed text-center py-14">
          <Zap size={32} className="text-gray-700 mx-auto mb-3" />
          <p className="text-gray-400 font-medium mb-1">No matches yet</p>
          <p className="text-sm text-gray-600">Complete your profile to start getting matched to brand campaigns.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {matches.map((m) => (
            <div key={m.id} className="card hover:border-gray-700 transition-colors">
              <div className="flex flex-col sm:flex-row items-start gap-4">
                {/* Score */}
                <ScoreRing score={m.score} size={64} />

                {/* Campaign info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-100">{m.campaign?.title}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    by {m.campaign?.brand?.company_name || m.campaign?.brand?.user?.name} ·{' '}
                    {m.campaign?.goal} · {m.campaign?.target_platforms?.join(', ')}
                  </p>
                  <p className="text-sm font-semibold text-brand-400 mt-2">
                    R{m.campaign?.budget_min?.toLocaleString()} – R{m.campaign?.budget_max?.toLocaleString()}
                  </p>

                  {/* Score breakdown mini bars */}
                  {m.score_breakdown && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 mt-3">
                      {[
                        { label: 'Platform',    key: 'platform'   },
                        { label: 'Engagement',  key: 'engagement' },
                        { label: 'Niche',       key: 'niche'      },
                        { label: 'Location',    key: 'location'   },
                      ].map(({ label, key }) => (
                        <div key={key} className="flex items-center gap-2">
                          <span className="text-[10px] text-gray-600 w-16">{label}</span>
                          <div className="flex-1 bg-gray-800 rounded-full h-1">
                            <div className="h-1 rounded-full bg-brand-500"
                              style={{ width: `${m.score_breakdown[key] || 0}%` }} />
                          </div>
                          <span className="text-[10px] text-gray-500 w-6 text-right">{m.score_breakdown[key] || 0}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Niches */}
                <div className="flex flex-col gap-1 shrink-0">
                  {m.campaign?.target_niches?.slice(0, 2).map(n => (
                    <span key={n} className="badge bg-gray-800 text-gray-400 text-[10px] capitalize">{n}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
