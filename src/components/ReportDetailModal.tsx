import { Calendar, Clock, Lock, MapPin, Pencil, Tag, Trash2, X } from 'lucide-react'
import {
  CONTACT_LABELS,
  CUSTODY_LABELS,
  type AnyItemReport,
} from '../types/reports'
import { DEMO_CURRENT_USER } from '../services/reportStore'

interface ReportDetailModalProps {
  report: AnyItemReport
  onClose: () => void
  onEdit: () => void
  onCancelReport: () => void
}

const STATUS_BADGE: Record<string, string> = {
  active: 'bg-brand-50 text-brand-700 border-brand-200',
  matched: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  verifying: 'bg-amber-50 text-amber-700 border-amber-200',
  recovered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-slate-100 text-slate-500 border-slate-200',
}

export default function ReportDetailModal({
  report,
  onClose,
  onEdit,
  onCancelReport,
}: ReportDetailModalProps) {
  const isOwner = report.ownerId === DEMO_CURRENT_USER.id
  const canModify = isOwner && report.status !== 'cancelled' && report.status !== 'recovered'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm">
      <div className="card max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6">
        <div className="mb-4 flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_BADGE[report.status] ?? STATUS_BADGE.active}`}>
                {report.status}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                {report.category}
              </span>
              {report.isDemo && (
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                  Synthetic sample
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold text-navy-900">{report.itemName}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
          >
            <X size={18} />
          </button>
        </div>

        {report.images.length > 0 && (
          <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {report.images.map((img) => (
              <img
                key={img.id}
                src={img.url}
                alt={report.itemName}
                className="h-32 w-full rounded-xl border border-slate-200 object-cover"
              />
            ))}
          </div>
        )}

        <div className="space-y-4 text-sm">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Description</h3>
            <p className="mt-1 text-slate-700">{report.description}</p>
          </div>

          <div className="grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
            <div className="flex items-center gap-2 text-slate-700">
              <Tag size={15} className="text-brand-600" />
              <span><strong>Brand:</strong> {report.brand}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <span className="inline-block h-3.5 w-3.5 rounded-full border border-slate-300 bg-navy-900" />
              <span><strong>Color:</strong> {report.color}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <MapPin size={15} className="text-brand-600" />
              <span>
                <strong>{report.kind === 'lost' ? 'Last seen:' : 'Found at:'}</strong>{' '}
                {report.kind === 'lost' ? report.lastSeenLocation : report.foundLocation}
              </span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <Calendar size={15} className="text-brand-600" />
              <span>
                <strong>Date:</strong>{' '}
                {report.kind === 'lost' ? report.dateLost : report.dateFound}
              </span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <Clock size={15} className="text-brand-600" />
              <span>
                <strong>Approx. time:</strong>{' '}
                {report.kind === 'lost' ? report.approximateTimeLost : report.approximateTimeFound}
              </span>
            </div>
            {report.kind === 'lost' ? (
              <div className="text-slate-700">
                <strong>Contact:</strong> {CONTACT_LABELS[report.contactPreference]}
              </div>
            ) : (
              <div className="text-slate-700">
                <strong>Custody:</strong> {CUSTODY_LABELS[report.custodyStatus]}
              </div>
            )}
          </div>

          {report.kind === 'lost' && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Distinguishing features
              </h3>
              <p className="mt-1 text-slate-700">{report.distinguishingFeatures}</p>
            </div>
          )}

          {report.kind === 'found' && (
            <div className="flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/60 px-3.5 py-2.5 text-xs text-indigo-800">
              <Lock size={14} className="shrink-0" />
              <span>
                Private identifying details are securely stored and hidden from public view.
              </span>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <span className="text-xs text-slate-400">
            Reported by {report.ownerName}
          </span>
          <div className="flex items-center gap-2">
            {canModify && (
              <>
                <button type="button" onClick={onEdit} className="btn-ghost text-xs">
                  <Pencil size={14} /> Edit
                </button>
                <button
                  type="button"
                  onClick={onCancelReport}
                  className="btn border border-red-200 bg-red-50 text-xs text-red-700 hover:bg-red-100"
                >
                  <Trash2 size={14} /> Cancel report
                </button>
              </>
            )}
            <button type="button" onClick={onClose} className="btn-primary text-xs">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
