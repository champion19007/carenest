import Link from 'next/link'
import { requireUser } from '@/lib/auth'
import '@/app/search.css'
import { ensureSlots, openSlots } from '@/lib/db/slots'
import { HORIZON_DAYS } from '@/lib/availability'
import { patientAppointments, type AppointmentView } from '@/lib/domain/patient'
import { PatientWorkspace } from '@/components/patient-workspace'
import { AppointmentControls } from '@/components/appointment-controls'
import { LiveQueue } from '@/components/live-queue'
import { CheckIn } from '@/components/check-in'
import { istDateKey, slotDay, slotTime } from '@/lib/slot-format'
import { appointmentStatusLabel, callIsOpen, checkInIsOpen, visitModeLabel } from '@/lib/appointment-labels'
import { hostedDemoVideoHostId } from '@/lib/demo-booking'

export const dynamic = 'force-dynamic'

export default async function AccountPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const [user, params] = await Promise.all([requireUser('/account'), searchParams])
  const data = await patientAppointments(user.id, typeof params.cursor === 'string' ? params.cursor : undefined)
  const selected = typeof params.requested === 'string'
    ? [...data.upcoming, ...data.history].find(booking => booking.id === params.requested)
    : undefined
  const upcomingIds = new Set(data.upcoming.map(booking => booking.id))
  const past = data.history.filter(booking => !upcomingIds.has(booking.id))
  const doctorIds = [...new Set(data.upcoming.filter(booking => !booking.started_at &&
    (!booking.payment_required || booking.status === 'confirmed')).map(booking => booking.doctor_id))]
  const slots = (await Promise.all(doctorIds.map(async id => { await ensureSlots(id); return openSlots(id, HORIZON_DAYS) }))).flat()

  return <PatientWorkspace title="Your appointments" description="See upcoming visits, manage your bookings, and find past consultations.">
    {params.denied === 'practice' && <p role="status" className="mb-5 rounded-xl bg-soft p-4 text-sm">The clinic workspace requires a clinician account. You are signed in to your patient account.</p>}
    {hostedDemoVideoHostId() === user.id && <Link href="/account/demo-video" className="care-secondary mb-5">Open demo video host</Link>}
    {selected && <p role="status" className="mb-5 rounded-xl bg-soft p-4 text-sm">
      {selected.doctor_name} · {appointmentStatusLabel(selected.status, selected.payment_required)}
    </p>}
    <section aria-labelledby="upcoming-heading">
      <div className="care-section-heading">
        <h2 id="upcoming-heading" className="text-xl">Upcoming visits</h2>
        <Link href="/search" className="care-button">Find a doctor</Link>
      </div>
      {data.upcoming.length ? <div>
        {data.upcoming.map(booking => <article key={booking.id} className="vc-visit">
          <AppointmentDetails appointment={booking} />
          {booking.payment_required && booking.status === 'requested' && <Link href={`/account/checkout/${encodeURIComponent(booking.id)}`} className="care-button mt-4">Continue to payment</Link>}
          {booking.status === 'confirmed' && booking.kind === 'video' && <Link href={`/consult/${encodeURIComponent(booking.id)}`} target="_blank" rel="noopener noreferrer" className={`${callIsOpen(booking) ? 'care-button' : 'care-secondary'} mt-4`}>{callIsOpen(booking) ? 'Join video call' : 'Open call page'}</Link>}
          {booking.status === 'confirmed' && <>{checkInIsOpen(booking) ? <CheckIn bookingId={booking.id} /> : <p className="mt-4">Check-in opens one hour before your visit.</p>}<LiveQueue bookingId={booking.id} /></>}
          <AppointmentControls id={booking.id} revision={booking.revision}
            allowReschedule={!booking.started_at && (!booking.payment_required || booking.status === 'confirmed')}
            rescheduleHint={booking.started_at ? 'This visit has already started.' : 'To choose another time, cancel the unpaid hold and book again.'}
            today={istDateKey(new Date())} now={Date.now()}
            slots={slots.filter(slot => slot.doctor_id === booking.doctor_id).map(slot => ({ slotId: slot.slot_id, startsAt: slot.slot_start }))} />
        </article>)}
      </div> : <div className="vc-empty">
        <h3>No upcoming visits</h3>
        <p className="mt-1 text-muted-foreground">When you book an appointment, you can follow its status here.</p>
      </div>}
    </section>
    <section className="mt-10" aria-labelledby="history-heading">
      <div className="care-section-heading">
        <h2 id="history-heading" className="text-xl">Appointment history</h2>
        <Link href="/account/history" className="care-text-link">Completed consultations</Link>
      </div>
      {past.length ? <div>
        {past.map(booking => <article key={booking.id} className="vc-visit"><AppointmentDetails appointment={booking} /></article>)}
      </div> : <p className="text-sm text-muted-foreground">No past appointments on this page.</p>}
      {data.next && <Link className="care-secondary mt-5" href={`/account?cursor=${encodeURIComponent(data.next)}`}>Older appointments</Link>}
      {params.cursor && <Link className="care-text-link mt-3" href="/account">Back to latest appointments</Link>}
    </section>
  </PatientWorkspace>
}

function AppointmentDetails({ appointment }: { appointment: AppointmentView }) {
  return <>
    <p className="vc-when">
      {appointment.starts_at ? `${slotDay(appointment.starts_at)}, ${slotTime(appointment.starts_at)}` : 'The clinic will confirm the time'}
      <span>{appointmentStatusLabel(appointment.status, appointment.payment_required)}</span>
    </p>
    <h3><Link className="inline-flex min-h-11 items-center underline" href={`/doctor/${appointment.doctor_slug}`}>{appointment.doctor_name}</Link></h3>
    <p>{appointment.speciality} · {visitModeLabel(appointment.kind)} for {appointment.subject_name}{appointment.pet_id ? ' (pet)' : ''} · ₹{appointment.fee}</p>
    {appointment.clinic && <p>{appointment.clinic}</p>}
    {appointment.is_demo && <p>Demo appointment · sandbox payment only</p>}
  </>
}
