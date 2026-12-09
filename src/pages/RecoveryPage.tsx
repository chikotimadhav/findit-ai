import { useState } from 'react'
import { CalendarCheck, CheckCircle2 } from 'lucide-react'
import { useAgents } from '../services/agentOrchestrator'
import { useToast } from '../components/Toast'

export default function RecoveryPage() {
  const { recoveries, scheduleHandover, confirmHandover } = useAgents()
  const toast = useToast()
  const [locations, setLocations] = useState<Record<string, string>>({})
  const [times, setTimes] = useState<Record<string, string>>({})

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Recovery center</h1>
        <p className="text-sm text-slate-500">
          Coordinate safe collection and record human handover confirmation.
        </p>
      </div>

      {recoveries.length === 0 ? (
        <div className="card py-14 text-center text-sm text-slate-500">
          No verified claims awaiting collection yet.
        </div>
      ) : (
        <div className="space-y-4">
          {recoveries.map((r) => (
            <div key={r.id} className="card space-y-3 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold text-navy-900">{r.itemName}</h2>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-700">
                  {r.status.replace('_', ' ')}
                </span>
              </div>

              <p className="text-xs text-slate-600">
                Collection point: <strong>{r.location}</strong> · Time: <strong>{r.scheduledTime}</strong>
              </p>

              {r.status === 'pending_collection' && (
                <div className="grid gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    placeholder="Safe location (e.g. Admin Desk)"
                    value={locations[r.id] ?? ''}
                    onChange={(e) => setLocations((p) => ({ ...p, [r.id]: e.target.value }))}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Date & time (e.g. Tomorrow 2 PM)"
                    value={times[r.id] ?? ''}
                    onChange={(e) => setTimes((p) => ({ ...p, [r.id]: e.target.value }))}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      scheduleHandover(
                        r.id,
                        locations[r.id] || 'Campus Security Desk',
                        times[r.id] || 'Next business day 10:00 AM',
                      )
                      toast('Handover scheduled.')
                    }}
                    className="btn-primary text-xs"
                  >
                    <CalendarCheck size={14} /> Schedule handover
                  </button>
                </div>
              )}

              {r.status === 'scheduled' && (
                <button
                  type="button"
                  onClick={() => {
                    confirmHandover(r.id)
                    toast('Handover confirmed. Item marked recovered.')
                  }}
                  className="btn-accent text-xs"
                >
                  <CheckCircle2 size={14} /> Confirm human handover &amp; close case
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
