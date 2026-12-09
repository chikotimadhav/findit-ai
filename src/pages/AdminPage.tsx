import { ShieldAlert, CheckCircle2, XCircle } from 'lucide-react'
import { useAuth } from '../services/authContext'
import { useAgents } from '../services/agentOrchestrator'
import { useReports } from '../services/reportStore'
import { useToast } from '../components/Toast'

export default function AdminPage() {
  const { user, switchDemoRole, isFirebaseReady } = useAuth()
  const { verifications, escalateVerification, matches, recoveries } = useAgents()
  const { lostReports, foundReports } = useReports()
  const toast = useToast()

  if (user?.role !== 'admin') {
    return (
      <div className="card p-8 text-center">
        <ShieldAlert size={32} className="mx-auto mb-2 text-amber-500" />
        <h1 className="text-lg font-bold text-navy-900">Administrator access required</h1>
        <p className="mt-1 text-sm text-slate-500">
          Your current role is <strong>{user?.role ?? 'guest'}</strong>.
        </p>
        {!isFirebaseReady && (
          <button
            type="button"
            onClick={() => switchDemoRole('admin')}
            className="btn-primary mt-4 text-xs"
          >
            Switch to Demo Admin role
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Admin dashboard</h1>
          <p className="text-sm text-slate-500">
            Role-based oversight for reports, escalated verifications, and recoveries.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <div className="card p-4">
          <div className="text-xs text-slate-500">Lost reports</div>
          <div className="mt-1 text-2xl font-bold text-navy-900">{lostReports.length}</div>
        </div>
        <div className="card p-4">
          <div className="text-xs text-slate-500">Found reports</div>
          <div className="mt-1 text-2xl font-bold text-navy-900">{foundReports.length}</div>
        </div>
        <div className="card p-4">
          <div className="text-xs text-slate-500">Potential matches</div>
          <div className="mt-1 text-2xl font-bold text-navy-900">{matches.length}</div>
        </div>
        <div className="card p-4">
          <div className="text-xs text-slate-500">Recoveries</div>
          <div className="mt-1 text-2xl font-bold text-navy-900">{recoveries.length}</div>
        </div>
      </div>

      <div className="card p-5">
        <h2 className="mb-3 text-base font-bold text-navy-900">Escalated &amp; pending verifications</h2>
        {verifications.length === 0 ? (
          <p className="text-sm text-slate-500">No verification requests to review.</p>
        ) : (
          <div className="space-y-3">
            {verifications.map((v) => (
              <div key={v.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 text-xs">
                <div>
                  <span className="font-bold text-navy-900">{v.itemName}</span>
                  <span className="ml-2 text-slate-500">Status: {v.status} ({v.attempts}/{v.maxAttempts} attempts)</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      escalateVerification(v.id, 'verified')
                      toast('Verification approved by admin.')
                    }}
                    className="btn-ghost text-xs text-emerald-700"
                  >
                    <CheckCircle2 size={14} /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      escalateVerification(v.id, 'rejected')
                      toast('Verification rejected.')
                    }}
                    className="btn-ghost text-xs text-red-700"
                  >
                    <XCircle size={14} /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
