import { Link } from 'react-router-dom'
import { Camera, GitCompareArrows, ShieldCheck, BellRing, Handshake, Eye, Lock, Gauge, ArrowRight } from 'lucide-react'
import Logo from '../components/Logo'
import { agents } from '../lib/demoData'

const steps = [
  { icon: Camera, title: 'Report', text: 'Post what you lost or found, with a photo and where it happened.' },
  { icon: GitCompareArrows, title: 'Match', text: 'AI compares photos, descriptions, places and times to find likely pairs.' },
  { icon: ShieldCheck, title: 'Verify', text: 'The claimant answers private questions only the real owner can answer.' },
  { icon: Handshake, title: 'Recover', text: 'Pick a safe handover spot. A person confirms the item was returned.' },
]

const features = [
  { icon: Eye, title: 'Reads your photos', text: 'Detects category, color, brand and visible marks, and says when it is unsure.' },
  { icon: Gauge, title: 'Explains every match', text: 'Each suggestion shows its score breakdown. A score is an estimate, not proof.' },
  { icon: Lock, title: 'Private by design', text: 'Finder-only details are never shown to claimants or the public.' },
  { icon: BellRing, title: 'Tells the right people', text: 'One alert per event, with no contact details shared automatically.' },
]

export default function Landing() {
  return (
    <div className="bg-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <nav className="flex items-center gap-2" aria-label="Site">
          <a href="#how" className="hidden px-3 text-sm font-medium text-slate-600 hover:text-navy-900 sm:block">How it works</a>
          <a href="#agents" className="hidden px-3 text-sm font-medium text-slate-600 hover:text-navy-900 sm:block">AI agents</a>
          <Link to="/app" className="btn-primary">Open app</Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-sky-50 to-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-20 pt-12 lg:grid-cols-2 lg:pt-20">
          <div>
            <p className="mb-4 inline-block rounded-full bg-brand-100 px-3 py-1 text-sm font-semibold text-brand-700">
              Lost it. Report it. AI finds it.
            </p>
            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-navy-900 sm:text-6xl">
              Never lose what matters.
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-600">
              FindIt AI is a lost and found for campuses. Five cooperating AI agents match reports,
              check ownership and help items get back to the right person.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/app" className="btn-accent">Get started <ArrowRight size={16} /></Link>
              <Link to="/app/lost" className="btn-ghost">Report lost item</Link>
            </div>
          </div>

          {/* Live-looking match preview (sample) */}
          <div className="card relative p-5" aria-label="Sample match preview">
            <p className="mb-3 text-xs font-medium text-slate-400">Sample match · synthetic data</p>
            <div className="grid grid-cols-2 gap-3">
              {[['Lost', 'Black leather wallet', 'Library, 2nd floor'], ['Found', 'Black wallet', 'Library entrance']].map(([k, n, l]) => (
                <div key={k} className="rounded-xl bg-sky-50 p-3">
                  <div className="mb-2 grid h-20 place-items-center rounded-lg bg-navy-900 text-xs font-semibold text-blue-100">{k} photo</div>
                  <p className="text-sm font-semibold text-navy-900">{n}</p>
                  <p className="text-xs text-slate-500">{l}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-2.5">
              {[['Image', 82], ['Description', 76], ['Location', 94], ['Time', 88]].map(([l, v]) => (
                <div key={l as string}>
                  <div className="mb-1 flex justify-between text-xs text-slate-600"><span>{l}</span><span>{v}</span></div>
                  <div className="h-1.5 rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-cyan-400" style={{ width: `${v}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-700">
              Match score is an AI estimate. The owner must still answer a private question.
            </p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="text-3xl font-bold tracking-tight text-navy-900">How it works</h2>
        <p className="mt-2 max-w-xl text-slate-600">From report to handover in four steps.</p>
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="card p-5">
              <div className="mb-4 flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon size={20} /></span>
                <span className="text-sm font-semibold text-slate-400">Step {i + 1}</span>
              </div>
              <h3 className="font-semibold text-navy-900">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Features */}
      <section className="bg-sky-50 py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-3xl font-bold tracking-tight text-navy-900">Built to be trusted</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {features.map(({ icon: Icon, title, text }) => (
              <div key={title} className="card flex gap-4 p-5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-navy-900 text-white"><Icon size={20} /></span>
                <div>
                  <h3 className="font-semibold text-navy-900">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Agents: the one dark, memorable band */}
      <section id="agents" className="bg-navy-950 py-20 text-white">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-3xl font-bold tracking-tight">Five agents, one workflow</h2>
          <p className="mt-2 max-w-xl text-blue-100/70">
            Each agent does one job and passes a structured message to the next. People make the final call.
          </p>
          <ol className="mt-10 grid gap-3 lg:grid-cols-5">
            {agents.map((a, i) => (
              <li key={a.name} className="relative rounded-2xl border border-white/10 bg-white/5 p-4">
                <span className="mb-3 block h-1 w-10 rounded-full bg-gradient-to-r from-indigo-400 to-cyan-300" />
                <h3 className="font-semibold">{a.name}</h3>
                <p className="mt-1 text-sm leading-relaxed text-blue-100/70">{a.desc}</p>
                {i < agents.length - 1 && <ArrowRight className="absolute -right-3 top-1/2 hidden text-cyan-300 lg:block" size={18} />}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Stats (placeholder until live data) */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="grid gap-6 text-center sm:grid-cols-3">
          {[['5', 'cooperating AI agents'], ['4', 'signals compared per match'], ['2-step', 'ownership check before handover']].map(([v, l]) => (
            <div key={l}>
              <p className="text-4xl font-extrabold text-navy-900">{v}</p>
              <p className="mt-1 text-sm text-slate-600">{l}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-100 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 text-sm text-slate-500 sm:flex-row">
          <Logo />
          <p>Built for PromptWars × NIAT-Aurora. Demo data is synthetic.</p>
        </div>
      </footer>
    </div>
  )
}
