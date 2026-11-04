import Link from 'next/link'
import { CalendarDays, ClipboardList, HeartHandshake, PawPrint, UsersRound } from 'lucide-react'
import { requireUser } from '@/lib/auth'
import { patientAppointments } from '@/lib/domain/patient'
import { ownedPets } from '@/lib/domain/pets'
import { listFamily } from '@/lib/db/family'
import { PatientWorkspace } from '@/components/patient-workspace'
import { slotDay, slotTime } from '@/lib/slot-format'

export const dynamic = 'force-dynamic'

export default async function PatientDashboard() {
  const user = await requireUser('/dashboard/patient')
  const [appointments, pets, family] = await Promise.all([
    patientAppointments(user.id), ownedPets(user.id), listFamily(user.id),
  ])
  const next = appointments.upcoming[0]
  const awaitingPayment = next?.status === 'requested' && next.payment_required
  const household = [
    { href: '/account/profile', label: 'Family & profile', value: family.length, Icon: UsersRound },
    { href: '/account/pets', label: 'Pets', value: pets.length, Icon: PawPrint },
  ]

  return <PatientWorkspace title={`Welcome, ${user.name}`} description="Manage your visits and care for your household.">
    <section className="care-next-visit">
      <span className="care-service-icon"><CalendarDays size={22} aria-hidden="true" /></span>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-muted-foreground">{next ? 'Next appointment' : 'Your appointments'}</p>
        <h2 className="mt-1 text-xl">{next?.doctor_name ?? 'No upcoming visits'}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {next?.starts_at ? `${slotDay(next.starts_at)}, ${slotTime(next.starts_at)} IST` : 'Search for a doctor and compare visit options and fees.'}
        </p>
        {next && <p className="mt-1 text-sm font-medium">{awaitingPayment ? 'Awaiting payment' : next.status === 'requested' ? 'Awaiting clinic confirmation' : 'Confirmed'}</p>}
      </div>
      <Link href={awaitingPayment ? `/account/checkout/${encodeURIComponent(next.id)}` : next ? '/account' : '/search'} className="care-button">
        {awaitingPayment ? 'Continue to payment' : next ? 'View appointments' : 'Find a doctor'}
      </Link>
    </section>
    <section className="mt-8" aria-labelledby="household-heading">
      <h2 id="household-heading" className="text-xl">Your household</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {household.map(({ href, label, value, Icon }) => <Link key={href} href={href} className="care-panel flex items-center gap-3 p-4 hover:bg-soft">
          <span className="care-service-icon"><Icon size={19} aria-hidden="true" /></span>
          <span className="flex-1 font-medium">{label}</span>
          <span className="font-semibold text-primary">{value}</span>
        </Link>)}
      </div>
    </section>
    <section className="mt-8" aria-labelledby="care-records-heading">
      <h2 id="care-records-heading" className="text-xl">Records and requests</h2>
      <div className="mt-3 flex flex-wrap gap-x-6">
        <Link href="/account/records" className="care-text-link"><ClipboardList size={18} aria-hidden="true" />Notes and prescriptions</Link>
        <Link href="/account/home-care" className="care-text-link"><HeartHandshake size={18} aria-hidden="true" />Home care requests</Link>
        <Link href="/account/labs" className="care-text-link">Lab orders and results</Link>
        <Link href="/account/notifications" className="care-text-link">Appointment updates</Link>
        <Link href="/surgeries" className="care-text-link">Surgery enquiries</Link>
      </div>
    </section>
  </PatientWorkspace>
}
