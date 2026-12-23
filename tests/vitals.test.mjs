import test from 'node:test'
import assert from 'node:assert/strict'
import { latestVitals } from '../lib/vitals.ts'

const note = (id, day, vitals, extra = {}) => ({ id, collection: 'chart_notes', created_at: `2026-12-${day}T06:00:00Z`, supersedes: null, body: { subjectId: 'p1', patientName: 'Asha', ...(vitals ? { vitals } : {}) }, ...extra })

test('an amendment that drops the readings withdraws them', () => {
  assert.deepEqual(latestVitals([note('a', '01', { pulse: '180' }), note('b', '02', null, { supersedes: 'a' })]), [])
  assert.equal(latestVitals([note('a', '01', { pulse: '180' }), note('b', '02', { pulse: '80' }, { supersedes: 'a' })])[0].readings[0].value, '80')
})
test('a later note without readings leaves the last measured set standing', () => {
  assert.equal(latestVitals([note('a', '01', { pulse: '82' }), note('b', '02', null)])[0].at, '2026-12-01T06:00:00.000Z')
})
test('units are never guessed for text or for ambiguous measures', () => {
  const [person] = latestVitals([note('a', '01', { bloodPressure: '120/80', pulse: '82 irregular', temperature: '98.6' })])
  assert.deepEqual(person.readings.map(r => [r.key, r.unit]), [['pulse', ''], ['bloodPressure', 'mmHg'], ['temperature', '']])
})
