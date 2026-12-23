'use client'

import { useActionState, useState } from 'react'
import { useFormStatus } from 'react-dom'
import { bookAppointment, type BookingState } from '@/app/actions/care'
import { SlotPicker } from '@/components/slot-picker'
import { slotLabel, type SlotOption } from '@/lib/slot-format'

export function BookingForm({
  slug,
  doctorName,
  offersVideo,
  needsPayment = true,
  offersHomeVisit=false,
  addresses=[],
  patientName,
  family,
  slots,
  today,
  now,
  initialSlotId = '',
  initialKind = 'clinic',
  requestKey,
  pets = [],
  subjectKind = 'human',
}: {
  slug: string
  doctorName: string
  offersVideo: boolean
  needsPayment?: boolean
  offersHomeVisit?:boolean
  addresses?:{id:string;label:string}[]
  patientName: string
  /** The current IST day, from the server. */
  today: string
  now: number
  initialSlotId?: string
  initialKind?: 'clinic' | 'video' | 'home_visit'
  requestKey: string
  pets?: { id: string; name: string; species: string }[]
  subjectKind?: 'human' | 'pet'
  /** Real, currently-free slots from the clinic's calendar. */
  slots: SlotOption[]
  /** The household. The account holder's own row is marked is_self. */
  family: { id: string; name: string; relation: string; is_self: boolean }[]
}) {
  const [state, action] = useActionState(bookAppointment, {} as BookingState)
  const [kind, setKind] = useState(initialKind)

  /* The slot id, not a time string. The server must be told which row to
     claim; a label like "Today, 6:30 PM" identifies nothing it can lock. */
  const [slotId, setSlotId] = useState(initialSlotId)

  const chosen = slots.find((slot) => slot.slotId === slotId)

  return (
    <form action={action} className="booking-form">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="requestKey" value={requestKey} />
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="slotId" value={slotId} />

      {subjectKind === 'pet' ? <label className="booking-step"><span>Which pet is this for?</span><select name="petId" required className="field mt-2"><option value="">Choose your pet</option>{pets.map(pet=><option key={pet.id} value={pet.id}>{pet.name} · {pet.species}</option>)}</select><a href="/account/pets" className="care-text-link">Add or manage pets</a></label> : family.length > 1 ? (
        <label className="booking-step">
          <span>Who is this appointment for?</span>
          <select
            name="patientFor"
            defaultValue={family.find((member) => member.is_self)?.id ?? ''}
            className="field mt-2"
          >
            {family.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
                {member.is_self ? ' (you)' : ` · ${member.relation}`}
              </option>
            ))}
          </select>
          {/* The clinic's calendar shows this name, not the account holder's,
              so a visit booked for a parent arrives under the parent's name. */}
          <small>
            The clinic sees this person&apos;s name and age on their calendar.
          </small>
        </label>
      ) : (
        <p className="booking-step">
          Booking as <strong>{patientName}</strong>
        </p>
      )}

      <fieldset className="booking-step">
        <legend>How would you like to be seen?</legend>
        <div className="visit-choices">
          <VisitChoice on={kind === 'clinic'} onChoose={() => setKind('clinic')} title="Clinic visit" note={`See ${doctorName} in person at the clinic.`} />
          <VisitChoice
            on={kind === 'video'}
            disabled={!offersVideo}
            onChoose={() => setKind('video')}
            title="Video consultation"
            note={offersVideo ? 'A scheduled video call. Good for follow-ups and repeat prescriptions.' : 'This doctor does not offer video consultations.'}
          />
          {offersHomeVisit && <VisitChoice on={kind === 'home_visit'} onChoose={() => setKind('home_visit')} title="Home visit" note="The clinic confirms the request and sends the doctor to you." />}
        </div>
        {kind === 'home_visit' && (
          <label className="mt-4 block">
            Private visit address
            <select name="addressId" required className="field mt-2"><option value="">Choose your address</option>{addresses.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}</select>
            <a href="/account/addresses" className="care-text-link">Add an address</a>
          </label>
        )}
      </fieldset>

      <fieldset className="booking-step">
        <legend>Choose a day and time</legend>
        <SlotPicker slots={slots} today={today} now={now} slotId={slotId} onChange={setSlotId} />
      </fieldset>

      {state.error && (
        <p role="alert" className="booking-error">
          {state.error}
        </p>
      )}

      <div className="booking-step">
        <label className="mb-4 flex min-h-11 items-start gap-3"><input type="checkbox" name="consent" required className="mt-1 size-5 shrink-0" /><span>I agree to share the necessary patient or pet details with this clinic for this appointment. <a className="underline" href="/policies/privacy">Privacy details</a></span></label>
        {kind==='video'&&<label className="mb-4 flex min-h-11 items-start gap-3"><input type="checkbox" name="videoConsent" required className="mt-1 size-5 shrink-0"/><span>I agree to use the clinic’s configured video service for this consultation. Mend does not record the call.</span></label>}
        <p aria-live="polite">
          {chosen ? (
            <>
              Booking <strong>{slotLabel(chosen.startsAt)}</strong>, {kind === 'video' ? 'video consultation' : kind === 'home_visit' ? 'home visit' : 'clinic visit'}
            </>
          ) : (
            'Choose a time to continue.'
          )}
        </p>
        <Submit disabled={!slotId} needsPayment={needsPayment} />
      </div>
    </form>
  )
}

function VisitChoice({ on, disabled, onChoose, title, note }: { on: boolean; disabled?: boolean; onChoose: () => void; title: string; note: string }) {
  return (
    <button type="button" className="visit-choice" aria-pressed={on} disabled={disabled} onClick={onChoose}>
      <strong>{title}</strong>
      <span>{note}</span>
    </button>
  )
}

function Submit({ disabled, needsPayment }: { disabled: boolean; needsPayment: boolean }) {
  const status = useFormStatus()
  return (
    <button
      type="submit"
      disabled={disabled || status.pending}
      className="care-button mt-4 w-full disabled:cursor-not-allowed"
    >
      {status.pending ? 'Saving your appointment…' : needsPayment ? 'Continue to payment' : 'Confirm appointment'}
    </button>
  )
}
