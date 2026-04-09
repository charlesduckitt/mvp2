import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { authApi } from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]   = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')) } catch { return null }
  })
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [loading, setLoading] = useState(false)

  const persist = useCallback((tokenVal, userVal) => {
    localStorage.setItem('token', tokenVal)
    localStorage.setItem('user', JSON.stringify(userVal))
    setToken(tokenVal)
    setUser(userVal)
  }, [])

  const login = useCallback(async (email, password) => {
    setLoading(true)
    try {
      const { data } = await authApi.login({ email, password })
      persist(data.access_token, {
        id: data.user_id, name: data.name, userType: data.user_type, email,
      })
      return data
    } finally {
      setLoading(false)
    }
  }, [persist])

  const register = useCallback(async (payload) => {
    setLoading(true)
    try {
      const { data } = await authApi.register(payload)
      persist(data.access_token, {
        id: data.user_id, name: data.name, userType: data.user_type, email: payload.email,
      })
      return data
    } finally {
      setLoading(false)
    }
  }, [persist])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }, [])

  const isBrand      = user?.userType === 'brand'
  const isInfluencer = user?.userType === 'influencer'

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, isBrand, isInfluencer }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
