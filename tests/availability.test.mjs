import test from 'node:test'
import assert from 'node:assert/strict'
import { freshDb, addArea, addDoctor, addUser } from './helpers.mjs'
import { loadServices } from './service-loader.mjs'
import { dayLabel, dayTiles, validDay, windowCount } from '../lib/availability.ts'
import { addDays } from '../lib/visit-calendar.ts'
import { closestSlot, istClock, istDateKey } from '../lib/slot-format.ts'

test('day tiles cover a week from today, across a year end, with zero for empty days', () => {
  const counts = { '2026-12-29': 3, '2027-01-01': 1, '2027-01-06': 2 }, today = '2026-12-29'
  const tiles = dayTiles(counts, today)
  assert.deepEqual(tiles.map((t) => t.open), [3, 0, 0, 1, 0, 0, 0])
  assert.equal(tiles[6].day, '2027-01-04')
  assert.equal(tiles[0].weekday, 'Tue')
  assert.equal(dayLabel(today, today), 'Today, 29 Dec')
  assert.equal(windowCount([counts], today), 2)
  assert.equal(windowCount([{ '2027-01-04': 9 }], today), 1)
  assert.deepEqual(dayTiles(counts, today, 1).map((t) => t.open), [0, 2, 0, 0, 0, 0, 0])
  assert.equal(validDay('2026-12-28', today), undefined)
  assert.equal(validDay('2027-01-12', today), undefined)
  assert.equal(validDay('2027-01-04', today), '2027-01-04')
})

test('a typed time picks the open start at or after it', () => {
  const day = ['2026-12-28T20:00:00Z', '2026-12-29T03:30:00Z', '2026-12-29T04:00:00Z'].map((startsAt) => ({ slotId: startsAt, startsAt }))
  assert.deepEqual(day.map((slot) => istClock(slot.startsAt)), ['01:30', '09:00', '09:30'])
  assert.equal(istDateKey(new Date(day[0].startsAt)), '2026-12-29')
  assert.equal(closestSlot(day, '09:00'), day[1])
  assert.equal(closestSlot(day, '09:02'), day[2])
  assert.equal(closestSlot(day, '23:00'), day[2])
  assert.equal(closestSlot([], '09:00'), undefined)
})

test('a booking hides every start that would run into it, and touching visits stay open', async () => {
  const db = await freshDb()
  try {
    await addDoctor(db, 'd')
    const slots = loadServices(db)('lib/db/slots.ts')
    for (let weekday = 0; weekday < 7; weekday++) await db.query('INSERT INTO provider.schedule_rules(id,doctor_id,weekday,start_minute,end_minute,duration_minutes) VALUES($1,$2,$3,540,660,30)', ['r' + weekday, 'd', weekday])
    await slots.ensureSlots('d')
    const day = addDays(istDateKey(new Date()), 2)
    const clocks = async () => (await slots.openSlots('d', 14)).map((slot) => slot.slot_start).filter((at) => istDateKey(new Date(at)) === day).map(istClock)
    assert.equal((await clocks()).length, 19)
    await db.query("UPDATE provider.appointment_slots SET status='BOOKED' WHERE slot_start=$1::timestamptz", [`${day}T09:40:00+05:30`])
    assert.deepEqual(await clocks(), ['09:00', '09:05', '09:10', '10:10', '10:15', '10:20', '10:25', '10:30'])
    /* A second visit to the page must not reopen the booked time. */
    await slots.ensureSlots('d')
    assert.equal((await clocks()).length, 8)
    /* Hours shrink to 10:00-11:00: a time freed outside them is not offered. */
    await db.query('UPDATE provider.schedule_rules SET start_minute=600')
    assert.deepEqual(await clocks(), ['10:10', '10:15', '10:20', '10:25', '10:30'])
  } finally { await db.close() }
})

