import assert from 'node:assert/strict'
import test from 'node:test'
import {
  AIRPODS_PRO_PRICE_USD,
  COFFEE_PRICE_USD,
  IPHONE_DUO_PRICE_USD,
  coffeePrice,
  phonePrice,
} from '../src/config/equivalents.ts'
import { normalizeAnswers, toTermResult } from '../src/lib/answers.ts'
import { calculateTerm, consumedTuition } from '../src/lib/calculations.ts'
import {
  elapsedMs,
  pauseStopwatch,
  resumeStopwatch,
  startStopwatch,
  tuitionForElapsed,
} from '../src/lib/stopwatch.ts'
import { formatMoney, formatPercent, formatQuantity } from '../src/lib/format.ts'

const sample = {
  tuition: '12000',
  weeks: '11',
  courses: [
    { id: 'a', name: 'PSYCH 332', weeklyMinutes: '300', credits: '5' },
    { id: 'b', name: 'INFO 330', weeklyMinutes: '240', credits: '4' },
    { id: 'c', name: 'INFO 360', weeklyMinutes: '240', credits: '4' },
    { id: 'd', name: 'RE 250', weeklyMinutes: '300', credits: '5' },
  ],
}

test('classroom time splits tuition and keeps one hourly rate', () => {
  const result = toTermResult(sample)
  assert.ok(result)
  assert.equal(result.weeklyMinutes, 1080)
  assert.equal(result.weeklyHours, 18)
  assert.equal(result.totalHours, 198)
  assert.equal(result.totalMinutes, 11880)
  assert.equal(result.hourlyTuition, 12000 / 198)
  assert.equal(result.minuteTuition, 12000 / 11880)
  assert.equal(result.totalCredits, 18)
  assert.equal(result.averageCostPerCredit, 12000 / 18)
  assert.equal(result.courses[0].hoursPerCredit, result.courses[0].termHours / 5)
  assert.equal(result.courses[0].share, result.courses[1].share * (300 / 240))
  assert.equal(formatMoney(result.hourlyTuition), '$60.61')
  assert.equal(formatMoney(result.minuteTuition), '$1.01')
  assert.equal(coffeePrice, COFFEE_PRICE_USD)
  assert.equal(phonePrice, IPHONE_DUO_PRICE_USD)
  assert.equal(formatQuantity(result.hourlyTuition / COFFEE_PRICE_USD), '8.7')
  assert.equal(formatQuantity(result.totalTuition / IPHONE_DUO_PRICE_USD), '6.0')

  const expected = [
    { share: 300 / 1080, allocation: 3333.333333333333 },
    { share: 240 / 1080, allocation: 2666.6666666666665 },
    { share: 240 / 1080, allocation: 2666.6666666666665 },
    { share: 300 / 1080, allocation: 3333.333333333333 },
  ]
  let allocationTotal = 0
  for (const [index, course] of result.courses.entries()) {
    assert.ok(Math.abs(course.share - expected[index].share) < 1e-12)
    assert.ok(Math.abs(course.allocation - expected[index].allocation) < 1e-9)
    const evenShare = course.weeklyMinutes === 300
    assert.equal(formatPercent(course.share), evenShare ? '27.78%' : '22.22%')
    assert.equal(formatMoney(course.allocation), evenShare ? '$3,333.33' : '$2,666.67')
    const byHours = course.termHours * result.hourlyTuition
    assert.ok(Math.abs(byHours - course.allocation) < 1e-9)
    assert.ok(Math.abs(course.allocation / course.termHours - result.hourlyTuition) < 1e-9)
    allocationTotal += course.allocation
  }
  assert.ok(Math.abs(allocationTotal - 12000) < 1e-9)
  assert.ok(Math.abs(result.courses.reduce((sum, course) => sum + course.share, 0) - 1) < 1e-12)
})

test('timer consumption uses the unrounded hourly rate', () => {
  const result = calculateTerm(12000, 11, [
    { id: 'a', name: 'PSYCH 332', weeklyMinutes: 300, credits: 5 },
    { id: 'b', name: 'INFO 330', weeklyMinutes: 240, credits: 4 },
    { id: 'c', name: 'INFO 360', weeklyMinutes: 240, credits: 4 },
    { id: 'd', name: 'RE 250', weeklyMinutes: 300, credits: 5 },
  ])
  assert.ok(result)
  assert.equal(formatMoney(consumedTuition(15 * 60 * 1000, result.hourlyTuition)), '$15.15')
  assert.equal(formatMoney(consumedTuition(60 * 60 * 1000, result.hourlyTuition)), '$60.61')
  const pausedGap = consumedTuition(15 * 60 * 1000, result.hourlyTuition)
  assert.equal(consumedTuition(15 * 60 * 1000, result.hourlyTuition), pausedGap)
})

