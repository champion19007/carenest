import Link from 'next/link'
import { notFound } from 'next/navigation'
import '@/app/search.css'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { BookingForm } from '@/components/booking-form'
import { Initials } from '@/components/initials'
import { HORIZON_DAYS } from '@/lib/availability'
import { istDateKey } from '@/lib/slot-format'
import { ensureSelfMember, listFamily } from '@/lib/db/family'
import { findDoctorBySlug } from '@/lib/db/sql'
import { openSlots,ensureSlots } from '@/lib/db/slots'
import {localMode} from '@/lib/secrets'
import { ownedPets } from '@/lib/domain/pets'
import {ownAddresses} from '@/lib/domain/home-visits'
import { requireUser, newId } from '@/lib/auth'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Book your appointment · Mend', robots: { index: false } }

export default async function BookPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { slug } = await params
  const doctor = await findDoctorBySlug(slug)
  if (!doctor) notFound()
  if(doctor.catalogue_only)return <main className="care-container py-12"><h1>Demo checkout needs setup</h1><p>Cashfree sandbox booking has not been enabled on this deployment.</p><Link href={`/doctor/${doctor.slug}`}>Back to profile</Link></main>
  const needsPayment = doctor.fee > 0
  await ensureSlots(doctor.id)

  /* Booking is the point where an account becomes necessary. */
  const { slot: requested, visit } = await searchParams
  const requestedSlot = typeof requested === 'string' && requested.length <= 200 ? requested : ''
  const offersHomeVisit = doctor.home_visit && (!doctor.is_demo || localMode())
  /* A visit type from the link counts only if this doctor offers it. */
  const initialKind = visit === 'video' && doctor.video ? 'video' : visit === 'home_visit' && offersHomeVisit ? 'home_visit' : 'clinic'
  const back = new URLSearchParams({ ...(requestedSlot && { slot: requestedSlot }), ...(initialKind !== 'clinic' && { visit: initialKind }) })
  const returnPath = `/book/${encodeURIComponent(slug)}${back.size ? `?${back}` : ''}`
  const user = await requireUser(returnPath)
  await ensureSelfMember(user.id, user.name, newId('fam'))
  const family = await listFamily(user.id)

  /* Generate the clinic's next few days of slots if they are not there yet,
     then read back only the ones still free. Idempotent, so opening the page
     twice does not duplicate a calendar. */
  const slots = (await openSlots(doctor.id, HORIZON_DAYS)).map((slot) => ({
    slotId: slot.slot_id,
    startsAt: slot.slot_start,
  }))
  const initialSlotId = slots.some(slot => slot.slotId === requestedSlot) ? requestedSlot : ''

  return (
    <main className="min-h-screen bg-background">
      <SiteHeader />
      <div className="booking">
        <div className="booking-head">
          <Link href={`/doctor/${doctor.slug}`} className="care-text-link">Back to {doctor.name}</Link>
          <h1>Book your appointment</h1>
          <p>{needsPayment ? 'Choose a date and time, then complete your test payment to confirm the appointment.' : 'Choose a date and time to confirm your appointment. The consultation fee is waived.'}</p>
          {requestedSlot && !initialSlotId && <p role="status" className="booking-taken">The time you chose is no longer open. Pick another below.</p>}
        </div>

        <aside className="booking-doctor">
          <div className="result-who">
            <Initials name={doctor.name} />
            <div className="min-w-0">
              <h2>{doctor.name}</h2>
              <p>{doctor.speciality}</p>
              <p className="text-sm text-muted-foreground">{doctor.qualification}</p>
            </div>
          </div>
          {doctor.is_demo && <p className="text-sm">Demo appointment, with a Cashfree test payment only. No real doctor visit or medical care is arranged.</p>}
          <dl>
            <div><dt>Clinic</dt><dd>{[doctor.clinic, doctor.locality, doctor.city].filter(Boolean).join(', ')}</dd></div>
            <div><dt>Consultation fee</dt><dd>₹{doctor.fee.toLocaleString('en-IN')}</dd></div>
          </dl>
          <p className="text-sm text-muted-foreground">
            {needsPayment ? 'We hold your time for up to 10 minutes while you complete the Cashfree sandbox payment.' : 'Mend confirms your time when you submit the booking.'}
          </p>
        </aside>

        <BookingForm
          slug={doctor.slug}
          doctorName={doctor.name}
          needsPayment={needsPayment}
          offersVideo={doctor.video}
          offersHomeVisit={offersHomeVisit}
          addresses={doctor.home_visit ? await ownAddresses(user.id) : []}
          patientName={user.name || `+91 ${user.phone}`}
          family={family}
          slots={slots}
          today={istDateKey(new Date())}
          now={Date.now()}
          initialSlotId={initialSlotId}
          initialKind={initialKind}
          requestKey={newId('request')}
          subjectKind={doctor.kind === 'vet' ? 'pet' : 'human'}
          pets={doctor.kind === 'vet' ? await ownedPets(user.id) : []}
        />
      </div>
      <SiteFooter />
    </main>
  )
}
