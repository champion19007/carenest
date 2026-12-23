'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ChevronDown, UserRound } from 'lucide-react'
import { signOut } from '@/app/actions/auth'

/**
 * The menu differs by role because the destinations do. "My health" means
 * nothing to a clinician, whose account exists to run a practice.
 */
function linksFor(role: string) {
  if (role === 'doctor') {
    return [
      { href: '/practice/requests', label: 'Appointment requests' },
      { href: '/practice/patients', label: 'My practice' },
      { href: '/account/profile', label: 'Profile & details' },{href:'/staff',label:'Staff workspace'},
    ]
  }
  return [
    { href: '/dashboard/patient', label: 'My health' },
    { href: '/account/profile', label: 'Profile & family' },
    { href: '/account', label: 'Records & bookings' },
  ]
}

/** A header menu that closes on Escape or a click elsewhere. */
function useMenu() {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    function onPointerDown(event: MouseEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') { setOpen(false); trigger.current?.focus() }
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])
  return { open, setOpen, root, trigger }
}

/** Signed-in menu. Replaces the Login / Sign up pair once a session exists. */
export function AccountMenu({
  name,
  phone,
  role = 'patient',
  onSignOut,
}: {
  name: string
  phone: string | null
  role?: string
  onSignOut?: () => void
}) {
  const links = linksFor(role)
  const { open, setOpen, root, trigger } = useMenu()
  const label = name || (phone ? `+91 ${phone}` : 'Your account')
  return (
    <div ref={root} className="relative">
      <button ref={trigger} type="button" aria-expanded={open} aria-label={`Account: ${label}`} onClick={() => setOpen(!open)} className="site-outline-button">
        <UserRound className="size-5 sm:hidden" aria-hidden="true" />
        <span className="hidden max-w-[8.5rem] truncate sm:inline">{label}</span>
        <ChevronDown className="size-4" aria-hidden="true" />
      </button>

      {open && (
        <div className="site-account-panel">
          <div className="border-b border-border px-4 py-3">
            <p className="truncate font-semibold">{name || 'Your account'}</p>
            {phone && <p className="truncate text-sm text-muted-foreground">+91 {phone}</p>}
          </div>
          {links.map(({ href, label: text }) => <Link key={href} href={href} onClick={() => setOpen(false)}>{text}</Link>)}
          <form action={signOut} onSubmit={onSignOut} className="border-t border-border">
            <button type="submit">Log out</button>
          </form>
        </div>
      )}
    </div>
  )
}

const logIns = [
  { who: 'Patients', href: '/sign-in' },
  { who: 'Doctors and clinics', href: '/sign-in?next=/practice' },
]

/** Shown when nobody is signed in. */
export function AuthButtons() {
  const { open, setOpen, root, trigger } = useMenu()
  return (
    <>
      <div ref={root} className="relative">
        <button ref={trigger} type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="site-login-button">
          Log in<ChevronDown className="size-4" aria-hidden="true" />
        </button>
        {open && <div className="site-account-panel">
          {logIns.map(({ who, href }) => <Link key={who} href={href} onClick={() => setOpen(false)} className="site-login-choice"><span>{who}</span><strong>Log in</strong></Link>)}
        </div>}
      </div>
      <Link href="/sign-up" className="care-button site-sign-up">Sign up</Link>
    </>
  )
}
