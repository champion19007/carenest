import test from 'node:test'
import assert from 'node:assert/strict'
import {nextStep, weekLoad} from '../lib/practice-overview.ts'

const now = Date.parse('2026-12-22T06:00:00Z') // 11:30 IST
const at = minutes => new Date(now + minutes * 60_000).toISOString()
const visit = (over = {}) => ({id: 'a', name: 'A', kind: 'clinic', status: 'confirmed',
  startsAt: at(120), endsAt: at(150), unpaidHold: false, ...over})
const request = visit({id: 'r', status: 'requested', startsAt: at(600), endsAt: at(630)})

test('the overview puts an imminent visit first, then requests, then later visits', () => {
  assert.equal(nextStep([], now).kind, 'clear')
  assert.equal(nextStep([visit()], now).kind, 'visit')
  assert.deepEqual(nextStep([visit(), request], now), {kind: 'requests', waiting: 1})
  assert.equal(nextStep([visit({startsAt: at(30)}), request], now).kind, 'visit')
})

test('a video call is joinable from 10 minutes before until 30 after', () => {
  const video = (start, end) => nextStep([visit({kind: 'video', startsAt: at(start), endsAt: at(end)})], now).kind
  assert.equal(video(11, 26), 'visit')
  assert.equal(video(10, 25), 'join')
  assert.equal(video(-44, -29), 'join')
  assert.equal(video(-46, -31), 'close')
})

test('unpaid holds and lapsed requests are not presented as decisions', () => {
  assert.equal(nextStep([{...request, unpaidHold: true}], now).kind, 'clear')
  assert.equal(nextStep([{...request, startsAt: at(-5)}], now).kind, 'clear')
})

test('week load buckets by IST day, not UTC day', () => {
  const week = weekLoad([
    visit({startsAt: '2026-12-22T19:00:00Z'}), // 00:30 IST on the 23rd
    {...request, startsAt: '2026-12-28T18:00:00Z'}, // 23:30 IST on the 28th, the last day
    visit({startsAt: '2026-12-28T19:00:00Z'}), // the 29th, outside
    visit({status: 'cancelled'}),
  ], now)
  assert.equal(week[0].day, '2026-12-22')
  assert.deepEqual(week.map(d => d.confirmed), [0, 1, 0, 0, 0, 0, 0])
  assert.deepEqual(week.map(d => d.awaiting), [0, 0, 0, 0, 0, 0, 1])
})
