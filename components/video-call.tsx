'use client'
/** The live call. Loaded only after someone presses Join, because LiveKit is most of this page's JavaScript. */
import {memo,useCallback,useEffect,useMemo,useRef,useState} from 'react'
import {LiveKitRoom,RoomAudioRenderer,VideoTrack,useAudioPlayback,useConnectionQualityIndicator,useConnectionState,useLocalParticipant,useMediaDeviceSelect,useRemoteParticipants,useRoomContext,useTracks} from '@livekit/components-react'
import {AudioPresets,ConnectionError,ConnectionErrorReason,ConnectionQuality,ConnectionState,DisconnectReason,MediaDeviceFailure,RoomEvent,Track,VideoPresets,type LocalVideoTrack,type Participant,type RoomOptions} from 'livekit-client'
import {Maximize,Mic,MicOff,Minimize,PhoneOff,Settings,SwitchCamera,Video,VideoOff,Volume2} from 'lucide-react'
import {DeviceSelect,PeerInitials,mediaMessage,type CallPeer,type EndReason,type MediaChoice} from './video-call-media'

const capture=VideoPresets.h540
/** Tuned for phones on weak connections: 540p at most, one 180p fallback layer, and layers nobody is watching are paused. */
const roomOptions:RoomOptions={
 adaptiveStream:true,dynacast:true,
 videoCaptureDefaults:{resolution:capture.resolution,facingMode:'user'},
 audioCaptureDefaults:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},
 publishDefaults:{simulcast:true,videoEncoding:capture.encoding,videoSimulcastLayers:[VideoPresets.h180],audioPreset:AudioPresets.speech,dtx:true,red:true},
}
/** Slow networks need longer than LiveKit's 15 seconds, but the join token itself expires after 30. */
const connectOptions={websocketTimeout:25_000,peerConnectionTimeout:25_000}
const muteEvents=[RoomEvent.TrackMuted,RoomEvent.TrackUnmuted],presenceEvents=[...muteEvents,RoomEvent.TrackPublished,RoomEvent.TrackUnpublished]

function endReason(reason?:DisconnectReason):EndReason{
 if(reason===DisconnectReason.CLIENT_INITIATED)return 'left'
 if(reason===DisconnectReason.DUPLICATE_IDENTITY)return 'elsewhere'
 if(reason===DisconnectReason.ROOM_DELETED||reason===DisconnectReason.PARTICIPANT_REMOVED)return 'closed'
 return 'lost'
}

export type VideoCallProps={serverUrl:string;token:string;peer:CallPeer;demo:boolean;media:MediaChoice;onConnected:()=>void;onEnd:(reason:EndReason)=>void}

export default function VideoCall({serverUrl,token,peer,demo,media,onConnected,onEnd}:VideoCallProps){
 const dialog=useRef<HTMLDialogElement>(null),[notice,setNotice]=useState('')
 // LiveKitRoom reconnects whenever these change identity, so they must stay stable for the whole call.
 const audio=useMemo(()=>media.microphone&&{deviceId:media.microphoneId},[media]),video=useMemo(()=>media.camera&&{deviceId:media.cameraId,resolution:capture.resolution},[media])
 const disconnected=useCallback((reason?:DisconnectReason)=>onEnd(endReason(reason)),[onEnd])
 const failed=useCallback((error:Error)=>{if(error instanceof ConnectionError&&error.reason!==ConnectionErrorReason.Cancelled)onEnd('failed')},[onEnd])
 const deviceFailed=useCallback((failure?:MediaDeviceFailure,kind?:MediaDeviceKind)=>{
  const name=failure===MediaDeviceFailure.PermissionDenied?'NotAllowedError':failure===MediaDeviceFailure.NotFound?'NotFoundError':failure===MediaDeviceFailure.DeviceInUse?'NotReadableError':''
  setNotice(mediaMessage({name},kind==='audioinput'?'microphone':'camera'))
 },[])
 // A modal dialog keeps keyboard and screen reader focus inside the call without a focus-trap library.
 useEffect(()=>{const element=dialog.current;if(element&&!element.open)element.showModal();return()=>element?.close()},[])
 return <dialog ref={dialog} className="dark vc-dialog" aria-label={`${demo?'Demo video call':'Video call'} with ${peer.name}`} onCancel={event=>event.preventDefault()} onClose={()=>{if(dialog.current?.isConnected)dialog.current.showModal()}}>
  <LiveKitRoom className="vc-room" serverUrl={serverUrl} token={token} connect audio={audio} video={video} options={roomOptions} connectOptions={connectOptions} onConnected={onConnected} onDisconnected={disconnected} onError={failed} onMediaDeviceFailure={deviceFailed}>
   <Stage peer={peer} demo={demo} notice={notice} setNotice={setNotice}/>
   <RoomAudioRenderer/>
  </LiveKitRoom>
 </dialog>
}

