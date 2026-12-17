import Link from 'next/link'
import {Bell, MessagesSquare, Search} from 'lucide-react'
import {requireRole} from '@/lib/auth'
import {practiceData} from '@/lib/domain/practice'
import {appointmentStatusLabel, visitModeLabel} from '@/lib/appointment-labels'
import {formatPaise} from '@/lib/money'
import {Bars, Donut, StatCard, VisitType, initials, type ChipTone} from '@/components/workspace/clinic-dashboard'

export const dynamic = 'force-dynamic'

const IST = 'Asia/Kolkata'
const clock = new Intl.DateTimeFormat('en-IN', {timeZone: IST, hour: 'numeric', minute: '2-digit', hour12: true})
const dayNum = new Intl.DateTimeFormat('en-IN', {timeZone: IST, day: 'numeric'})
const dayName = new Intl.DateTimeFormat('en-IN', {timeZone: IST, weekday: 'short'})
const dateLine = new Intl.DateTimeFormat('en-IN', {timeZone: IST, day: 'numeric', month: 'short'})
const monthName = new Intl.DateTimeFormat('en-IN', {timeZone: IST, month: 'long', year: 'numeric'})

/* Tone is chosen per status, not from any ordering of the words: a missed
   visit and a cancelled one both cost the clinic a slot, while a request is
   neutral because it is simply waiting on a human. */
const statusTone: Record<string, string> = {
  attended: 'teal', confirmed: 'purple', requested: 'grey',
  no_show: 'red', cancelled: 'red', declined: 'red', rejected: 'red', expired: 'red',
}

const sections = [
  {href: '/practice', label: 'Overview'},
  {href: '/practice/calendar', label: 'Calendar'},
  {href: '/practice/patients', label: 'Patients'},
  {href: '/practice/requests', label: 'Visit requests'},
  {href: '/practice/billing', label: 'Billing'},
]

/** Whole percent of a total, or null when there is nothing to take a share of. */
function share(part: number, total: number) {
  return total > 0 ? `${Math.round((part / total) * 100)}%` : null
}

