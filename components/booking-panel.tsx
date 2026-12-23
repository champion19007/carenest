'use client'

import Link, { useLinkStatus } from 'next/link'
import { useState } from 'react'
import { SlotPicker } from '@/components/slot-picker'
import { slotLabel, type SlotOption } from '@/lib/slot-format'

/** Pick a visit type and time on the profile; the booking page takes both. */
export function BookingPanel({
  slug,
  slots,
  today,
  now,
  offersVideo,
  offersHomeVisit,
  startDay,
}: {
  slug: string
  slots: SlotOption[]
  today: string
  now: number
  offersVideo: boolean
  offersHomeVisit: boolean
  startDay?: string
}) {
  const [visit, setVisit] = useState('clinic')
  const [slotId, setSlotId] = useState('')
  const chosen = slots.find((slot) => slot.slotId === slotId)
  const visits = [['clinic', 'Clinic'], ...(offersVideo ? [['video', 'Video']] : []), ...(offersHomeVisit ? [['home_visit', 'Home visit']] : [])]

  return (
    <>
      {visits.length > 1 && (
        <fieldset className="visit-types">
          <legend>Visit type</legend>
          <div>
            {visits.map(([id, label]) => (
              <button key={id} type="button" aria-pressed={visit === id} onClick={() => setVisit(id)}>{label}</button>
            ))}
          </div>
        </fieldset>
      )}
      <SlotPicker slots={slots} today={today} now={now} slotId={slotId} onChange={setSlotId} startDay={startDay} />
      {slots.length > 0 && (chosen ? (
        <Link prefetch={false} className="care-button mt-5 w-full" href={`/book/${slug}?${new URLSearchParams({ slot: slotId, ...(visit === 'clinic' ? {} : { visit }) })}`}>
          Book {slotLabel(chosen.startsAt)}<Opening />
        </Link>
      ) : <p className="book-prompt">Choose a time to continue</p>)}
    </>
  )
}

function Opening() {
  const { pending } = useLinkStatus()
  return pending ? <span className="time-opening" role="status" aria-label="Opening booking" /> : null
}
