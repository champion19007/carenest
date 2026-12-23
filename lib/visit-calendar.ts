/**
 * Month-grid arithmetic on plain YYYY-MM-DD keys.
 *
 * Keys are already IST calendar days (see istDateKey), so everything here is
 * done in UTC purely as arithmetic: no value is ever an instant, and the
 * server and the browser cannot disagree about which square a visit is in.
 */
const utc = (day: string) => new Date(`${day}T00:00:00Z`)
const key = (date: Date) => date.toISOString().slice(0, 10)

export function addDays(day: string, amount: number): string {
  const date = utc(day)
  date.setUTCDate(date.getUTCDate() + amount)
  return key(date)
}

/** 0 = Sunday, matching provider.schedule_rules. */
export function weekdayOf(day: string): number {
  return utc(day).getUTCDay()
}

export function shiftMonth(month: string, amount: number): string {
  const date = utc(`${month}-01`)
  date.setUTCMonth(date.getUTCMonth() + amount)
  return key(date).slice(0, 7)
}

/** Whole Monday-first weeks covering the month, including the days either side. */
export function monthGrid(month: string): string[] {
  const first = `${month}-01`
  const lead = (weekdayOf(first) + 6) % 7
  const length = utc(addDays(`${shiftMonth(month, 1)}-01`, -1)).getUTCDate()
  const cells = Math.ceil((lead + length) / 7) * 7
  return Array.from({ length: cells }, (_, i) => addDays(first, i - lead))
}

/** Only visits that hold, or held, a place in someone's day. */
export const onCalendar = (status: string) =>
  ['requested', 'confirmed', 'attended', 'no_show'].includes(status)
