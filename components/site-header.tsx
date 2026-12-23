'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { AccountMenu, AuthButtons } from './account-menu'
import { Logo } from './logo'

const navLinks = [
  { href: '/search', label: 'Find doctors' },
  { href: '/search?video=1', label: 'Video consultation' },
  { href: '/home-care', label: 'Home care' },
  { href: '/pets', label: 'Pet care' },
  { href: '/help', label: 'Help' },
]
const menuLinks = [
  ...navLinks,
  { href: '/labs', label: 'Lab tests' },
  { href: '/surgeries', label: 'Planned surgery' },
  { href: '/for-providers', label: 'For doctors and clinics' },
]

type Account = { name: string; phone: string | null; role?: string }
/* The header remounts with every page. Remembering the last answer keeps the
   account button still while /api/me confirms it in the background. Only ever
   written in the browser, so it cannot leak between people on the server. */
let lastAccount: Account | null | undefined

export function SiteHeader() {
  const path = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [account, setAccount] = useState<Account | null | undefined>(undefined)
  const root = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    let cancelled = false
    if (lastAccount !== undefined) setAccount(lastAccount)
    const settle = (next: Account | null) => { lastAccount = next; if (!cancelled) setAccount(next) }
    fetch('/api/me').then(r => r.json()).then(data => settle(data.user ?? null)).catch(() => settle(null))
    return () => { cancelled = true }
  }, [])
  useEffect(() => { setMobileOpen(false) }, [path])
  useEffect(() => {
    if (!mobileOpen) return
    function onKey(event: KeyboardEvent) { if (event.key === 'Escape') { setMobileOpen(false); menuButton.current?.focus() } }
    function onClick(event: MouseEvent) { if (!root.current?.contains(event.target as Node)) setMobileOpen(false) }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onClick) }
  }, [mobileOpen])
  return <header ref={root} className="site-header">
    <div className="care-container site-header-bar">
      <Logo />
      <nav aria-label="Main navigation" className="site-nav">{navLinks.map(({ href, label }) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>{label}</Link>)}</nav>
      <Link href="/for-providers" aria-current={path === '/for-providers' ? 'page' : undefined} className="site-nav-providers">For providers</Link>
      <div className="site-account">{account === undefined ? <span aria-hidden="true" className="site-account-loading" /> : account ? <AccountMenu name={account.name} phone={account.phone} role={account.role} onSignOut={() => { lastAccount = null }} /> : <AuthButtons />}</div>
      <button ref={menuButton} type="button" onClick={() => setMobileOpen(!mobileOpen)} aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={mobileOpen} aria-controls="mobile-header-menu" className="site-menu-button">{mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}</button>
    </div>
    {mobileOpen && <nav id="mobile-header-menu" aria-label="More navigation" className="site-menu">
      <div className="care-container">
        {menuLinks.map(({ href, label }) => <Link key={href} href={href} onClick={() => setMobileOpen(false)} aria-current={path === href ? 'page' : undefined}>{label}</Link>)}
        {account === null && <><Link href="/sign-in">Patient log in</Link><Link href="/sign-in?next=/practice">Doctor log in</Link><Link href="/sign-up">Create account</Link></>}
      </div>
    </nav>}
  </header>
}