test('pause and resume keep only the time the clock was running', () => {
  const start = 1_000_000
  let timer = startStopwatch(start)
  timer = pauseStopwatch(timer, start + 10_000)
  assert.equal(elapsedMs(timer, start + 15_000), 10_000)
  timer = resumeStopwatch(timer, start + 15_000)
  assert.equal(elapsedMs(timer, start + 25_000), 20_000)
  timer = pauseStopwatch(timer, start + 25_000)
  timer = resumeStopwatch(timer, start + 30_000)
  assert.equal(elapsedMs(timer, start + 34_000), 24_000)
  const minuteRate = 12000 / 11880
  assert.equal(tuitionForElapsed(20_000, minuteRate), (20_000 / 60000) * minuteRate)
  assert.equal(tuitionForElapsed(0, minuteRate), 0)
})

test('older credit and meeting saves migrate to weekly minutes', () => {
  const migrated = normalizeAnswers({
    tuition: '1000',
    weeks: '10',
    courses: [
      {
        id: 'old',
        name: 'Seminar',
        credits: '5',
        meetingsPerWeek: '2',
        meetingMinutes: '80',
      },
    ],
  })
  assert.ok(migrated)
  assert.equal(migrated.courses[0].weeklyMinutes, '160')
  assert.equal(migrated.courses[0].credits, '5')
  const kept = toTermResult(migrated)
  assert.ok(kept)
  assert.equal(kept.weeklyMinutes, 160)
  assert.equal(kept.courses[0].share, 1)
  assert.equal(kept.averageCostPerCredit, 1000 / 5)

  const missing = normalizeAnswers({
    tuition: '1000',
    weeks: '10',
    courses: [{ id: 'older', name: 'Seminar', meetingsPerWeek: '1', meetingMinutes: '50' }],
  })
  assert.ok(missing)
  assert.equal(missing.courses[0].weeklyMinutes, '50')
  assert.equal(missing.courses[0].credits, '')
  assert.equal(toTermResult(missing), null)
})

test('ten weeks and 900 weekly minutes price an hour at eighty dollars', () => {
  const result = calculateTerm(12000, 10, [{ id: 'a', name: 'Studio', weeklyMinutes: 900, credits: 5 }])
  assert.ok(result)
  assert.equal(result.hourlyTuition, 80)
  assert.equal(result.totalTuition / result.weeks, 1200)
  assert.equal(formatMoney(result.hourlyTuition), '$80.00')
  assert.equal(formatQuantity(result.hourlyTuition / COFFEE_PRICE_USD), '11.4')
  assert.equal(formatQuantity(result.totalTuition / result.weeks / AIRPODS_PRO_PRICE_USD), '4.8')
  assert.equal(formatQuantity(result.totalTuition / IPHONE_DUO_PRICE_USD), '6.0')
})

test('blank course rows are ignored and partial rows are not', () => {
  const result = toTermResult({
    tuition: '12000',
    weeks: '10',
    courses: [
      { id: 'a', name: 'Studio', weeklyMinutes: '900', credits: '5' },
      { id: 'b', name: '', weeklyMinutes: '', credits: '' },
      { id: 'c', name: '', weeklyMinutes: '', credits: '' },
    ],
  })
  assert.ok(result)
  assert.equal(result.courses.length, 1)
  assert.equal(
    toTermResult({
      tuition: '12000',
      weeks: '10.5',
      courses: [{ id: 'a', name: 'Studio', weeklyMinutes: '900', credits: '5' }],
    }),
    null,
  )
})

test('incomplete answers do not produce a result', () => {
  assert.equal(
    toTermResult({
      tuition: '100',
      weeks: '10',
      courses: [{ id: 'x', name: 'Draft', weeklyMinutes: '', credits: '' }],
    }),
    null,
  )
  assert.equal(calculateTerm(100, 10, []), null)
  assert.equal(calculateTerm(100, 0, [{ id: 'x', name: 'Draft', weeklyMinutes: 50, credits: 3 }]), null)
  assert.equal(calculateTerm(100, 10, [{ id: 'x', name: 'Draft', weeklyMinutes: 50, credits: 0 }]), null)
})
