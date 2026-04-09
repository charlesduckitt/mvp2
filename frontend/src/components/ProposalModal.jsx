import { useState } from 'react'
import { proposalApi, dealApi } from '../api'
import { X, Sparkles, Loader2, Send, CheckCircle } from 'lucide-react'

export default function ProposalModal({ match, campaign, onClose, onSuccess }) {
  const [proposal, setProposal]   = useState(null)
  const [loading, setLoading]     = useState(false)
  const [sending,  setSending]    = useState(false)
  const [sent,     setSent]       = useState(false)
  const [error,    setError]      = useState(null)

  const handleGenerate = async () => {
    setLoading(true)
    setError(null)
    try {
      const { data } = await proposalApi.generate(campaign.id, match.influencer_id)
      setProposal(data)
    } catch (e) {
      setError(e.response?.data?.detail || 'Generation failed')
    } finally {
      setLoading(false)
    }
  }

  const handleSendDeal = async () => {
    if (!proposal) return
    setSending(true)
    setError(null)
    try {
      await dealApi.create({
        campaign_id:    campaign.id,
        influencer_id:  match.influencer_id,
        proposal_text:  proposal.proposal_text,
        pricing:        proposal.pricing,
        deliverables:   proposal.deliverables,
        timeline:       proposal.timeline,
        terms:          proposal.terms,
      })
      setSent(true)
      setTimeout(() => { onSuccess?.(); onClose() }, 1500)
    } catch (e) {
      setError(e.response?.data?.detail || 'Failed to send deal')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-brand-400" />
            <h2 className="font-semibold text-gray-100">AI Proposal Generator</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-200">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Context */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-800/50 rounded-lg p-3">
              <p className="text-xs text-gray-500 mb-1">Campaign</p>
              <p className="text-sm font-medium text-gray-200">{campaign.title}</p>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-3">
              <p className="text-xs text-gray-500 mb-1">Influencer</p>
              <p className="text-sm font-medium text-gray-200">{match.influencer.user.name}</p>
            </div>
          </div>

          {/* Generate button */}
          {!proposal && (
            <button onClick={handleGenerate} disabled={loading} className="btn-primary w-full justify-center py-3">
              {loading
                ? <><Loader2 size={16} className="animate-spin" /> Generating with AI...</>
                : <><Sparkles size={16} /> Generate Proposal</>
              }
            </button>
          )}

          {error && (
            <div className="bg-red-900/30 border border-red-800 rounded-lg px-4 py-3 text-red-300 text-sm">
              {error}
            </div>
          )}

          {/* Proposal output */}
          {proposal && (
            <div className="space-y-4">
              <div className="bg-gray-800/50 rounded-xl p-4 space-y-3">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Proposal Letter</p>
                  <p className="text-sm text-gray-300 whitespace-pre-line leading-relaxed">{proposal.proposal_text}</p>
                </div>
                <hr className="border-gray-700" />
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Proposed Pricing</p>
                    <p className="text-xl font-bold text-brand-400">R{proposal.pricing?.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Timeline</p>
                    <p className="text-sm text-gray-300">{proposal.timeline}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-2">Deliverables</p>
                  <ul className="space-y-1">
                    {proposal.deliverables?.map((d, i) => (
                      <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                        <span className="text-brand-500 mt-0.5">•</span> {d}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-2">Terms</p>
                  <ul className="space-y-1">
                    {proposal.terms?.map((t, i) => (
                      <li key={i} className="text-sm text-gray-400 flex items-start gap-2">
                        <span className="text-gray-600 mt-0.5">{i + 1}.</span> {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex gap-3">
                <button onClick={handleGenerate} disabled={loading} className="btn-secondary flex-1 justify-center">
                  {loading ? <Loader2 size={14} className="animate-spin" /> : 'Regenerate'}
                </button>
                <button onClick={handleSendDeal} disabled={sending || sent} className="btn-primary flex-1 justify-center">
                  {sent
                    ? <><CheckCircle size={15} /> Sent!</>
                    : sending
                    ? <><Loader2 size={15} className="animate-spin" /> Sending...</>
                    : <><Send size={15} /> Send Deal</>
                  }
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
