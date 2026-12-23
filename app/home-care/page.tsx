import Link from 'next/link'
import {SiteHeader} from '@/components/site-header'
import {SiteFooter} from '@/components/site-footer'
import {photos,photoUrl} from '@/lib/images'
import {homeCareOptions} from '@/lib/home-care'

export const metadata={title:'Nurses, home visits and care homes · Mend',description:'Request nursing, doctor or veterinarian home visits, residential elder care or pet boarding and assisted stays.'}

/* No photograph is ever attached to a named carer here, per lib/images.ts.
   These stand for the kind of care, not for a person who would arrive. */
const art={
 human:{nursing:photos.providerStethoscope,doctor_visit:photos.heroConsult,care_home:photos.reception},
 pet:{nursing:photos.petCat,doctor_visit:photos.petSmall,care_home:photos.petDog},
} as const

export default async function HomeCare({searchParams}:{searchParams:Promise<{for?:string}>}){
 const pet=(await searchParams).for==='pet',audience=pet?'pet':'human',shot=art[audience]
 return <main className="min-h-screen bg-background"><SiteHeader/>
  <header className="page-head"><div className="care-container">
   <nav aria-label="Breadcrumb" className="crumbs"><Link href="/">Home</Link><span aria-hidden="true">/</span><span>Home care</span></nav>
   <h1>{pet?'Home care for your pet':'Nurses, home visits and care homes'}</h1>
   <p>{pet?'Ask for a vet’s visit at home, veterinary nursing, or boarding and assisted stays.':'Ask for nursing at home, a doctor’s visit, or a short or long stay in a care home, for yourself or someone you look after.'} A care team checks what is available and what it costs. Nothing is arranged until you agree.</p>
   <nav className="care-segments mt-5" aria-label="Care for"><Link href="/home-care" aria-current={!pet?'page':undefined} className={!pet?'selected':''}>For people</Link><Link href="/home-care?for=pet" aria-current={pet?'page':undefined} className={pet?'selected':''}>For pets</Link></nav>
  </div></header>

  <section className="band" id="services" aria-labelledby="hc-services-title"><div className="care-container">
   <h2 id="hc-services-title" className="mb-5">What you can ask for</h2>
   <div className="rows">{homeCareOptions.map(option=>{const photo=shot[option.id];return <article key={option.id} className="hc-service">
    <img src={photoUrl(photo,360,4/3)} srcSet={`${photoUrl(photo,360,4/3)} 1x, ${photoUrl(photo,720,4/3)} 2x`} alt="" width={360} height={270} loading="lazy" decoding="async" style={{objectPosition:photo.focus}}/>
    <div><h3>{pet?option.petLabel:option.label}</h3><p>{pet?option.petDescription:option.description}</p>
     <p className="text-sm text-muted-foreground">{option.detail}. {option.id==='doctor_visit'?`Listed ${pet?'vets':'doctors'} show their own fees.`:'Availability and fees are reviewed after you ask.'}</p></div>
    <div className="hc-actions">
     {option.id==='doctor_visit'&&<Link className="care-button" href={pet?'/pets?home=1':'/search?home=1'}>Find {pet?'vets':'doctors'}</Link>}
     <Link className={option.id==='doctor_visit'?'care-secondary':'care-button'} href={`/home-care/request?service=${option.id}&for=${audience}`}>{option.id==='care_home'?'Request a stay':option.id==='nursing'?'Request nursing':'Ask about a visit'}</Link>
    </div>
   </article>})}</div>
  </div></section>

  <section className="band band-grey" id="how" aria-labelledby="hc-how-title"><div className="care-container split">
   <div><h2 id="hc-how-title">What happens after you ask</h2>
    <p className="mt-3 max-w-md text-muted-foreground">A request records your interest. It does not reserve a nurse, a visit or a place.</p>
    <div className="mt-5 flex flex-wrap gap-3"><Link className="care-secondary" href="/account/home-care">Track my requests</Link></div></div>
   <dl className="defs">
    <div><dt>You describe what is needed</dt><dd>Say who needs care, where, and from when. You do not need to know the exact service.</dd></div>
    <div><dt>A care team reviews it</dt><dd>They check what is available near you, what suits the need, and what it would cost.</dd></div>
    <div><dt>You decide</dt><dd>Nothing starts until you have seen the plan and the fees and agreed to them.</dd></div>
   </dl>
  </div></section>

  <section className="band" aria-labelledby="hc-faq-title"><div className="care-container"><div className="max-w-4xl">
   <h2 id="hc-faq-title" className="mb-4">Questions about home care</h2>
   <div className="rows faq">
    <details><summary>Does a request book anything?</summary><p>No. A request is saved to your account and put in front of a care team for review. It does not reserve a nurse, a home visit or a residential place. Nothing is arranged until suitability, availability and fees have been confirmed with you.</p></details>
    <details><summary>How much does it cost?</summary><p>It depends on the support, how long and how often, and the skills needed. Doctors listed on Mend publish their own consultation fees, so you can see those before you choose. For nursing and residential care, costs are reviewed and explained with your request rather than quoted here.</p></details>
    <details><summary>Can I arrange this for someone else?</summary><p>Yes. Record the care that is needed and who it is for, and say in the request how you would like to be contacted and kept informed.</p></details>
    <details><summary>Can you arrange care for a pet?</summary><p>Yes. Switch to <Link className="underline" href="/home-care?for=pet">for pets</Link> for veterinary home visits, nursing support and assisted stays. The process is the same: you request, a team reviews, and nothing is arranged until you agree.</p></details>
    <details><summary>Where do I see what I have asked for?</summary><p>Every request stays on your account with its current status.</p></details>
   </div>
   <p className="mt-6 text-sm text-muted-foreground">Mend is not an emergency service. For urgent medical help call 112, or go to your nearest hospital.</p>
  </div></div></section>
  <SiteFooter/></main>
}
