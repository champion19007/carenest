import type {Metadata} from 'next'
import Link from 'next/link'
import {requireUser} from '@/lib/auth'
import {getDb,ensureSchema} from '@/lib/db/client'
import {notFound} from 'next/navigation'
import {LivekitConsultation} from '@/components/livekit-consultation'
import {hostedDemoVideoHostId} from '@/lib/demo-booking'
import {localMode} from '@/lib/secrets'
import {slotDay,slotTime} from '@/lib/slot-format'
export const dynamic='force-dynamic'
export const metadata:Metadata={title:'Video consultation · Mend',robots:{index:false}}
type Row={user_id:string;starts_at:string;ends_at:string;doctor_name:string;speciality:string;patient_name:string|null;seen_for:string|null;video_provider:string;room_provider:string|null;is_demo:boolean}
export default async function Consultation({params}:{params:Promise<{bookingId:string}>}){
 const {bookingId}=await params,u=await requireUser('/consult/'+bookingId);await ensureSchema()
 const b=await getDb().one<Row>(`SELECT b.user_id,b.starts_at,b.ends_at,d.name doctor_name,d.speciality,patient.name patient_name,coalesce(p.name,f.name) seen_for,d.video_provider,d.is_demo,r.provider room_provider FROM patient.bookings b JOIN provider.doctors d ON d.id=b.doctor_id JOIN patient.users patient ON patient.id=b.user_id
 LEFT JOIN patient.family_members f ON f.id=b.patient_for AND f.user_id=b.user_id LEFT JOIN patient.pets p ON p.id=b.pet_id AND p.owner_id=b.user_id
 LEFT JOIN video_sessions r ON r.booking_id=b.id AND r.revision=b.revision WHERE b.id=$1 AND b.kind='video' AND (b.user_id=$2 OR d.user_id=$2 OR(d.is_demo AND $3::text=$2))`,[bookingId,u.id,hostedDemoVideoHostId()]);if(!b)notFound()
 const provider=b.room_provider??b.video_provider,isPatient=b.user_id===u.id,hostedDemo=b.is_demo&&!localMode()
 // In the hosted demo the patient meets a test host, not the sample doctor, and the host is not shown the patient's name.
 const peer=isPatient?hostedDemo?{name:'Demo host',detail:'Test host, not a clinician'}:{name:b.doctor_name,detail:b.is_demo?`${b.speciality}, sample profile`:b.speciality}
  :hostedDemo?{name:'Test patient',detail:'The account that booked this demo'}:{name:b.patient_name||'Patient',detail:b.seen_for&&b.seen_for!==b.patient_name?`Appointment for ${b.seen_for}`:'Patient'}
 const back=isPatient?{href:'/account',label:'Your appointments'}:hostedDemo?{href:'/account/demo-video',label:'Demo video calls'}:{href:'/practice',label:'Back to your practice'}
 return <main className="care-container py-8"><Link href={back.href} className="vc-back">{back.label}</Link><h1 className="mt-4 text-3xl">{b.is_demo?'Demo video call':'Video consultation'}</h1>{provider==='livekit'?<LivekitConsultation bookingId={bookingId} demo={b.is_demo} peer={peer} when={`${slotDay(b.starts_at)}, ${slotTime(b.starts_at)} to ${slotTime(b.ends_at)} IST`} back={back}/>:provider==='google'?<><p className="my-5">This appointment uses the clinician’s connected Google Meet account.</p><a className="care-button" href={`/api/video/${bookingId}/join`}>Join Google Meet</a></>:<p className="mt-5">This appointment uses a retired video service. Contact the clinic to rebook using LiveKit.</p>}</main>
}