test('extra hours open one date only, may overlap the weekly hours, and can be taken back', async () => {
  const db = await freshDb()
  try {
    await addDoctor(db, 'd'); await addUser(db, 'doc', '9000000003', 'doctor')
    await db.query("UPDATE patient.users SET kyc_level='verified' WHERE id='doc'")
    await db.query("UPDATE provider.doctors SET user_id='doc',verified_at=now() WHERE id='d'")
    const load = loadServices(db), slots = load('lib/db/slots.ts'), practice = load('lib/domain/practice.ts')
    const today = istDateKey(new Date()), day = addDays(today, 2)
    const on = async (date) => (await slots.openSlots('d', 14)).map((slot) => slot.slot_start).filter((at) => istDateKey(new Date(at)) === date).map(istClock)
    await practice.setSchedule('doc', [{ weekday: new Date(day).getUTCDay(), start_minute: 540, end_minute: 600, duration_minutes: 30 }])
    /* 09:30 to 10:30 overlaps the weekly 09:00 to 10:00. */
    await practice.addExtraHours('doc', { day, start: 570, end: 630, duration: 30 })
    await slots.ensureSlots('d')
    assert.deepEqual([(await on(day)).at(0), (await on(day)).at(-1), (await on(day)).length], ['09:00', '10:00', 13])
    assert.equal((await on(addDays(day, 7))).at(-1), '09:30', 'the next week keeps only the weekly hours')
    await assert.rejects(practice.addExtraHours('doc', { day: addDays(today, -1), start: 540, end: 600, duration: 30 }), (e) => e.code === 'VALIDATION')
    await assert.rejects(practice.addExtraHours('doc', { day, start: 540, end: 550, duration: 30 }), (e) => e.code === 'VALIDATION')
    /* A page opened before the hours were removed still holds this slot id. */
    await addUser(db, 'patient', '9000000001')
    const stale = (await slots.openSlots('d', 14)).find((slot) => istDateKey(new Date(slot.slot_start)) === day && istClock(slot.slot_start) === '10:00')
    const book = () => load('lib/domain/bookings.ts').requestAppointment({ actorId: 'patient', doctorId: 'd', slotId: stale.slot_id, mode: 'clinic', idempotencyKey: 'stale-extra-hours-request', consent: true })
    const [extra] = await db.query('SELECT id FROM provider.extra_hours')
    await practice.removeExtraHours('doc', extra.id)
    await assert.rejects(book(), (e) => e.code === 'SLOT_UNAVAILABLE')
    assert.equal((await on(day)).at(-1), '09:30')
  } finally { await db.close() }
})

test('only days with a bookable time are open, on their Indian day, and search, total and map agree', async () => {
  const previous = process.env.CARENEST_LOCAL_MODE, db = await freshDb()
  process.env.CARENEST_LOCAL_MODE = '1'
  try {
    const load = loadServices(db), slots = load('lib/db/slots.ts'), sql = load('lib/db/sql.ts')
    const area = await addArea(db, '410210', 'Kharghar', 'Navi Mumbai')
    await db.query('UPDATE localities SET lat=19.033,lng=73.0297 WHERE locality_id=$1', [area])
    for (const id of ['open', 'full']) {
      await addDoctor(db, id, { locality_id: area })
      await db.query("UPDATE provider.doctors SET is_demo=true,pin_code='410210' WHERE id=$1", [id])
    }
    for (const id of ['open', 'full']) for (let weekday = 0; weekday < 7; weekday++) await db.query('INSERT INTO provider.schedule_rules(id,doctor_id,weekday,start_minute,end_minute,duration_minutes) VALUES($1,$2,$3,0,1440,15)', [id + weekday, id, weekday])
    const today = istDateKey(new Date()), day = addDays(today, 3)
    /* 00:15 IST is still the previous day in UTC. */
    const add = (doctor, name, time, status = 'AVAILABLE', lock = null) =>
      db.query("INSERT INTO provider.appointment_slots(slot_id,doctor_id,slot_start,slot_end,status,locked_until) VALUES($1,$2,$3::timestamptz,$3::timestamptz+interval '15 minutes',$4,$5)",
        [name, doctor, `${day}T${time}:00+05:30`, status, lock])
    await add('open', 'after-midnight', '00:15')
    await add('open', 'before-midnight', '23:45')
    await add('open', 'booked', '10:00', 'BOOKED')
    await add('open', 'held', '11:00', 'HELD', new Date(Date.now() + 600_000).toISOString())
    await add('open', 'lapsed-hold', '12:00', 'HELD', new Date(Date.now() - 600_000).toISOString())
    await add('open', 'blocked', '13:00')
    await db.query("INSERT INTO provider.appointment_slots(slot_id,doctor_id,slot_start,slot_end) VALUES('past','open',now()-interval '1 hour',now()-interval '30 minutes')")
    await add('full', 'full-booked', '10:00', 'BOOKED')

    assert.deepEqual(await slots.openDays(['open', 'full']), { open: { [day]: 1 } })
    assert.deepEqual(await slots.openDays([]), {})
    const times = (await slots.openSlots('open', 14)).filter((slot) => istDateKey(new Date(slot.slot_start)) === day)
    assert.equal(times.length, 4)

    await db.query('INSERT INTO provider.schedule_exceptions(doctor_id,day,closed) VALUES($1,$2,true)', ['open', day])
    assert.deepEqual(await slots.openDays(['open']), {})
    await db.query('DELETE FROM provider.schedule_exceptions')

    const query = { openOn: day, pinCode: '410210' }
    assert.deepEqual((await sql.searchDoctors(query)).map((d) => d.id), ['open'])
    assert.equal(await sql.countMatchingDoctors(query), 1)
    assert.deepEqual((await sql.doctorAreas({ ...query, pinCode: '400703' })).map((a) => [a.name, a.lat, a.doctor_count]), [['Kharghar', 19.033, 1]])
    assert.equal(await sql.countMatchingDoctors({}), 2)
  } finally {
    if (previous === undefined) delete process.env.CARENEST_LOCAL_MODE
    else process.env.CARENEST_LOCAL_MODE = previous
    await db.close()
  }
})
