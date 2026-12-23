import Link from 'next/link'
import {SiteHeader} from '@/components/site-header'
import {SiteFooter} from '@/components/site-footer'
import {PhoneSignIn,asksForPhone} from '@/components/phone-sign-in'
import {currentUser} from '@/lib/auth'
export const metadata={title:'For doctors and clinics · Mend'}
const parts=[['Appointments','Publish weekly hours and closure dates. Each request needs a current reservation and your acceptance.'],['Care records','Assigned practitioners record notes and prescriptions for each visit. A signed record cannot be changed.'],['Billing and activity','See booking history, payment receipts and the state of each integration.']]
export default async function ForProviders(){const user=await currentUser();return <main className="min-h-screen bg-background"><SiteHeader/>
 <header className="page-head"><div className="care-container split items-center"><div><h1>Appointments, records and invoices for your clinic</h1><p className="mt-3 max-w-xl">Take appointment requests, publish your clinic hours, write up visits and record invoices. Your professional registration is verified before your profile is published.</p></div>
  <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 min-[900px]:justify-self-end"><h2 className="text-xl">Register your practice</h2>{user
   ?<><p className="mt-2 text-muted-foreground">You are signed in{user.name?` as ${user.name}`:''}.</p><div className="mt-5 flex flex-wrap gap-3">{user.role==='doctor'?<Link href="/practice" className="care-button">Open your clinic</Link>:<Link href="/join" className="care-button">Continue registration</Link>}</div></>
   :<><p className="mt-2 text-muted-foreground">{asksForPhone()?'Verify your mobile number':'Continue with Google'}, then add your professional details.</p><PhoneSignIn next="/join" askName/><p className="mt-5">Already registered? <Link href="/sign-in?next=/practice" className="underline">Doctor log in</Link></p></>}</div>
 </div></header>
 <section className="band"><div className="care-container split"><h2>What you can do on Mend</h2><dl className="defs">{parts.map(([title,text])=><div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}</dl></div></section>
 <section className="band band-line"><div className="care-container split"><h2>What you need to register</h2><div><p>Your professional and clinic details, and private documents for identity, council registration, qualifications and clinic affiliation. A reviewer checks them before you can accept appointments.</p><Link href="/help/for-doctors" className="care-text-link mt-2">Help for doctors and clinics</Link><p className="mt-4 text-sm text-muted-foreground">No clinic-count, growth, insurance, ABDM certification or revenue guarantee is claimed.</p></div></div></section>
 <SiteFooter/></main>}