function Stage({peer,demo,notice,setNotice}:{peer:CallPeer;demo:boolean;notice:string;setNotice:(text:string)=>void}){
 const room=useRoomContext(),state=useConnectionState(),remote=useRemoteParticipants({updateOnlyOn:presenceEvents})[0]
 const {localParticipant,isCameraEnabled,isMicrophoneEnabled}=useLocalParticipant()
 const tracks=useTracks([Track.Source.Camera],{updateOnlyOn:muteEvents}),theirs=tracks.find(t=>!t.participant.isLocal&&!t.publication.isMuted),mine=tracks.find(t=>t.participant.isLocal)
 const {canPlayAudio,startAudio}=useAudioPlayback(room)
 const [since,setSince]=useState<number|null>(null),[facing,setFacing]=useState<'user'|'environment'>('user')
 // LiveKit frees the camera only after saying goodbye to its server, which can be slow. The moment the call closes, stop it here.
 useEffect(()=>()=>room.localParticipant.trackPublications.forEach(publication=>publication.track?.stop()),[room])
 const present=Boolean(remote)
 useEffect(()=>{if(present)setSince(value=>value??Date.now())},[present])
 const connecting=state===ConnectionState.Connecting||state===ConnectionState.Disconnected,reconnecting=state===ConnectionState.Reconnecting||state===ConnectionState.SignalReconnecting
 const status=connecting?'Connecting…':reconnecting?'Your connection dropped. Reconnecting…':notice
 return <>
  <header className="vc-top">
   <div className="vc-who"><strong>{peer.name}</strong><span>{peer.detail}</span></div>
   <div className="vc-meta">{since&&<CallTimer since={since}/>}{!connecting&&<Quality participant={localParticipant}/>}</div>
  </header>
  <div className="vc-stage">
   {theirs?<VideoTrack trackRef={theirs} className="vc-remote" aria-label={`Video of ${peer.name}`}/>
    :<div className="vc-empty"><PeerInitials name={peer.name}/>
     {remote?<p>{peer.name}’s camera is off</p>:connecting?<p>Joining the call…</p>:since?<><p>{peer.name} left the call</p><small>If their connection dropped, they can rejoin. You can wait here.</small></>:<><p>Waiting for {peer.name}</p><small>You are in the right place. They will appear here when they join.</small></>}
    </div>}
   {remote&&!remote.isMicrophoneEnabled&&<span className="vc-muted"><MicOff size={16} aria-hidden="true"/>{peer.name} is muted</span>}
   <div className="vc-self">{mine&&isCameraEnabled?<VideoTrack trackRef={mine} data-mirror={facing==='user'||undefined} aria-label="Your camera"/>:<span className="vc-self-off"><VideoOff size={20} aria-hidden="true"/>Camera off</span>}<span className="vc-self-name">{!isMicrophoneEnabled&&<MicOff size={14} aria-label="Muted"/>}You</span></div>
   <div className="vc-status" role="status">{status&&<p>{status}</p>}</div>
   {!canPlayAudio&&<button type="button" className="vc-sound" onClick={()=>void startAudio()}><Volume2 size={20} aria-hidden="true"/>Turn on sound</button>}
   <Controls camera={isCameraEnabled} microphone={isMicrophoneEnabled} cameraTrack={mine?.publication.track as LocalVideoTrack|undefined} facing={facing} setFacing={setFacing} setNotice={setNotice}/>
  </div>
  <p className="vc-foot">{demo?'Demonstration only. No medical care is provided.':'Not for emergencies.'} This call is not recorded.</p>
 </>
}

function CallTimer({since}:{since:number}){
 const [now,setNow]=useState(since)
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer)},[])
 const total=Math.max(0,Math.floor((now-since)/1000)),two=(n:number)=>String(n).padStart(2,'0'),hours=Math.floor(total/3600)
 return <span role="timer" aria-label="Call length" className="vc-timer">{hours?hours+':':''}{two(Math.floor(total/60)%60)}:{two(total%60)}</span>
}

const Quality=memo(function Quality({participant}:{participant:Participant}){
 const {quality}=useConnectionQualityIndicator({participant})
 if(quality===ConnectionQuality.Unknown)return null
 const [bars,label]=quality===ConnectionQuality.Excellent?[3,'Good connection']:quality===ConnectionQuality.Good?[2,'Fair connection']:quality===ConnectionQuality.Poor?[1,'Weak connection']:[0,'No connection']
 return <span className="vc-quality" data-weak={Number(bars)<2||undefined}><svg viewBox="0 0 16 12" width="16" height="12" aria-hidden="true">{[0,1,2].map(i=><rect key={i} x={i*6} y={8-i*4} width="4" height={4+i*4} opacity={i<Number(bars)?1:.3}/>)}</svg><span>{label}</span></span>
})

