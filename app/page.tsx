import Link from 'next/link'
import {ArrowRight,Baby,Bone,Brain,CalendarDays,Clock3,FlaskConical,HeartHandshake,HeartPulse,House,PawPrint,Sparkles,Stethoscope,Thermometer,Video} from 'lucide-react'
import {SiteHeader} from '@/components/site-header'
import {SiteFooter} from '@/components/site-footer'
import {DiscoverySearch,SpecialtyChips} from '@/components/discovery-search'
import {ProviderCard} from '@/components/provider-card'
import {Photo} from '@/components/photo'
import {photos} from '@/lib/images'
import {searchDoctors} from '@/lib/db/sql'
import {currentUser} from '@/lib/auth'
import {nextHomeAppointment} from '@/lib/db/home'
import {slotDay,slotTime} from '@/lib/slot-format'
import {glossary,services as careServices,trustPoints} from '@/lib/content'
export const dynamic='force-dynamic'
/* The four front doors, in the order the reference puts them. Each tint is a
   flat wash rather than a photograph: CareNest has no licensed clinical
   photography, and a stock face standing in for an Indian clinician would be
   the wrong promise on the first screen a patient sees. */
const entryPoints=[
 {href:'/search?video=1',label:'Video consultation',note:'Speak to a clinician from home.',Icon:Video,tint:'#14161c'},
 {href:'/search',label:'Find doctors near you',note:'Compare fees, then request a time.',Icon:Stethoscope,tint:'#2f4668'},
 {href:'/labs',label:'Lab tests',note:'Request a published lab package.',Icon:FlaskConical,tint:'#4a6fa5'},
 {href:'/surgeries',label:'Planned surgery',note:'Record an enquiry for review.',Icon:HeartPulse,tint:'#6b8db8'},
]
/* Shortcuts into search by reason rather than by speciality, for the patient
   who knows the symptom but not which kind of doctor treats it. */
