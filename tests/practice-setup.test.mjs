import test from 'node:test'
import assert from 'node:assert/strict'
import {setupSteps,groupVisits,latestHistory} from '../lib/practice-setup.ts'

const profile={phone:'',address:'',city:'',pinCode:''}
test('setup steps follow what is saved',()=>{
 assert.equal(setupSteps({hours:0,contacts:0,profile,catalogue:[]}).filter(s=>s.done).length,0)
 const full=setupSteps({hours:2,contacts:1,profile:{phone:'1',address:'a',city:'c',pinCode:'410210'},catalogue:[{kind:'DRUG'},{kind:'TEMPLATE'},{kind:'PROCEDURE'}]})
 assert.ok(full.every(s=>s.done))
 assert.equal(setupSteps({hours:0,contacts:0,profile:{...profile,phone:'1'},catalogue:[]})[1].done,false)
})
test('visits group by Monday week and by month',()=>{
 const rows=[{day:'2026-11-29',visits:'1',attended:'1'},{day:'2026-11-30',visits:'2',attended:'0'},{day:'2026-12-06',visits:'3',attended:'2'}]
 assert.deepEqual(groupVisits(rows,'week'),[{day:'2026-11-23',visits:1,attended:1},{day:'2026-11-30',visits:5,attended:2}])
 assert.deepEqual(groupVisits(rows,'month').map(g=>[g.day,g.visits]),[['2026-11',3],['2026-12',3]])
 assert.equal(groupVisits(rows,'day').length,3)
})
test('a later blank field does not hide an earlier allergy',()=>{
 const h=latestHistory([{created_at:'2026-01-01T00:00:00Z',body:{history:{allergies:'Penicillin',conditions:'Asthma'}}},{created_at:'2026-02-01T00:00:00Z',body:{history:{allergies:' ',conditions:'Asthma, controlled'}}},{created_at:'2026-03-01T00:00:00Z',body:{vitals:{pulse:'70'}}}])
 assert.equal(h.allergies.text,'Penicillin');assert.equal(h.conditions.text,'Asthma, controlled')
})
