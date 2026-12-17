import Link from 'next/link'
import { ThemeToggle } from './theme-toggle'
import { Logo } from './logo'

/* Grouped columns rather than one flat list, as in the reference: a visitor
   looking for "cancellations" should not have to read past "pet care".
   Every href is a route that exists; a footer link to nowhere is the kind of
   small lie that makes the rest of a health product harder to trust. */
const columns = [
  {
    heading: 'Find care', links: [
      { href: '/search', label: 'Find doctors' },
      { href: '/search?video=1', label: 'Video consultations' },
      { href: '/labs', label: 'Lab tests' },
      { href: '/surgeries', label: 'Surgery enquiries' },
      { href: '/home-care', label: 'Nurses & home care' },
      { href: '/pets', label: 'Pet care' },
    ],
  },
  {
    heading: 'Your account', links: [
      { href: '/account', label: 'My appointments' },
      { href: '/sign-in', label: 'Sign in' },
      { href: '/sign-up', label: 'Create an account' },
      { href: '/help', label: 'Help centre' },
    ],
  },
  {
    heading: 'For providers', links: [
      { href: '/for-providers', label: 'Mend for clinics' },
      { href: '/join', label: 'List your practice' },
      { href: '/practice', label: 'Clinic sign-in' },
    ],
  },
  {
    heading: 'Legal & support', links: [
      { href: '/policies/privacy', label: 'Privacy' },
      { href: '/policies/terms', label: 'Terms' },
      { href: '/policies/cancellations', label: 'Cancellation & refunds' },
      { href: '/contact', label: 'Support & grievances' },
    ],
  },
]

export function SiteFooter() {
  return <footer className="border-t border-border bg-card">
    <div className="care-container py-12">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)]">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
            Care for you, your family, and your pets.<br />Find your next step with Mend.
          </p>
        </div>
        <nav aria-label="Footer" className="lp-footer-columns">
          {columns.map(column => <div key={column.heading}>
            <h3>{column.heading}</h3>
            <ul>{column.links.map(({ href, label }) =>
              <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
          </div>)}
        </nav>
      </div>
      <div className="mt-10 flex flex-col justify-between gap-3 border-t border-border pt-5 text-xs leading-6 text-muted-foreground sm:flex-row">
        <p>© 2026 Mend</p>
        <ThemeToggle />
        <p>For urgent medical care, contact your local emergency service or nearest hospital.</p>
      </div>
    </div>
  </footer>
}
