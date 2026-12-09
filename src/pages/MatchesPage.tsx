import { Info, Sparkles } from 'lucide-react'
import { useAgents } from '../services/agentOrchestrator'
import { useReports } from '../services/reportStore'
import { useToast } from '../components/Toast'

const CONFIDENCE_STYLE: Record<string, string> = {
  'High potential match': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Possible match': 'bg-brand-50 text-brand-700 border-brand-200',
  'Low confidence match': 'bg-slate-100 text-slate-600 border-slate-200',
}

export default function MatchesPage() {
  const { matches, runFullPipeline } = useAgents()
  const { lostReports, foundReports } = useReports()
  const toast = useToast()

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">AI matches</h1>
          <p className="text-sm text-slate-500">
            Explainable weighted matching across active lost and found reports.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            runFullPipeline()
            toast('Multi-agent matching pipeline executed.')
          }}
          className="btn-accent"
        >
          <Sparkles size={16} /> Run matching engine
        </button>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
        <Info size={15} className="shrink-0 text-brand-600" />
        <span>
          Match scores are algorithmic estimates and do not prove ownership. Ownership verification is required before handover.
        </span>
      </div>

      {matches.length === 0 ? (
        <div className="card py-14 text-center text-sm text-slate-500">
          No potential matches found yet. Submit lost and found reports or run the matching engine.
        </div>
      ) : (
        <div className="space-y-4">
          {matches.map((m) => {
            const lost = lostReports.find((l) => l.id === m.lostReportId)
            const found = foundReports.find((f) => f.id === m.foundReportId)
            if (!lost || !found) return null

            return (
              <div key={m.id} className="card space-y-4 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-xl bg-navy-900 px-3 py-1 text-sm font-bold text-white">
                      {m.overallScore}% match
                    </span>
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${CONFIDENCE_STYLE[m.confidenceLevel]}`}>
                      {m.confidenceLevel}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500">Next: {m.recommendedAction}</span>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                    <span className="text-[11px] font-semibold uppercase text-brand-600">Lost report</span>
                    <h3 className="mt-0.5 font-bold text-navy-900">{lost.itemName}</h3>
                    <p className="mt-1 text-xs text-slate-600">{lost.lastSeenLocation} · {lost.dateLost}</p>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                    <span className="text-[11px] font-semibold uppercase text-indigo-600">Found report</span>
                    <h3 className="mt-0.5 font-bold text-navy-900">{found.itemName}</h3>
                    <p className="mt-1 text-xs text-slate-600">{found.foundLocation} · {found.dateFound}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-lg bg-slate-50 p-2">
                    <div className="font-bold text-navy-900">{m.descriptionSimilarity}%</div>
                    <div className="text-slate-500">Description</div>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-2">
                    <div className="font-bold text-navy-900">{m.locationScore}%</div>
                    <div className="text-slate-500">Location</div>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-2">
                    <div className="font-bold text-navy-900">{m.timeScore}%</div>
                    <div className="text-slate-500">Time proximity</div>
                  </div>
                </div>

                <p className="text-xs text-slate-600">{m.explanation}</p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
