import { Search } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Logo({ light = false, to = '/' }: { light?: boolean; to?: string }) {
  return (
    <Link to={to} className="flex items-center gap-2.5" aria-label="FindIt AI home">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-indigo-600 text-white">
        <Search size={18} strokeWidth={2.6} />
      </span>
      <span className={`text-lg font-extrabold tracking-tight ${light ? 'text-white' : 'text-navy-900'}`}>
        FindIt <span className="text-cyan-500">AI</span>
      </span>
    </Link>
  )
}
