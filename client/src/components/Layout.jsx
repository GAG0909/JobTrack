import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { BriefcaseBusiness, CalendarDays, LayoutDashboard, LogOut, Menu, UserRound, X } from 'lucide-react'
import { useAuth } from '../context/useAuth'

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/applications', label: 'Applications', icon: BriefcaseBusiness },
  { to: '/interviews', label: 'Interviews', icon: CalendarDays },
  { to: '/profile', label: 'Profile', icon: UserRound },
]

export default function Layout() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const signOut = () => { logout(); navigate('/login') }

  const nav = (
    <>
      <div className="flex h-20 items-center gap-3 px-6">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-500 font-bold text-white">JT</div>
        <span className="text-xl font-semibold text-white">JobTrack</span>
      </div>
      <nav aria-label="Main navigation" className="mt-3 flex-1 space-y-1 px-3">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium ${isActive ? 'bg-indigo-500 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}>
            <Icon size={19} /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-slate-700 p-4">
        <div className="mb-3 truncate px-2 text-xs text-slate-400">{user?.email}</div>
        <button onClick={signOut} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white"><LogOut size={18} /> Logout</button>
      </div>
    </>
  )

  return (
    <div className="min-h-screen bg-slate-100 lg:flex">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-slate-900 lg:flex">{nav}</aside>
      {open && <button type="button" aria-label="Close menu" className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden" onClick={() => setOpen(false)} />}
      <aside id="mobile-navigation" aria-hidden={!open} inert={!open} className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-900 transition-transform lg:hidden ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <button type="button" aria-label="Close menu" aria-expanded={open} onClick={() => setOpen(false)} className="absolute right-3 top-5 text-slate-300"><X /></button>{nav}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col lg:ml-64">
        <header className="flex h-16 items-center justify-between border-b bg-white px-4 lg:hidden">
          <button type="button" aria-label="Open menu" aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(true)}><Menu /></button><span className="font-semibold">JobTrack</span><div className="w-6" />
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8"><Outlet /></main>
      </div>
    </div>
  )
}
