import { useState, useEffect } from 'react'
import { dealApi } from '../api'
import { useAuth } from '../context/AuthContext'
import { Handshake, Loader2, CheckCircle, XCircle, Clock, DollarSign } from 'lucide-react'
import clsx from 'clsx'

const STATUS_STYLES = {
  pending:   { cls: 'bg-amber-900/30 text-amber-400 border-amber-800/50',  icon: Clock,         label: 'Pending'   },
  accepted:  { cls: 'bg-green-900/30 text-green-400 border-green-800/50',  icon: CheckCircle,   label: 'Accepted'  },
  rejected:  { cls: 'bg-red-900/30 text-red-400 border-red-800/50',        icon: XCircle,       label: 'Rejected'  },
  completed: { cls: 'bg-brand-900/30 text-brand-400 border-brand-800/50',  icon: CheckCircle,   label: 'Completed' },
}

export default function Deals() {
  const { isBrand } = useAuth()
  const [deals,   setDeals]   = useState([])
  const [loading, setLoading] = useState(true)
  const [filter,  setFilter]  = useState('all')
  const [expanded, setExpanded] = useState(null)

  const load = () => {
    setLoading(true)
    dealApi.list()
      .then(({ data }) => setDeals(data))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const respond = async (dealId, status) => {
    await dealApi.update(dealId, { status })
    setDeals(ds => ds.map(d => d.id === dealId ? { ...d, status } : d))
  }

  const markPaid = async (dealId) => {
    await dealApi.update(dealId, { payment_status: 'paid' })
    setDeals(ds => ds.map(d => d.id === dealId ? { ...d, payment_status: 'paid' } : d))
  }

  const filtered = filter === 'all' ? deals : deals.filter(d => d.status === filter)

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 size={28} className="animate-spin text-brand-500" />
    </div>
  )

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-2xl font-bold text-gray-100">Deals</h1>
        <p className="text-gray-400 mt-1 text-sm">
          {isBrand ? 'Proposals you\'ve sent to creators.' : 'Sponsorship offers from brands.'}
        </p>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        {['all', 'pending', 'accepted', 'rejected', 'completed'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={clsx(
              'px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all',
              filter === f ? 'bg-brand-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            )}>
            {f} {f !== 'all' && `(${deals.filter(d => d.status === f).length})`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card border-dashed text-center py-14">
          <Handshake size={32} className="text-gray-700 mx-auto mb-3" />
          <p className="text-gray-400 font-medium">No deals yet</p>
          <p className="text-sm text-gray-600 mt-1">
            {isBrand ? 'Run AI matching on a campaign and generate proposals.' : 'Deals from brands will appear here.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(deal => {
            const { cls, icon: StatusIcon, label } = STATUS_STYLES[deal.status] || STATUS_STYLES.pending
            const isOpen = expanded === deal.id

            return (
              <div key={deal.id} className="card space-y-4">
                {/* Deal header */}
                <div
                  className="flex items-start justify-between gap-4 cursor-pointer"
                  onClick={() => setExpanded(isOpen ? null : deal.id)}
                >
                  <div className="min-w-0">
                    <h3 className="font-semibold text-gray-100 truncate">{deal.campaign?.title}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {isBrand
                        ? `Creator: ${deal.influencer?.user?.name}`
                        : `Brand: ${deal.campaign?.brand?.company_name || deal.campaign?.brand?.user?.name}`
                      }
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <p className="text-lg font-bold text-gray-100">R{deal.pricing?.toLocaleString()}</p>
                      <div className={clsx('badge border text-[10px]', cls)}>
                        <StatusIcon size={9} className="mr-1" /> {label}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Expanded detail */}
                {isOpen && (
                  <div className="space-y-4 pt-1 border-t border-gray-800">
                    {deal.proposal_text && (
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Proposal</p>
                        <p className="text-sm text-gray-300 whitespace-pre-line leading-relaxed bg-gray-800/40 rounded-lg p-4">
                          {deal.proposal_text}
                        </p>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500 mb-2">Deliverables</p>
                        <ul className="space-y-1">
                          {deal.deliverables?.map((d, i) => (
                            <li key={i} className="text-xs text-gray-300 flex items-start gap-1.5">
                              <span className="text-brand-500 mt-0.5">•</span> {d}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Timeline</p>
                        <p className="text-sm text-gray-300">{deal.timeline || '—'}</p>
                        <p className="text-xs text-gray-500 mt-3 mb-1">Payment</p>
                        <span className={clsx(
                          'badge text-xs',
                          deal.payment_status === 'paid' ? 'bg-green-900/40 text-green-400' : 'bg-gray-800 text-gray-400'
                        )}>
                          {deal.payment_status}
                        </span>
                      </div>
                    </div>

                    {deal.terms?.length > 0 && (
                      <div>
                        <p className="text-xs text-gray-500 mb-2">Terms</p>
                        <ol className="space-y-1">
                          {deal.terms.map((t, i) => (
                            <li key={i} className="text-xs text-gray-400">
                              {i + 1}. {t}
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}

                    {/* Influencer actions */}
                    {!isBrand && deal.status === 'pending' && (
                      <div className="flex gap-3 pt-1">
                        <button onClick={() => respond(deal.id, 'rejected')}
                          className="btn-secondary flex-1 justify-center text-red-400 hover:text-red-300">
                          <XCircle size={14} /> Decline
                        </button>
                        <button onClick={() => respond(deal.id, 'accepted')}
                          className="btn-primary flex-1 justify-center">
                          <CheckCircle size={14} /> Accept Deal
                        </button>
                      </div>
                    )}

                    {/* Brand: mark paid */}
                    {isBrand && deal.status === 'accepted' && deal.payment_status !== 'paid' && (
                      <button onClick={() => markPaid(deal.id)} className="btn-secondary w-full justify-center">
                        <DollarSign size={14} /> Mark as Paid
                      </button>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
