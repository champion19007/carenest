'use client'

import type { ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { DayTile } from '@/lib/availability'

/** One tile per day. Blue means bookable; the words say so too. */
export function DayTiles({
  tiles,
  selected,
  onSelect,
  children,
}: {
  tiles: DayTile[]
  selected?: string
  onSelect: (day: string) => void
  /** An extra last tile, such as "More". */
  children?: ReactNode
}) {
  return (
    <div className="day-tiles" role="group" aria-label="Appointments by day">
      {tiles.map(({ day, weekday, date, open }) => {
        const text = (
          <>
            <span className="day-tile-day">{weekday}</span>
            <span>{date}</span>
            <span className="day-tile-open">
              {open ? 'Open' : 'No times'}
            </span>
          </>
        )
        return open ? (
          <button type="button" key={day} className="day-tile" aria-pressed={selected === day} onClick={() => onSelect(day)}>
            {text}
          </button>
        ) : (
          <div key={day} className="day-tile is-empty">{text}</div>
        )
      })}
      {children}
    </div>
  )
}

export function WindowArrows({ page, pages, onPage }: { page: number; pages: number; onPage: (page: number) => void }) {
  return (
    <span className="window-arrows">
      <button type="button" aria-label="Earlier dates" disabled={page === 0} onClick={() => onPage(page - 1)}>
        <ChevronLeft className="size-5" />
      </button>
      <button type="button" aria-label="Later dates" disabled={page >= pages - 1} onClick={() => onPage(page + 1)}>
        <ChevronRight className="size-5" />
      </button>
    </span>
  )
}
