import { useState } from 'react'
import { Lock, ShieldCheck } from 'lucide-react'
import { useAgents } from '../services/agentOrchestrator'
import { useReports } from '../services/reportStore'
import { useToast } from '../components/Toast'

export default function VerifyPage() {
  const { verifications, submitVerificationAnswer } = useAgents()
  const { foundReports } = useReports()
  const toast = useToast()
  const [answers, setAnswers] = useState<Record<string, string>>({})

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Ownership verification</h1>
        <p className="text-sm text-slate-500">
          Confidential questions protect found items. Private answers are never shown to claimants.
        </p>
      </div>

      {verifications.length === 0 ? (
        <div className="card py-14 text-center text-sm text-slate-500">
          No active verification requests. Run the AI Detective pipeline on a match to trigger verification.
        </div>
      ) : (
        <div className="space-y-4">
          {verifications.map((v) => {
            const found = foundReports.find((f) => f.id === v.foundReportId)
            return (
              <div key={v.id} className="card space-y-3 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={18} className="text-brand-600" />
                    <h2 className="font-bold text-navy-900">{v.itemName}</h2>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-700">
                    {v.status} · {v.attempts}/{v.maxAttempts} attempts
                  </span>
                </div>

                <p className="text-sm text-slate-700">{v.question}</p>

                {v.status === 'pending' && (
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={answers[v.id] ?? ''}
                      onChange={(e) => setAnswers((p) => ({ ...p, [v.id]: e.target.value }))}
                      placeholder="Enter your confidential answer..."
                      className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-brand-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const ans = (answers[v.id] ?? '').trim()
                        if (!ans) return
                        submitVerificationAnswer(v.id, ans, found?.privateIdentifyingDetails ?? '')
                        toast('Verification response submitted.')
                      }}
                      className="btn-accent"
                    >
                      Submit answer
                    </button>
                  </div>
                )}

                {v.status === 'escalated' && (
                  <p className="flex items-center gap-1.5 text-xs text-amber-700">
                    <Lock size={13} /> Maximum attempts reached. Escalated to Administrator for manual review.
                  </p>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
