import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../context/useAuth'
import { apiErrorMessage } from '../utils/apiError'

export function LoginPage() {
  return <AuthPage mode="login" />
}
export function RegisterPage() {
  return <AuthPage mode="register" />
}

function AuthPage({ mode }) {
  const register = mode === 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { authenticate } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (register && !form.name.trim()) return setError('Name is required.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError('Enter a valid email address.')
    if (form.password.length < 8) return setError('Password must be at least 8 characters.')
    setSubmitting(true)
    try {
      const { data } = await api.post(`/auth/${register ? 'register' : 'login'}`, form)
      authenticate(data)
      const destination = location.state?.from?.pathname || '/dashboard'
      navigate(destination.startsWith('/') && !destination.startsWith('//') ? destination : '/dashboard', { replace: true })
    } catch (err) {
      setError(apiErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="grid min-h-screen bg-slate-50 lg:grid-cols-[1fr_480px]">
      <div className="hidden bg-slate-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-500 font-bold">JT</div><span className="text-xl font-semibold">JobTrack</span></div>
        <div><h1 className="max-w-xl text-5xl font-semibold leading-tight">Turn every opportunity into progress.</h1><p className="mt-5 max-w-lg text-lg text-slate-300">Organize applications, interviews, and outcomes in one focused workspace.</p></div>
        <p className="text-sm text-slate-400">Your job search, clearly managed.</p>
      </div>
      <main className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-md">
          <div className="mb-8"><h2 className="text-3xl font-semibold text-slate-900">{register ? 'Create your account' : 'Welcome back'}</h2><p className="mt-2 text-slate-500">{register ? 'Start organizing your job search.' : 'Sign in to continue to JobTrack.'}</p></div>
          {error && <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
          {register && <label className="mb-4 block text-sm font-medium text-slate-700">Name<input autoComplete="name" className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-3 outline-none focus:border-indigo-500" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={100} /></label>}
          <label className="mb-4 block text-sm font-medium text-slate-700">Email address<input type="email" autoComplete="email" className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-3 outline-none focus:border-indigo-500" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required maxLength={254} /></label>
          <label className="mb-6 block text-sm font-medium text-slate-700">Password<div className="relative mt-2"><input type={show ? 'text' : 'password'} autoComplete={register ? 'new-password' : 'current-password'} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 pr-11 outline-none focus:border-indigo-500" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={8} maxLength={128} /><button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)} className="absolute right-3 top-3 text-slate-500">{show ? <EyeOff size={20} /> : <Eye size={20} />}</button></div></label>
          <button disabled={submitting} className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">{submitting ? 'Please wait...' : register ? 'Create account' : 'Sign in'}</button>
          <p className="mt-6 text-center text-sm text-slate-500">{register ? 'Already have an account?' : 'New to JobTrack?' } <Link to={register ? '/login' : '/register'} className="font-semibold text-indigo-600">{register ? 'Sign in' : 'Create account'}</Link></p>
        </form>
      </main>
    </div>
  )
}
