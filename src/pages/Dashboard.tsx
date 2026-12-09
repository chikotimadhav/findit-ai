import { Link } from 'react-router-dom'
import { PackageSearch, PackageCheck, Sparkles, CheckCircle2, PlusCircle, Bot } from 'lucide-react'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend,
} from 'recharts'
import { stats, categoryData, weeklyData, activity, DEMO_LABEL } from '../lib/demoData'

const icons = { lost: PackageSearch, found: PackageCheck, matches: Sparkles, recovered: CheckCircle2 }
const pie = ['#0f1b4a', '#2d56d6', '#4f46e5', '#7c3aed', '#06b6d4', '#38bdf8', '#93c5fd', '#c7d2fe']
const dot: Record<string, string> = {
  lost: 'bg-red-400', found: 'bg-emerald-400', match: 'bg-indigo-500', verify: 'bg-amber-400', recovered: 'bg-cyan-500',
}

export default function Dashboard() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900">Dashboard</h1>
          <p className="text-sm text-slate-500">{DEMO_LABEL}. Live data arrives in Phase 3.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/app/lost" className="btn-accent"><PlusCircle size={16} /> Report lost</Link>
          <Link to="/app/found" className="btn-ghost"><PlusCircle size={16} /> Report found</Link>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Key numbers">
        {stats.map((s) => {
          const Icon = icons[s.key as keyof typeof icons]
          return (
            <div key={s.key} className="card p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{s.label}</p>
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon size={18} /></span>
              </div>
              <p className="mt-2 text-3xl font-extrabold text-navy-900">{s.value}</p>
              <p className="text-xs text-slate-500">{s.hint}</p>
            </div>
          )
        })}
      </section>

      <section className="grid gap-4 lg:grid-cols-5">
        <div className="card p-5 lg:col-span-3">
          <h2 className="font-semibold text-navy-900">This week</h2>
          <div className="mt-4 h-64" role="img" aria-label="Bar chart of lost, found and recovered items per day">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} barGap={2}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} width={28} />
                <Tooltip cursor={{ fill: '#f1f7ff' }} />
                <Legend iconType="circle" />
                <Bar dataKey="lost" name="Lost" fill="#0f1b4a" radius={[4, 4, 0, 0]} />
                <Bar dataKey="found" name="Found" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="recovered" name="Recovered" fill="#06b6d4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card p-5 lg:col-span-2">
          <h2 className="font-semibold text-navy-900">Items by category</h2>
          <div className="mt-4 h-64" role="img" aria-label="Pie chart of items by category">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={80} paddingAngle={2}>
                  {categoryData.map((_, i) => <Cell key={i} fill={pie[i % pie.length]} />)}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-5">
        <div className="card p-5 lg:col-span-3">
          <h2 className="font-semibold text-navy-900">Recent activity</h2>
          <ul className="mt-4 divide-y divide-slate-100">
            {activity.map((a) => (
              <li key={a.id} className="flex items-center gap-3 py-3 text-sm">
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${dot[a.kind]}`} />
                <span className="flex-1 text-slate-700">{a.text}</span>
                <span className="shrink-0 text-xs text-slate-400">{a.time}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center gap-2">
            <Bot size={18} className="text-indigo-600" />
            <h2 className="font-semibold text-navy-900">AI matching activity</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            The agents are not connected yet. Once Gemini and Firebase are set up (Phases 3 and 4),
            this panel shows real runs from the agent log.
          </p>
          <Link to="/app/detective" className="btn-ghost mt-4">View AI Detective</Link>
        </div>
      </section>
    </div>
  )
}
