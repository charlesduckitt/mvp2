import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/Layout'

import Landing          from './pages/Landing'
import Login            from './pages/Login'
import Register         from './pages/Register'
import BrandDashboard   from './pages/BrandDashboard'
import InfluencerDashboard from './pages/InfluencerDashboard'
import CampaignCreate   from './pages/CampaignCreate'
import CampaignDetail   from './pages/CampaignDetail'
import InfluencerSetup  from './pages/InfluencerSetup'
import Matches          from './pages/Matches'
import Messages         from './pages/Messages'
import Deals            from './pages/Deals'
import Discover         from './pages/Discover'

function PrivateRoute({ children }) {
  const { token } = useAuth()
  return token ? children : <Navigate to="/login" replace />
}

function GuestRoute({ children }) {
  const { token, user } = useAuth()
  if (!token) return children
  return <Navigate to={user?.userType === 'brand' ? '/dashboard' : '/dashboard'} replace />
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />
      <Route path="/login"    element={<GuestRoute><Login /></GuestRoute>} />
      <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

      {/* Protected */}
      <Route element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route path="/dashboard" element={<DashboardRouter />} />
        <Route path="/setup"     element={<InfluencerSetup />} />

        {/* Brand routes */}
        <Route path="/campaigns/new"        element={<CampaignCreate />} />
        <Route path="/campaigns/:id"        element={<CampaignDetail />} />
        <Route path="/campaigns/:id/matches" element={<Matches />} />

        {/* Shared */}
        <Route path="/discover"  element={<Discover />} />
        <Route path="/matches"   element={<Matches />} />
        <Route path="/deals"     element={<Deals />} />
        <Route path="/messages"  element={<Messages />} />
        <Route path="/messages/:userId" element={<Messages />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function DashboardRouter() {
  const { isBrand } = useAuth()
  return isBrand ? <BrandDashboard /> : <InfluencerDashboard />
}
