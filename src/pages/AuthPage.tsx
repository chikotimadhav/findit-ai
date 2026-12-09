import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Info, Loader2 } from 'lucide-react'
import Logo from '../components/Logo'
import { useAuth } from '../services/authContext'

type Mode = 'login' | 'register' | 'reset'

export default function AuthPage() {
  const { login, register, resetPassword, isFirebaseReady } = useAuth()
  const navigate = useNavigate()

  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setMessage(null)
    setLoading(true)
    try {
      if (mode === 'login') {
        await login(email, password)
        navigate('/app')
      } else if (mode === 'register') {
        await register(email, password, displayName)
        navigate('/app')
      } else {
        await resetPassword(email)
        setMessage('Password reset email sent. Check your inbox.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="card w-full max-w-md p-6 sm:p-8">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>

        {!isFirebaseReady && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            <Info size={15} className="mt-0.5 shrink-0" />
            <span>
              Firebase credentials are not configured in <code>.env</code>. You can continue using the app in local demo mode on the dashboard.
            </span>
          </div>
        )}

        <h1 className="text-center text-xl font-bold text-navy-900">
          {mode === 'login' ? 'Sign in to FindIt AI' : mode === 'register' ? 'Create an account' : 'Reset your password'}
        </h1>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {message && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
              <CheckCircle2 size={15} className="shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {mode === 'register' && (
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">Full name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
            />
          </div>

          {mode !== 'reset' && (
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>
          )}

          <button type="submit" className="btn-accent w-full" disabled={loading || !isFirebaseReady}>
            {loading && <Loader2 size={16} className="animate-spin" />}
            {mode === 'login' ? 'Sign in' : mode === 'register' ? 'Create account' : 'Send reset link'}
          </button>
        </form>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          {mode !== 'login' && (
            <button type="button" onClick={() => setMode('login')} className="font-semibold text-brand-600 hover:underline">
              Back to sign in
            </button>
          )}
          {mode === 'login' && (
            <>
              <button type="button" onClick={() => setMode('register')} className="font-semibold text-brand-600 hover:underline">
                Create account
              </button>
              <button type="button" onClick={() => setMode('reset')} className="hover:underline">
                Forgot password?
              </button>
            </>
          )}
          <button type="button" onClick={() => navigate('/app')} className="ml-auto font-medium text-slate-600 hover:underline">
            Continue in demo mode →
          </button>
        </div>
      </div>
    </div>
  )
}
