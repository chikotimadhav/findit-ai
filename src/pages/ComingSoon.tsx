import { Construction } from 'lucide-react'

export default function ComingSoon({ title, phase, note }: { title: string; phase: number; note: string }) {
  return (
    <div className="mx-auto max-w-xl py-16 text-center">
      <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Construction /></span>
      <h1 className="text-2xl font-bold text-navy-900">{title}</h1>
      <p className="mt-2 text-slate-600">{note}</p>
      <p className="mt-4 inline-block rounded-full bg-sky-50 px-3 py-1 text-sm font-medium text-brand-700">Planned for Phase {phase}</p>
    </div>
  )
}
