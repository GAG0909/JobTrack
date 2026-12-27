import { createContext, useContext, useEffect, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('jobtrack_user')) || null } catch { return null }
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('jobtrack_token')
    if (!token) { setLoading(false); return }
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

export const useAuth = () => useContext(AuthContext)
