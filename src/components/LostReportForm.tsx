import { useState, type FormEvent } from 'react'
import { AlertCircle, Loader2, X } from 'lucide-react'
import {
  CONTACT_LABELS,
  ITEM_CATEGORIES,
  type ContactPreference,
  type ItemCategory,
  type LostItemReport,
  type UploadedImage,
} from '../types/reports'
import ImageUploader from './ImageUploader'
import { useReports } from '../services/reportStore'
import { useToast } from './Toast'

interface LostReportFormProps {
  initial?: LostItemReport | null
  onClose: () => void
}

const inputCls =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20'
const labelCls = 'mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600'

export default function LostReportForm({ initial, onClose }: LostReportFormProps) {
  const { addLostReport, updateLostReport } = useReports()
  const toast = useToast()

  const [itemName, setItemName] = useState(initial?.itemName ?? '')
  const [category, setCategory] = useState<ItemCategory | ''>(initial?.category ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [brand, setBrand] = useState(initial?.brand ?? '')
  const [color, setColor] = useState(initial?.color ?? '')
  const [distinguishingFeatures, setDistinguishingFeatures] = useState(initial?.distinguishingFeatures ?? '')
  const [lastSeenLocation, setLastSeenLocation] = useState(initial?.lastSeenLocation ?? '')
  const [dateLost, setDateLost] = useState(initial?.dateLost ?? '')
  const [approximateTimeLost, setApproximateTimeLost] = useState(initial?.approximateTimeLost ?? '')
  const [images, setImages] = useState<UploadedImage[]>(initial?.images ?? [])
  const [contactPreference, setContactPreference] = useState<ContactPreference>(
    initial?.contactPreference ?? 'in_app',
  )

  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const validate = (): string | null => {
    if (!itemName.trim()) return 'Please enter the item name.'
    if (!category || !ITEM_CATEGORIES.includes(category)) return 'Please select a valid category.'
    if (description.trim().length < 10) return 'Description must be at least 10 characters.'
    if (!color.trim()) return 'Please specify the primary color.'
    if (!lastSeenLocation.trim()) return 'Please enter the last seen location.'
    if (!dateLost) return 'Please select the date lost.'
    const today = new Date().toISOString().split('T')[0]
    if (dateLost > today) return 'Date lost cannot be in the future.'
    return null
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const err = validate()
    if (err) {
      setFormError(err)
      return
    }
    setFormError(null)
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 350))

    try {
      const payload = {
        itemName: itemName.trim(),
        category: category as ItemCategory,
        description: description.trim(),
        brand: brand.trim() || 'Unknown',
        color: color.trim(),
        distinguishingFeatures: distinguishingFeatures.trim() || 'None specified',
        lastSeenLocation: lastSeenLocation.trim(),
        dateLost,
        approximateTimeLost: approximateTimeLost || 'Unknown',
        images,
        contactPreference,
      }

      if (initial) {
        updateLostReport(initial.id, payload)
        toast('Lost item report updated.')
      } else {
        addLostReport(payload)
        toast('Lost item report submitted.')
      }
      onClose()
    } catch {
      setFormError('Could not save your report. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm">
      <div className="card max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6">
        <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-navy-900">
              {initial ? 'Edit Lost Item Report' : 'Report a Lost Item'}
            </h2>
            <p className="text-xs text-slate-500">
              Provide accurate details so FindIt AI can match your item faster.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError && (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700" role="alert">
              <AlertCircle size={16} className="shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Item name *</label>
              <input
                type="text"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="e.g. Black leather wallet"
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className={labelCls}>Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ItemCategory)}
                className={inputCls}
                required
              >
                <option value="">Select category</option>
                {ITEM_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={labelCls}>Description *</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the item, contents, material, or condition..."
              className={inputCls}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Brand</label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. Apple, Bellroy, Nike"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Color *</label>
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="e.g. Matte Black"
                className={inputCls}
                required
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Distinguishing features</label>
            <input
              type="text"
              value={distinguishingFeatures}
              onChange={(e) => setDistinguishingFeatures(e.target.value)}
              placeholder="Stickers, scratches, engravings, keychain, etc."
              className={inputCls}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label className={labelCls}>Last seen location *</label>
              <input
                type="text"
                value={lastSeenLocation}
                onChange={(e) => setLastSeenLocation(e.target.value)}
                placeholder="e.g. Central Library"
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className={labelCls}>Date lost *</label>
              <input
                type="date"
                value={dateLost}
                onChange={(e) => setDateLost(e.target.value)}
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className={labelCls}>Approximate time</label>
              <input
                type="time"
                value={approximateTimeLost}
                onChange={(e) => setApproximateTimeLost(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Contact preference</label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(CONTACT_LABELS) as ContactPreference[]).map((pref) => (
                <button
                  key={pref}
                  type="button"
                  onClick={() => setContactPreference(pref)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    contactPreference === pref
                      ? 'border-brand-600 bg-brand-50 text-brand-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {CONTACT_LABELS[pref]}
                </button>
              ))}
            </div>
          </div>

          <ImageUploader images={images} onChange={setImages} />

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button type="button" onClick={onClose} className="btn-ghost" disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn-accent" disabled={submitting}>
              {submitting && <Loader2 size={16} className="animate-spin" />}
              {initial ? 'Save changes' : 'Submit lost report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
