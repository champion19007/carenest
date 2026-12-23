import Link from 'next/link'
import {SiteHeader} from '@/components/site-header'
import {SiteFooter} from '@/components/site-footer'
import {EnquiryForm} from '@/components/enquiry-form'
export const metadata={title:'Planned surgery enquiries · Mend'}
export default function SurgeriesPage(){return <main className="min-h-screen bg-background"><SiteHeader/>
 <header className="page-head"><div className="care-container"><h1>Ask about a planned surgery</h1><p>Send an enquiry from your account and a coordinator will review it. If a participating provider issues an estimate, you can read every version of it.</p><Link href="/account/enquiries" className="care-secondary mt-5">Your enquiries</Link></div></header>
 <div className="care-container split split-aside py-8"><EnquiryForm/>
  <section><h2 className="text-xl">What happens next</h2><dl className="defs mt-4">
   <div><dt>Your enquiry is recorded</dt><dd>It is saved under your account.</dd></div>
   <div><dt>An authorised operator reviews it</dt><dd>This happens before any referral is made.</dd></div>
   <div><dt>Estimates appear in your enquiry history</dt><dd>Earlier versions stay readable, and you can raise a pricing dispute about a specific estimate.</dd></div>
  </dl><p className="mt-4 text-sm text-muted-foreground">No hospital partnership, insurance eligibility or response-time guarantee is implied by this page.</p></section>
 </div><SiteFooter/></main>}
