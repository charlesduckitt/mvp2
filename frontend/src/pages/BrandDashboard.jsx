import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { campaignApi, dealApi, matchingApi } from '../api'
import { useAuth } from '../context/AuthContext'
import { Plus, Megaphone, Handshake, Zap, TrendingUp, ArrowRight, Loader2 } from 'lucide-react'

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

export default function BrandDashboard() {
  const { user } = useAuth()
  const [campaigns, setCampaigns] = useState([])
  const [deals,     setDeals]     = useState([])
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    Promise.all([campaignApi.mine(), dealApi.list()])
      .then(([c, d]) => { setCampaigns(c.data); setDeals(d.data) })
      .finally(() => setLoading(false))
  }, [])

  const activeCampaigns  = campaigns.filter(c => c.status === 'active').length
  const pendingDeals     = deals.filter(d => d.status === 'pending').length
  const acceptedDeals    = deals.filter(d => d.status === 'accepted').length
  const totalSpend       = deals.filter(d => d.status === 'accepted').reduce((s, d) => s + d.pricing, 0)

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 size={28} className="animate-spin text-brand-500" />
    </div>
  )

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-100">Welcome back, {user?.name} 👋</h1>
          <p className="text-gray-400 mt-1 text-sm">Here's what's happening with your campaigns.</p>
        </div>
        <Link to="/campaigns/new" className="btn-primary">
          <Plus size={16} /> New Campaign
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active Campaigns" value={activeCampaigns}  icon={Megaphone}  colour="bg-brand-900/50 text-brand-400" />
        <StatCard label="Pending Deals"    value={pendingDeals}     icon={Zap}        colour="bg-amber-900/30 text-amber-400" />
        <StatCard label="Accepted Deals"   value={acceptedDeals}    icon={Handshake}  colour="bg-green-900/30 text-green-400" />
        <StatCard label="Total Committed"  value={`R${totalSpend.toLocaleString()}`} icon={TrendingUp} colour="bg-purple-900/30 text-purple-400" />
      </div>

      {/* Campaigns */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-200">Your Campaigns</h2>
          <Link to="/campaigns/new" className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1">
            Create new <ArrowRight size={12} />
          </Link>
        </div>

        {campaigns.length === 0 ? (
          <div className="card border-dashed text-center py-12">
            <Megaphone size={32} className="text-gray-700 mx-auto mb-3" />
            <p className="text-gray-400 font-medium mb-1">No campaigns yet</p>
            <p className="text-sm text-gray-600 mb-5">Create your first campaign and let AI find the perfect creators.</p>
            <Link to="/campaigns/new" className="btn-primary">
              <Plus size={15} /> Create Campaign
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {campaigns.map((c) => (
              <Link key={c.id} to={`/campaigns/${c.id}`}
                className="card hover:border-gray-700 transition-colors flex items-center justify-between gap-4 group">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-medium text-gray-100 truncate">{c.title}</h3>
                    <span className={`badge text-[10px] ${
                      c.status === 'active' ? 'bg-green-900/40 text-green-400' : 'bg-gray-800 text-gray-400'
                    }`}>{c.status}</span>
                  </div>
                  <p className="text-xs text-gray-500">
                    Budget: R{c.budget_min?.toLocaleString()} – R{c.budget_max?.toLocaleString()} ·{' '}
                    {c.target_platforms?.join(', ')} · {c.goal}
                  </p>
                </div>
                <ArrowRight size={16} className="text-gray-600 group-hover:text-brand-400 transition-colors shrink-0" />
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Recent Deals */}
      {deals.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-200">Recent Deals</h2>
            <Link to="/deals" className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="space-y-3">
            {deals.slice(0, 4).map((d) => (
              <div key={d.id} className="card flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-200">{d.influencer?.user?.name}</p>
                  <p className="text-xs text-gray-500">{d.campaign?.title}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-100">R{d.pricing?.toLocaleString()}</p>
                  <span className={`badge text-[10px] ${
                    d.status === 'accepted'  ? 'bg-green-900/40 text-green-400'  :
                    d.status === 'rejected'  ? 'bg-red-900/30 text-red-400'      :
                    d.status === 'completed' ? 'bg-brand-900/40 text-brand-400'  :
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