export default async function PracticeOverview() {
  const user = await requireRole('doctor', '/practice')
  const {appointments, metrics} = await practiceData(user.id)
  /* tx.one yields undefined for a clinic with no bookings at all, which is
     exactly the first-run case this page has to render rather than crash on. */
  const m = metrics ?? {requests: '0', confirmed: '0', attended: '0', no_shows: '0', collected: '0'}

  const requests = Number(m.requests), confirmed = Number(m.confirmed)
  const attended = Number(m.attended), noShows = Number(m.no_shows)
  const decided = attended + noShows

  const now = Date.now()
  /* practiceData returns newest first; the schedule panel wants the next few
     visits, so the upcoming slice is reversed back into chronological order. */
  const upcoming = appointments
    .filter(a => a.starts_at && Date.parse(a.starts_at) >= now && ['confirmed', 'requested'].includes(a.status))
    .reverse().slice(0, 5)
  const recent = appointments.filter(a => a.starts_at).slice(0, 7)

  const byKind = new Map<string, number>()
  for (const a of appointments) byKind.set(a.kind, (byKind.get(a.kind) ?? 0) + 1)
  const palette: Record<string, string> = {
    clinic: 'var(--primary)', video: 'var(--accent)', home_visit: '#e8a33d',
  }
  const segments = [...byKind].map(([kind, value]) => ({
    label: visitModeLabel(kind), value, colour: palette[kind] ?? 'var(--muted-foreground)',
  }))

  /* Monday-first weekday buckets, read in IST so a late-evening visit counts
     on the day the clinic actually saw it rather than the UTC day. */
  const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const counts = new Array(7).fill(0)
  for (const a of appointments) {
    if (!a.starts_at) continue
    const d = new Date(new Date(a.starts_at).toLocaleString('en-US', {timeZone: IST}))
    counts[(d.getDay() + 6) % 7] += 1
  }
  const bars = names.map((label, i) => ({label, value: counts[i]}))

  const firstName = user.name?.trim().split(/\s+/)[0]

  return <div className="dash workspace-page">
    <div className="dash-top">
      <nav className="dash-pillnav" aria-label="Clinic sections">
        {sections.map(s => <Link key={s.href} href={s.href}
          aria-current={s.href === '/practice' ? 'page' : undefined}>{s.label}</Link>)}
      </nav>
      <div className="dash-actions">
        <Link href="/practice/communications" className="dash-icon-button" aria-label="Messages">
          <MessagesSquare size={17} aria-hidden="true" />
        </Link>
        <Link href="/practice/requests" className="dash-icon-button" aria-label="Visit requests">
          <Bell size={17} aria-hidden="true" />
        </Link>
      </div>
    </div>

    <header className="dash-greeting">
      <p>{firstName ? `Hey, Dr. ${firstName}!` : 'Hey there!'}</p>
      <h1>Let&rsquo;s get to work</h1>
    </header>

    <form action="/practice/patients" className="discovery-search max-w-xl">
      <Search size={16} aria-hidden="true" className="ml-2 text-[var(--muted-foreground)]" />
      <input name="q" className="field flex-1 border-0 bg-transparent" placeholder="Search patients" aria-label="Search patients" />
      <button className="care-button">Search</button>
    </form>

    <div className="dash-stats">
      <StatCard label="Consultations" value={String(attended)} caption="completed"
        chip={share(attended, decided) ?? undefined} tone="good" />
      <StatCard label="Awaiting you" value={String(requests)} caption="to decide"
        chip={requests ? 'Needs action' : 'All clear'} tone={requests ? 'flat' : 'good'} />
      <StatCard label="Upcoming" value={String(confirmed)} caption="confirmed" />
      <StatCard label="Collected" value={formatPaise(m.collected)} caption="paid invoices"
        chip={noShows ? `${noShows} missed` : undefined} tone="bad" />
    </div>

    <div className="dash-split">
      <section className="dash-card">
        <header><h2>Current patients</h2>
          <Link href="/practice/patients" className="care-text-link">All patients</Link></header>
        {recent.length ? <div className="overflow-x-auto"><table className="dash-table">
          <thead><tr><th>Patient</th><th>Status</th><th>Visit</th><th>Type</th><th>Fee</th></tr></thead>
          <tbody>{recent.map(a => <tr key={a.id}>
            <td><span className="dash-person">
              <span className="dash-avatar" aria-hidden="true">{initials(a.subject_name ?? '')}</span>
              <span><strong>{a.subject_name ?? 'Clinic patient'}</strong>
                <small>{clock.format(new Date(a.starts_at))}</small></span>
            </span></td>
            <td><span className={`dash-dot dash-dot-${statusTone[a.status] ?? 'grey'}`}>
              {appointmentStatusLabel(a.status)}</span></td>
            <td className="whitespace-nowrap">{dateLine.format(new Date(a.starts_at))}</td>
            <td><VisitType kind={a.kind} label={visitModeLabel(a.kind)} /></td>
            <td className="whitespace-nowrap">{formatPaise(String(a.fee ?? 0))}</td>
          </tr>)}</tbody>
        </table></div> : <p className="workspace-help">No visits booked yet.</p>}
      </section>

      <aside className="dash-schedule">
        <header><h2>Appointments</h2>
          <Link href="/practice/calendar" className="care-button">Open calendar</Link></header>
        <p className="text-sm text-[var(--muted-foreground)] -mt-2">{monthName.format(new Date())}</p>
        {upcoming.length ? <>
          <div className="flex gap-1 overflow-x-auto">
            {upcoming.map((a, i) => <span key={a.id} className="dash-schedule-day"
              aria-current={i === 0 ? 'date' : undefined}>
              {dayName.format(new Date(a.starts_at))}<strong>{dayNum.format(new Date(a.starts_at))}</strong>
            </span>)}
          </div>
          <div className="flex flex-col gap-2">
            {upcoming.map(a => <div className="dash-slot" key={a.id}>
              <span className="dash-avatar" aria-hidden="true">{initials(a.subject_name ?? '')}</span>
              <span><strong>{a.subject_name ?? 'Clinic patient'}</strong>
                <small>{visitModeLabel(a.kind)}</small></span>
              <time dateTime={a.starts_at}>{clock.format(new Date(a.starts_at))}</time>
            </div>)}
          </div>
        </> : <p className="text-sm text-[var(--muted-foreground)]">Nothing booked ahead. New requests appear here once confirmed.</p>}
      </aside>
    </div>

    <div className="dash-charts">
      <section className="dash-card"><header><h2>Visits</h2></header>
        <Donut segments={segments} /></section>
      <section className="dash-card"><header><h2>Workload</h2></header>
        <Bars bars={bars} /></section>
    </div>
  </div>
}
