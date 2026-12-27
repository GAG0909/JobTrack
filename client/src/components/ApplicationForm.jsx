import { useEffect, useState } from 'react'
import { X } from 'lucide-react'

export const JOB_TYPES = ['Internship', 'Full-time', 'Part-time', 'Contract']
export const STATUSES = ['Applied', 'Interview', 'Offer', 'Selected', 'Rejected']

const toInputDate = (value) => value ? new Date(value).toISOString().slice(0, 10) : ''
const empty = { company: '', jobTitle: '', location: '', jobType: 'Full-time', status: 'Applied', applicationDate: new Date().toISOString().slice(0, 10), interviewDate: '', jobLink: '', notes: '' }

export default function ApplicationForm({ application, onSubmit, onClose, submitting, error }) {
  const [form, setForm] = useState(empty)
  useEffect(() => {
    setForm(application ? {
      company: application.company || '', jobTitle: application.jobTitle || '', location: application.location || '',
      jobType: application.jobType, status: application.status, applicationDate: toInputDate(application.applicationDate),
      interviewDate: toInputDate(application.interviewDate), jobLink: application.jobLink || '', notes: application.notes || '',
    } : empty)
  }, [application])

  const set = (field) => (event) => setForm({ ...form, [field]: event.target.value })
  const submit = (event) => {
    event.preventDefault()
    onSubmit({ ...form, interviewDate: form.interviewDate || null })
  }

  const input = 'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500'
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-3">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b px-5 py-4"><h2 className="text-lg font-semibold text-slate-900">{application ? 'Edit application' : 'Add application'}</h2><button type="button" onClick={onClose} aria-label="Close"><X /></button></div>
        <form onSubmit={submit} className="p-5">
          {error && <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">Company name<input required maxLength={120} value={form.company} onChange={set('company')} className={input} /></label>
            <label className="text-sm font-medium text-slate-700">Job title<input required maxLength={120} value={form.jobTitle} onChange={set('jobTitle')} className={input} /></label>
            <label className="text-sm font-medium text-slate-700">Location<input maxLength={120} value={form.location} onChange={set('location')} className={input} /></label>
            <label className="text-sm font-medium text-slate-700">Job type<select required value={form.jobType} onChange={set('jobType')} className={input}>{JOB_TYPES.map((value) => <option key={value}>{value}</option>)}</select></label>
            <label className="text-sm font-medium text-slate-700">Application status<select required value={form.status} onChange={set('status')} className={input}>{STATUSES.map((value) => <option key={value}>{value}</option>)}</select></label>
            <label className="text-sm font-medium text-slate-700">Application date<input required type="date" value={form.applicationDate} onChange={set('applicationDate')} className={input} /></label>
            <label className="text-sm font-medium text-slate-700">Interview date<input type="date" value={form.interviewDate} onChange={set('interviewDate')} className={input} /></label>
            <label className="text-sm font-medium text-slate-700">Job link<input type="url" maxLength={2048} value={form.jobLink} onChange={set('jobLink')} className={input} /></label>
            <label className="text-sm font-medium text-slate-700 sm:col-span-2">Notes<textarea maxLength={5000} rows={4} value={form.notes} onChange={set('notes')} className={input} /></label>
          </div>
          <div className="mt-6 flex justify-end gap-3"><button type="button" onClick={onClose} className="rounded-lg border px-4 py-2.5 text-sm font-medium">Cancel</button><button disabled={submitting} className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{submitting ? 'Saving...' : 'Save application'}</button></div>
        </form>
      </div>
    </div>
  )
}
