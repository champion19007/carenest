import Link from 'next/link'
import {requireRole} from '@/lib/auth'
import {practiceData} from '@/lib/domain/practice'
import {appointmentStatusLabel, callIsOpen, visitModeLabel} from '@/lib/appointment-labels'
import {formatPaise} from '@/lib/money'
import {istDateKey, slotDay, slotTime} from '@/lib/slot-format'
import {awaitingDecision, confirmedAhead, nextStep, weekLoad, type NextStep} from '@/lib/practice-overview'
import {RefreshUpdates} from '@/components/whatsapp-controls'
import {WeekDays} from '@/components/week-days'
import {VisitCalendar, type VisitItem} from '@/components/visit-calendar'
import {SetupProgress} from '@/components/workspace/setup-progress'
import {setupSteps} from '@/lib/practice-setup'
import {workspaceSettings, workspaceCatalogue} from '@/lib/domain/workspace-settings'
import {clinicContacts} from '@/lib/domain/workspace-patients'
import {Count} from '@/components/workspace/clinic-dashboard'

export const dynamic = 'force-dynamic'

const IST = 'Asia/Kolkata'
const longDate = new Intl.DateTimeFormat('en-IN', {timeZone: IST, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'})
const dateLine = new Intl.DateTimeFormat('en-IN', {timeZone: IST, day: 'numeric', month: 'short'})
const hour = new Intl.DateTimeFormat('en-GB', {timeZone: IST, hour: 'numeric', hourCycle: 'h23'})
/* Calendar keys are already IST days, so they are formatted as plain dates. */
const keyFormat = (options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat('en-IN', {timeZone: 'UTC', ...options})
  return (day: string) => format.format(new Date(`${day}T00:00:00Z`))
}
const shortDate = keyFormat({day: 'numeric', month: 'short'})
const weekday = keyFormat({weekday: 'short'})
const dayLabel = keyFormat({weekday: 'long', day: 'numeric', month: 'long'})

/* Only outcomes that cost the clinic a slot are coloured. */
const lost = new Set(['no_show', 'cancelled', 'declined', 'rejected', 'expired'])

const openDay = (at: string) => `/practice/calendar?view=day&day=${istDateKey(new Date(at))}`
const requestsWaiting = (n: number) => `${n} ${n === 1 ? 'request is' : 'requests are'} waiting for your answer.`

/** The one line under the greeting, and the button that acts on it. */
function headline(step: NextStep): {text: string; href: string; label: string; join?: boolean} {
  switch (step.kind) {
    case 'join': return {
      text: `Your video call with ${step.visit.name} is open, booked for ${slotTime(step.visit.startsAt!)}.`,
      href: `/consult/${step.visit.id}`, label: 'Join video', join: true,
    }
    case 'visit': return {
      text: `Next is ${step.visit.name}, ${slotDay(step.visit.startsAt!)} at ${slotTime(step.visit.startsAt!)}.${step.waiting ? ` ${requestsWaiting(step.waiting)}` : ''}`,
      href: openDay(step.visit.startsAt!), label: 'Open the visit',
    }
    case 'requests': return {
      text: requestsWaiting(step.waiting), href: '/practice/requests', label: 'Review requests',
    }
    case 'close': return {
      text: `${step.open} past ${step.open === 1 ? 'visit has' : 'visits have'} not been marked attended or missed.`,
      href: '/practice/requests', label: 'Update past visits',
    }
    case 'clear': return {
      text: 'Nothing needs you right now.', href: '/practice/calendar', label: 'Open calendar',
    }
  }
}

export default async function PracticeOverview() {
  const user = await requireRole('doctor', '/practice')
  const [{appointments, metrics, rules, closures}, settings, catalogue, contacts] = await Promise.all([
    practiceData(user.id), workspaceSettings(user.id), workspaceCatalogue(user.id), clinicContacts(user.id)])
  const setup = setupSteps({hours: rules.length, contacts: contacts.length, profile: settings.preferences.profile, catalogue})

  const now = Date.now()
  const today = istDateKey(new Date(now))
  const rows = appointments.map(a => ({
    ...a, name: a.subject_name || 'Clinic patient',
    startsAt: a.starts_at, endsAt: a.ends_at, unpaidHold: a.payment_required,
  }))
  const waiting = rows.filter(v => awaitingDecision(v, now)).length
  const ahead = rows.filter(v => confirmedAhead(v, now)).length
  const attended = Number(metrics?.attended ?? 0), missed = Number(metrics?.no_shows ?? 0)

  const next = headline(nextStep(rows, now))
  const week = weekLoad(rows, now).map(d => ({
    ...d, weekday: weekday(d.day), date: shortDate(d.day), label: dayLabel(d.day),
  }))

  const visits: VisitItem[] = rows.filter(v => v.starts_at).map(v => ({
    id: v.id, at: v.starts_at, name: v.name, detail: visitModeLabel(v.kind), kind: v.kind, status: v.status,
    statusLabel: appointmentStatusLabel(v.status, v.payment_required),
    decide: awaitingDecision(v, now),
    actions: v.kind === 'video' && confirmedAhead(v, now)
      ? [{href: `/consult/${v.id}`, label: callIsOpen(v, now) ? 'Join video' : 'Open call page', primary: callIsOpen(v, now), newTab: true}, {href: openDay(v.starts_at), label: 'Open visit'}]
      : [{href: openDay(v.starts_at), label: 'Open visit'}],
  }))
  const openWeekdays = new Set(rules.map(r => r.weekday))

  /* Whatever is still ahead is in the calendar list; the table holds the rest,
     so a visit that was just declined or missed does not vanish. */
  const recent = rows.filter(v => v.starts_at && !awaitingDecision(v, now) && !confirmedAhead(v, now)
    && !(v.status === 'requested' && Date.parse(v.starts_at) > now)).slice(0, 7)

  const firstName = user.name?.trim().replace(/^dr\.?\s+/i, '').split(/\s+/)[0]
  const h = Number(hour.format(now))
  const greeting = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'

  return <div className="dash workspace-page">
    {/* An instant booking can start within ten minutes. */}
    <RefreshUpdates seconds={60}/>
    <header className="dash-hello">
      <div>
        <p className="dash-date">{longDate.format(now)}</p>
        <h1>{greeting}{firstName ? `, Dr. ${firstName}` : ''}</h1>
        <p className="dash-next">{next.text}</p>
      </div>
      <Link href={next.href} className="care-button" {...(next.join ? {target: '_blank', rel: 'noopener noreferrer'} : {})}>{next.label}</Link>
    </header>

    <div className="dash-now">
      <section aria-labelledby="dash-week">
        <h2 id="dash-week">Next 7 days</h2>
        <WeekDays days={week} />
      </section>
      <section aria-labelledby="dash-counts">
        <h2 id="dash-counts">Your clinic</h2>
        <ul className="dash-counts">
          <Count href="/practice/requests" label="Requests to answer" value={String(waiting)} />
          <Count href="/practice/calendar?view=agenda" label="Confirmed and upcoming" value={String(ahead)} />
          <Count href="/practice/reports" label="Attended" detail={missed ? `${missed} missed` : undefined} value={String(attended)} />
          <Count href="/practice/billing" label="Collected from paid invoices" value={formatPaise(metrics?.collected ?? '0')} />
        </ul>
      </section>
    </div>

    {setup.some(s => !s.done) && <SetupProgress steps={setup} />}

    <VisitCalendar visits={visits} today={today}
      closedWeekdays={rules.length ? [0, 1, 2, 3, 4, 5, 6].filter(d => !openWeekdays.has(d)) : undefined}
      closedDays={closures.map(c => String(c.day).slice(0, 10))}
      listTitle="Coming up" empty="Nothing booked ahead. New requests appear here as patients send them."
      emptyAction={{href: '/practice/settings', label: 'Check your hours'}}
      dayHref="/practice/calendar?view=day&day=" dayHrefLabel="Open this day in the calendar" />

    <section aria-labelledby="dash-recent">
      <header className="dash-bar">
        <h2 id="dash-recent">Recent visits</h2>
        <Link href="/practice/patients?view=all" className="care-text-link">All patients</Link>
      </header>
      {recent.length ? <div className="dash-table-wrap" role="region" aria-labelledby="dash-recent" tabIndex={0}><table className="dash-table">
        <thead><tr><th>Patient</th><th>Status</th><th>Visit</th><th>Type</th><th>Fee</th></tr></thead>
        <tbody>{recent.map(v => <tr key={v.id}>
          <td><Link className="dash-person" href={`/practice/patients?${new URLSearchParams({view: 'all', q: v.name})}`}>{v.name}</Link></td>
          <td className={lost.has(v.status) ? 'dash-lost' : undefined}>{appointmentStatusLabel(v.status, v.payment_required)}
            {v.status === 'confirmed' && <Link href="/practice/requests" className="care-text-link">Record outcome</Link>}</td>
          <td className="whitespace-nowrap">{dateLine.format(new Date(v.starts_at))}, {slotTime(v.starts_at)}</td>
          <td>{visitModeLabel(v.kind)}</td>
          <td className="whitespace-nowrap">{formatPaise(Number(v.fee ?? 0) * 100)}</td>
        </tr>)}</tbody>
      </table></div> : <p className="dash-date">Visits move here once they are over, declined or cancelled.</p>}
    </section>
  </div>
}
