import Link from 'next/link'
import {ArrowRight,CalendarCheck,HeartHandshake,House,PawPrint,ShieldCheck,Stethoscope,UserRound} from 'lucide-react'
import {SiteHeader} from '@/components/site-header'
import {SiteFooter} from '@/components/site-footer'
import {photos,photoUrl} from '@/lib/images'
import {homeCareOptions} from '@/lib/home-care'

export const metadata={title:'Nurses, home visits and care homes · CareNest',description:'Request nursing, doctor or veterinarian home visits, residential elder care or pet boarding and assisted stays.'}

const icons={nursing:HeartHandshake,doctor_visit:Stethoscope,care_home:House}
/* No photograph is ever attached to a named carer here, per lib/images.ts.
   These stand for the kind of care, not for a person who would arrive. */
const art={
 human:{hero:photos.heroConsult,nursing:photos.providerStethoscope,doctor_visit:photos.clinicianPhone,care_home:photos.reception},
 pet:{hero:photos.petDog,nursing:photos.petCat,doctor_visit:photos.petSmall,care_home:photos.petDog},
} as const

type Photo=typeof photos.lab
function src(photo:Photo,w:number,r:number){return {src:photoUrl(photo,w,r),srcSet:`${photoUrl(photo,w,r)} 1x, ${photoUrl(photo,w*2,r)} 2x`}}

