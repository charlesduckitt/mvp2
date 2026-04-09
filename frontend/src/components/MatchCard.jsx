import { Link } from 'react-router-dom'
import ScoreRing from './ScoreRing'
import { MapPin, Users, TrendingUp, Zap } from 'lucide-react'
import clsx from 'clsx'

const PLATFORM_COLOURS = {
  instagram: 'bg-pink-900/40 text-pink-300',
  tiktok:    'bg-gray-800 text-gray-300',
  youtube:   'bg-red-900/40 text-red-300',
  twitter:   'bg-sky-900/40 text-sky-300',
}

function fmt(n) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000)     return `${(n / 1_000).toFixed(0)}K`
  return String(n)
}

export default function MatchCard({ match, onShortlist, onReject, onPropose, isBrand }) {
  const { influencer, score, score_breakdown: bd, status } = match

  const statusColour = {
    pending:     'bg-gray-800 text-gray-400',
    shortlisted: 'bg-brand-900/50 text-brand-300 border border-brand-700/50',
    rejected:    'bg-red-900/30 text-red-400',
  }[status]

  return (
    <div className="card hover:border-gray-700 transition-colors flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-full bg-brand-800 flex items-center justify-center shrink-0 text-brand-300 font-bold text-lg">
            {influencer.user.name[0]}
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-gray-100 truncate">{influencer.user.name}</h3>
            <p className="text-xs text-gray-400 flex items-center gap-1">
              <MapPin size={11} /> {influencer.location || influencer.country || 'No location'}
            </p>
          </div>
        </div>
        <ScoreRing score={score} size={64} />
      </div>

      {/* Platforms */}
      <div className="flex flex-wrap gap-1.5">
        {(influencer.platforms || []).map((p) => (
          <span key={p} className={clsx('badge', PLATFORM_COLOURS[p] || 'bg-gray-800 text-gray-400')}>
            {p}
          </span>
        ))}
        {(influencer.niches || []).map((n) => (
          <span key={n} className="badge bg-gray-800/80 text-gray-400">{n}</span>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gray-800/50 rounded-lg p-3">
          <div className="flex items-center gap-1.5 text-gray-400 text-xs mb-1">
            <Users size={11} /> Followers
          </div>
          <p className="text-base font-bold text-gray-100">{fmt(influencer.total_followers)}</p>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-3">
          <div className="flex items-center gap-1.5 text-gray-400 text-xs mb-1">
            <TrendingUp size={11} /> Engagement
          </div>
          <p className="text-base font-bold text-gray-100">{influencer.engagement_rate}%</p>
        </div>
      </div>

      {/* Score breakdown */}
      {bd && (
        <div className="space-y-1.5">
          {[
            { label: 'Platform', key: 'platform', weight: '30%' },
            { label: 'Engagement', key: 'engagement', weight: '25%' },
            { label: 'Niche', key: 'niche', weight: '25%' },
            { label: 'Location', key: 'location', weight: '20%' },
          ].map(({ label, key, weight }) => (
            <div key={key} className="flex items-center gap-2">
              <span className="text-[11px] text-gray-500 w-20">{label} <span className="text-gray-700">{weight}</span></span>
              <div className="flex-1 bg-gray-800 rounded-full h-1.5">
                <div
                  className="h-1.5 rounded-full bg-brand-500"
                  style={{ width: `${bd[key] || 0}%`, transition: 'width 0.5s ease' }}
                />
              </div>
              <span className="text-[11px] text-gray-400 w-8 text-right">{bd[key] || 0}%</span>
            </div>
          ))}
        </div>
      )}

      {/* Actions — brand only */}
      {isBrand && (
        <div className="flex gap-2 pt-1">
          {status === 'pending' && (
            <>
              <button onClick={() => onShortlist(match.id)} className="btn-primary flex-1 justify-center text-xs py-2">
                <Zap size={13} /> Shortlist
              </button>
              <button onClick={() => onReject(match.id)} className="btn-secondary text-xs py-2 px-3">
                Pass
              </button>
            </>
          )}
          {status === 'shortlisted' && (
            <button onClick={() => onPropose(match)} className="btn-primary w-full justify-center text-xs py-2">
              Generate Proposal
            </button>
          )}
          {status !== 'pending' && (
            <span className={clsx('badge text-xs px-3 py-1.5', statusColour)}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
