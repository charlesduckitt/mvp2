import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, Megaphone, Zap, MessageSquare,
  Handshake, Compass, LogOut, User, ChevronRight, Sparkles, Menu, X
} from 'lucide-react'
import clsx from 'clsx'

const brandNav = [
  { to: '/dashboard',        icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/campaigns/new',    icon: Megaphone,        label: 'New Campaign' },
  { to: '/discover',         icon: Compass,          label: 'Discover' },
  { to: '/deals',            icon: Handshake,        label: 'Deals' },
  { to: '/messages',         icon: MessageSquare,    label: 'Messages' },
]

const influencerNav = [
  { to: '/dashboard',  icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/matches',    icon: Zap,             label: 'My Matches' },
  { to: '/discover',   icon: Compass,         label: 'Discover' },
  { to: '/deals',      icon: Handshake,       label: 'Deals' },
  { to: '/messages',   icon: MessageSquare,   label: 'Messages' },
]

export default function Layout() {
  const { user, isBrand, logout } = useAuth()
  const navigate = useNavigate()
  const nav = isBrand ? brandNav : influencerNav
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = () => { logout(); navigate('/') }
  const closeSidebar = () => setSidebarOpen(false)

  return (
    <div className="flex h-screen bg-gray-950 overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/60 md:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside className={clsx(
        'fixed md:static inset-y-0 left-0 z-30 w-60 flex flex-col bg-gray-900 border-r border-gray-800 shrink-0 transition-transform duration-200',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      )}>
        {/* Logo */}
        <div className="flex items-center justify-between gap-2.5 px-5 py-5 border-b border-gray-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
              <Sparkles size={16} className="text-white" />
            </div>
            <span className="font-bold text-white text-lg tracking-tight">Sponsor AI</span>
          </div>
          <button onClick={closeSidebar} className="md:hidden text-gray-500 hover:text-gray-300">
            <X size={18} />
          </button>
        </div>

        {/* User chip */}
        <div className="px-4 py-3 border-b border-gray-800">
          <div className="flex items-center gap-3 px-2 py-2 rounded-lg bg-gray-800/50">
            <div className="w-7 h-7 rounded-full bg-brand-700 flex items-center justify-center shrink-0">
              <User size={13} className="text-brand-200" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-gray-200 truncate">{user?.name}</p>
              <p className="text-[10px] text-gray-500 capitalize">{user?.userType}</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {nav.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={closeSidebar}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group',
                  isActive
                    ? 'bg-brand-600/20 text-brand-400 border border-brand-600/30'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
                )
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Setup prompt for influencers */}
        {!isBrand && (
          <div className="px-3 pb-2">
            <NavLink to="/setup" onClick={closeSidebar} className="block px-3 py-2.5 rounded-lg bg-brand-900/40 border border-brand-800/50 text-xs text-brand-300 hover:bg-brand-900/60 transition-colors">
              <div className="flex items-center justify-between">
                <span>Complete your profile</span>
                <ChevronRight size={12} />
              </div>
            </NavLink>
          </div>
        )}

        {/* Logout */}
        <div className="px-3 pb-4">
          <button onClick={handleLogout} className="btn-ghost w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-900/20">
            <LogOut size={15} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile top bar */}
        <div className="md:hidden flex items-center gap-3 px-4 py-3 border-b border-gray-800 bg-gray-950 shrink-0">
          <button onClick={() => setSidebarOpen(true)} className="text-gray-400 hover:text-gray-200">
            <Menu size={22} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-brand-600 flex items-center justify-center">
              <Sparkles size={12} className="text-white" />
            </div>
            <span className="font-bold text-white text-sm tracking-tight">Sponsor AI</span>
          </div>
        </div>

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-6xl mx-auto px-4 py-6 md:px-6 md:py-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
