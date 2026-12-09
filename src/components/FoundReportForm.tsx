import { useState, type FormEvent } from 'react'
import { AlertCircle, Loader2, Lock, X } from 'lucide-react'
import {
  CUSTODY_LABELS,
  ITEM_CATEGORIES,
  type CustodyStatus,
  type FoundItemReport,
  type ItemCategory,
  type UploadedImage,
} from '../types/reports'
import ImageUploader from './ImageUploader'
import { useReports } from '../services/reportStore'
import { useToast } from './Toast'

interface FoundReportFormProps {
  initial?: FoundItemReport | null
  onClose: () => void
}

const inputCls =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20'
const labelCls = 'mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600'

export default function FoundReportForm({ initial, onClose }: FoundReportFormProps) {
  const { addFoundReport, updateFoundReport } = useReports()
  const toast = useToast()

  const [itemName, setItemName] = useState(initial?.itemName ?? '')
  const [category, setCategory] = useState<ItemCategory | ''>(initial?.category ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [brand, setBrand] = useState(initial?.brand ?? '')
  const [color, setColor] = useState(initial?.color ?? '')
  const [foundLocation, setFoundLocation] = useState(initial?.foundLocation ?? '')
  const [dateFound, setDateFound] = useState(initial?.dateFound ?? '')
  const [approximateTimeFound, setApproximateTimeFound] = useState(initial?.approximateTimeFound ?? '')
  const [custodyStatus, setCustodyStatus] = useState<CustodyStatus>(
    initial?.custodyStatus ?? 'security_desk',
  )
  const [privateIdentifyingDetails, setPrivateIdentifyingDetails] = useState(
    initial?.privateIdentifyingDetails ?? '',
  )
  const [images, setImages] = useState<UploadedImage[]>(initial?.images ?? [])

  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const validate = (): string | null => {
    if (!itemName.trim()) return 'Please enter the item name.'
    if (!category || !ITEM_CATEGORIES.includes(category)) return 'Please select a valid category.'
    if (description.trim().length < 10) return 'Description must be at least 10 characters.'
    if (!color.trim()) return 'Please specify the primary color.'
    if (!foundLocation.trim()) return 'Please enter where the item was found.'
    if (!dateFound) return 'Please select the date found.'
    const today = new Date().toISOString().split('T')[0]
    if (dateFound > today) return 'Date found cannot be in the future.'
    if (privateIdentifyingDetails.trim().length < 5) {
      return 'Please provide a brief private identifying detail for ownership verification.'
    }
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
        foundLocation: foundLocation.trim(),
        dateFound,
        approximateTimeFound: approximateTimeFound || 'Unknown',
        images,
        custodyStatus,
        privateIdentifyingDetails: privateIdentifyingDetails.trim(),
      }

      if (initial) {
        updateFoundReport(initial.id, payload)
        toast('Found item report updated.')
      } else {
        addFoundReport(payload)
        toast('Found item report submitted.')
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
              {initial ? 'Edit Found Item Report' : 'Report a Found Item'}
            </h2>
            <p className="text-xs text-slate-500">
              Help return a found item safely. Private details stay hidden from public listings.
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
            <label className={labelCls}>Public description *</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the item without revealing secret identifying contents..."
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
                placeholder="e.g. Bellroy, Apple, Unknown"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Color *</label>
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="e.g. Black"
                className={inputCls}
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className={labelCls}>Found location *</label>
              <input
                type="text"
                value={foundLocation}
                onChange={(e) => setFoundLocation(e.target.value)}
                placeholder="e.g. Library Entrance"
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className={labelCls}>Date found *</label>
              <input
                type="date"
                value={dateFound}
                onChange={(e) => setDateFound(e.target.value)}
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className={labelCls}>Approximate time</label>
              <input
                type="time"
                value={approximateTimeFound}
                onChange={(e) => setApproximateTimeFound(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Current item custody status</label>
            <select
              value={custodyStatus}
              onChange={(e) => setCustodyStatus(e.target.value as CustodyStatus)}
              className={inputCls}
            >
              {(Object.keys(CUSTODY_LABELS) as CustodyStatus[]).map((k) => (
                <option key={k} value={k}>{CUSTODY_LABELS[k]}</option>
              ))}
            </select>
          </div>

          <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5">
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-indigo-900">
              <Lock size={13} /> Private identifying details *
            </label>
            <p className="mb-2 text-xs text-indigo-700/80">
              Used only by the Ownership Verification agent &amp; admins. Never shown publicly.
            </p>
            <textarea
              rows={2}
              value={privateIdentifyingDetails}
              onChange={(e) => setPrivateIdentifyingDetails(e.target.value)}
              placeholder="e.g. Last 4 digits of ID, lockscreen wallpaper, specific sticker inside..."
              className={inputCls}
              required
            />
          </div>

          <ImageUploader images={images} onChange={setImages} />

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button type="button" onClick={onClose} className="btn-ghost" disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn-accent" disabled={submitting}>
              {submitting && <Loader2 size={16} className="animate-spin" />}
              {initial ? 'Save changes' : 'Submit found report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
