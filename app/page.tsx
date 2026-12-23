import Link from 'next/link'
import {Suspense} from 'react'
import {SiteHeader} from '@/components/site-header'
import {SiteFooter} from '@/components/site-footer'
import {HomeSearch} from '@/components/home-search'
import {ScrollRow} from '@/components/scroll-row'
import {initialsOf} from '@/components/avatar'
import {photos,photoUrl} from '@/lib/images'
import {searchDoctors,type DoctorRow} from '@/lib/db/sql'
import {openDays} from '@/lib/db/slots'
import {dayTiles} from '@/lib/availability'
import {currentUser} from '@/lib/auth'
import {nextHomeAppointment} from '@/lib/db/home'
import {istDateKey,slotDay,slotTime} from '@/lib/slot-format'
import {glossary,services,trustPoints} from '@/lib/content'
export const dynamic='force-dynamic'

/* Photographs stand for a kind of service, never for a named person. */
const servicePhoto:Record<string,(typeof photos)[keyof typeof photos]>={doctors:photos.reception,video:photos.teleconsult,labs:photos.lab,surgeries:photos.theatre,'home-care':photos.heroConsult,pets:photos.petDog}
const homeCareLinks=[
 {href:'/home-care/request?service=nursing',label:'Nurses at home'},
 {href:'/home-care#services',label:'Home visits and care homes'},
 {href:'/home-care?for=pet',label:'Home care for pets'},
]
/* Search by reason, for someone who knows the symptom but not which kind of
   doctor treats it. Spellings differ between listings, so each reason names
   every spelling it may be filed under. */
const reasons=[
 {label:'Fever, cold or cough',specialities:['General Physician']},
 {label:'Skin, hair or acne',specialities:['Dermatologist']},
 {label:'Child not feeling well',specialities:['Paediatrician','Pediatrician']},
 {label:'Women’s health',specialities:['Gynaecologist','Gynecologist']},
 {label:'Bone or joint pain',specialities:['Orthopaedic','Orthopedist','Orthopaedist']},
 {label:'Stress or low mood',specialities:['Psychiatrist']},
]

export default async function HomePage(){
 const doctors=searchDoctors({kind:'human',sort:'rating',limit:1000})
 doctors.catch(()=>{}) // Reported where it is awaited, below.
 const user=await currentUser(),next=user?await nextHomeAppointment(user.id):undefined
 const paying=next?.status==='requested'&&next.payment_required
 return <main className="min-h-screen bg-background"><SiteHeader/>
  {next&&<section className="home-next" aria-label="Your next appointment"><div className="care-container">
   <div><h2>{next.doctor_name}, {slotDay(next.starts_at)} at {slotTime(next.starts_at)} IST</h2><p className="text-sm text-muted-foreground">{next.status==='requested'?(next.payment_required?'Waiting for your payment':'Waiting for the clinic to confirm'):'Confirmed'}</p></div>
   <Link href={paying?`/account/checkout/${encodeURIComponent(next.id)}`:'/account'} className={paying?'care-button':'care-secondary'}>{paying?'Continue to payment':'View visit'}</Link>
  </div></section>}

  <section className="home-hero"><div className="care-container">
   {user?.name&&<p className="mb-3">Welcome back, {user.name.trim().split(/\s+/)[0]}</p>}
   <h1>Find a doctor and book a time</h1>
   <p>Search by speciality, reason or name. You see the consultation fee before you ask for an appointment.</p>
   <HomeSearch/>
   <nav aria-label="Other ways to get care" className="home-shortcuts"><Link href="/search">All doctors</Link><Link href="/search?video=1">Video consultation</Link><Link href="/home-care">Home care</Link><Link href="/labs">Lab tests</Link><Link href="/pets">Pet care</Link></nav>
  </div></section>

  <Suspense fallback={<SpecialitiesLoading/>}><Specialities doctors={doctors}/></Suspense>
  <section className="band band-grey" aria-labelledby="soon-title"><div className="care-container"><Suspense fallback={<SoonLoading/>}><AvailableSoon doctors={doctors}/></Suspense></div></section>

  <section className="band" aria-labelledby="services-title"><div className="care-container">
   <h2 id="services-title" className="mb-5">What you can arrange on Mend</h2>
   <div className="service-rows">{services.map(s=><article key={s.slug}>
    <img src={photoUrl(servicePhoto[s.slug],160,1)} srcSet={`${photoUrl(servicePhoto[s.slug],160,1)} 1x, ${photoUrl(servicePhoto[s.slug],320,1)} 2x`} alt="" width={160} height={160} loading="lazy" decoding="async" style={{objectPosition:servicePhoto[s.slug].focus}}/>
    <div><h3><Link href={s.href}>{s.name}</Link></h3><p>{s.oneLine}</p>
     {s.slug==='home-care'&&<ul>{homeCareLinks.map(l=><li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}</ul>}</div>
   </article>)}</div>
  </div></section>

  <section className="band band-grey"><div className="care-container split">
   <div><h2 className="mb-4">What Mend checks, and what it does not claim</h2>
    <dl className="defs">{trustPoints.map(t=><div key={t.title}><dt>{t.title}</dt><dd>{t.body}</dd></div>)}</dl></div>
   <div><h2 className="mb-4">What the words on your appointment mean</h2>
    <dl className="defs">{glossary.map(g=><div key={g.term}><dt>{g.term}</dt><dd>{g.plain}</dd></div>)}</dl>
    <Link href="/help" className="care-text-link mt-2">Visit the help centre</Link></div>
  </div></section>

  <section className="band"><div className="care-container split">
   <div><h2>For doctors and clinics</h2><p className="mt-3 max-w-md text-muted-foreground">Publish your hours, accept appointment requests and keep records of each visit. Your registration is checked before your profile is listed.</p>
    <div className="mt-5 flex flex-wrap gap-3"><Link href="/for-providers" className="care-secondary">Mend for clinics</Link><Link href="/join" className="care-secondary">Register your practice</Link></div></div>
   <div><h2>Use Mend in your phone’s browser</h2><p className="mt-3 max-w-md text-muted-foreground">Book visits, join video consultations and read your prescriptions from the same account. There is no app to install.</p>
    {!user&&<Link href="/sign-up" className="care-secondary mt-5">Create an account</Link>}</div>
  </div></section>
  <SiteFooter/>
 </main>
}

async function Specialities({doctors}:{doctors:Promise<DoctorRow[]>}){
 const counts=new Map<string,number>()
 for(const d of await doctors)counts.set(d.speciality,(counts.get(d.speciality)??0)+1)
 const list=[...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))
 return <section className="band"><div className="care-container">
  {list.length>0&&<div className="mb-10"><div className="band-head"><h2>Doctors by speciality</h2><Link href="/search" className="care-text-link">See all doctors</Link></div>
   <nav aria-label="Doctors by speciality" className="link-grid">{list.map(([name,count])=><Link key={name} href={`/search?speciality=${encodeURIComponent(name)}`}><span>{name}</span><span>{count} {count===1?'doctor':'doctors'}</span></Link>)}</nav></div>}
  <h2 className="mb-2">Common reasons to book</h2>
  <p className="mb-5 text-muted-foreground">Start here if you are not sure which doctor to see.</p>
  <nav aria-label="Common reasons to book" className="link-grid">{reasons.map(r=>{const speciality=r.specialities.find(s=>counts.has(s));return <Link key={r.label} href={speciality?`/search?speciality=${encodeURIComponent(speciality)}`:`/search?q=${encodeURIComponent(r.specialities[0])}`}><span>{r.label}</span><span>{speciality??r.specialities[0]}</span></Link>})}</nav>
 </div></section>
}

