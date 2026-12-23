/**
 * Turning open-slot counts into the row of day tiles.
 *
 * Days are IST calendar keys (YYYY-MM-DD) throughout, so nothing here depends
 * on the timezone of the server or the phone.
 */
import { addDays } from './visit-calendar'

/** One row of day tiles. */
export const WINDOW_DAYS = 7
/** The furthest ahead any calendar can be published; see materializeSlots. */
export const HORIZON_DAYS = 14

export type DayCounts = Record<string, number>
export type DayTile = { day: string; weekday: string; date: string; open: number }

const part = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', ...options }).format(new Date(`${day}T00:00:00Z`))

export const weekdayName = (day: string) => part(day, { weekday: 'short' })
export const dayDate = (day: string) => part(day, { day: 'numeric', month: 'short' })

/** "Today, 23 Dec" for today, otherwise "Tue, 29 Dec". */
export function dayLabel(day: string, today: string): string {
  return `${day === today ? 'Today' : weekdayName(day)}, ${dayDate(day)}`
}

export function dayTiles(counts: DayCounts, today: string, page = 0): DayTile[] {
  const start = addDays(today, page * WINDOW_DAYS)
  return Array.from({ length: WINDOW_DAYS }, (_, i) => {
    const day = addDays(start, i)
    return { day, weekday: weekdayName(day), date: dayDate(day), open: counts[day] ?? 0 }
  })
}

/** How many windows hold something to book. Never fewer than one. */
export function windowCount(all: DayCounts[], today: string): number {
  const second = addDays(today, WINDOW_DAYS)
  return all.some((counts) => Object.keys(counts).some((day) => day >= second && counts[day] > 0)) ? 2 : 1
}

/** A `?date=` value is honoured only if it is a day we could show. */
export function validDay(value: unknown, today: string): string | undefined {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && value >= today && value < addDays(today, HORIZON_DAYS)
    ? value
    : undefined
}
