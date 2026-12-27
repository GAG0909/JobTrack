import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Edit2, ExternalLink, Plus, Trash2 } from 'lucide-react'
import api from '../services/api'
import ApplicationForm from '../components/ApplicationForm'
import StatusBadge from '../components/StatusBadge'
import { apiErrorMessage } from '../utils/apiError'
import { formatDateOnly } from '../utils/date'
import { STATUSES as APPLICATION_STATUSES } from '../utils/applicationOptions'

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([])
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })
  const [page, setPage] = useState(1)
  const [reload, setReload] = useState(0)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [sortBy, setSortBy] = useState('applicationDate')
  const [order, setOrder] = useState('desc')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  useEffect(() => {
    let active = true
    api.get('/applications', { params: { page, limit: 10, q, status: status || undefined, sortBy, order } })
      .then(({ data }) => {
        if (!active) return
        setError('')
        setApplications(data.applications)
        setPagination(data.pagination)
      })
      .catch((err) => { if (active) setError(apiErrorMessage(err)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [page, q, status, sortBy, order, reload])

  const save = async (values) => {
    setSubmitting(true)
    setLoading(true)
    setFormError('')
    try {
      if (editing) await api.put(`/applications/${editing._id}`, values)
      else await api.post('/applications', values)
      setFormOpen(false)
      setEditing(null)
      setReload((current) => current + 1)
    } catch (err) { setFormError(apiErrorMessage(err)); setLoading(false) } finally { setSubmitting(false) }
  }

  const remove = async (item) => {
    if (!window.confirm(`Delete application at ${item.company}?`)) return
    setLoading(true)
    try {
      await api.delete(`/applications/${item._id}`)
      if (applications.length === 1 && page > 1) setPage(page - 1)
      else setReload((current) => current + 1)
    } catch (err) { setError(apiErrorMessage(err)); setLoading(false) }
  }

  const openNew = () => { setEditing(null); setFormError(''); setFormOpen(true) }
  const openEdit = (item) => { setEditing(item); setFormError(''); setFormOpen(true) }
  return (
    <div>
      <div className="mb-6 flex items-center justify-between"><div><h1 className="text-2xl font-semibold text-slate-900">Applications</h1><p className="mt-1 text-sm text-slate-500">{pagination.total} total applications</p></div><button onClick={openNew} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"><Plus size={18} /> Add application</button></div>
      <div className="mb-5 grid gap-3 rounded-xl bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <input aria-label="Search" value={q} onChange={(e) => { setPage(1); setLoading(true); setQ(e.target.value) }} placeholder="Search company or title" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <select aria-label="Filter status" value={status} onChange={(e) => { setPage(1); setLoading(true); setStatus(e.target.value) }} className="rounded-lg border border-slate-300 px-3 py-2 text-sm"><option value="">All statuses</option>{APPLICATION_STATUSES.map((item) => <option key={item}>{item}</option>)}</select>
        <select aria-label="Sort field" value={sortBy} onChange={(e) => { setPage(1); setLoading(true); setSortBy(e.target.value) }} className="rounded-lg border border-slate-300 px-3 py-2 text-sm"><option value="applicationDate">Application date</option><option value="interviewDate">Interview date</option><option value="company">Company</option><option value="createdAt">Created date</option></select>
        <select aria-label="Sort order" value={order} onChange={(e) => { setPage(1); setLoading(true); setOrder(e.target.value) }} className="rounded-lg border border-slate-300 px-3 py-2 text-sm"><option value="desc">Descending</option><option value="asc">Ascending</option></select>
      </div>
      {error && <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-3">Company / role</th><th className="px-5 py-3">Location</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Applied</th><th className="px-5 py-3">Interview</th><th className="px-5 py-3">Actions</th></tr></thead>
            <tbody className="divide-y">{applications.map((item) => <tr key={item._id} className="hover:bg-slate-50"><td className="px-5 py-4"><p className="font-medium text-slate-900">{item.company}</p><p className="text-slate-500">{item.jobTitle}</p></td><td className="px-5 py-4 text-slate-600">{item.location || '—'}</td><td className="px-5 py-4"><StatusBadge status={item.status} /></td><td className="px-5 py-4 text-slate-600">{formatDateOnly(item.applicationDate, { year: 'numeric', month: 'numeric', day: 'numeric' })}</td><td className="px-5 py-4 text-slate-600">{formatDateOnly(item.interviewDate, { year: 'numeric', month: 'numeric', day: 'numeric' })}</td><td className="px-5 py-4"><div className="flex gap-2"><button aria-label={`Edit ${item.company}`} onClick={() => openEdit(item)} className="rounded p-2 text-slate-500 hover:bg-slate-100"><Edit2 size={17} /></button>{item.jobLink && <a aria-label={`Open job link for ${item.company}`} href={item.jobLink} target="_blank" rel="noreferrer" className="rounded p-2 text-slate-500 hover:bg-slate-100"><ExternalLink size={17} /></a>}<button aria-label={`Delete ${item.company}`} onClick={() => remove(item)} className="rounded p-2 text-red-500 hover:bg-red-50"><Trash2 size={17} /></button></div></td></tr>)}</tbody>
          </table>
        </div>
        {loading ? <p className="py-12 text-center text-slate-500">Loading applications...</p> : !applications.length && <p className="py-12 text-center text-slate-500">No applications match your filters.</p>}
        <div className="flex items-center justify-between border-t px-5 py-3"><span className="text-sm text-slate-500">Page {pagination.page} of {pagination.pages || 1}</span><div className="flex gap-2"><button aria-label="Previous page" disabled={pagination.page <= 1} onClick={() => { setLoading(true); setPage(page - 1) }} className="rounded border p-2 disabled:opacity-40"><ChevronLeft size={17} /></button><button aria-label="Next page" disabled={pagination.page >= pagination.pages} onClick={() => { setLoading(true); setPage(page + 1) }} className="rounded border p-2 disabled:opacity-40"><ChevronRight size={17} /></button></div></div>
      </div>
      {formOpen && <ApplicationForm application={editing} onSubmit={save} onClose={() => setFormOpen(false)} submitting={submitting} error={formError} />}
    </div>
  )
}
