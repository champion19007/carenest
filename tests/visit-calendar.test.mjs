import test from 'node:test'
import assert from 'node:assert/strict'
import { addDays, monthGrid, shiftMonth, weekdayOf } from '../lib/visit-calendar.ts'
import { istDateKey } from '../lib/slot-format.ts'

test('month grids are whole Monday-first weeks that contain every day once', () => {
  for (let i = 0; i < 48; i++) {
    const month = shiftMonth('2024-01', i), grid = monthGrid(month)
    assert.equal(grid.length % 7, 0)
    assert.equal(weekdayOf(grid[0]), 1)
    assert.equal(new Set(grid).size, grid.length)
    const inside = grid.filter(day => day.startsWith(month))
    assert.equal(inside[0], `${month}-01`)
    assert.equal(addDays(inside.at(-1), 1), `${shiftMonth(month, 1)}-01`)
  }
  assert.equal(monthGrid('2027-02').length, 28)
})
test('a visit after midnight in India lands on the Indian day, across a year end', () => {
  assert.equal(istDateKey(new Date('2026-12-31T19:30:00Z')), '2027-01-01')
  assert.equal(shiftMonth('2026-12', 1), '2027-01')
  assert.equal(addDays('2028-02-28', 1), '2028-02-29')
})