const concerns=[
 {q:'General Physician',label:'Fever, cold or cough',Icon:Thermometer},
 {q:'Dermatologist',label:'Skin, hair or acne',Icon:Sparkles},
 {q:'Paediatrician',label:'Child not feeling well',Icon:Baby},
 {q:'Gynecologist',label:'Women’s health',Icon:HeartPulse},
 {q:'Orthopedist',label:'Bone or joint pain',Icon:Bone},
 {q:'Psychiatrist',label:'Stress or low mood',Icon:Brain},
]
const serviceHref:Record<string,string>={doctors:'/search',video:'/search?video=1',labs:'/labs',surgeries:'/surgeries',pets:'/pets'}
const serviceIcon:Record<string,typeof Stethoscope>={doctors:Stethoscope,video:Video,labs:FlaskConical,surgeries:HeartPulse,pets:PawPrint}
const services=[{href:'/search',label:'Clinic visits',Icon:Stethoscope},{href:'/search?video=1',label:'Video consultations',Icon:Video},{href:'/home-care',label:'Home care',Icon:House},{href:'/pets',label:'Pet care',Icon:PawPrint}]
export default async function HomePage(){
 const [doctors,user]=await Promise.all([searchDoctors({kind:'human',sort:'rating',limit:3}),currentUser()])
 const next=user?await nextHomeAppointment(user.id):undefined
 return <main className="min-h-screen bg-background"><SiteHeader/>
  <section className="care-container care-welcome"><div>{user?.name&&<p className="text-sm font-medium text-muted-foreground">Welcome back, {user.name.trim().split(/\s+/)[0]}</p>}<h1>Find the right care<br className="hidden sm:block"/> for your family.</h1><p className="mt-5 max-w-lg text-base leading-7 text-muted-foreground">Book a clinic visit, speak to a doctor online, or arrange support at home.</p><div className="mt-6"><DiscoverySearch/></div><p className="mt-3 text-sm text-muted-foreground">Compare consultation fees before you choose.</p><nav aria-label="Choose your care" className="care-entry-row mt-6">{services.map(({href,label,Icon})=><Link href={href} key={href} className="care-entry"><Icon className="size-4" aria-hidden="true"/>{label}</Link>)}</nav></div><div className="care-welcome-photo"><Photo photo={photos.heroConsult} ratio={1.12} width={620} priority scrim="none" className="rounded-xl"/></div></section>
  <div className="care-container pb-16">
   <section className="pt-10" aria-labelledby="lp-entry"><h2 id="lp-entry" className="sr-only">Ways to get care</h2>
    <div className="lp-cards">{entryPoints.map(({href,label,note,Icon,tint})=><Link key={href} href={href} className="lp-card">
     <span className="lp-card-art" style={{background:tint}}><Icon className="size-11" aria-hidden="true"/></span>
     <span className="lp-card-body"><strong>{label}</strong><span>{note}</span></span></Link>)}</div></section>
   <section className="mt-12 border-t border-border pt-9"><div className="care-section-heading"><div>
    <h2 className="text-2xl">Consult a doctor for a common concern</h2>
    <p className="mt-2 text-sm text-muted-foreground">Start from the reason for your visit when you are not sure which specialist to choose.</p></div>
    <Link href="/search" className="care-text-link">All specialities<ArrowRight className="size-4"/></Link></div>
    <div className="lp-concerns mt-7">{concerns.map(({q,label,Icon})=><Link key={label} href={'/search?q='+encodeURIComponent(q)} className="lp-concern">
     <i aria-hidden="true"><Icon className="size-8"/></i><strong>{label}</strong><span>Consult now</span></Link>)}</div></section>
   <section className="mt-12 border-t border-border pt-9"><div className="care-section-heading"><div>
    <h2 className="text-2xl">Book an in-clinic appointment</h2>
    <p className="mt-2 text-sm text-muted-foreground">What each kind of request actually covers, before you make one.</p></div></div>
    <div className="lp-specialities mt-7">{careServices.map(s=>{const Icon=serviceIcon[s.slug]??Stethoscope;return <Link key={s.slug} href={serviceHref[s.slug]??'/search'} className="lp-speciality">
     <span className="lp-speciality-art"><Icon className="size-9" aria-hidden="true"/></span>
     <strong>{s.name}</strong><p>{s.oneLine}</p></Link>})}</div></section>
   {next&&<section className="care-next-visit mt-8" aria-label="Your next appointment"><CalendarDays className="size-6 shrink-0"/><div className="flex-1"><p className="text-sm text-muted-foreground">{next.status==='requested'?(next.payment_required?'Awaiting payment':'Awaiting clinic confirmation'):'Upcoming appointment'}</p><h2 className="mt-1 text-lg">{next.doctor_name}</h2><p className="mt-2 flex flex-wrap items-center gap-2 text-sm"><Clock3 className="size-4"/>{slotDay(next.starts_at)} · {slotTime(next.starts_at)} IST</p></div><Link href={next.status==='requested'&&next.payment_required?`/account/checkout/${encodeURIComponent(next.id)}`:'/account'} className="care-button">{next.status==='requested'&&next.payment_required?'Continue to payment':'View visit'}<ArrowRight className="size-4"/></Link></section>}
   <section className="care-home-preview"><div><h2 className="mt-3 text-3xl">Nursing, home visits and supported stays</h2><p className="mt-4 max-w-sm text-sm leading-7 text-muted-foreground">Plan nursing support, a doctor’s visit at home, or a supported stay. For people and pets.</p><Link href="/home-care" className="care-text-link mt-5">Explore home care<ArrowRight className="size-4"/></Link><Link href="/home-care?for=pet" className="care-text-link mt-2"><PawPrint className="size-4"/>Home care for pets<ArrowRight className="size-4"/></Link></div><div className="care-home-choices">{[{Icon:HeartHandshake,title:'Nurses at home',body:'Recovery visits and ongoing support.',href:'/home-care/request?service=nursing'},{Icon:Stethoscope,title:'Doctor & vet home visits',body:'Explore clinicians who offer home visits.',href:'/home-care'},{Icon:House,title:'Care homes & pet stays',body:'Residential support, boarding and assisted stays.',href:'/home-care#home-care-services'}].map(({Icon,title,body,href})=><Link key={title} href={href}><span className="care-service-icon"><Icon className="size-5"/></span><div><h3 className="text-base">{title}</h3><p className="mt-1 text-sm text-muted-foreground">{body}</p></div><ArrowRight className="size-4 shrink-0"/></Link>)}</div></section>
   <section className="border-t border-border py-9"><div className="care-section-heading"><div><h2 className="text-2xl">Find care by specialty</h2><p className="mt-2 text-sm text-muted-foreground">Start with a general physician if you’re unsure.</p></div><Link className="care-text-link" href="/search">All specialties<ArrowRight className="size-4"/></Link></div><SpecialtyChips/></section>
   <section className="pt-4"><div className="care-section-heading"><div><h2 className="text-2xl">Doctors to explore</h2><p className="mt-2 text-sm text-muted-foreground">Review experience, consultation types and fees.</p></div><Link className="care-text-link" href="/search">All doctors<ArrowRight className="size-4"/></Link></div><div className="grid gap-4 lg:grid-cols-3">{doctors.map(doctor=><ProviderCard doctor={doctor} key={doctor.id}/>)}</div>{!doctors.length&&<div className="care-panel p-6"><h3 className="text-lg">No doctors listed yet</h3><p className="mt-2 text-sm text-muted-foreground">Please check back, or contact support for help finding your next step.</p><Link className="care-text-link mt-3" href="/help">Get help<ArrowRight className="size-4"/></Link></div>}</section>
   <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6"><p className="text-sm text-muted-foreground">A doctor, nurse or care provider?</p><Link href="/for-providers" className="care-text-link">Explore CareNest for providers<ArrowRight className="size-4"/></Link></div>
   <section className="lp-reading mt-14 border-t border-border pt-9">
    <div><h2 className="text-2xl">Understand the words on your appointment</h2>
     <p className="mt-3 text-sm leading-6 text-muted-foreground">Plain explanations of the statuses CareNest uses, so nothing about a booking is a surprise.</p>
     <Link href="/help" className="care-button mt-6">Visit the help centre</Link></div>
    <div className="lp-reading-list">{glossary.slice(0,4).map(g=><article className="lp-term" key={g.term}><strong>{g.term}</strong><p>{g.plain}</p></article>)}</div></section>
   <section className="mt-14 border-t border-border pt-9"><div className="care-section-heading"><div>
    <h2 className="text-2xl">How CareNest keeps this honest</h2>
    <p className="mt-2 text-sm text-muted-foreground">What the platform checks, and what it does not claim.</p></div></div>
    <div className="lp-trust mt-7">{trustPoints.map(t=><article key={t.title}><strong>{t.title}</strong><p>{t.body}</p></article>)}</div></section>
   <section className="lp-phone mt-14">
    <div className="lp-handset" aria-hidden="true"><div className="lp-handset-screen"><i/><i/><i/><i/></div></div>
    <div><h2>CareNest on your phone</h2>
     <p className="mt-4 max-w-md">The whole of CareNest works in your phone&rsquo;s browser — book a visit, join a video consultation and keep prescriptions in one place. There is no app to install.</p>
     <div className="mt-7 flex flex-wrap gap-3"><Link href="/sign-up" className="care-button">Create an account</Link>
      <Link href="/search" className="care-button-secondary">Find a doctor</Link></div></div></section>
  </div><SiteFooter/>
 </main>
}
