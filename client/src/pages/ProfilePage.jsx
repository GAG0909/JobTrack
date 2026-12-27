import { LogOut, Mail, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProfilePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const signOut = () => { logout(); navigate('/login') }
  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">Profile</h1>
      <section className="mt-6 max-w-2xl rounded-xl bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4 border-b pb-5"><div className="grid h-16 w-16 place-items-center rounded-full bg-indigo-100 text-indigo-600"><UserRound size={30} /></div><div><p className="text-lg font-semibold text-slate-900">{user?.name}</p><p className="text-sm text-slate-500">JobTrack account</p></div></div>
        <dl className="mt-5 space-y-4"><div className="flex items-center gap-3"><UserRound size={18} className="text-slate-400" /><div><dt className="text-xs text-slate-500">Name</dt><dd className="text-sm font-medium text-slate-900">{user?.name}</dd></div></div><div className="flex items-center gap-3"><Mail size={18} className="text-slate-400" /><div><dt className="text-xs text-slate-500">Email</dt><dd className="text-sm font-medium text-slate-900">{user?.email}</dd></div></div></dl>
        <button onClick={signOut} className="mt-6 flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"><LogOut size={18} /> Logout</button>
      </section>
    </div>
  )
}
