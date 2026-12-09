import { useMemo, useState } from 'react'
import { Calendar, Info, Lock, MapPin, PackageCheck, Plus, Search } from 'lucide-react'
import { CUSTODY_LABELS, ITEM_CATEGORIES, type FoundItemReport } from '../types/reports'
import { useReports } from '../services/reportStore'
import FoundReportForm from '../components/FoundReportForm'
import ReportDetailModal from '../components/ReportDetailModal'
import { useToast } from '../components/Toast'

const STATUS_BADGE: Record<string, string> = {
  active: 'bg-brand-50 text-brand-700',
  matched: 'bg-indigo-50 text-indigo-700',
  verifying: 'bg-amber-50 text-amber-700',
  recovered: 'bg-emerald-50 text-emerald-700',
  cancelled: 'bg-slate-100 text-slate-500',
}

export default function FoundItems() {
  const { foundReports, cancelFoundReport } = useReports()
  const toast = useToast()

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [dateFilter, setDateFilter] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<FoundItemReport | null>(null)
  const [selected, setSelected] = useState<FoundItemReport | null>(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return foundReports.filter((r) => {
      if (categoryFilter && r.category !== categoryFilter) return false
      if (statusFilter && r.status !== statusFilter) return false
      if (dateFilter && r.dateFound !== dateFilter) return false
      if (!q) return true
      return (
        r.itemName.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.foundLocation.toLowerCase().includes(q) ||
        r.brand.toLowerCase().includes(q) ||
        r.color.toLowerCase().includes(q)
      )
    })
  }, [foundReports, search, categoryFilter, statusFilter, dateFilter])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Found items</h1>
          <p className="text-sm text-slate-500">
            Report a found item or browse items awaiting their owners. Private details stay hidden.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null)
            setShowForm(true)
          }}
          className="btn-accent"
        >
          <Plus size={16} /> Report found item
        </button>
      </div>

      <div className="flex items-center gap-2.5 rounded-xl border border-brand-200 bg-brand-50/70 px-4 py-2.5 text-xs text-brand-800">
        <Info size={15} className="shrink-0" />
        <span>
          <strong>Temporary local storage:</strong> Reports are saved in your browser for Phase 2 demo testing until Firebase is connected in Phase 3.
        </span>
      </div>

      <div className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, location, brand..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:border-brand-500 focus:outline-none"
        >
          <option value="">All categories</option>
          {ITEM_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:border-brand-500 focus:outline-none"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="matched">Matched</option>
          <option value="verifying">Verifying</option>
          <option value="recovered">Recovered</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:border-brand-500 focus:outline-none"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="card flex flex-col items-center justify-center py-14 text-center">
          <PackageCheck size={36} className="mb-3 text-slate-300" />
          <p className="font-semibold text-navy-900">No found-item reports match your filters</p>
          <p className="mt-1 text-sm text-slate-500">Try clearing filters or submit a new found-item report.</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <article
              key={item.id}
              onClick={() => setSelected(item)}
              className="card group cursor-pointer overflow-hidden transition hover:-translate-y-0.5 hover:border-brand-200"
            >
              <div className="relative h-44 bg-slate-100">
                {item.images[0] ? (
                  <img
                    src={item.images[0].url}
                    alt={item.itemName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-slate-400">
                    <PackageCheck size={32} />
                    <span className="mt-1 text-xs">No photo uploaded</span>
                  </div>
                )}
                <span className={`absolute right-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_BADGE[item.status] ?? STATUS_BADGE.active}`}>
                  {item.status}
                </span>
              </div>

              <div className="space-y-2.5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                    {item.category}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-indigo-600">
                    <Lock size={11} /> Private details hidden
                  </span>
                </div>
                <h2 className="truncate text-base font-bold text-navy-900 group-hover:text-brand-700">
                  {item.itemName}
                </h2>
                <p className="line-clamp-2 text-xs text-slate-600">{item.description}</p>
                <div className="space-y-1 pt-1 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5 truncate">
                    <MapPin size={13} className="shrink-0 text-brand-600" />
                    <span className="truncate">{item.foundLocation}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5">
                      <Calendar size={13} className="shrink-0 text-brand-600" />
                      Found {item.dateFound}
                    </span>
                    <span className="truncate text-[11px] text-slate-400">
                      {CUSTODY_LABELS[item.custodyStatus]}
                    </span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {showForm && (
        <FoundReportForm
          initial={editing}
          onClose={() => {
            setShowForm(false)
            setEditing(null)
          }}
        />
      )}

      {selected && (
        <ReportDetailModal
          report={selected}
          onClose={() => setSelected(null)}
          onEdit={() => {
            setEditing(selected)
            setSelected(null)
            setShowForm(true)
          }}
          onCancelReport={() => {
            cancelFoundReport(selected.id)
            setSelected(null)
            toast('Found item report cancelled.')
          }}
        />
      )}
    </div>
  )
}
