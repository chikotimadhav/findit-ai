import { Bot, Play } from 'lucide-react'
import { agents } from '../lib/demoData'
import { useAgents } from '../services/agentOrchestrator'
import { useToast } from '../components/Toast'

export default function DetectivePage() {
  const { logs, runFullPipeline } = useAgents()
  const toast = useToast()

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">AI Detective</h1>
          <p className="text-sm text-slate-500">
            Five autonomous cooperating agents orchestrating vision, matching, verification, alerts, and recovery.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            runFullPipeline()
            toast('Executed 5-agent orchestration pipeline.')
          }}
          className="btn-accent"
        >
          <Play size={15} /> Run agent pipeline
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {agents.map((a) => (
          <div key={a.name} className="card p-4">
            <div className="mb-2 flex items-center gap-2 text-brand-600">
              <Bot size={18} />
              <span className="text-xs font-bold uppercase tracking-wide">Agent</span>
            </div>
            <h2 className="font-bold text-navy-900">{a.name}</h2>
            <p className="mt-1 text-xs text-slate-500">{a.desc}</p>
          </div>
        ))}
      </div>

      <div className="card p-5">
        <h2 className="mb-4 text-base font-bold text-navy-900">Execution history</h2>
        {logs.length === 0 ? (
          <p className="text-sm text-slate-500">
            No agent runs recorded yet. Click &ldquo;Run agent pipeline&rdquo; above to execute the workflow.
          </p>
        ) : (
          <div className="space-y-2.5">
            {logs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3 text-xs"
              >
                <div>
                  <span className="font-bold text-navy-900">{log.agent}</span>
                  <span className="mx-2 text-slate-300">•</span>
                  <span className="text-slate-700">{log.task}</span>
                  <p className="mt-0.5 text-slate-500">{log.result}</p>
                </div>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold capitalize text-emerald-700">
                  {log.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
