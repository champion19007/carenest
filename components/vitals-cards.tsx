'use client'

import { useState } from 'react'
import type { PersonVitals } from '@/lib/vitals'
import { slotDay } from '@/lib/slot-format'

/** The last readings a doctor signed, one person at a time. */
export function VitalsCards({ people }: { people: PersonVitals[] }) {
  const [id, setId] = useState(people[0].id)
  const person = people.find(candidate => candidate.id === id) ?? people[0]
  return <>
    {people.length > 1 && <div className="vc-filters" role="group" aria-label="Whose readings">
      {people.map(({ id: value, who }) => <button type="button" key={value} aria-pressed={value === person.id} onClick={() => setId(value)}>{who}</button>)}
    </div>}
    <dl className="pd-vitals">
      {person.readings.map(({ key, label, value, unit }) => <div key={key}>
        <dt>{label}</dt>
        <dd>{value}{unit && <small> {unit}</small>}</dd>
      </div>)}
    </dl>
    <p className="mt-3 text-sm text-muted-foreground">Measured by a doctor for {person.who}, {slotDay(person.at)}. Ask your doctor what these mean for you.</p>
  </>
}