const TILES=4
async function AvailableSoon({doctors}:{doctors:Promise<DoctorRow[]>}){
 const all=(await doctors).filter(d=>!d.catalogue_only),open=await openDays(all.map(d=>d.id)),today=istDateKey(new Date())
 const soon=all.map(doctor=>{const tiles=dayTiles(open[doctor.id]??{},today);return {doctor,tiles,first:tiles.findIndex(t=>t.open>0)}})
  .filter(d=>d.first>=0).sort((a,b)=>a.first-b.first).slice(0,9)
 if(!soon.length)return <><h2 id="soon-title">Doctors with times this week</h2><p className="mt-3 max-w-xl text-muted-foreground">No doctor has published an open time for the next seven days. You can still read profiles and fees.</p><div className="mt-5 flex flex-wrap gap-3"><Link href="/search" className="care-secondary">See all doctors</Link><Link href="/help" className="care-secondary">Get help</Link></div></>
 return <ScrollRow heading={<h2 id="soon-title">Doctors with times this week</h2>} label="Doctors with times this week">{soon.map(({doctor,tiles,first})=>{
  const from=first<TILES?0:tiles.length-TILES,profile=`/doctor/${doctor.slug}`
  return <article key={doctor.id} className="soon">
   <div className="soon-who"><span className="soon-face" aria-hidden="true">{initialsOf(doctor.name)}</span><div className="min-w-0"><h3><Link href={profile}>{doctor.name}</Link></h3><p>{doctor.speciality}</p></div></div>
   <p className="soon-facts">{doctor.clinic||'Clinic details on profile'}{doctor.locality&&`, ${doctor.locality}`}<br/><strong>₹{doctor.fee.toLocaleString('en-IN')}</strong> consultation fee{doctor.is_demo&&<><br/>Sample profile</>}</p>
   <div className="soon-days">{tiles.slice(from,from+TILES).map(t=>t.open
     ?<Link key={t.day} href={`${profile}?date=${t.day}#book`} aria-label={`${t.weekday} ${t.date}, open times with ${doctor.name}`}><strong>{t.weekday}</strong><span>{t.date}</span><span>Open</span></Link>
     :<div key={t.day}><span>{t.weekday}</span><span>{t.date}</span><span>No times</span></div>)}
    <Link href={profile} className="soon-more" aria-label={`More times with ${doctor.name}`}><span>More</span></Link></div>
  </article>})}</ScrollRow>
}

function SpecialitiesLoading(){return <section className="band" role="status" aria-label="Loading specialities"><div className="care-container"><div className="bone h-8 w-64"/><div className="link-grid mt-7" aria-hidden="true">{Array.from({length:8},(_,i)=><div key={i} className="flex h-[3.3rem] items-center border-b border-border"><span className="bone h-4 w-40"/></div>)}</div><div className="bone mt-10 h-8 w-64"/><div className="mt-5 h-48"/></div></section>}
function SoonLoading(){return <div role="status" aria-label="Loading doctors with open times"><h2 id="soon-title" className="mb-6">Doctors with times this week</h2><div className="scroll-row" aria-hidden="true">{[0,1,2].map(i=><div key={i} className="soon h-[20.5rem]"><div className="soon-who"><span className="soon-face"/><span className="bone h-5 w-40"/></div><div className="soon-days">{[0,1,2,3,4].map(n=><div key={n}/>)}</div></div>)}</div></div>}