export default async function HomeCare({searchParams}:{searchParams:Promise<{for?:string}>}){
 const pet=(await searchParams).for==='pet',audience=pet?'pet':'human',shot=art[audience]
 const promises=pet?[
  {t:'Their routine',d:'Care arranged around the animal, not a clinic’s timetable.'},
  {t:'One record',d:'Every request stays on your account.'},
  {t:'Fees first',d:'Costs are confirmed before anything is arranged.'},
  {t:'Your call',d:'Nothing is booked until you agree to it.'},
 ]:[
  {t:'Your home',d:'Care that fits the place you already live in.'},
  {t:'One record',d:'Every request stays on your account.'},
  {t:'Fees first',d:'Costs are confirmed before anything is arranged.'},
  {t:'Your family',d:'Whoever you want involved can be.'},
 ]
 return <main className="min-h-screen bg-background"><SiteHeader/><div className="care-container pb-20 pt-6">
  <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted-foreground"><Link href="/" className="hover:underline">Home</Link><span aria-hidden="true"> / </span>Home care</nav>

  <section className="hc-hero">
   <img {...src(shot.hero,1400,16/10)} alt={shot.hero.alt} fetchPriority="high" decoding="async"/>
   <div className="hc-hero-copy">
    <p className="hc-eyebrow">Home care{pet?' for pets':''} · India</p>
    <h1>{pet?'Their home. Their comfort.':'Care, in a familiar place.'}</h1>
    <p className="hc-hero-lede">{pet?'Veterinary visits, nursing support and assisted stays for the animals you call family.':'Nursing support, doctor home visits and residential care — for yourself, or for someone you look after.'}</p>
    <div className="hc-hero-actions">
     <Link href="#services" className="care-button">Explore the care</Link>
     <Link href={`/home-care/request?service=nursing&for=${audience}`} className="hc-ghost">Start a request<ArrowRight className="size-4"/></Link>
    </div>
   </div>
  </section>

  <nav className="care-segments mt-6" aria-label="Care for"><Link href="/home-care" aria-current={!pet?'page':undefined} className={!pet?'selected':''}><UserRound className="size-4"/>For people</Link><Link href="/home-care?for=pet" aria-current={pet?'page':undefined} className={pet?'selected':''}><PawPrint className="size-4"/>For pets</Link></nav>

  <section className="hc-band" aria-label="How home care works here">
   <div><CalendarCheck className="size-5 shrink-0"/>You ask, a team reviews</div>
   <div><ShieldCheck className="size-5 shrink-0"/>Fees agreed before anything starts</div>
   <div><HeartHandshake className="size-5 shrink-0"/>Care shaped around you</div>
  </section>

  <section className="hc-section" id="services" aria-labelledby="hc-services-title">
   <div className="hc-lede-grid">
    <div>
     <p className="hc-kicker">What we can arrange</p>
     <h2 id="hc-services-title" className="hc-display">A little support.<br/>A world of <em>difference</em>.</h2>
     <p className="mt-5 max-w-sm text-base leading-7 text-muted-foreground">{pet?'Whether it is a single visit or ongoing care, it starts with your pet — their condition, their routine and what they will tolerate.':'Whether it is everyday help or specialist support, it starts with you. Your needs, your routines, and the things that make life yours.'}</p>
     <Link className="care-text-link mt-5" href="#how">See how a request works<ArrowRight className="size-4"/></Link>
    </div>
    <div className="hc-cards">{homeCareOptions.map((option,i)=>{const Icon=icons[option.id],photo=shot[option.id];return <article key={option.id} className="hc-card">
     <span className="hc-card-art"><img {...src(photo,520,4/3)} alt="" loading="lazy" decoding="async"/><span className="hc-card-num">0{i+1}</span></span>
     <div className="hc-card-body">
      <span className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground"><Icon className="size-4"/>{option.detail}</span>
      <h3>{pet?option.petLabel:option.label}</h3>
      <p>{pet?option.petDescription:option.description}</p>
      <p className="text-xs">{option.id==='doctor_visit'?'Listed doctors show their own fees.':'Availability and fees reviewed on request.'}</p>
      <div className="hc-card-actions">
       {option.id==='doctor_visit'&&<Link className="care-button" href={pet?'/pets?home=1':'/search?home=1'}>Find {pet?'vets':'doctors'}</Link>}
       <Link className={option.id==='doctor_visit'?'care-secondary':'care-button'} href={`/home-care/request?service=${option.id}&for=${audience}`}>{option.id==='care_home'?'Request a stay':option.id==='nursing'?'Request nursing':'Ask about a visit'}</Link>
      </div>
     </div>
    </article>})}</div>
   </div>
  </section>

  <section className="hc-section" aria-labelledby="hc-way-title">
   <div className="hc-lede-grid">
    <div>
     <p className="hc-kicker">The CareNest way</p>
     <h2 id="hc-way-title" className="hc-display">Your life.<br/>Your home.<br/>Care that <em>fits</em>.</h2>
    </div>
    <div>
     <p className="max-w-xl text-base leading-8 text-muted-foreground">{pet?'Home is where your pet is calmest — the same chair, the same corner, the same people. Care given there is usually care that goes better. We put the request in front of a team who can tell you honestly what is possible.':'Home is more than an address. It is the chair by the window, the garden you have kept for years, the way you take your tea. Care should fit into that life rather than ask you to leave it behind.'}</p>
     <div className="hc-promises">{promises.map(p=><div key={p.t}><strong>{p.t}</strong><span>{p.d}</span></div>)}</div>
    </div>
   </div>
  </section>

  <section className="hc-section" id="how" aria-labelledby="hc-how-title">
   <p className="hc-kicker">A simple, unhurried start</p>
   <h2 id="hc-how-title" className="hc-display max-w-2xl">We&rsquo;ll take the next step together.</h2>
   <ol className="hc-steps">
    <li><h3>First, you ask.</h3><p>Tell us what is changing and the support you are considering. You do not need to know exactly what you need, or have every answer ready.</p></li>
    <li><h3>Then, a team reviews.</h3><p>Your request goes to a care team who check what is actually available near you, what suits the need, and what it would cost.</p></li>
    <li><h3>Nothing starts until you agree.</h3><p>A request records your interest. It does not reserve a nurse, a visit or a place. You decide once the plan and the fees are in front of you.</p></li>
   </ol>
  </section>

  <section className="hc-section" aria-labelledby="hc-faq-title">
   <p className="hc-kicker">A little more reassurance</p>
   <h2 id="hc-faq-title" className="hc-display max-w-xl">It&rsquo;s okay to have questions.</h2>
   <div className="hc-faq">
    <details><summary>Does a request book anything?</summary><p>No. A request is saved to your account and put in front of a care team for review. It does not reserve a nurse, a home visit or a residential place. Nothing is arranged until suitability, availability and fees have been confirmed with you.</p></details>
    <details><summary>How much does it cost?</summary><p>It depends on the support, how long and how often, and the skills needed. Doctors listed on CareNest publish their own consultation fees, so you can see those before you choose. For nursing and residential care, costs are reviewed and explained with your request rather than quoted here.</p></details>
    <details><summary>Can I arrange this for someone else?</summary><p>Yes. Most requests are made by a family member. Record the care that is needed and who it is for, and say in the request how you would like to be contacted and kept informed.</p></details>
    <details><summary>Can you arrange care for a pet?</summary><p>Yes. Switch to <Link className="underline" href="/home-care?for=pet">for pets</Link> for veterinary home visits, nursing support and assisted stays. The process is the same: you request, a team reviews, and nothing is arranged until you agree.</p></details>
    <details><summary>Where do I see what I have asked for?</summary><p>Every request stays on your account with its current status, so you can check where it has got to without having to chase anyone.</p></details>
   </div>
  </section>

  <section className="hc-close">
   <div>
    <p className="hc-kicker">You don&rsquo;t have to work it out alone</p>
    <h2 className="hc-display">Let&rsquo;s find the right care.</h2>
    <p className="mt-4 max-w-md text-base leading-7">For yourself, or for someone you love. Tell us what support you are looking for and a care team will take it from there.</p>
    <ul>
     <li><ArrowRight className="size-4 shrink-0"/>A request, not a booking</li>
     <li><ArrowRight className="size-4 shrink-0"/>Fees explained before you decide</li>
     <li><ArrowRight className="size-4 shrink-0"/>Everything tracked on your account</li>
    </ul>
   </div>
   <div className="flex flex-col gap-3">
    <Link className="care-button justify-center" href={`/home-care/request?service=nursing&for=${audience}`}>Start a care request<ArrowRight className="size-4"/></Link>
    <Link className="care-secondary justify-center" href="/account/home-care">Track my requests</Link>
    <p className="mt-1 text-xs leading-6 text-muted-foreground">CareNest is not an emergency service. For urgent medical help call 112, or your nearest hospital.</p>
   </div>
  </section>
 </div><SiteFooter/></main>
}
