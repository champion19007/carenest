'use client'

import { useActionState, useState } from 'react'
import { dayLabel } from '@/lib/availability'
import { slotTime } from '@/lib/slot-format'
import { deleteExtraHours, saveClosure, saveExtraHours, saveSchedule, type ScheduleState } from '@/app/actions/schedule'

type Rule = { weekday: number; start_minute: number; end_minute: number; duration_minutes: number }
type ExtraHours = { id: string; day: string; start_minute: number; end_minute: number }
type Hours = { key: number; weekday: number; start: string; end: string }

/* Monday first. The number is what the database stores, where Sunday is 0. */
const DAYS: [number, string][] = [[1, 'Monday'], [2, 'Tuesday'], [3, 'Wednesday'], [4, 'Thursday'], [5, 'Friday'], [6, 'Saturday'], [0, 'Sunday']]
/* A time input has no 24:00, so midnight closes as 00:00; saveSchedule reads it back. */
const clock = (minute: number) => `${String(Math.floor(minute / 60) % 24).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`
const time = (minute: number) => slotTime(`2000-01-01T${clock(minute)}:00+05:30`)

export function ScheduleForm({ rules, extraHours }: { rules: Rule[]; extraHours: ExtraHours[] }) {
  const [state, action, pending] = useActionState(saveSchedule, {} as ScheduleState)
  const [extra, addExtra, addingExtra] = useActionState(saveExtraHours, {} as ScheduleState)
  const [closure, close, closing] = useActionState(saveClosure, {} as ScheduleState)
  const [hours, setHours] = useState<Hours[]>(() => rules.map((rule, key) => ({ key, weekday: rule.weekday, start: clock(rule.start_minute), end: clock(rule.end_minute) })))
  const [duration, setDuration] = useState(String(rules[0]?.duration_minutes ?? 30))
  const change = (key: number, value: Partial<Hours>) => setHours((all) => all.map((item) => (item.key === key ? { ...item, ...value } : item)))
  const add = (weekday: number) => setHours((all) => {
    const last = all.filter((item) => item.weekday === weekday).at(-1)
    return [...all, { key: Math.max(-1, ...all.map((item) => item.key)) + 1, weekday, start: last ? last.end : '09:00', end: last ? '' : '17:00' }]
  })

  return (
    <div className="space-y-8">
      <form action={action}>
        <p className="text-sm text-muted-foreground">Set the hours you see patients. They can book any start time inside these hours, including right now.</p>
        <div className="hours">
          {DAYS.map(([weekday, name]) => {
            const mine = hours.filter((item) => item.weekday === weekday)
            return (
              <fieldset key={weekday} className="hours-day">
                <legend>{name}</legend>
                <div>
                  {!mine.length && <p className="text-sm text-muted-foreground">Not taking patients</p>}
                  {mine.map((item) => (
                    <div key={item.key} className="hours-row">
                      <input type="hidden" name="weekday" value={weekday} />
                      <label><span>From</span><input name="start" type="time" required className="field" value={item.start} onChange={(event) => change(item.key, { start: event.target.value })} /></label>
                      <label><span>To</span><input name="end" type="time" required className="field" value={item.end} onChange={(event) => change(item.key, { end: event.target.value })} /></label>
                      <button type="button" className="care-secondary" aria-label={`Remove ${name} ${item.start} to ${item.end}`} onClick={() => setHours((all) => all.filter((other) => other.key !== item.key))}>Remove</button>
                    </div>
                  ))}
                  <button type="button" className="hours-add" onClick={() => add(weekday)}>{mine.length ? 'Add more hours' : 'Add hours'}<span className="sr-only"> on {name}</span></button>
                </div>
              </fieldset>
            )
          })}
        </div>
        <label className="mt-5 block max-w-60">
          Minutes for each patient
          <input name="duration" type="number" min={5} max={120} required className="field" value={duration} onChange={(event) => setDuration(event.target.value)} />
        </label>
        <button disabled={pending} className="care-button mt-5">{pending ? 'Saving…' : 'Save hours'}</button>
        <p role={state.error ? 'alert' : 'status'} className="mt-3 text-sm">{state.error ?? state.notice}</p>
        <p className="mt-2 text-sm text-muted-foreground">Changing your hours does not cancel appointments already booked.</p>
      </form>
      <section className="border-t border-border pt-6">
        <h3 className="text-lg font-semibold">Extra hours on one date</h3>
        <p className="mt-1 text-sm text-muted-foreground">Open more hours on a single day. They do not repeat.</p>
        {extraHours.map((item) => (
          <form key={item.id} action={deleteExtraHours} className="extra-hours">
            <input type="hidden" name="id" value={item.id} />
            <p><strong>{dayLabel(item.day, '')}</strong>, {time(item.start_minute)} to {time(item.end_minute)}</p>
            <button className="care-secondary">Remove<span className="sr-only"> extra hours on {dayLabel(item.day, '')}</span></button>
          </form>
        ))}
        <form action={addExtra} className="mt-4">
          <input type="hidden" name="duration" value={duration} />
          <div className="hours-row">
            <label><span>Date</span><input name="day" type="date" required className="field" /></label>
            <label><span>From</span><input name="start" type="time" required className="field" /></label>
            <label><span>To</span><input name="end" type="time" required className="field" /></label>
            <button disabled={addingExtra} className="care-secondary">{addingExtra ? 'Adding…' : 'Add hours'}</button>
          </div>
          <p role={extra.error ? 'alert' : 'status'} className="text-sm">{extra.error ?? extra.notice}</p>
        </form>
      </section>
      <form action={close} className="border-t border-border pt-6">
        <h3 className="text-lg font-semibold">Close for a day</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="block">Date<input name="day" type="date" required className="field" /></label>
          <label className="block">Reason<input name="reason" maxLength={200} className="field" /></label>
        </div>
        <button disabled={closing} className="care-secondary mt-4">Close this date</button>
        <p role={closure.error ? 'alert' : 'status'} className="mt-3 text-sm">{closure.error ?? closure.notice}</p>
      </form>
    </div>
  )
}
