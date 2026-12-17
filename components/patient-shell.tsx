'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import {
  CalendarDays, ChevronDown, ClipboardList, CreditCard, FlaskConical, Gauge,
  HeartHandshake, Home, LogOut, Menu, Monitor, PawPrint, Pill, ShieldCheck, Smartphone,
  Stethoscope, UsersRound,
} from 'lucide-react'
import { signOut } from '@/app/actions/auth'
import { Logo } from './logo'
import { Dialog } from './workspace/forms'

type NavLink = { href: string; label: string; Icon: typeof CalendarDays }

/**
 * Every destination the patient portal owns, in one place so the rail groups
 * below reference them rather than restating hrefs.
 */
const link = {
  overview: { href: '/dashboard/patient', label: 'Overview', Icon: Gauge },
  appointments: { href: '/account', label: 'Appointments', Icon: CalendarDays },
  records: { href: '/account/records', label: 'Medical records', Icon: ClipboardList },
  profile: { href: '/account/profile', label: 'Family & profile', Icon: UsersRound },
  pets: { href: '/account/pets', label: 'Pets', Icon: PawPrint },
  homeCare: { href: '/account/home-care', label: 'Home care', Icon: HeartHandshake },
  history: { href: '/account/history', label: 'Past consultations', Icon: Stethoscope },
  labs: { href: '/account/labs', label: 'Lab orders', Icon: FlaskConical },
  pharmacy: { href: '/account/pharmacy', label: 'Medicine orders', Icon: Pill },
  claim: { href: '/account/claim', label: 'Claim a clinic visit', Icon: ClipboardList },
  notifications: { href: '/account/notifications', label: 'Updates', Icon: ChevronDown },
  billing: { href: '/account/billing', label: 'Invoices', Icon: CreditCard },
  enquiries: { href: '/account/enquiries', label: 'Enquiries', Icon: ChevronDown },
  addresses: { href: '/account/addresses', label: 'Addresses', Icon: Home },
  privacy: { href: '/account/privacy', label: 'Privacy & consent', Icon: ShieldCheck },
  mobile: { href: '/account/mobile', label: 'Mobile devices', Icon: Smartphone },
  integrations: { href: '/account/integrations', label: 'Coverage & health ID', Icon: ShieldCheck },
  appearance: { href: '/account/appearance', label: 'Appearance', Icon: Monitor },
} satisfies Record<string, NavLink>

/**
 * The always-visible top group of the rail. Everything not listed here is
 * still reachable from the collapsible groups below, so this is purely a
 * question of what a patient should reach without a single extra click.
 */
const daily: NavLink[] = [link.appointments, link.records, link.billing, link.homeCare]

const isDaily = (candidate: NavLink) => daily.some(chosen => chosen.href === candidate.href)

/* Groups are filtered against `daily` so promoting a destination moves it
   rather than duplicating it: billing is both a money destination and an
   "Updates & billing" item, and would otherwise render in two places. */
const groups: { label: string; links: NavLink[] }[] = [
  { label: 'Visits & records', links: [link.overview, link.history, link.labs, link.pharmacy, link.claim] },
  { label: 'Updates & billing', links: [link.notifications, link.billing, link.enquiries] },
  { label: 'Account settings', links: [link.addresses, link.appearance, link.privacy, link.mobile, link.integrations] },
].map(group => ({ ...group, links: group.links.filter(l => !isDaily(l)) }))
  .filter(group => group.links.length > 0)

/** Rail destinations that are not in `daily`, so nothing becomes unreachable. */
const spillover = [link.appointments, link.records, link.profile, link.pets, link.homeCare]
  .filter(candidate => !isDaily(candidate))

export function PatientShell({ title, description, children }: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const isActive = (href: string) =>
    href === '/account' ? pathname === href : pathname === href || pathname.startsWith(href + '/')

  const renderLink = ({ href, label, Icon }: NavLink) =>
    <Link key={href} href={href} onClick={() => setOpen(false)}
      aria-current={isActive(href) ? 'page' : undefined}>
      <Icon size={18} aria-hidden="true" /><span>{label}</span>
    </Link>

  const navigation = <nav className="workspace-nav" aria-label="Your care">
    {daily.length > 0 && <>
      <p>Your care</p>
      {daily.map(renderLink)}
    </>}
    {spillover.length > 0 && <>
      {daily.length === 0 && <p>Your care</p>}
      {spillover.map(renderLink)}
    </>}
    {groups.map(group => <details key={group.label} open={group.links.some(l => isActive(l.href))}>
      <summary>{group.label}<ChevronDown size={16} aria-hidden="true" /></summary>
      {group.links.map(renderLink)}
    </details>)}
    <Link href="/" className="practice-patient-site">Back to Mend</Link>
  </nav>

  return <div className="workspace-surface">
    <a href="#patient-main" className="workspace-skip">Skip to your care</a>
    <Dialog title="Your care" open={open} onClose={() => setOpen(false)}>
      {open && navigation}
    </Dialog>
    <aside className="workspace-rail" aria-label="Patient portal navigation">
      <div className="workspace-brand"><Logo /><span>Your care</span></div>
      {navigation}
    </aside>
    <div className="workspace-body">
      <header className="workspace-topbar">
        <button type="button" className="workspace-mobile-menu workspace-icon-button"
          aria-label="Open your care navigation" aria-haspopup="dialog" aria-expanded={open}
          onClick={() => setOpen(true)}>
          <Menu size={20} aria-hidden="true" />
        </button>
        <div className="workspace-clinic-label">
          <strong>{title}</strong><span>Your care · IST</span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <form action={signOut}>
            <button type="submit" className="workspace-account" aria-label="Log out">
              <span>Log out</span><LogOut size={16} aria-hidden="true" />
            </button>
          </form>
        </div>
      </header>
      <nav className="workspace-quick-nav" aria-label="Your care shortcuts">
        {(daily.length > 0 ? daily : spillover).slice(0, 3).map(renderLink)}
      </nav>
      <main id="patient-main" tabIndex={-1} className="workspace-main">
        <div className="workspace-title">
          <div>
            <h1>{title}</h1>
            {description && <p>{description}</p>}
          </div>
        </div>
        <div className="workspace-page">{children}</div>
      </main>
    </div>
  </div>
}
