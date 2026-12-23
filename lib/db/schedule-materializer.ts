import type {Db} from './adapters'
/** A patient may start at any five-minute mark inside the clinic's hours. */
export const STEP_MINUTES=5
/** Rules are explicitly published by the clinic. Date anchoring uses the IST day. */
// ponytail: one row per possible start (about 130 a doctor a day, pruned by maintenance); compute them from the rules if doctors reach the thousands.
export async function materializeSlots(d:Db,doctorId:string,days=7,now=new Date()):Promise<void> {
  const ist=new Date(now.getTime()+330*60000)
  const rules=await d.query<{weekday:number;day:string|null;start_minute:number;end_minute:number;duration_minutes:number}>('SELECT weekday,day,start_minute,end_minute,duration_minutes FROM provider.open_windows WHERE doctor_id=$1 ORDER BY day NULLS FIRST',[doctorId])
  const exceptions=await d.query<{day:string;closed:boolean}>('SELECT day,closed FROM provider.schedule_exceptions WHERE doctor_id=$1',[doctorId])
  const closed=new Set(exceptions.filter(e=>e.closed).map(e=>String(e.day).slice(0,10)))
  const values:unknown[]=[],rows:string[]=[],seen=new Set<number>()
  for(let day=0;day<Math.min(14,Math.max(1,days));day++) {
    const localDate=new Date(Date.UTC(ist.getUTCFullYear(),ist.getUTCMonth(),ist.getUTCDate()+day)),key=localDate.toISOString().slice(0,10)
    if(closed.has(key))continue
    for(const rule of rules.filter(r=>r.day?String(r.day).slice(0,10)===key:r.weekday===localDate.getUTCDay())) {
      for(let minute=Math.ceil(rule.start_minute/STEP_MINUTES)*STEP_MINUTES;minute+rule.duration_minutes<=rule.end_minute;minute+=STEP_MINUTES) {
        const start=new Date(localDate.getTime()+(minute-330)*60000)
        // Extra hours may overlap the weekly ones; one insert cannot hold the same start twice.
        if(start<=now||seen.has(start.getTime()))continue
        seen.add(start.getTime())
        const end=new Date(start.getTime()+rule.duration_minutes*60000),base=values.length
        rows.push(`($${base+1},$${base+2},$${base+3},$${base+4})`)
        values.push(`slot_${doctorId}_${start.getTime()}`,doctorId,start.toISOString(),end.toISOString())
      }
    }
  }
  if(rows.length) await d.query(`INSERT INTO provider.appointment_slots(slot_id,doctor_id,slot_start,slot_end) VALUES ${rows.join(',')}
    ON CONFLICT(doctor_id,slot_start) DO UPDATE SET status='AVAILABLE',slot_end=EXCLUDED.slot_end WHERE provider.appointment_slots.status='BLOCKED'`,values)
}
