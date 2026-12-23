'use client'

import { useMemo, useState } from 'react'
import { DayTiles, WindowArrows } from '@/components/day-tiles'
import { dayLabel, dayTiles, HORIZON_DAYS, WINDOW_DAYS, windowCount, type DayCounts } from '@/lib/availability'
import { addDays } from '@/lib/visit-calendar'
import { closestSlot, istClock, istDateKey, slotTime, type SlotOption } from '@/lib/slot-format'

/** A first opening this close counts as "now". */
const NOW_MS = 15 * 60_000

/**
 * The soonest opening, a day, then any time in the doctor's hours. Used on the
 * profile, in booking and to move an appointment.
 */
export function SlotPicker({
  slots,
  today,
  now,
  slotId,
  onChange,
  startDay,
}: {
  /** Every open start time, soonest first. */
  slots: SlotOption[]
  today: string
  /** Server time of this render, so the label matches when it hydrates. */
  now: number
  slotId: string
  onChange: (slotId: string) => void
  /** Open on this day if it still has times. */
  startDay?: string
}) {
  const byDay = useMemo(() => {
    const days: Record<string, SlotOption[]> = {}
    for (const slot of slots) (days[istDateKey(new Date(slot.startsAt))] ??= []).push(slot)
    return days
  }, [slots])
  const counts: DayCounts = Object.fromEntries(Object.entries(byDay).map(([day, list]) => [day, list.length]))
  const chosen = slots.find((slot) => slot.slotId === slotId)
  const [day, setDay] = useState(() => (chosen ? istDateKey(new Date(chosen.startsAt)) : (startDay && byDay[startDay] ? startDay : Object.keys(byDay).sort()[0] ?? '')))
  const [typed, setTyped] = useState(chosen ? istClock(chosen.startsAt) : '')
  const pages = windowCount([counts], today)
  const [page, setPage] = useState(() => (day >= addDays(today, WINDOW_DAYS) ? 1 : 0))
  const tiles = dayTiles(counts, today, page)

  if (!slots.length) {
    return <p className="text-muted-foreground">No times are open in the next {HORIZON_DAYS} days. New times are added each day.</p>
  }

  const pick = (slot: SlotOption) => {
    setTyped(istClock(slot.startsAt))
    onChange(slot.slotId)
  }
  const soonest = slots[0]
  const soonestDay = istDateKey(new Date(soonest.startsAt))
  const times = byDay[day] ?? []
  const halfHours = times.filter((slot) => /:[03]0$/.test(istClock(slot.startsAt)))

  return (
    <div>
      <button
        type="button"
        className="soonest"
        aria-pressed={slotId === soonest.slotId}
        onClick={() => { setDay(soonestDay); setPage(soonestDay >= addDays(today, WINDOW_DAYS) ? 1 : 0); pick(soonest) }}
      >
        <strong>{Date.parse(soonest.startsAt) - now <= NOW_MS ? 'See the doctor now' : 'Soonest time'}</strong>
        <span>{dayLabel(soonestDay, today)}, {slotTime(soonest.startsAt)}</span>
      </button>
      <div className="slot-range">
        <p>{dayLabel(tiles[0].day, today)} – {dayLabel(tiles[6].day, today)}</p>
        {pages > 1 && <WindowArrows page={page} pages={pages} onPage={setPage} />}
      </div>
      <DayTiles tiles={tiles} selected={day} onSelect={(next) => { setDay(next); setTyped(''); onChange('') }} />
      <label className="any-time">
        <span>Choose any time</span>
        <input
          type="time"
          step={300}
          className="field"
          value={typed}
          onChange={(event) => {
            const clock = event.target.value
            setTyped(clock)
            onChange((clock && closestSlot(times, clock)?.slotId) || '')
          }}
        />
      </label>
      <p className="any-time-note" aria-live="polite">
        {chosen && typed && istClock(chosen.startsAt) !== typed
          ? `${slotTime(chosen.startsAt)} is the closest open time.`
          : times.length > 0 && `Start between ${slotTime(times[0].startsAt)} and ${slotTime(times[times.length - 1].startsAt)}, India time.`}
      </p>
      <div className="time-list" role="group" aria-label={`Times on ${dayLabel(day, today)}`}>
        {(halfHours.length ? halfHours : times).map((slot) => (
          <button type="button" key={slot.slotId} className="time" aria-pressed={slotId === slot.slotId} onClick={() => pick(slot)}>
            {slotTime(slot.startsAt)}
          </button>
        ))}
      </div>
    </div>
  )
}
