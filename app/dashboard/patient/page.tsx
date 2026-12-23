import Link from 'next/link'
import { requireUser } from '@/lib/auth'
import { patientAppointments, type AppointmentView } from '@/lib/domain/patient'
import { patientRecords } from '@/lib/domain/clinical'
import { ownedPets } from '@/lib/domain/pets'
import { listFamily } from '@/lib/db/family'
import { PatientWorkspace } from '@/components/patient-workspace'
import { VisitCalendar, type VisitItem } from '@/components/visit-calendar'
import { VitalsCards } from '@/components/vitals-cards'
import { callIsOpen, appointmentStatusLabel, visitModeLabel } from '@/lib/appointment-labels'
import { istDateKey, slotDay, slotTime } from '@/lib/slot-format'
import { latestVitals } from '@/lib/vitals'

export const dynamic = 'force-dynamic'

const payHref = (id: string) => `/account/checkout/${encodeURIComponent(id)}`
const callHref = (id: string) => `/consult/${encodeURIComponent(id)}`
const unpaid = (visit: AppointmentView) => visit.status === 'requested' && visit.payment_required

/** The one thing to do about a visit. Everything else about it is on the appointments page. */
function nextStep(visit: AppointmentView, now: number): NonNullable<VisitItem['actions']>[number] {
  if (unpaid(visit)) return { href: payHref(visit.id), label: 'Continue to payment', primary: true }
  if (visit.status === 'confirmed' && visit.kind === 'video') {
    const open = callIsOpen(visit, now)
    return { href: callHref(visit.id), label: open ? 'Join video call' : 'Open call page', primary: open, newTab: true }
  }
  if (visit.status === 'attended') return { href: '/account/records', label: 'See records' }
  return { href: '/account', label: 'Manage visit' }
}

export default async function PatientDashboard() {
  const user = await requireUser('/dashboard/patient')
  const [appointments, pets, family, records] = await Promise.all([
    patientAppointments(user.id), ownedPets(user.id), listFamily(user.id), patientRecords(user.id),
  ])
  const next = appointments.upcoming[0]
  const now = new Date()
  const step = next && nextStep(next, +now)
  const today = istDateKey(now)
  const vitals = latestVitals(records)

  /* An upcoming visit is also in the first page of history. */
  const visits = [...new Map([...appointments.history, ...appointments.upcoming].map(visit => [visit.id, visit])).values()]
  const items: VisitItem[] = visits.flatMap(visit => visit.starts_at ? [{
    id: visit.id, at: new Date(visit.starts_at).toISOString(), name: visit.doctor_name,
    detail: `${visit.speciality} · ${visitModeLabel(visit.kind)} for ${visit.subject_name}`,
    place: visit.kind === 'clinic' ? visit.clinic : undefined, kind: visit.kind, status: visit.status,
    statusLabel: appointmentStatusLabel(visit.status, visit.payment_required), actions: [nextStep(visit, +now)],
  }] : [])

  const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
  const links = [
    { href: '/account', label: 'Appointments', note: count(appointments.upcoming.length, 'upcoming', 'upcoming') },
    { href: '/account/records', label: 'Notes and prescriptions', note: count(records.length, 'record', 'records') },
    { href: '/account/profile', label: 'People you book for', note: String(family.length) },
    { href: '/account/pets', label: 'Pets', note: pets.length ? String(pets.length) : 'Add a pet' },
    { href: '/account/labs', label: 'Lab orders and results' },
    { href: '/account/pharmacy', label: 'Medicine orders' },
    { href: '/account/home-care', label: 'Home care requests' },
    { href: '/account/notifications', label: 'Appointment updates' },
    { href: '/surgeries', label: 'Surgery enquiries' },
  ]

  return <PatientWorkspace title={`Welcome, ${user.name?.trim().split(/\s+/)[0] || 'there'}`}>
    <section className="pd-next" aria-labelledby="next-heading">
      <div>
        <p>{next ? 'Your next visit' : 'You have no visits booked'}</p>
        <h2 id="next-heading">{next ? (next.starts_at ? `${slotDay(next.starts_at)}, ${slotTime(next.starts_at)}` : 'Time to be confirmed') : 'Book a doctor'}</h2>
        <p>{next
          ? `${next.doctor_name}, ${next.speciality}. ${visitModeLabel(next.kind)}. ${appointmentStatusLabel(next.status, next.payment_required)}.`
          : 'See fees and free times before you book.'}</p>
      </div>
      <div className="vc-actions">
        {step && step.href !== '/account' && <Link href="/account" className="care-secondary">Manage visit</Link>}
        {step
          ? <Link href={step.href} className={step.primary ? 'care-button' : 'care-secondary'} {...(step.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{step.label}</Link>
          : <Link href="/search" className="care-button">Find a doctor</Link>}
      </div>
    </section>

    <div className="pd-section">
      <VisitCalendar visits={items} today={today} listTitle="Next visits"
        empty="You have no visits coming up." emptyAction={next ? { href: '/search', label: 'Find a doctor' } : undefined} />
    </div>

    {vitals.length > 0 && <section className="pd-section" aria-labelledby="vitals-heading">
      <h2 id="vitals-heading">Your last readings</h2>
      <VitalsCards people={vitals} />
    </section>}

    <section className="pd-section" aria-labelledby="links-heading">
      <h2 id="links-heading">Records and requests</h2>
      <div className="pd-links">
        {links.map(({ href, label, note }) => <Link key={href} href={href}>{label}{note && <span>{note}</span>}</Link>)}
      </div>
    </section>
  </PatientWorkspace>
}
