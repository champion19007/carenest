import Link from 'next/link'
import type { AreaSuggestion, Locality } from '@/lib/db/sql'

export type NearbyArea = Pick<AreaSuggestion, 'pin_code' | 'name' | 'city' | 'doctor_count' | 'distance_km'>

/**
 * Shown when an area has no matching doctors: the nearest areas that do, each
 * with its own count, so a choice never leads to a second empty page.
 */
export function NearbySuggestions({
  area,
  rawInput,
  suggestions,
  preservedQuery,
}: {
  area?: Locality
  rawInput: string
  suggestions: NearbyArea[]
  /** Existing filters, carried across so choosing an area doesn't reset them. */
  preservedQuery: string
}) {
  return (
    <section className="results-empty">
      <h2>{area ? `No doctors in ${area.name} match this search` : `We could not find the area “${rawInput}”`}</h2>
      <p>
        {area ? '' : 'Check the spelling or enter a 6-digit PIN code. '}
        {suggestions.length > 0
          ? area ? 'These nearby areas have doctors who match.' : 'These areas have doctors who match.'
          : 'No other area has a match either. Try fewer filters.'}
      </p>
      {suggestions.length > 0 && (
        <ul>
          {suggestions.map((item) => (
            <li key={item.pin_code}>
              <Link href={`/search?area=${encodeURIComponent(item.pin_code)}${preservedQuery}`}>
                <span>{item.name}, {item.city}</span>
                <span>{[formatKm(item.distance_km), `${item.doctor_count} ${item.doctor_count === 1 ? 'doctor' : 'doctors'}`].filter(Boolean).join(' · ')}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {area && suggestions.some((item) => item.distance_km != null) && <p>Distances are straight lines between area centres, not travel distance.</p>}
      <Link href="/search" className="care-secondary">See all doctors</Link>
    </section>
  )
}

/**
 * Postgres hands NUMERIC back as a string, hence the Number(). Rounded to whole
 * kilometres because a centre-to-centre figure is not accurate enough for more.
 */
function formatKm(value?: number | string | null): string {
  const km = Number(value)
  if (value == null || !Number.isFinite(km)) return ''
  return km < 1 ? 'under 1 km' : `about ${Math.round(km)} km`
}
