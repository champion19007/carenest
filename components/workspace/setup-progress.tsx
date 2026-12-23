import Link from 'next/link'
import {Check} from 'lucide-react'
import type {SetupStep} from '@/lib/practice-setup'

/** Clinic setup as a share of the whole, with a link to each part still missing. */
export function SetupProgress({steps}:{steps:SetupStep[]}){
 const done=steps.filter(s=>s.done).length,percent=Math.round(done/steps.length*100)
 return <section className="setup" aria-labelledby="setup-title">
  <div className="setup-head"><h2 id="setup-title">Clinic setup is {percent}% complete</h2><p>{done} of {steps.length} done</p></div>
  <progress value={done} max={steps.length} aria-labelledby="setup-title"/>
  <ul>{steps.map(s=><li key={s.label}>{s.done
   ?<div className="setup-done"><Check aria-hidden="true"/><span>{s.label}<span className="sr-only"> (done)</span></span></div>
   :<Link href={s.href}><i aria-hidden="true"/><span><strong>{s.label}</strong><small>{s.detail}</small></span></Link>}</li>)}</ul>
 </section>
}
