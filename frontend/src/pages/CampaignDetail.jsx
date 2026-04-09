import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { campaignApi, matchingApi } from '../api'
import { Loader2, Zap, ArrowRight, ChevronLeft, RefreshCw } from 'lucide-react'
import MatchCard from '../components/MatchCard'
import ProposalModal from '../components/ProposalModal'

export default function CampaignDetail() {
  const { id } = useParams()
  const [campaign,  setCampaign]  = useState(null)
  const [matches,   setMatches]   = useState([])
  const [loading,   setLoading]   = useState(true)
  const [running,   setRunning]   = useState(false)
  const [selected,  setSelected]  = useState(null) // match for proposal modal
  const [error,     setError]     = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const [c, m] = await Promise.all([
        campaignApi.getById(id),
        matchingApi.byCampaign(id),
      ])
      setCampaign(c.data)
      setMatches(m.data)
    } catch (e) {
      setError('Failed to load campaign')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [id])

  const runMatching = async () => {
    setRunning(true)
    try {
      const { data } = await matchingApi.run(id)
      setMatches(data)
    } catch (e) {
      setError('Matching failed')
    } finally {
      setRunning(false)
    }
  }

  const handleShortlist = async (matchId) => {
    await matchingApi.updateStatus(matchId, 'shortlisted')
    setMatches(ms => ms.map(m => m.id === matchId ? { ...m, status: 'shortlisted' } : m))
  }

  const handleReject = async (matchId) => {
    await matchingApi.updateStatus(matchId, 'rejected')
    setMatches(ms => ms.map(m => m.id === matchId ? { ...m, status: 'rejected' } : m))
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 size={28} className="animate-spin text-brand-500" />
    </div>
  )

  if (error || !campaign) return (
    <div className="card text-center py-12 text-red-400">{error || 'Campaign not found'}</div>
  )

  const shortlisted = matches.filter(m => m.status === 'shortlisted')
  const pending     = matches.filter(m => m.status === 'pending')
  const rejected    = matches.filter(m => m.status === 'rejected')

  return (
    <div className="space-y-7">
      {/* Header */}
      <div>
        <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-300 mb-4">
          <ChevronLeft size={14} /> Dashboard
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-xl font-bold text-gray-100">{campaign.title}</h1>
              <span className={`badge text-xs ${
                campaign.status === 'active' ? 'bg-green-900/40 text-green-400' : 'bg-gray-800 text-gray-400'
              }`}>{campaign.status}</span>
            </div>
            <p className="text-sm text-gray-400">
              R{campaign.budget_min?.toLocaleString()} – R{campaign.budget_max?.toLocaleString()} ·{' '}
              {campaign.target_platforms?.join(', ')} · {campaign.goal}
            </p>
          </div>
          <button onClick={runMatching} disabled={running} className="btn-primary shrink-0">
            {running
              ? <><Loader2 size={15} className="animate-spin" /> Running...</>
              : matches.length > 0
              ? <><RefreshCw size={15} /> Re-run Matching</>
              : <><Zap size={15} /> Run AI Matching</>
            }
          </button>
        </div>
      </div>

      {/* Campaign info chips */}
      <div className="flex flex-wrap gap-2">
        {campaign.target_niches?.map(n => (
          <span key={n} className="badge bg-gray-800 text-gray-400 capitalize">{n}</span>
        ))}
        {campaign.target_country && (
          <span className="badge bg-gray-800 text-gray-400">📍 {campaign.target_country}</span>
        )}
      </div>

      {/* Empty state */}
      {matches.length === 0 && (
        <div className="card border-dashed text-center py-16">
          <Zap size={36} className="text-gray-700 mx-auto mb-4" />
          <p className="text-gray-300 font-semibold mb-2">No matches yet</p>
          <p className="text-sm text-gray-500 mb-6 max-w-sm mx-auto">
            Run the AI matching engine to find the best creators for this campaign — scored and ranked automatically.
          </p>
          <button onClick={runMatching} disabled={running} className="btn-primary">
            {running ? <Loader2 size={15} className="animate-spin" /> : <Zap size={15} />}
            {running ? 'Running AI...' : 'Run Matching Now'}
          </button>
        </div>
      )}

      {/* Results */}
      {matches.length > 0 && (
        <>
          {/* Shortlisted */}
          {shortlisted.length > 0 && (
            <div>
              <h2 className="font-semibold text-gray-200 mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-brand-500" />
                Shortlisted ({shortlisted.length})
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {shortlisted.map(m => (
                  <MatchCard key={m.id} match={m} isBrand
                    onShortlist={handleShortlist}
                    onReject={handleReject}
                    onPropose={setSelected}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Pending */}
          {pending.length > 0 && (
            <div>
              <h2 className="font-semibold text-gray-200 mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Top Matches ({pending.length})
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pending.map(m => (
                  <MatchCard key={m.id} match={m} isBrand
                    onShortlist={handleShortlist}
                    onReject={handleReject}
                    onPropose={setSelected}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Rejected (collapsed) */}
          {rejected.length > 0 && (
            <p className="text-xs text-gray-600">{rejected.length} passed — not shown</p>
          )}
        </>
      )}

      {/* Proposal modal */}
      {selected && (
        <ProposalModal
          match={selected}
          campaign={campaign}
          onClose={() => setSelected(null)}
          onSuccess={() => { setSelected(null); load() }}
        />
      )}
    </div>
  )
}
