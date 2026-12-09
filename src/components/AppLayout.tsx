import { useState } from 'react'
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, PackageSearch, PackageCheck, Sparkles, Bot, ShieldCheck,
  Bell, Handshake, Settings2, Menu, X, Search, ChevronDown, LogOut, User,
} from 'lucide-react'
import Logo from './Logo'
import { useToast } from './Toast'
import { useAuth } from '../services/authContext'

const nav = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/lost', label: 'Lost items', icon: PackageSearch },
  { to: '/app/found', label: 'Found items', icon: PackageCheck },
  { to: '/app/matches', label: 'AI matches', icon: Sparkles },
  { to: '/app/detective', label: 'AI Detective', icon: Bot },
  { to: '/app/verify', label: 'Verification', icon: ShieldCheck },
  { to: '/app/notifications', label: 'Notifications', icon: Bell },
  { to: '/app/recovery', label: 'Recovery center', icon: Handshake },
  { to: '/app/admin', label: 'Admin', icon: Settings2 },
]

function NavItems({ onClick }: { onClick?: () => void }) {
  return (
    <nav className="flex flex-col gap-1" aria-label="Main">
      {nav.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to} to={to} end={end} onClick={onClick}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive ? 'bg-white/10 text-white' : 'text-blue-100/70 hover:bg-white/5 hover:text-white'}`}
        >
          <Icon size={18} /> {label}
        </NavLink>
      ))}
    </nav>
  )
}

export default function AppLayout() {
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const toast = useToast()
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const initials = (user?.displayName || user?.email || 'U')
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="min-h-screen bg-sky-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-navy-950 p-5 lg:flex">
        <div className="mb-8"><Logo light to="/app" /></div>
        <NavItems />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-navy-950/60" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-navy-950 p-5">
            <div className="mb-8 flex items-center justify-between">
              <Logo light to="/app" />
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="text-white"><X /></button>
            </div>
            <NavItems onClick={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-100 bg-white/90 px-4 py-3 backdrop-blur sm:px-6">
          <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu /></button>
          <label className="relative hidden max-w-md flex-1 sm:block">
            <span className="sr-only">Search items</span>
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search" placeholder="Search lost and found items"
              className="w-full rounded-xl border border-slate-200 bg-sky-50 py-2 pl-9 pr-3 text-sm placeholder:text-slate-400"
            />
          </label>
          <div className="ml-auto flex items-center gap-2">
            <Link to="/app/notifications" className="relative rounded-xl p-2 hover:bg-sky-50" aria-label="Notifications">
              <Bell size={20} />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-cyan-500" />
            </Link>
            <div className="relative">
              <button
                onClick={() => setMenu((m) => !m)} aria-haspopup="menu" aria-expanded={menu}
                className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-sky-50"
              >
                <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-indigo-600 text-xs font-bold text-white">{initials}</span>
                <span className="hidden text-sm font-medium sm:block">{user?.displayName || user?.email}</span>
                <ChevronDown size={14} />
              </button>
              {menu && (
                <div role="menu" className="card absolute right-0 mt-2 w-52 p-1.5 text-sm">
                  <div className="border-b border-slate-100 px-3 py-2 text-xs text-slate-500">
                    <div className="font-semibold text-navy-900">{user?.displayName}</div>
                    <div className="truncate">{user?.email}</div>
                  </div>
                  <button
                    role="menuitem"
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 hover:bg-sky-50"
                    onClick={() => { setMenu(false); toast(`Signed in as ${user?.email} (${user?.role})`) }}
                  >
                    <User size={15} /> Account ({user?.role})
                  </button>
                  <button
                    role="menuitem"
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-red-600 hover:bg-red-50"
                    onClick={async () => {
                      setMenu(false)
                      await logout()
                      navigate('/auth')
                    }}
                  >
                    <LogOut size={15} /> Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="p-4 sm:p-6"><Outlet /></main>
      </div>

      {/* Mobile bottom bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-slate-100 bg-white lg:hidden" aria-label="Quick">
        {[
          { to: '/app', label: 'Home', icon: LayoutDashboard },
          { to: '/app/lost', label: 'Lost', icon: PackageSearch },
          { to: '/app/found', label: 'Found', icon: PackageCheck },
          { to: '/app/matches', label: 'Matches', icon: Sparkles },
        ].map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/app'}
            className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${isActive ? 'text-brand-600' : 'text-slate-500'}`}>
            <Icon size={20} /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="h-16 lg:hidden" />
    </div>
  )
}
