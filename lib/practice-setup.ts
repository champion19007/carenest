import {dayOffset} from './practice-calendar'

export type SetupStep={label:string;detail:string;href:string;done:boolean}

/** What a clinic still has to fill in, from what is already saved. */
export function setupSteps(p:{hours:number;contacts:number;profile:{phone:string;address:string;city:string;pinCode:string};catalogue:{kind:string}[]}):SetupStep[]{
 const has=(kind:string)=>p.catalogue.some(c=>c.kind===kind)
 return [
  {label:'Publish your consultation hours',detail:'Patients can only ask for times you have published.',href:'/practice/settings?tab=calendar',done:p.hours>0},
  {label:'Add your clinic phone and address',detail:'Printed on patient charts.',href:'/practice/settings?tab=profile',done:Boolean(p.profile.phone&&p.profile.address&&p.profile.city&&p.profile.pinCode)},
  {label:'Add your procedure fees',detail:'Keep the prices you charge in one list.',href:'/practice/settings?tab=PROCEDURE',done:has('PROCEDURE')},
  {label:'Save the medicines you prescribe often',detail:'Pick them from a list when you write a prescription.',href:'/practice/settings?tab=DRUG',done:has('DRUG')},
  {label:'Save a note or chart template',detail:'Start a visit note from your own wording.',href:'/practice/settings?tab=NOTE',done:has('NOTE')||has('TEMPLATE')},
  {label:'Add your first clinic patient',detail:'For people who call or walk in.',href:'/practice/patients?view=all&add=1',done:p.contacts>0},
 ]
}

export type ReportGroup='day'|'week'|'month'
/** Adds daily visit counts up by IST week (from Monday) or month. */
export function groupVisits(rows:{day:string;visits:string;attended:string}[],by:ReportGroup){
 const groups=new Map<string,{day:string;visits:number;attended:number}>()
 for(const r of rows){
  const key=by==='month'?r.day.slice(0,7):by==='week'?dayOffset(r.day,-((new Date(r.day+'T00:00:00Z').getUTCDay()+6)%7)):r.day
  const g=groups.get(key)??{day:key,visits:0,attended:0}
  g.visits+=Number(r.visits);g.attended+=Number(r.attended);groups.set(key,g)
 }
 return [...groups.values()]
}

/** Newest recorded value of each history field. A later note that leaves a field empty never hides an earlier allergy. */
export function latestHistory(records:{created_at:string;body:Record<string,unknown>}[]){
 const latest:Record<string,{text:string;at:string}>={}
 for(const r of [...records].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at))){
  const history=r.body.history
  if(!history||typeof history!=='object')continue
  for(const [field,value] of Object.entries(history))if(typeof value==='string'&&value.trim()&&!latest[field])latest[field]={text:value.trim(),at:r.created_at}
 }
 return latest
}
