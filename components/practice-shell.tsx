'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import {
  Activity, BarChart3, CalendarDays, ChevronDown, Inbox, LayoutList, LogOut, Menu,
  Megaphone, MessagesSquare, Package, Plug, Plus, Receipt, Search,
  Settings, UserRound, UsersRound, Wallet,
} from 'lucide-react'
import { signOut } from '@/app/actions/auth'
import { Logo } from './logo'
import { ThemeToggle } from './theme-toggle'
import { Dialog } from './workspace/forms'

const daily = [
  { href: '/practice', label: 'Overview', Icon: LayoutList },
  { href: '/practice/calendar', label: 'Calendar', Icon: CalendarDays },
  { href: '/practice/patients', label: 'Patients', Icon: UsersRound },
  { href: '/practice/requests', label: 'Visit requests', Icon: Inbox },
]

const groups = [
  { label: 'Clinic operations', links: [
    { href: '/practice/billing', label: 'Billing', Icon: Wallet },
    { href: '/practice/reports', label: 'Reports', Icon: BarChart3 },
    { href: '/practice/inventory', label: 'Inventory', Icon: Package },
    { href: '/practice/expenses', label: 'Expenses', Icon: Receipt },
  ] },
  { label: 'Manage practice', links: [
    { href: '/practice/profile', label: 'Public profile', Icon: UserRound },
    { href: '/practice/marketing', label: 'Promotion', Icon: Megaphone },
    { href: '/practice/activity', label: 'Access activity', Icon: Activity },
    { href: '/practice/integrations', label: 'Integrations', Icon: Plug },
    { href: '/practice/settings', label: 'Clinic settings', Icon: Settings },
  ] },
]

export function PracticeShell({ children, clinicLabel, clinicianName, demo = false }: {
  children: React.ReactNode
  clinicLabel: string
  clinicianName: string
  demo?: boolean
}) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const isActive = (href: string) => pathname === href || (href !== '/practice' && pathname.startsWith(href + '/'))
  const renderLink = ({ href, label, Icon }: typeof daily[number]) =>
    <Link key={href} href={href} onClick={() => setOpen(false)}
      aria-current={isActive(href) ? 'page' : undefined}>
      <Icon size={18} aria-hidden="true" /><span>{label}</span>
    </Link>
  const fullNavigation = <nav className="workspace-nav" aria-label="Clinic tools">
    <p>Daily work</p>
    {daily.map(renderLink)}
    {renderLink({ href: '/practice/communications', label: 'Messages', Icon: MessagesSquare })}
    {groups.map(group => <details key={group.label} open={group.links.some(link => isActive(link.href))}>
      <summary>{group.label}<ChevronDown size={16} aria-hidden="true" /></summary>
      {group.links.map(renderLink)}
    </details>)}
    <Link href="/" className="practice-patient-site">Go to patient site</Link>
  </nav>

  return <div className="workspace-surface">
    <a href="#practice-main" className="workspace-skip">Skip to workspace</a>
    <Dialog title="Clinic navigation" open={open} onClose={() => setOpen(false)}>
      {open && fullNavigation}
    </Dialog>
    <aside className="workspace-rail" aria-label="Clinic workspace navigation">
      <div className="workspace-brand"><Logo /><span>For clinics</span></div>
      {fullNavigation}
    </aside>
    <div className="workspace-body">
      <header className="workspace-topbar">
        <button type="button" className="workspace-mobile-menu workspace-icon-button" aria-label="Open clinic navigation"
          aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
          <Menu size={20} aria-hidden="true" />
        </button>
        <div className="workspace-clinic-label">
          <strong>{clinicLabel}</strong><span>{demo ? 'Local demonstration' : 'Clinic workspace'} · IST</span>
        </div>
        <form action="/practice/patients" className="workspace-global-search">
          <Search size={16} className="shrink-0" aria-hidden="true" />
          <input name="q" type="search" aria-label="Search assigned patients" placeholder="Search patients" />
          <input type="hidden" name="view" value="all" />
          <button type="submit">Find</button>
        </form>
        <Link href="/practice/patients?view=all&add=1" className="workspace-add-patient" aria-label="Add patient">
          <Plus size={16} aria-hidden="true" /><span>Add patient</span>
        </Link>
        <ThemeToggle />
        <form action={signOut}>
          <button type="submit" className="workspace-account" aria-label="Log out">
            <span>{clinicianName}</span><LogOut size={16} aria-hidden="true" />
          </button>
        </form>
      </header>
      <nav className="workspace-quick-nav" aria-label="Daily clinic tasks">{daily.map(renderLink)}</nav>
      <main id="practice-main" tabIndex={-1} className="workspace-main">{children}</main>
    </div>
  </div>
}
