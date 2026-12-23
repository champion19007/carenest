import { SiteHeader } from './site-header'
import { SiteFooter } from './site-footer'
import { PatientShell } from './patient-shell'

/**
 * Wrapper for the patient portal.
 *
 * `chrome` exists because two public pages (/contact, /join) were rendering
 * this component and therefore showing signed-out visitors the patient account
 * navigation — links to appointments, records and invoices they have no
 * session for. Public pages keep the marketing header and footer; the portal
 * gets a real application shell with a persistent rail, matching the clinic
 * portal rather than sitting inside a marketing page.
 */
export function PatientWorkspace({ title, description, children, chrome = 'portal' }: {
  title: string
  description?: string
  children: React.ReactNode
  chrome?: 'portal' | 'public'
}) {
  if (chrome === 'public') {
    return <>
      <SiteHeader />
      <main className="care-container py-6 sm:py-8">
        <header className="patient-page-heading">
          <h1 className="care-title">{title}</h1>
          {description && <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>}
        </header>
        <div className="mt-6">{children}</div>
      </main>
      <SiteFooter />
    </>
  }

  return <PatientShell title={title} description={description}>{children}</PatientShell>
}
