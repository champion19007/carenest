import test from 'node:test'
import assert from 'node:assert/strict'
import { callIsOpen, checkInIsOpen } from '../lib/appointment-labels.ts'

const visit = { starts_at: '2026-12-23T09:30:00Z', ends_at: '2026-12-23T10:00:00Z' }
const at = (time) => Date.parse(`2026-12-23T${time}:00Z`)

test('call and check-in buttons appear only inside the windows the server accepts', () => {
  assert.deepEqual(['09:19', '09:20', '10:30', '10:31'].map((t) => callIsOpen(visit, at(t))), [false, true, true, false])
  assert.deepEqual(['08:29', '08:30', '11:00', '11:01'].map((t) => checkInIsOpen(visit, at(t))), [false, true, true, false])
  assert.equal(callIsOpen({ starts_at: null, ends_at: null }, at('09:30')), false)
})
