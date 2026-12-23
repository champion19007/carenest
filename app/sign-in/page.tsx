import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AuthShell } from '@/components/auth-shell'
import { PhoneSignIn, asksForPhone } from '@/components/phone-sign-in'
import { destinationForUser } from '@/lib/routes'
import { currentUser } from '@/lib/auth'
import {emailCodeConfigured} from '@/lib/domain/email-auth'
import {EmailSignInForm} from '@/components/email-sign-in-form'

export const metadata = { title: 'Log in · Mend' }

/**
 * What the Google callback's error codes mean to a person.
 *
 * Written for the reader rather than the log: "google-state" tells a developer
 * the CSRF check failed and tells everyone else nothing at all.
 */
const GOOGLE_ERRORS: Record<string, string> = {
  'account-link-required':'Sign into your existing Mend account first, then connect Google from Your updates.',
  'google-account':'This account cannot sign in.',
  'google-not-configured': 'Google sign-in is not switched on for this site. Use your mobile number instead.',
  'google-cancelled': 'You cancelled the Google sign-in. Nothing was changed.',
  'google-state': 'That sign-in link expired or did not come from here. Please try again.',
  'google-exchange': 'Google could not confirm that sign-in. Please try again.',
  'google-unverified': 'That Google account has an unverified email address, so we cannot use it to sign you in.',
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; error?: string }>
}) {
  const { next: requested, error } = await searchParams
  const next = typeof requested === 'string' ? requested : undefined
  const user = await currentUser()
  if (user) redirect(destinationForUser(user, next))

  const clinic = next?.startsWith('/practice') || next === '/join'

  return (
    <AuthShell
      title={clinic ? 'Log in to your clinic' : 'Log in to Mend'}
      intro={asksForPhone() ? 'Enter your mobile number and we will send you a code. There is no password to remember.' : 'Use your Google account. There is no password to remember.'}
      link={clinic
        ? <Link href="/sign-in" className="care-text-link">Patient log in</Link>
        : <Link href="/sign-in?next=/practice" className="care-text-link">Doctor log in</Link>}
    >
      {error && (
        <p role="alert" className="care-feedback mt-6">
          {GOOGLE_ERRORS[error] ?? 'Something went wrong signing you in. Please try again.'}
        </p>
      )}
      <PhoneSignIn next={next} />
      {emailCodeConfigured() && <EmailSignInForm next={next} />}
      <p className="mt-8 border-t border-border pt-5">{clinic
        ? <>New practice? <Link href="/for-providers" className="underline">Register as a doctor</Link></>
        : <>New to Mend? <Link href="/sign-up" className="underline">Create an account</Link></>}</p>
    </AuthShell>
  )
}
