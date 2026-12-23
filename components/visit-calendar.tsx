'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { RequestActions } from './request-actions'
import { istDateKey, slotDay, slotTime } from '@/lib/slot-format'
import { addDays, monthGrid, onCalendar, shiftMonth, weekdayOf } from '@/lib/visit-calendar'
import { visitModeLabel } from '@/lib/appointment-labels'

export type VisitItem = {
  id: string
  /** ISO instant. */
  at: string
  name: string
  detail: string
  place?: string
  kind: string
  status: string
  statusLabel: string
  actions?: { href: string; label: string; primary?: boolean; newTab?: boolean }[]
  /** Offer Accept / Decline in place. */
  decide?: boolean
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const monthTitle = new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', month: 'long', year: 'numeric' })
const fullDay = new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' })
const spoken = (day: string) => fullDay.format(new Date(`${day}T00:00:00Z`))

/**
 * A month of visits beside the list it filters.
 *
 * Until a day is chosen the list shows what is next, because that is the
 * question most people open a dashboard with. Choosing a day answers the other
 * one, "what is on the 14th?", without leaving the page.
 */
export function VisitCalendar({
  visits, today, closedWeekdays = [], closedDays = [], listTitle, empty, emptyAction, dayHref, dayHrefLabel,
}: {
  visits: VisitItem[]
  today: string
  closedWeekdays?: number[]
  closedDays?: string[]
  listTitle: string
  empty: string
  emptyAction?: { href: string; label: string }
  dayHref?: string
  dayHrefLabel?: string
}) {
  const [month, setMonth] = useState(today.slice(0, 7))
  const [chosen, setChosen] = useState<string | null>(null)
  const [cursor, setCursor] = useState(today)
  const [kind, setKind] = useState('all')
  const moved = useRef(false)
  const grid = useRef<HTMLDivElement>(null)

  const live = useMemo(() => visits
    .filter(visit => onCalendar(visit.status))
    .map(visit => ({ ...visit, day: istDateKey(new Date(visit.at)) }))
    .sort((a, b) => Date.parse(a.at) - Date.parse(b.at)), [visits])
  const kinds = [...new Set(live.map(visit => visit.kind))]
  const shown = live.filter(visit => kind === 'all' || visit.kind === kind)
  const byDay = new Map<string, typeof shown>()
  for (const visit of shown) byDay.set(visit.day, [...(byDay.get(visit.day) ?? []), visit])

  const upcoming = shown.filter(visit => visit.day >= today && ['requested', 'confirmed'].includes(visit.status))
  const list = chosen ? byDay.get(chosen) ?? [] : upcoming.slice(0, 4)

  /* One tab stop for the whole month; arrows move inside it. Focus follows
     only after a key press, never when the month buttons change the grid. */
  const tabStop = cursor.startsWith(month) ? cursor : `${month}-01`
  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    grid.current?.querySelector<HTMLButtonElement>(`[data-day="${cursor}"]`)?.focus()
  }, [cursor, month])

  function onKeyDown(event: React.KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key]
    if (!step) return
    event.preventDefault()
    const next = addDays(tabStop, step)
    moved.current = true
    setCursor(next)
    setMonth(next.slice(0, 7))
  }

  function choose(day: string) {
    setCursor(day)
    setMonth(day.slice(0, 7))
    setChosen(current => current === day ? null : day)
  }

  return <div className="vc">
    <section className="vc-month" aria-label="Visit calendar">
      <header className="vc-bar">
        <h2 aria-live="polite">{monthTitle.format(new Date(`${month}-01T00:00:00Z`))}</h2>
        <div className="vc-nav">
          {(month !== today.slice(0, 7) || chosen) && <button type="button" className="vc-reset"
            onClick={() => { setMonth(today.slice(0, 7)); setCursor(today); setChosen(null) }}>Today</button>}
          <button type="button" aria-label="Previous month" onClick={() => setMonth(shiftMonth(month, -1))}><ChevronLeft size={20} aria-hidden="true" /></button>
          <button type="button" aria-label="Next month" onClick={() => setMonth(shiftMonth(month, 1))}><ChevronRight size={18} aria-hidden="true" /></button>
        </div>
      </header>

      {kinds.length > 1 && <div className="vc-filters" role="group" aria-label="Show">
        {['all', ...kinds].map(value => <button type="button" key={value} aria-pressed={kind === value} onClick={() => setKind(value)}>
          {value === 'all' ? 'All' : visitModeLabel(value)} ({value === 'all' ? live.length : live.filter(visit => visit.kind === value).length})
        </button>)}
      </div>}

      <div className="vc-week" aria-hidden="true">{WEEKDAYS.map(day => <span key={day}>{day}</span>)}</div>
      <div ref={grid} className="vc-days" role="group" aria-label="Days. Use the arrow keys to move." onKeyDown={onKeyDown}>
        {monthGrid(month).map(day => {
          const here = byDay.get(day) ?? []
          const outside = !day.startsWith(month)
          const closed = closedWeekdays.includes(weekdayOf(day)) || closedDays.includes(day)
          const waiting = here.some(visit => visit.status === 'requested')
          const ahead = here.some(visit => ['requested', 'confirmed'].includes(visit.status)) && day >= today
          const tone = ahead ? 'vc-booked' : here.length ? 'vc-past' : closed ? 'vc-closed' : ''
          return <button type="button" key={day} data-day={day}
            className={`vc-day ${tone} ${day === today ? 'vc-now' : ''} ${outside ? 'vc-outside' : ''}`}
            tabIndex={day === tabStop ? 0 : -1}
            aria-pressed={chosen === day}
            aria-current={day === today ? 'date' : undefined}
            aria-label={`${spoken(day)}, ${here.length ? `${here.length} ${here.length === 1 ? 'visit' : 'visits'}${waiting ? ', awaiting confirmation' : ''}` : closed ? 'closed' : 'no visits'}`}
            onClick={() => choose(day)}>
            <span>{Number(day.slice(8))}</span>
            {here.length > 0
              ? <small>{here.length}<span className="vc-long"> {here.length === 1 ? 'visit' : 'visits'}</span></small>
              : closed && !outside && <small className="vc-long">Closed</small>}
          </button>
        })}
      </div>
    </section>

    <section className="vc-list" aria-live="polite">
      <header className="vc-bar">
        <h2>{chosen ? spoken(chosen) : listTitle}{list.length > 0 && !chosen && <span> ({upcoming.length})</span>}</h2>
        {chosen && <button type="button" className="vc-reset" onClick={() => setChosen(null)}>Show what’s next</button>}
      </header>
      {list.map(visit => <article key={visit.id} className="vc-visit">
        <p className="vc-when">{chosen ? slotTime(visit.at) : `${slotDay(visit.at)}, ${slotTime(visit.at)}`}<span>{visit.statusLabel}</span></p>
        <h3>{visit.name}</h3>
        <p>{visit.detail}</p>
        {visit.place && <p>{visit.place}</p>}
        {visit.decide && <div className="mt-3"><RequestActions bookingId={visit.id} /></div>}
        {visit.actions && visit.actions.length > 0 && <div className="vc-actions">
          {visit.actions.map(action => <Link key={action.href + action.label} href={action.href}
            className={action.primary ? 'care-button' : 'care-secondary'}
            {...(action.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{action.label}</Link>)}
        </div>}
      </article>)}
      {list.length === 0 && <div className="vc-empty">
        <p>{chosen ? 'Nothing on this day.' : empty}</p>
        {emptyAction && !chosen && <Link href={emptyAction.href} className="care-button">{emptyAction.label}</Link>}
      </div>}
      {chosen && dayHref && <Link className="care-text-link" href={dayHref + chosen}>{dayHrefLabel ?? 'Open this day'}</Link>}
    </section>
  </div>
}
