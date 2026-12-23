import { redirect } from 'next/navigation'
import { AuthShell } from '@/components/auth-shell'
import { WelcomeForm } from '@/components/welcome-form'
import { currentUser } from '@/lib/auth'
import { destinationFor } from '@/lib/routes'

export const metadata = { title: 'Welcome · Mend' }

/**
 * The last step of signing up: telling us who you are.
 *
 * Reached only with a live session and an empty name. Anyone who already has
 * a name is sent on, so this cannot become a page people get stuck behind or
 * can wander back into.
 */
export default async function WelcomePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const { next } = await searchParams
  const user = await currentUser()

  if (!user) redirect('/sign-in')
  if (user.name) redirect(destinationFor(user.role, next))

  return (
    <AuthShell
      title="What is your full name?"
      intro="Clinics see this name on their calendar, so use the name you would give at a reception desk. You can change it later from your profile."
    >
      <WelcomeForm next={next} />
      <p className="mt-7 border-t border-border pt-5 text-sm text-muted-foreground">Your sign-in code was accepted. This only adds your name to the account.</p>
    </AuthShell>
  )
}
