import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { influencerApi, matchingApi, dealApi } from '../api'
import { useAuth } from '../context/AuthContext'
import { Zap, Handshake, TrendingUp, ArrowRight, Loader2, AlertCircle } from 'lucide-react'
import ScoreRing from '../components/ScoreRing'

function StatCard({ label, value, icon: Icon, colour }) {
  return (
    <div className="card flex items-start gap-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${colour}`}>
        <Icon size={18} />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-100">{value}</p>
        <p className="text-xs text-gray-500 mt-0.5">{label}</p>
      </div>
    </div>
  )
}

export default function InfluencerDashboard() {
  const { user } = useAuth()
  const [profile,  setProfile]  = useState(null)
  const [matches,  setMatches]  = useState([])
  const [deals,    setDeals]    = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    Promise.all([
      influencerApi.getMe().catch(() => ({ data: null })),
      matchingApi.myMatches().catch(() => ({ data: [] })),
      dealApi.list().catch(() => ({ data: [] })),
    ]).then(([p, m, d]) => {
      setProfile(p.data)
      setMatches(m.data)
      setDeals(d.data)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 size={28} className="animate-spin text-brand-500" />
    </div>
  )

  const pendingDeals  = deals.filter(d => d.status === 'pending').length
  const activeDeals   = deals.filter(d => d.status === 'accepted').length
  const totalEarned   = deals.filter(d => d.payment_status === 'paid').reduce((s, d) => s + d.pricing, 0)
  const topMatches    = matches.slice(0, 3)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-100">Hey, {user?.name} 👋</h1>
          <p className="text-gray-400 mt-1 text-sm">Your AI-matched brand opportunities.</p>
        </div>
        <Link to="/setup" className="btn-secondary text-sm">Edit Profile</Link>
      </div>

      {/* Profile incomplete warning */}
      {profile && !profile.is_complete && (
        <div className="card border-amber-800/50 bg-amber-900/10 flex items-start gap-3">
          <AlertCircle size={18} className="text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-300">Complete your profile to appear in brand searches</p>
            <p className="text-xs text-amber-500 mt-0.5">Add your niche, platforms, engagement rate and location.</p>
            <Link to="/setup" className="inline-flex items-center gap-1 text-xs text-amber-400 hover:text-amber-300 mt-2">
              Complete now <ArrowRight size={11} />
            </Link>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Pending Deals"  value={pendingDeals}  icon={Zap}       colour="bg-amber-900/30 text-amber-400" />
        <StatCard label="Active Deals"   value={activeDeals}   icon={Handshake} colour="bg-green-900/30 text-green-400" />
        <StatCard label="Total Earned"   value={`R${totalEarned.toLocaleString()}`} icon={TrendingUp} colour="bg-brand-900/50 text-brand-400" />
      </div>

      {/* Top matches */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-200">Your Top Matches</h2>
          <Link to="/matches" className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1">
            View all <ArrowRight size={12} />
          </Link>
        </div>

        {topMatches.length === 0 ? (
          <div className="card border-dashed text-center py-10">
            <Zap size={28} className="text-gray-700 mx-auto mb-3" />
            <p className="text-gray-400 font-medium mb-1">No matches yet</p>
            <p className="text-sm text-gray-600">Complete your profile so brands can find and match you.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {topMatches.map((m) => (
              <div key={m.id} className="card flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-medium text-gray-100 truncate">{m.campaign?.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    by {m.campaign?.brand?.user?.name} ·{' '}
                    R{m.campaign?.budget_min?.toLocaleString()}–R{m.campaign?.budget_max?.toLocaleString()} ·{' '}
                    {m.campaign?.goal}
                  </p>
                </div>
                <ScoreRing score={m.score} size={56} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent deals */}
      {deals.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-200">Deal Inbox</h2>
            <Link to="/deals" className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1">
              Manage <ArrowRight size={12} />
            </Link>
          </div>
          <div className="space-y-3">
            {deals.slice(0, 4).map((d) => (
              <div key={d.id} className="card flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-200">{d.campaign?.title}</p>
                  <p className="text-xs text-gray-500">from {d.campaign?.brand?.company_name || 'Brand'}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-100">R{d.pricing?.toLocaleString()}</p>
                  <span className={`badge text-[10px] ${
                    d.status === 'accepted' ? 'bg-green-900/40 text-green-400' :
                    d.status === 'rejected' ? 'bg-red-900/30 text-red-400'    :
                    'bg-amber-900/30 text-amber-400'
                  }`}>{d.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
