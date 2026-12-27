import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BriefcaseBusiness, CalendarDays, Clock3, Plus, Trophy } from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import StatusBadge from '../components/StatusBadge'
import { apiErrorMessage } from '../utils/apiError'

const colors = { Applied: '#6366f1', Interview: '#f59e0b', Offer: '#8b5cf6', Selected: '#10b981', Rejected: '#ef4444' }

export default function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.get('/dashboard/stats'), api.get('/applications', { params: { limit: 100, sortBy: 'applicationDate', order: 'desc' } })])
      .then(([statsResponse, applicationsResponse]) => {
        setStats(statsResponse.data)
        setApplications(applicationsResponse.data.applications)
      })
      .catch((err) => setError(apiErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  const counts = stats?.countsByStatus || {}
  const cards = [
    ['Total applications', stats?.total ?? 0, BriefcaseBusiness, 'text-indigo-600 bg-indigo-50'],
    ['Applied', counts.Applied ?? 0, Clock3, 'text-blue-600 bg-blue-50'],
    ['Interviews', counts.Interview ?? 0, CalendarDays, 'text-amber-600 bg-amber-50'],
    ['Offers', counts.Offer ?? 0, Trophy, 'text-violet-600 bg-violet-50'],
  ]
  const chartData = Object.entries(counts).map(([name, value]) => ({ name, value }))
  const now = new Date()
  const upcoming = applications.filter((item) => item.interviewDate && new Date(item.interviewDate) >= now).sort((a, b) => new Date(a.interviewDate) - new Date(b.interviewDate)).slice(0, 5)
  const formatDate = (value) => value ? new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '—'

  if (loading) return <div className="py-20 text-center text-slate-500">Loading dashboard...</div>
  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-semibold text-slate-900">Welcome back, {user?.name}</h1><p className="mt-1 text-sm text-slate-500">Here is your job search overview.</p></div>
        <button onClick={() => navigate('/applications')} className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"><Plus size={18} /> Add application</button>
      </div>
      {error && <div className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value, Icon, style]) => <div key={label} className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm"><div className="flex items-start justify-between"><div><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-semibold text-slate-900">{value}</p></div><div className={`grid h-10 w-10 place-items-center rounded-lg ${style}`}><Icon size={21} /></div></div></div>)}
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_380px]">
        <section className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-900">Recent applications</h2>
          {applications.length ? <div className="mt-4 divide-y">{applications.slice(0, 5).map((item) => <button key={item._id} onClick={() => navigate('/applications')} className="flex w-full items-center justify-between gap-3 py-3 text-left"><div><p className="font-medium text-slate-900">{item.company}</p><p className="text-sm text-slate-500">{item.jobTitle}</p></div><StatusBadge status={item.status} /></button>)}</div> : <p className="py-10 text-center text-sm text-slate-500">No applications yet.</p>}
        </section>
        <section className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-900">Status overview</h2>
          <div className="h-64">
            {chartData.some((item) => item.value > 0) ? <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={chartData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>{chartData.map((entry) => <Cell key={entry.name} fill={colors[entry.name]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer> : <div className="grid h-full place-items-center text-sm text-slate-500">No status data</div>}
          </div>
        </section>
      </div>
      <section className="mt-5 rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-slate-900">Upcoming interviews</h2>
        {upcoming.length ? <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{upcoming.map((item) => <div key={item._id} className="rounded-lg border p-4"><p className="font-medium text-slate-900">{item.company}</p><p className="text-sm text-slate-500">{item.jobTitle}</p><p className="mt-3 flex items-center gap-2 text-sm text-indigo-600"><CalendarDays size={16} />{formatDate(item.interviewDate)}</p></div>)}</div> : <p className="py-8 text-center text-sm text-slate-500">No upcoming interviews scheduled.</p>}
      </section>
    </div>
  )
}
