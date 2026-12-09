import { useRef, useState, type ChangeEvent } from 'react'
import { ImagePlus, X, AlertCircle, CheckCircle2 } from 'lucide-react'
import type { UploadedImage } from '../types/reports'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5 MB
const MAX_FILES = 4

interface ImageUploaderProps {
  images: UploadedImage[]
  onChange: (images: UploadedImage[]) => void
  label?: string
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`))
    reader.readAsDataURL(file)
  })
}

export default function ImageUploader({ images, onChange, label = 'Item photographs' }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [progress, setProgress] = useState<number | null>(null)

  const handleFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ''
    setError(null)
    if (files.length === 0) return

    if (images.length + files.length > MAX_FILES) {
      setError(`You can upload up to ${MAX_FILES} photographs per report.`)
      return
    }

    const validFiles: File[] = []
    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError(`"${file.name}" is not a supported image. Use JPG, PNG, or WebP.`)
        return
      }
      if (file.size > MAX_FILE_SIZE) {
        setError(`"${file.name}" exceeds the 5 MB size limit.`)
        return
      }
      validFiles.push(file)
    }

    setProgress(15)
    try {
      const processed: UploadedImage[] = []
      for (let i = 0; i < validFiles.length; i++) {
        const f = validFiles[i]
        const url = await readFileAsDataUrl(f)
        processed.push({
          id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: f.name,
          size: f.size,
          type: f.type,
          url,
        })
        setProgress(Math.round(((i + 1) / validFiles.length) * 100))
      }
      onChange([...images, ...processed])
      setTimeout(() => setProgress(null), 500)
    } catch (err) {
      setProgress(null)
      setError(err instanceof Error ? err.message : 'Failed to process selected images.')
    }
  }

  const removeImage = (id: string) => {
    setError(null)
    onChange(images.filter((img) => img.id !== id))
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
          {label} <span className="font-normal text-slate-400">(optional, max {MAX_FILES})</span>
        </label>
        <span className="text-xs text-slate-400">{images.length}/{MAX_FILES} selected</span>
      </div>

      <div
        onClick={() => inputRef.current?.click()}
        className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-4 py-5 text-center transition hover:border-brand-400 hover:bg-sky-50/40"
      >
        <ImagePlus size={22} className="mb-1.5 text-brand-600" />
        <p className="text-sm font-medium text-navy-900">Click to select photographs</p>
        <p className="mt-0.5 text-xs text-slate-500">JPG, PNG, or WebP up to 5 MB each</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={handleFiles}
          className="hidden"
        />
      </div>

      {progress !== null && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span className="flex items-center gap-1">
              <CheckCircle2 size={13} className="text-brand-600" /> Processing images...
            </span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full bg-gradient-to-r from-brand-500 to-indigo-600 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700" role="alert">
          <AlertCircle size={15} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((img) => (
            <div key={img.id} className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white">
              <img src={img.url} alt={img.name} className="h-24 w-full object-cover" />
              <button
                type="button"
                onClick={() => removeImage(img.id)}
                aria-label={`Remove ${img.name}`}
                className="absolute right-1.5 top-1.5 rounded-full bg-navy-900/80 p-1 text-white opacity-90 transition hover:bg-red-600"
              >
                <X size={13} />
              </button>
              <div className="truncate px-2 py-1 text-[11px] text-slate-500">{img.name}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
