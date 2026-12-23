/** Pieces the waiting room and the live call share. Nothing here may import LiveKit: the waiting room loads without it. */
import {initialsOf} from './avatar'

export type CallPeer={name:string;detail:string}
export type MediaChoice={camera:boolean;microphone:boolean;cameraId?:string;microphoneId?:string}
export type EndReason='left'|'revoked'|'closed'|'elsewhere'|'unverified'|'failed'|'lost'

/** Browser media errors, in words a patient can act on. */
export function mediaMessage(error:unknown,kind:'camera'|'microphone'){
 const name=(error as {name?:string}|null)?.name
 if(name==='NotAllowedError'||name==='SecurityError')return `Your browser is blocking the ${kind}. Allow it for this site in your browser or phone settings, then turn it on again.`
 if(name==='NotFoundError'||name==='OverconstrainedError')return `We could not find a ${kind}. Connect one or choose another, then try again.`
 if(name==='NotReadableError'||name==='AbortError')return `Another app is using your ${kind}. Close it, then try again.`
 if(name==='TypeError'||name==='DeviceUnsupportedError')return `This browser cannot use your ${kind} here. Open this page in an up-to-date Chrome or Safari.`
 return `Your ${kind} did not start. Try again, or choose a different one.`
}

export function PeerInitials({name,small=false}:{name:string;small?:boolean}){
 return <span className={small?'vc-initials vc-initials-small':'vc-initials'} aria-hidden="true">{initialsOf(name)}</span>
}

export function DeviceSelect({label,devices,value,onChange}:{label:string;devices:MediaDeviceInfo[];value?:string;onChange:(id:string)=>void}){
 // Before permission is granted browsers list devices with no id, so there is nothing to choose between yet.
 const known=devices.filter(device=>device.deviceId)
 return <label className="vc-device"><span>{label}</span><select value={known.some(d=>d.deviceId===value)?value:known[0]?.deviceId??''} disabled={!known.length} onChange={event=>onChange(event.target.value)}>{known.length?known.map((device,i)=><option key={device.deviceId} value={device.deviceId}>{device.label||`${label} ${i+1}`}</option>):<option value="">Turn it on to choose</option>}</select></label>
}
