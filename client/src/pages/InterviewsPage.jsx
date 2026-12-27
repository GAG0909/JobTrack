import { useEffect, useState } from 'react'
import { CalendarDays, MapPin } from 'lucide-react'
import api from '../services/api'
import StatusBadge from '../components/StatusBadge'
import { apiErrorMessage } from '../utils/apiError'
import { formatDateOnly, getLocalDateKey, toInputDate } from '../utils/date'

export default function InterviewsPage() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [today] = useState(getLocalDateKey)

  useEffect(() => {
    api.get('/applications', { params: { limit: 100, sortBy: 'interviewDate', order: 'asc' } })
      .then(({ data }) => setApplications(data.applications.filter((item) => item.interviewDate)))
      .catch((err) => setError(apiErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  const upcoming = applications.filter((item) => toInputDate(item.interviewDate) >= today).sort((a, b) => toInputDate(a.interviewDate).localeCompare(toInputDate(b.interviewDate)))
  const past = applications.filter((item) => toInputDate(item.interviewDate) < today).sort((a, b) => toInputDate(b.interviewDate).localeCompare(toInputDate(a.interviewDate)))
  const formatDate = (value) => formatDateOnly(value)
  const Card = ({ item }) => <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm"><div className="flex items-start justify-between gap-3"><div><p className="font-semibold text-slate-900">{item.company}</p><p className="text-sm text-slate-500">{item.jobTitle}</p></div><StatusBadge status={item.status} /></div><div className="mt-4 space-y-2 text-sm text-slate-600"><p className="flex items-center gap-2"><CalendarDays size={16} className="text-indigo-500" />{formatDate(item.interviewDate)}</p>{item.location && <p className="flex items-center gap-2"><MapPin size={16} />{item.location}</p>}</div></div>

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">Interviews</h1><p className="mt-1 text-sm text-slate-500">Keep track of your upcoming and past interviews.</p>
      {error && <div className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      {loading ? <p className="py-20 text-center text-slate-500">Loading interviews...</p> : <>
        <section className="mt-6"><h2 className="text-lg font-semibold text-slate-900">Upcoming</h2>{upcoming.length ? <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{upcoming.map((item) => <Card key={item._id} item={item} />)}</div> : <div className="mt-3 rounded-xl bg-white py-10 text-center text-sm text-slate-500">No upcoming interviews scheduled.</div>}</section>
        <section className="mt-8"><h2 className="text-lg font-semibold text-slate-900">Past</h2>{past.length ? <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{past.map((item) => <Card key={item._id} item={item} />)}</div> : <div className="mt-3 rounded-xl bg-white py-10 text-center text-sm text-slate-500">No past interviews to show.</div>}</section>
      </>}
    </div>
  )
}
