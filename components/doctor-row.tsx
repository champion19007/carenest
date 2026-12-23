'use client'

import Link, { useLinkStatus } from 'next/link'
import { useRef, useState } from 'react'
import { IndianRupee, Languages, MapPin, Star, Video } from 'lucide-react'
import { DayTiles } from '@/components/day-tiles'
import { Initials } from '@/components/initials'
import { dayLabel, dayTiles, type DayCounts } from '@/lib/availability'
import { slotTime, type SlotOption } from '@/lib/slot-format'
import type { DoctorRow } from '@/lib/db/sql'

/** Only what a result row prints; the rest of the record stays on the server. */
export type ResultDoctor = Pick<
  DoctorRow,
  'id' | 'slug' | 'name' | 'speciality' | 'experience' | 'clinic' | 'pin_code' | 'locality' | 'city' | 'fee' |
  'rating' | 'reviews_count' | 'video' | 'cashless' | 'home_visit' | 'languages' | 'is_demo' | 'catalogue_only'
> & { days: DayCounts }

type Times = { day: string; slots?: SlotOption[]; failed?: boolean }

export function DoctorResultRow({
  doctor,
  today,
  page,
  visit,
  onPoint,
}: {
  doctor: ResultDoctor
  today: string
  page: number
  /** The visit type being filtered for, carried into the booking. */
  visit?: 'video' | 'home_visit'
  onPoint: (pinCode?: string) => void
}) {
  const profile = `/doctor/${doctor.slug}`
  const [times, setTimes] = useState<Times>()
  const wanted = useRef('')
  const tiles = dayTiles(doctor.days, today, page)
  const shown = tiles.some((tile) => tile.day === times?.day) ? times : undefined

  async function open(day: string) {
    if (shown?.day === day && !shown.failed) return setTimes(undefined)
    wanted.current = day
    setTimes({ day })
    try {
      const response = await fetch(`/search/times?${new URLSearchParams({ doctor: doctor.slug, day })}`)
      if (!response.ok) throw new Error()
      const { slots } = (await response.json()) as { slots: SlotOption[] }
      if (wanted.current === day) setTimes((now) => (now?.day === day ? { day, slots } : now))
    } catch {
      if (wanted.current === day) setTimes((now) => (now?.day === day ? { day, failed: true } : now))
    }
  }

  const place = [doctor.clinic, doctor.locality, doctor.city].filter(Boolean).join(', ')
  const visits = ['Clinic visit', doctor.video && 'Video consultation', doctor.home_visit && 'Home visit'].filter(Boolean).join(' · ')

  return (
    <li
      className="result"
      onPointerEnter={() => onPoint(doctor.pin_code)}
      onPointerLeave={() => onPoint(undefined)}
      onFocus={() => onPoint(doctor.pin_code)}
      onBlur={() => onPoint(undefined)}
    >
      <div className="result-grid">
        <div className="min-w-0">
          <div className="result-who">
            <Initials name={doctor.name} className="result-initials" />
            <div className="min-w-0">
              <h2><Link href={profile}>{doctor.name}</Link></h2>
              <p>{doctor.speciality}</p>
              {doctor.is_demo && <span className="tag">Sample profile</span>}
            </div>
          </div>
          <ul className="result-facts">
            {doctor.reviews_count > 0 && (
              <li><Star className="is-star" aria-hidden="true" /><span>{doctor.rating.toFixed(1)} · {doctor.reviews_count} {doctor.reviews_count === 1 ? 'review' : 'reviews'}</span></li>
            )}
            {place && <li><MapPin aria-hidden="true" /><span>{place}</span></li>}
            <li><IndianRupee aria-hidden="true" /><span>₹{doctor.fee.toLocaleString('en-IN')} consultation fee</span></li>
            {doctor.languages && <li><Languages aria-hidden="true" /><span>{doctor.languages.split(',').map((item) => item.trim()).join(', ')}</span></li>}
            <li><Video aria-hidden="true" /><span>{visits}</span></li>
          </ul>
          <p className="result-more">
            {doctor.experience} years’ experience{doctor.cashless && ' · Cashless insurance accepted'}{doctor.reviews_count === 0 && ' · No reviews yet'}
          </p>
        </div>

        {doctor.catalogue_only ? (
          <p className="result-unbookable">This sample profile cannot be booked. <Link href={profile}>View profile</Link></p>
        ) : (
          <div className="min-w-0">
            <DayTiles tiles={tiles} selected={shown?.day} onSelect={open}>
              <Link href={`${profile}#book`} className="day-tile is-more" aria-label={`More about ${doctor.name}`}>More</Link>
            </DayTiles>
            {shown && (
              <div className="result-times">
                <p className="slot-heading" role="status">
                  {shown.failed ? 'These times could not load. Select the day to try again.'
                    : shown.slots && !shown.slots.length ? 'These times have just been taken. Choose another day.'
                      : `${dayLabel(shown.day, today)}, India time`}
                </p>
                {!shown.failed && (
                  <div className="time-list">
                    {shown.slots
                      ? shown.slots.map((slot) => (
                          <Link key={slot.slotId} className="time" prefetch={false}
                            href={`/book/${doctor.slug}?${new URLSearchParams({ slot: slot.slotId, ...(visit ? { visit } : {}) })}`}>
                            {slotTime(slot.startsAt)}<Opening />
                          </Link>
                        ))
                      : Array.from({ length: doctor.days[shown.day] ?? 0 }, (_, i) => <span key={i} className="time is-loading" aria-hidden="true" />)}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </li>
  )
}

/** Marks the pressed time until the booking page arrives. */
function Opening() {
  const { pending } = useLinkStatus()
  return pending ? <span className="time-opening" role="status" aria-label="Opening booking" /> : null
}
