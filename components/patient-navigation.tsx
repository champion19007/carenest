'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CalendarDays, ChevronDown, ClipboardList, HeartHandshake, PawPrint, UsersRound } from 'lucide-react'

const primary = [
  { href: '/account', label: 'Appointments', Icon: CalendarDays },
  { href: '/account/records', label: 'Medical records', Icon: ClipboardList },
  { href: '/account/profile', label: 'Family & profile', Icon: UsersRound },
  { href: '/account/pets', label: 'Pets', Icon: PawPrint },
  { href: '/account/home-care', label: 'Home care', Icon: HeartHandshake },
]

const groups = [
  { title: 'Visits & records', links: [
    ['/dashboard/patient', 'Overview'], ['/account/history', 'Completed consultations'],
    ['/account/labs', 'Lab orders'], ['/account/pharmacy', 'Medicine orders'],
    ['/account/claim', 'Claim a clinic visit'],
  ] },
  { title: 'Updates & billing', links: [
    ['/account/notifications', 'Updates'], ['/account/billing', 'Invoices'],
    ['/account/enquiries', 'Enquiries'],
  ] },
  { title: 'Account settings', links: [
    ['/account/addresses', 'Addresses'], ['/account/privacy', 'Privacy & consent'],
    ['/account/mobile', 'Mobile devices'], ['/account/integrations', 'Coverage & health ID'],
    ['/staff', 'Staff workspace'],
  ] },
]

export function PatientNavigation() {
  const pathname = usePathname()

  return <nav aria-label="Your care" className="patient-navigation">
    <div className="patient-navigation-primary">
      {primary.map(({ href, label, Icon }) => <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}>
        <Icon size={18} aria-hidden="true" />{label}
      </Link>)}
    </div>
    <details key={pathname}>
      <summary>More account tools <ChevronDown size={16} aria-hidden="true" /></summary>
      <div className="patient-navigation-groups">
        {groups.map(group => <div key={group.title}>
          <p>{group.title}</p>
          {group.links.map(([href, label]) => <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}>{label}</Link>)}
        </div>)}
      </div>
    </details>
  </nav>
}
