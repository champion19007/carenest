import { SiteHeader } from './site-header'
import { SiteFooter } from './site-footer'
import { PatientNavigation } from './patient-navigation'

export function PatientWorkspace({ title, description, children }: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  return <>
    <SiteHeader />
    <main className="care-container py-6 sm:py-8">
      <PatientNavigation />
      <header className="patient-page-heading">
        <h1 className="care-title">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>}
      </header>
      <div className="mt-6">{children}</div>
    </main>
    <SiteFooter />
  </>
}
