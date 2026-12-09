import { Bell, CheckCheck } from 'lucide-react'
import { useAgents } from '../services/agentOrchestrator'

export default function NotificationsPage() {
  const { notifications, markNotificationRead } = useAgents()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Notifications</h1>
        <p className="text-sm text-slate-500">
          Deduplicated match alerts, verification updates, and collection reminders.
        </p>
      </div>

      {notifications.length === 0 ? (
        <div className="card py-14 text-center text-sm text-slate-500">
          No notifications yet.
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`card flex flex-wrap items-center justify-between gap-3 p-4 ${
                n.read ? 'opacity-75' : 'border-brand-200 bg-brand-50/30'
              }`}
            >
              <div className="flex items-start gap-3">
                <Bell size={18} className="mt-0.5 text-brand-600" />
                <div>
                  <h2 className="text-sm font-bold text-navy-900">{n.title}</h2>
                  <p className="text-xs text-slate-600">{n.message}</p>
                </div>
              </div>
              {!n.read && (
                <button
                  type="button"
                  onClick={() => markNotificationRead(n.id)}
                  className="btn-ghost text-xs"
                >
                  <CheckCheck size={14} /> Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
