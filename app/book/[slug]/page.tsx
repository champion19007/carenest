import Link from 'next/link'
import { notFound } from 'next/navigation'
import { IndianRupee, MapPin, ShieldCheck } from 'lucide-react'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { BookingForm } from '@/components/booking-form'
import { ensureSelfMember, listFamily } from '@/lib/db/family'
import { findDoctorBySlug } from '@/lib/db/sql'
import { openSlots,ensureSlots } from '@/lib/db/slots'
import {localMode} from '@/lib/secrets'
import { ownedPets } from '@/lib/domain/pets'
import {ownAddresses} from '@/lib/domain/home-visits'
import { requireUser, newId } from '@/lib/auth'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Book your appointment · CareNest', robots: { index: false } }

export default async function BookPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { slug } = await params
  const doctor = await findDoctorBySlug(slug)
  if (!doctor) notFound()
  if(doctor.catalogue_only)return <main className="care-container py-12"><h1>Demo checkout needs setup</h1><p>Cashfree sandbox booking has not been enabled on this deployment.</p><Link href={`/doctor/${doctor.slug}`}>Back to profile</Link></main>
  const needsPayment = doctor.fee > 0
  await ensureSlots(doctor.id)

  /* Booking is the point where an account becomes necessary. */
  const requested = (await searchParams).slot
  const requestedSlot = typeof requested === 'string' && requested.length <= 200 ? requested : ''
  const returnPath = `/book/${encodeURIComponent(slug)}${requestedSlot ? `?slot=${encodeURIComponent(requestedSlot)}` : ''}`
  const user = await requireUser(returnPath)
  await ensureSelfMember(user.id, user.name, newId('fam'))
  const family = await listFamily(user.id)

  /* Generate the clinic's next few days of slots if they are not there yet,
     then read back only the ones still free. Idempotent, so opening the page
     twice does not duplicate a calendar. */
  const slots = (await openSlots(doctor.id)).map((slot) => ({
    slotId: slot.slot_id,
    startsAt: slot.slot_start,
  }))
  const initialSlotId = slots.some(slot => slot.slotId === requestedSlot) ? requestedSlot : ''

  return (
    <main className="min-h-screen bg-surface">
      <SiteHeader />

      <div className="mx-auto max-w-[900px] px-5 py-10 lg:px-8">
        <Link href={`/doctor/${doctor.slug}`} className="text-sm font-semibold text-primary hover:underline">
          ← Back to {doctor.name}
        </Link>

        <h1 className="mt-5 text-3xl sm:text-4xl">Book your appointment</h1>
        <p className="mt-3 max-w-2xl leading-8 text-muted-foreground">
          {needsPayment ? 'Choose a date and time, then complete your test payment to confirm the appointment.' : 'Choose a date and time to confirm your appointment. The consultation fee is waived.'}
        </p>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_18rem]">
          <BookingForm
            slug={doctor.slug}
            doctorName={doctor.name}
            needsPayment={needsPayment}
            offersVideo={doctor.video}
            offersHomeVisit={doctor.home_visit&&(!doctor.is_demo||localMode())}
            addresses={doctor.home_visit?await ownAddresses(user.id):[]}
            patientName={user.name || `+91 ${user.phone}`}
            family={family}
            slots={slots}
            initialSlotId={initialSlotId}
            requestKey={newId('request')}
            subjectKind={doctor.kind === 'vet' ? 'pet' : 'human'}
            pets={doctor.kind === 'vet' ? await ownedPets(user.id) : []}
          />

          <aside className="h-fit rounded-xl border border-border bg-card p-6">
            <h2 className="text-xl">{doctor.name}</h2>
            {doctor.is_demo&&<p className="mt-2 text-sm font-semibold text-primary">Demo appointment · Cashfree test payment only. No real doctor visit or medical care is arranged.</p>}
            <p className="mt-1 text-muted-foreground">{doctor.speciality}</p>
            <p className="mt-1 text-sm text-muted-foreground">{doctor.qualification}</p>

            <p className="mt-5 flex items-start gap-2 text-sm">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>
                {doctor.clinic}
                <br />
                {doctor.locality}, {doctor.city}
              </span>
            </p>

            <p className="mt-5 inline-flex items-center gap-2 border-t border-border pt-5 text-lg font-bold">
              <IndianRupee className="size-5" />
              {doctor.fee}
              <span className="text-sm font-normal text-muted-foreground">consultation fee</span>
            </p>

            <p className="mt-4 flex items-start gap-2 text-sm leading-6 text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" />
              {needsPayment ? 'We hold your time for up to 10 minutes while you complete the Cashfree sandbox payment.' : 'CareNest confirms your time when you submit the booking.'}
            </p>
          </aside>
        </div>
      </div>

      <SiteFooter />
    </main>
  )
}
