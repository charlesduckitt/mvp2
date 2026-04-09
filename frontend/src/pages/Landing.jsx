import { Link } from 'react-router-dom'
import { Sparkles, Zap, MessageSquare, TrendingUp, ArrowRight, CheckCircle } from 'lucide-react'

const features = [
  { icon: Zap,           title: 'AI Match Engine',       desc: 'Weighted scoring across niche, engagement, platform and location — matched in seconds.' },
  { icon: Sparkles,      title: 'Proposal Generator',    desc: 'AI writes a full sponsorship proposal complete with pricing, deliverables and timeline.' },
  { icon: MessageSquare, title: 'Built-in Messaging',    desc: 'Negotiate and close deals without leaving the platform.' },
  { icon: TrendingUp,    title: 'Africa-First Creators', desc: 'Tap into the most underserved and fastest-growing creator market on the planet.' },
]

const stats = [
  { value: '5,000+', label: 'Creators' },
  { value: '800+',   label: 'Active Campaigns' },
  { value: '94%',    label: 'Match Accuracy' },
  { value: '3 min',  label: 'Avg. Time to Match' },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Nav */}
      <header className="border-b border-gray-800/50 backdrop-blur-sm sticky top-0 z-10 bg-gray-950/80">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
              <Sparkles size={15} className="text-white" />
            </div>
            <span className="font-bold text-lg">Sponsor AI</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login"    className="btn-ghost text-sm">Sign in</Link>
            <Link to="/register" className="btn-primary text-sm">Get started free</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Glow */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[600px] h-[600px] bg-brand-700/10 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-4xl mx-auto px-6 pt-24 pb-20 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-900/50 border border-brand-700/50 text-brand-300 text-xs font-medium mb-8">
            <Sparkles size={12} /> AI-Powered Influencer Marketplace
          </div>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold leading-tight tracking-tight mb-6">
            Find perfect partnerships<br />
            <span className="bg-gradient-to-r from-brand-400 to-purple-300 bg-clip-text text-transparent">
              in minutes, not weeks.
            </span>
          </h1>
          <p className="text-base sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Sponsor AI connects brands with the right influencers using AI matching — automatically.
            No spreadsheets. No cold DMs. No guesswork.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/register?type=brand" className="btn-primary px-6 py-3 text-base">
              I'm a Brand <ArrowRight size={16} />
            </Link>
            <Link to="/register?type=influencer" className="btn-secondary px-6 py-3 text-base">
              I'm a Creator
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="max-w-4xl mx-auto px-6 pb-20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((s) => (
              <div key={s.label} className="card text-center py-5">
                <p className="text-2xl font-extrabold text-brand-400">{s.value}</p>
                <p className="text-xs text-gray-500 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-20 border-t border-gray-800/50">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold mb-3">Everything you need to close deals faster</h2>
          <p className="text-gray-400">Built for the African creator economy — works everywhere.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-5">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card flex gap-4 hover:border-gray-700 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-brand-900/50 border border-brand-800/50 flex items-center justify-center shrink-0">
                <Icon size={18} className="text-brand-400" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-100 mb-1">{title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-900/50 border-t border-gray-800/50 py-20">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-14">How it works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { n: '01', title: 'Create your profile', desc: 'Brands post campaigns. Influencers set up their niche, platforms and stats.' },
              { n: '02', title: 'AI runs the matching', desc: 'Our engine scores every influencer against your campaign in real time.' },
              { n: '03', title: 'Close the deal', desc: 'Generate an AI proposal, send it, negotiate in-app, and done.' },
            ].map(({ n, title, desc }) => (
              <div key={n} className="text-center">
                <div className="w-12 h-12 rounded-full bg-brand-600/20 border border-brand-600/40 flex items-center justify-center mx-auto mb-4">
                  <span className="text-sm font-bold text-brand-400">{n}</span>
                </div>
                <h3 className="font-semibold text-gray-100 mb-2">{title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-2xl mx-auto px-6 py-24 text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to find your next partnership?</h2>
        <p className="text-gray-400 mb-8">Join hundreds of brands and creators already on Sponsor AI.</p>
        <Link to="/register" className="btn-primary px-8 py-3.5 text-base">
          Start for free — no credit card <ArrowRight size={16} />
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-8 text-center text-xs text-gray-600">
        © {new Date().getFullYear()} Sponsor AI · Built for Africa, ready for the world.
      </footer>
    </div>
  )
}
