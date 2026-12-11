import { COFFEE_PRICE_USD } from '../config/equivalents.ts'
import type { CourseBreakdown, TermResult } from './calculations.ts'
import { formatHourCount, formatMoney } from './format.ts'

export type FactCard = {
  id: string
  kicker: string
  title: string
  detail: string
}

const UNAVAILABLE = 'Unavailable'

function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? ''
  if (names.length === 2) return `${names[0]} and ${names[1]}`
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`
}

function money(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return UNAVAILABLE
  return formatMoney(value)
}

/** Scheduled meeting time only. Estimated async minutes are not classroom hours. */
function meetingCourses(courses: CourseBreakdown[]): CourseBreakdown[] {
  return courses.filter((course) => !course.async && course.weeklyMinutes > 0 && course.credits > 0)
}

function leaders(courses: CourseBreakdown[], value: (course: CourseBreakdown) => number): CourseBreakdown[] {
  if (courses.length === 0) return []
  let mark = Number.NEGATIVE_INFINITY
  for (const course of courses) {
    const next = value(course)
    if (Number.isFinite(next) && next > mark) mark = next
  }
  if (!Number.isFinite(mark)) return []
  return courses.filter((course) => Math.abs(value(course) - mark) < 1e-9)
}

function meetingFact(
  id: string,
  kicker: string,
  courses: CourseBreakdown[],
  value: (course: CourseBreakdown) => number,
  suffix: string,
): FactCard {
  const winners = leaders(courses, value)
  const hours = winners[0] ? value(winners[0]) : null
  return {
    id,
    kicker,
    title: winners.length > 0 && hours !== null ? joinNames(winners.map((course) => course.name)) : UNAVAILABLE,
    detail: hours !== null && Number.isFinite(hours) ? `${formatHourCount(hours)} ${suffix}` : UNAVAILABLE,
  }
}

export function termFacts(result: TermResult): FactCard[] {
  const meetings = meetingCourses(result.courses)
  const cups =
    COFFEE_PRICE_USD > 0 && Number.isFinite(result.totalTuition)
      ? Math.round(result.totalTuition / COFFEE_PRICE_USD)
      : null

  return [
    {
      id: 'credit',
      kicker: 'Cost per credit',
      title: money(result.totalCredits > 0 ? result.averageCostPerCredit : null),
      detail: 'Every credit counts.',
    },
    {
      id: 'late',
      kicker: '5 minutes late?',
      title: money(result.minuteTuition === null ? null : result.minuteTuition * 5),
      detail: "That's an expensive five minutes.",
    },
    {
      id: 'week',
      kicker: 'Taking a week off?',
      title: money(result.weeks > 0 ? result.tuitionPerWeek : null),
      detail: "That's a pricey vacation.",
    },
    meetingFact(
      'meeting-credit',
      'Most meeting time per credit',
      meetings,
      (course) => course.termHours / course.credits,
      'per credit',
    ),
    meetingFact(
      'meeting',
      'Most meeting time',
      meetings,
      (course) => course.termHours,
      'this term',
    ),
    {
      id: 'coffee',
      kicker: "Your term's tuition in coffee",
      title: cups === null || !Number.isFinite(cups) ? UNAVAILABLE : `${cups.toLocaleString('en-US')} cups`,
      detail: 'Stay caffeinated.',
    },
  ]
}
