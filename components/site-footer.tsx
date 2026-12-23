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
      { href: '/home-care', label: 'Nurses and home care' },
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
    heading: 'Legal and support', links: [
      { href: '/policies/privacy', label: 'Privacy' },
      { href: '/policies/terms', label: 'Terms' },
      { href: '/policies/cancellations', label: 'Cancellation and refunds' },
      { href: '/contact', label: 'Support and grievances' },
    ],
  },
]

export function SiteFooter() {
  return <footer className="site-footer">
    <div className="care-container">
      <nav aria-label="Footer" className="site-footer-columns">
        {columns.map(column => <div key={column.heading}>
          <h2>{column.heading}</h2>
          <ul>{column.links.map(({ href, label }) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
        </div>)}
      </nav>
      <div className="site-footer-end">
        <Logo />
        <p>Mend does not handle emergencies. For urgent medical care, call your local emergency service or go to the nearest hospital.</p>
        <ThemeToggle />
      </div>
      <p className="pt-4 text-sm text-muted-foreground">© 2026 Mend</p>
    </div>
  </footer>
}
