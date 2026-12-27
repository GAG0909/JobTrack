import { useEffect, useState } from 'react'
import api from '../services/api'
import AuthContext from './AuthContextValue'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    if (!localStorage.getItem('jobtrack_token')) return null
    try { return JSON.parse(localStorage.getItem('jobtrack_user')) || null } catch { return null }
  })
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('jobtrack_token')))

  useEffect(() => {
    const token = localStorage.getItem('jobtrack_token')
    if (!token) return
    api.get('/auth/profile')
      .then(({ data }) => {
        setUser(data.user)
        localStorage.setItem('jobtrack_user', JSON.stringify(data.user))
      })
      .catch(() => {
        setUser(null)
        localStorage.removeItem('jobtrack_token')
        localStorage.removeItem('jobtrack_user')
      })
      .finally(() => setLoading(false))
  }, [])

  const authenticate = (data) => {
    localStorage.setItem('jobtrack_token', data.token)
    localStorage.setItem('jobtrack_user', JSON.stringify(data.user))
    setUser(data.user)
  }
  const logout = () => {
    localStorage.removeItem('jobtrack_token')
    localStorage.removeItem('jobtrack_user')
    setUser(null)
  }
  return <AuthContext.Provider value={{ user, loading, authenticate, logout }}>{children}</AuthContext.Provider>
}
