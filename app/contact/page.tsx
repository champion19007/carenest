import {SiteHeader} from '@/components/site-header'
import {SiteFooter} from '@/components/site-footer'
import {SupportForm} from '@/components/support-forms'
export const metadata={title:'Contact support · Mend'}
export default function Contact(){return <main className="min-h-screen bg-background"><SiteHeader/>
 <header className="page-head"><div className="care-container"><h1>Contact support</h1><p>Send a support, grievance, refund or data request linked to your account. Do not use this page for an emergency.</p></div></header>
 <div className="care-container py-8"><div className="max-w-2xl"><SupportForm/><p className="mt-6 border-t border-border pt-5 text-sm text-muted-foreground">The local build has no supplied incorporated-company identity, staffed helpline or guaranteed response time. Before a public launch, the actual operator must publish its legal identity and monitored grievance contact.</p></div></div>
 <SiteFooter/></main>}
