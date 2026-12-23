import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AuthShell } from '@/components/auth-shell'
import { PhoneSignIn } from '@/components/phone-sign-in'
import { currentUser } from '@/lib/auth'

export const metadata = { title: 'Create an account · Mend' }

export default async function SignUpPage() {
  if (await currentUser()) redirect('/dashboard/patient')

  return (
    <AuthShell
      title="Create your Mend account"
      intro="Book visits and keep prescriptions and reports in one place. Creating an account is free."
      link={<Link href="/for-providers" className="care-text-link">Are you a doctor?</Link>}
    >
      <PhoneSignIn next="/dashboard/patient" askName />
      <p className="mt-6">Already have an account? <Link href="/sign-in" className="underline">Log in</Link></p>
      <p className="mt-6 border-t border-border pt-5 text-sm text-muted-foreground">
        By continuing you agree to our <Link href="/policies/terms" className="underline">terms of use</Link> and <Link href="/policies/privacy" className="underline">privacy policy</Link>. You can ask us to delete your account from account settings.
      </p>
    </AuthShell>
  )
}
