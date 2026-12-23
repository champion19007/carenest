'use client'

import Link from 'next/link'
import {useState} from 'react'

export type WeekDay = {
  day: string; weekday: string; date: string; label: string
  confirmed: number; awaiting: number
}

const visits = (n: number) => n === 0 ? 'No visits' : `${n} ${n === 1 ? 'visit' : 'visits'}`

/** The next seven days as a row of choices. Opens on the first day with a visit. */
export function WeekDays({days}: {days: WeekDay[]}) {
  const [day, setDay] = useState(() => (days.find(d => d.confirmed + d.awaiting) ?? days[0]).day)
  const chosen = days.find(d => d.day === day) ?? days[0]
  const empty = days.every(d => d.confirmed + d.awaiting === 0)

  return <div>
    <div className="week-days" role="group" aria-label="Choose a day">
      {days.map(d => {
        const total = d.confirmed + d.awaiting
        return <button type="button" key={d.day} className="week-day" data-busy={total > 0}
          aria-pressed={d.day === chosen.day} onClick={() => setDay(d.day)}
          aria-label={`${d.label}: ${total ? `${d.confirmed} confirmed, ${d.awaiting} awaiting your answer` : 'no visits'}`}>
          <span>{d.weekday}</span><span>{d.date}</span><strong>{visits(total)}</strong>
        </button>
      })}
    </div>
    <div className="week-detail">
      <p aria-live="polite">{empty ? 'No visits are booked in the next 7 days.' : <>
        <strong>{chosen.label}</strong>{': '}
        {chosen.confirmed + chosen.awaiting
          ? `${chosen.confirmed} confirmed${chosen.awaiting ? `, ${chosen.awaiting} awaiting your answer` : ''}`
          : 'no visits'}
      </>}</p>
      <Link className="care-text-link" href={`/practice/calendar?view=day&day=${chosen.day}`}>Open this day</Link>
    </div>
  </div>
}
