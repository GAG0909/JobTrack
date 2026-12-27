import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { test } from 'node:test'
import { formatDateOnly, getLocalDateKey, toInputDate } from '../src/utils/date.js'

test('date-only values preserve their calendar date from ISO responses', () => {
  const interviewDate = '2026-03-08T00:00:00.000Z'

  assert.equal(toInputDate(interviewDate), '2026-03-08')
  assert.match(formatDateOnly(interviewDate), /2026/)
})

test('selected date formatting is consistent across timezones', () => {
  const output = ['UTC', 'Asia/Kolkata', 'America/Los_Angeles'].map((timezone) => {
    const result = execFileSync(process.execPath, [
      '--input-type=module',
      '-e',
      "import { formatDateOnly, toInputDate } from './src/utils/date.js'; console.log(JSON.stringify([toInputDate('2026-03-08T00:00:00.000Z'), formatDateOnly('2026-03-08T00:00:00.000Z')]))",
    ], {
      cwd: new URL('../', import.meta.url),
      env: { ...process.env, TZ: timezone },
      encoding: 'utf8',
    })
    return result.trim()
  })

  assert.equal(new Set(output).size, 1)
  assert.ok(output[0].includes('"2026-03-08"'))
})

test('local date keys use the local calendar date', () => {
  assert.equal(getLocalDateKey(new Date(2026, 2, 8, 23, 30)), '2026-03-08')
})
