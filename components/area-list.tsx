'use client'

import type { AreaPin } from '@/lib/db/sql'

export type AreaChoice = {
  areas: AreaPin[]
  selected?: string
  /** The PIN code of the result row being pointed at. */
  highlighted?: string
  onSelect: (pinCode: string) => void
}

/** The same choice as the map, in words, for when the map cannot load. */
export default function AreaList({ areas, selected, onSelect }: AreaChoice) {
  return (
    <div className="area-list">
      <p>The map could not load. Choose an area instead.</p>
      <ul>
        {areas.map((area) => (
          <li key={area.pin_code}>
            <button type="button" aria-pressed={selected === area.pin_code} onClick={() => onSelect(area.pin_code)}>
              <span>{area.name}, {area.city}</span>
              <span>{area.doctor_count} {area.doctor_count === 1 ? 'doctor' : 'doctors'}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
