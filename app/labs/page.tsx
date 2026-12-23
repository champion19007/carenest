import Link from 'next/link'
import {currentUser,newId} from '@/lib/auth'
import {labPackages} from '@/lib/domain/labs'
import {listFamily} from '@/lib/db/family'
import {SiteHeader} from '@/components/site-header'
import {SiteFooter} from '@/components/site-footer'
import {LabRequestForm} from '@/components/lab-order-forms'
import {formatPaise} from '@/lib/money'
export const dynamic='force-dynamic'
export const metadata={title:'Lab tests · Mend'}
export default async function LabsPage(){
 const user=await currentUser(),packages=await labPackages(),family=user?await listFamily(user.id):[]
 return <main className="min-h-screen bg-background"><SiteHeader/>
  <header className="page-head"><div className="care-container"><h1>Lab tests</h1><p>Request a published test package. The lab confirms how the sample is collected and adds the actual result to your account.</p><Link href="/account/labs" className="care-secondary mt-5">Your lab orders</Link></div></header>
  <div className="care-container py-8">
   {packages.length>0&&<div className="rows">{packages.map(p=><article key={p.id} className="grid gap-x-12 gap-y-5 py-7 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
    <div><h2 className="text-xl">{p.name}</h2><p className="mt-1 text-xl font-semibold">{formatPaise(p.fee_paise)}</p><p className="mt-3 max-w-prose">{p.description}</p><p className="mt-3 text-sm text-muted-foreground">{p.clinic_name}, {p.address}</p>{p.is_demo&&<p className="mt-2 text-sm font-medium text-warning">Sample package. No real collection or testing is supplied.</p>}</div>
    {user?<LabRequestForm packageId={p.id} requestKey={newId('lab-request')} family={family}/>:<div><Link className="care-button" href="/sign-in?next=%2Flabs">Log in to request</Link></div>}
   </article>)}</div>}
   {!packages.length&&<p className="max-w-2xl py-6">No verified lab packages are currently published. No test, collection or turnaround time is promised while this list is empty.</p>}
  </div><SiteFooter/></main>
}
