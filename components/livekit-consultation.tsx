'use client'
import {useCallback,useEffect,useRef,useState} from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import {Mic,MicOff,Video,VideoOff} from 'lucide-react'
import {DeviceSelect,PeerInitials,mediaMessage,type CallPeer,type EndReason,type MediaChoice} from './video-call-media'
import '@/app/video-call.css'

const loadCall=()=>import('./video-call')
const VideoCall=dynamic(loadCall,{ssr:false})

type Credentials={serverUrl:string;participantToken:string}
type Access={ok:true;credentials:Credentials}|{ok:false;error:string;transient:boolean;retryMs:number}
export type ConsultationProps={bookingId:string;demo?:boolean;peer:CallPeer;when:string;back:{href:string;label:string}}

// Joining may wait on a cold server and a new room; a re-check during a call should fail sooner.
const CHECK_EVERY=20_000,RETRY_AFTER=4_000,JOIN_TIMEOUT=30_000,CHECK_TIMEOUT=12_000

/** Asks the server for permission to be in this call. Used to join, then repeatedly while connected. */
async function requestAccess(bookingId:string,timeout:number):Promise<Access>{
 try{
  const response=await fetch(`/api/video/${encodeURIComponent(bookingId)}/livekit`,{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',cache:'no-store',signal:AbortSignal.timeout(timeout)})
  const body=await response.json().catch(()=>({}))
  if(response.ok&&body.participantToken)return {ok:true,credentials:body}
  // A busy or restarting server has not refused anyone. Every other answer is a refusal.
  return {ok:false,error:body.error??'The call could not be joined.',transient:response.ok||response.status===429||response.status>=500,retryMs:Math.min(Number(response.headers.get('Retry-After'))*1000||RETRY_AFTER,CHECK_EVERY)}
 }catch{return {ok:false,error:'We could not reach Mend. Check your internet connection, then try again.',transient:true,retryMs:RETRY_AFTER}}
}

const endings:Record<EndReason,[title:string,text:string]>={
 left:['You left the call','You can rejoin while the appointment is active.'],
 revoked:['Call access changed','Return to your appointments or contact the clinic.'],
 closed:['This call was closed','The appointment ended or was changed. Check your appointments, or contact the clinic.'],
 elsewhere:['The call moved to another tab or device','You joined this call somewhere else, so it stopped here.'],
 unverified:['We lost touch with Mend','We could not confirm your access to this call, so we ended it. Rejoin when your connection recovers.'],
 failed:['The call did not connect','Our video service could not be reached. Check your connection and try again. If it keeps happening, contact the clinic.'],
 lost:['Your connection dropped','Rejoin when your connection recovers. The other person can wait for you.'],
}

export function LivekitConsultation({bookingId,demo=false,peer,when,back}:ConsultationProps){
 const [call,setCall]=useState<{credentials:Credentials;media:MediaChoice}|null>(null),[ended,setEnded]=useState<EndReason|null>(null),[connected,setConnected]=useState(false),[busy,setBusy]=useState(false),[problem,setProblem]=useState('')
 // Kept only until a call connects, so retrying a failed join does not silently switch off what the person had turned on.
 const [choice,setChoice]=useState<MediaChoice>()
 const reached=useRef(false)
 const onConnected=useCallback(()=>{reached.current=true;setChoice(undefined);setConnected(true)},[])
 const onEnd=useCallback((reason:EndReason)=>{setCall(null);setConnected(false);setEnded(value=>value??(reason==='lost'&&!reached.current?'failed':reason))},[])
 // Token expiry does not end a connected call, so keep asking. A refusal ends it at once; an unanswered check gets two quick retries, then ends it too.
 useEffect(()=>{
  if(!connected)return
  let stopped=false,timer:ReturnType<typeof setTimeout>
  const check=async(retries:number)=>{
   const access=await requestAccess(bookingId,CHECK_TIMEOUT)
   if(stopped)return
   if(access.ok)timer=setTimeout(check,CHECK_EVERY,0)
   else if(access.transient&&retries<2)timer=setTimeout(check,access.retryMs,retries+1)
   else onEnd(access.transient?'unverified':'revoked')
  }
  timer=setTimeout(check,CHECK_EVERY,0)
  return()=>{stopped=true;clearTimeout(timer)}
 },[connected,bookingId,onEnd])
 async function join(media:MediaChoice){
  if(busy)return
  setBusy(true);setProblem('')
  try{
   // Code first, token second: the token lives 30 seconds and a slow phone can spend that long downloading.
   await loadCall()
   const access=await requestAccess(bookingId,JOIN_TIMEOUT)
   reached.current=false
   setChoice(media)
   if(access.ok)setCall({credentials:access.credentials,media});else setProblem(access.error)
  }catch{setProblem('The call screen did not finish loading. Check your internet connection, then try again.')}finally{setBusy(false)}
 }
 if(call)return <VideoCall serverUrl={call.credentials.serverUrl} token={call.credentials.participantToken} media={call.media} peer={peer} demo={demo} onConnected={onConnected} onEnd={onEnd}/>
 if(ended)return <Ended reason={ended} back={back} rejoin={()=>{setProblem('');setEnded(null)}}/>
 return <Lobby initial={choice} demo={demo} peer={peer} when={when} busy={busy} problem={problem} join={join}/>
}

function Ended({reason,back,rejoin}:{reason:EndReason;back:{href:string;label:string};rejoin:()=>void}){
 const heading=useRef<HTMLHeadingElement>(null),[title,text]=endings[reason],retryFirst=reason==='lost'||reason==='failed'||reason==='unverified'
 useEffect(()=>heading.current?.focus(),[])
 return <section className="vc-ended"><h2 ref={heading} tabIndex={-1} style={{outline:'none'}}>{title}</h2><p>{text}</p><div className="vc-actions"><Link href={back.href} className={retryFirst?'care-secondary':'care-button'}>{back.label}</Link><button type="button" className={retryFirst?'care-button':'care-secondary'} style={retryFirst?{order:-1}:undefined} onClick={rejoin}>{reason==='left'||reason==='elsewhere'?'Rejoin the call':'Try again'}</button></div></section>
}

function Lobby({initial,demo,peer,when,busy,problem,join}:{initial?:MediaChoice;demo:boolean;peer:CallPeer;when:string;busy:boolean;problem:string;join:(media:MediaChoice)=>void}){
 const [camera,setCamera]=useState(initial?.camera??false),[microphone,setMicrophone]=useState(initial?.microphone??false),[cameraId,setCameraId]=useState(initial?.cameraId),[microphoneId,setMicrophoneId]=useState(initial?.microphoneId)
 const [devices,setDevices]=useState<MediaDeviceInfo[]>([]),[errors,setErrors]=useState<{camera?:string;microphone?:string}>({}),[ready,setReady]=useState(false)
 const video=useRef<HTMLVideoElement>(null),level=useRef<HTMLSpanElement>(null)
 const refresh=useCallback(()=>navigator.mediaDevices?.enumerateDevices().then(setDevices).catch(()=>{}),[])
 useEffect(()=>{void refresh();navigator.mediaDevices?.addEventListener('devicechange',refresh);return()=>navigator.mediaDevices?.removeEventListener('devicechange',refresh)},[refresh])
 /** Opens one device and guarantees it is released, even if permission arrives after the person changed their mind. */
 const open=useCallback((kind:'camera'|'microphone',constraints:MediaStreamConstraints,use:(stream:MediaStream)=>()=>void)=>{
  let closed=false,release=()=>{}
  setErrors(value=>({...value,[kind]:undefined}))
  const failed=(error:unknown)=>{if(closed)return;setErrors(value=>({...value,[kind]:mediaMessage(error,kind)}));(kind==='camera'?setCamera:setMicrophone)(false)}
  // Without HTTPS browsers remove mediaDevices altogether.
  if(!navigator.mediaDevices?.getUserMedia)failed(new TypeError())
  else navigator.mediaDevices.getUserMedia(constraints).then(stream=>{
   const stop=()=>stream.getTracks().forEach(track=>track.stop())
   if(closed)return stop()
   const done=use(stream);release=()=>{done();stop()};void refresh()
  }).catch(failed)
  return()=>{closed=true;release()}
 },[refresh])
 useEffect(()=>{
  if(!camera)return
  return open('camera',{video:{deviceId:cameraId?{exact:cameraId}:undefined,facingMode:cameraId?undefined:'user',width:{ideal:960},height:{ideal:540}}},stream=>{
   if(video.current)video.current.srcObject=stream
   setReady(true)
   return()=>setReady(false)
  })
 },[camera,cameraId,open])
 useEffect(()=>{
  if(!microphone)return
  return open('microphone',{audio:{deviceId:microphoneId?{exact:microphoneId}:undefined}},stream=>{
   const context=new AudioContext(),analyser=context.createAnalyser(),samples=new Float32Array(analyser.fftSize)
   context.createMediaStreamSource(stream).connect(analyser)
   // Written straight to the element: a level meter must not re-render the page ten times a second.
   const timer=setInterval(()=>{analyser.getFloatTimeDomainData(samples);const loud=Math.sqrt(samples.reduce((sum,n)=>sum+n*n,0)/samples.length);if(level.current)level.current.style.transform=`scaleX(${Math.min(1,loud*6)})`},100)
   return()=>{clearInterval(timer);void context.close()}
  })
 },[microphone,microphoneId,open])
 // Browsers hide device ids until permission is given; until then there is nothing to choose.
 const ofKind=(kind:MediaDeviceKind)=>devices.filter(device=>device.kind===kind&&device.deviceId),cameras=ofKind('videoinput'),microphones=ofKind('audioinput')
 return <section className="vc-lobby">
  <div>
   <div className="dark vc-preview"><video ref={video} autoPlay playsInline muted hidden={!ready} aria-label="Your camera preview"/>{!ready&&<div className="vc-preview-off"><VideoOff size={28} aria-hidden="true"/><p>{camera?'Starting your camera…':'Your camera is off'}</p></div>}</div>
   <div className="vc-toggles">
    <button type="button" aria-label="Camera" aria-pressed={camera} onClick={()=>setCamera(!camera)}>{camera?<Video size={20} aria-hidden="true"/>:<VideoOff size={20} aria-hidden="true"/>}<span aria-hidden="true">{camera?'Camera on':'Camera off'}</span></button>
    <button type="button" aria-label="Microphone" aria-pressed={microphone} onClick={()=>setMicrophone(!microphone)}>{microphone?<Mic size={20} aria-hidden="true"/>:<MicOff size={20} aria-hidden="true"/>}<span aria-hidden="true">{microphone?'Mic on':'Mic off'}</span></button>
   </div>
   {microphone&&<><div className="vc-level" aria-hidden="true"><span ref={level}/></div><p className="vc-hint">Say something. The bar moves when we can hear you.</p></>}
   <div role="alert">{[errors.camera,errors.microphone].map(text=>text&&<p key={text} className="vc-problem mt-3">{text}</p>)}</div>
  </div>
  <div>
   <h2>{demo?'Ready for the demo call?':'Ready for your consultation?'}</h2>
   <div className="vc-meeting mt-4"><PeerInitials name={peer.name} small/><div><strong>{peer.name}</strong><p>{peer.detail}</p><p>{when}</p></div></div>
   <div className="vc-devices">{cameras.length>0&&<DeviceSelect label="Camera" devices={cameras} value={cameraId} onChange={setCameraId}/>}{microphones.length>0&&<DeviceSelect label="Microphone" devices={microphones} value={microphoneId} onChange={setMicrophoneId}/>}</div>
   <button type="button" className="care-button vc-join" disabled={busy} onClick={()=>join({camera,microphone,cameraId,microphoneId})}>{busy?'Preparing call…':demo?'Join demo video call':'Join video consultation'}</button>
   <div role="alert">{problem&&<p className="vc-problem mt-3">{problem}</p>}</div>
   <p className="vc-hint">{camera||microphone?'You can turn these on or off at any time during the call.':'Your camera and microphone start off. You can turn them on here or during the call.'}</p>
   <p className="vc-small">{demo?'Demonstration only: the booked patient account and designated test host can join. No medical consultation is provided.':'Only the booked patient or pet owner and assigned clinician can join.'} Recording, chat and screen sharing are disabled. This call is not for emergencies.</p>
  </div>
 </section>
}