function Controls({camera,microphone,cameraTrack,facing,setFacing,setNotice}:{camera:boolean;microphone:boolean;cameraTrack?:LocalVideoTrack;facing:'user'|'environment';setFacing:(value:'user'|'environment')=>void;setNotice:(text:string)=>void}){
 const room=useRoomContext(),busy=useRef(false),settings=useRef<HTMLButtonElement>(null)
 const [open,setOpen]=useState(false),[canFlip,setCanFlip]=useState(false),[full,setFull]=useState(false),[canFull,setCanFull]=useState(false)
 useEffect(()=>{setCanFull(document.fullscreenEnabled===true);const change=()=>setFull(Boolean(document.fullscreenElement));document.addEventListener('fullscreenchange',change);return()=>{document.removeEventListener('fullscreenchange',change);if(document.fullscreenElement)void document.exitFullscreen().catch(()=>{})}},[])
 // Only a phone or tablet has a front and a back camera; elsewhere the device list is the right control.
 useEffect(()=>{if(camera&&matchMedia('(pointer: coarse)').matches)navigator.mediaDevices.enumerateDevices().then(all=>setCanFlip(all.filter(d=>d.kind==='videoinput').length>1)).catch(()=>{})},[camera])
 async function run(kind:'camera'|'microphone',work:()=>Promise<unknown>){
  if(busy.current)return
  busy.current=true
  try{await work();setNotice('')}catch(error){setNotice(mediaMessage(error,kind))}finally{busy.current=false}
 }
 async function flip(){const next=facing==='user'?'environment':'user';await cameraTrack?.restartTrack({facingMode:next,resolution:capture.resolution});setFacing(next)}
 return <div className="vc-controls" onKeyDown={event=>{if(event.key==='Escape'&&open){event.preventDefault();setOpen(false);settings.current?.focus()}}}>
  {open&&<DevicePanel onError={setNotice}/>}
  <div className="vc-bar" role="group" aria-label="Call controls">
   <button type="button" aria-label="Microphone" aria-pressed={microphone} onClick={()=>run('microphone',()=>room.localParticipant.setMicrophoneEnabled(!microphone))}><i>{microphone?<Mic/>:<MicOff/>}</i><span aria-hidden="true">{microphone?'Mic on':'Mic off'}</span></button>
   <button type="button" aria-label="Camera" aria-pressed={camera} onClick={()=>run('camera',()=>room.localParticipant.setCameraEnabled(!camera))}><i>{camera?<Video/>:<VideoOff/>}</i><span aria-hidden="true">{camera?'Camera on':'Camera off'}</span></button>
   {canFlip&&camera&&<button type="button" onClick={()=>run('camera',flip)}><i><SwitchCamera/></i><span>Flip</span></button>}
   <button type="button" ref={settings} aria-expanded={open} onClick={()=>setOpen(!open)}><i><Settings/></i><span>Devices</span></button>
   {canFull&&<button type="button" className="vc-full" onClick={()=>void(full?document.exitFullscreen():document.querySelector('.vc-room')?.requestFullscreen())?.catch(()=>{})}><i>{full?<Minimize/>:<Maximize/>}</i><span>{full?'Exit full':'Full screen'}</span></button>}
   <button type="button" className="vc-end" onClick={()=>void room.disconnect()}><i><PhoneOff/></i><span>End call</span></button>
  </div>
 </div>
}

function DevicePanel({onError}:{onError:(text:string)=>void}){
 return <div className="vc-panel" role="group" aria-label="Choose devices"><RoomDevice kind="videoinput" label="Camera" onError={onError}/><RoomDevice kind="audioinput" label="Microphone" onError={onError}/>{'setSinkId' in HTMLMediaElement.prototype&&<RoomDevice kind="audiooutput" label="Speaker" onError={onError}/>}</div>
}
function RoomDevice({kind,label,onError}:{kind:MediaDeviceKind;label:string;onError:(text:string)=>void}){
 const {devices,activeDeviceId,setActiveMediaDevice}=useMediaDeviceSelect({kind})
 return <DeviceSelect label={label} devices={devices} value={activeDeviceId} onChange={id=>void setActiveMediaDevice(id).catch(error=>onError(kind==='audiooutput'?'That speaker could not be used. Choose another.':mediaMessage(error,kind==='videoinput'?'camera':'microphone')))}/>
}
