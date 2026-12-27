import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="min-h-screen grid place-items-center text-slate-600">Loading JobTrack...</div>
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />
}
