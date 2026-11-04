import Link from 'next/link'
import { CalendarDays, Clock3, MapPin, Plus, Video } from 'lucide-react'
import { requireUser } from '@/lib/auth'
import { getDb, ensureSchema } from '@/lib/db/client'
import { patientAppointments, type AppointmentView } from '@/lib/domain/patient'
import { PatientWorkspace } from '@/components/patient-workspace'
import { AppointmentControls } from '@/components/appointment-controls'
import { LiveQueue } from '@/components/live-queue'
import { CheckIn } from '@/components/check-in'
import { slotDay, slotTime } from '@/lib/slot-format'
import { appointmentStatusLabel, visitModeLabel } from '@/lib/appointment-labels'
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
  await ensureSchema()
  const slots = doctorIds.length ? await getDb().query<{ doctor_id: string; slot_id: string; slot_start: string }>(
    `SELECT doctor_id, slot_id, slot_start FROM provider.appointment_slots
      WHERE doctor_id = ANY($1::text[]) AND slot_start > now()
        AND slot_start < now() + interval '14 days' AND status = 'AVAILABLE'
      ORDER BY slot_start`,
    [doctorIds],
  ) : []

  return <PatientWorkspace title="Your appointments" description="See upcoming visits, manage your bookings, and find past consultations.">
    {params.denied === 'practice' && <p role="status" className="mb-5 rounded-xl bg-soft p-4 text-sm">The clinic workspace requires a clinician account. You are signed in to your patient account.</p>}
    {hostedDemoVideoHostId() === user.id && <Link href="/account/demo-video" className="care-secondary mb-5">Open demo video host</Link>}
    {selected && <p role="status" className="mb-5 rounded-xl bg-soft p-4 text-sm">
      {selected.doctor_name} · {appointmentStatusLabel(selected.status, selected.payment_required)}
    </p>}
    <section aria-labelledby="upcoming-heading">
      <div className="care-section-heading">
        <h2 id="upcoming-heading" className="text-xl">Upcoming visits</h2>
        <Link href="/search" className="care-button"><Plus size={16} aria-hidden="true" />Find care</Link>
      </div>
      {data.upcoming.length ? <div className="grid gap-4 lg:grid-cols-2">
        {data.upcoming.map(booking => <article key={booking.id} className="care-panel p-5">
          <AppointmentDetails appointment={booking} />
          {booking.payment_required && booking.status === 'requested' && <Link href={`/account/checkout/${encodeURIComponent(booking.id)}`} className="care-button mt-4">Continue to payment</Link>}
          {booking.status === 'confirmed' && booking.kind === 'video' && <Link href={`/consult/${encodeURIComponent(booking.id)}`} target="_blank" rel="noopener noreferrer" className="care-button mt-4"><Video size={16} aria-hidden="true" />Join video consultation</Link>}
          {booking.status === 'confirmed' && <><CheckIn bookingId={booking.id} /><LiveQueue bookingId={booking.id} /></>}
          <AppointmentControls id={booking.id} revision={booking.revision}
            allowReschedule={!booking.started_at && (!booking.payment_required || booking.status === 'confirmed')}
            rescheduleHint={booking.started_at ? 'This visit has already started.' : 'To choose another time, cancel the unpaid hold and book again.'}
            slots={slots.filter(slot => slot.doctor_id === booking.doctor_id).map(slot => ({ slotId: slot.slot_id, startsAt: slot.slot_start }))} />
        </article>)}
      </div> : <div className="care-panel flex items-start gap-4 p-5">
        <span className="care-service-icon"><CalendarDays size={20} aria-hidden="true" /></span>
        <div>
          <h3>No upcoming visits</h3>
          <p className="mt-2 text-sm text-muted-foreground">When you choose an appointment, you can follow its status here.</p>
        </div>
      </div>}
    </section>
    <section className="mt-10" aria-labelledby="history-heading">
      <div className="care-section-heading">
        <h2 id="history-heading" className="text-xl">Appointment history</h2>
        <Link href="/account/history" className="care-text-link">Completed consultations</Link>
      </div>
      {past.length ? <div className="space-y-3">
        {past.map(booking => <article key={booking.id} className="care-panel p-5"><AppointmentDetails appointment={booking} /></article>)}
      </div> : <p className="text-sm text-muted-foreground">No past appointments on this page.</p>}
      {data.next && <Link className="care-secondary mt-5" href={`/account?cursor=${encodeURIComponent(data.next)}`}>Older appointments</Link>}
      {params.cursor && <Link className="care-text-link mt-3" href="/account">Back to latest appointments</Link>}
    </section>
  </PatientWorkspace>
}

function AppointmentDetails({ appointment }: { appointment: AppointmentView }) {
  return <>
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="text-lg"><Link className="hover:underline" href={`/doctor/${appointment.doctor_slug}`}>{appointment.doctor_name}</Link></h3>
        <p className="mt-1 text-sm text-muted-foreground">{appointment.speciality}</p>
      </div>
      <span className="rounded-md bg-soft px-2.5 py-1 text-xs font-semibold text-primary">{appointmentStatusLabel(appointment.status, appointment.payment_required)}</span>
    </div>
    <p className="mt-3 flex items-start gap-2 text-sm font-medium">
      <Clock3 size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
      {appointment.starts_at ? `${slotDay(appointment.starts_at)}, ${slotTime(appointment.starts_at)} IST` : 'The clinic will review the appointment time'}
    </p>
    {appointment.clinic && <p className="mt-2 flex items-start gap-2 text-sm text-muted-foreground">
      <MapPin size={16} className="mt-0.5 shrink-0" aria-hidden="true" />{appointment.clinic}
    </p>}
    <p className="mt-2 text-sm text-muted-foreground">{visitModeLabel(appointment.kind)} · For {appointment.subject_name}{appointment.pet_id ? ' (pet)' : ''} · ₹{appointment.fee}</p>
    {appointment.is_demo && <p className="mt-2 text-sm text-muted-foreground">Demo appointment · sandbox payment only</p>}
  </>
}
