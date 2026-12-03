import type { CourseBreakdown, TermResult } from './calculations.ts'
import { formatCompactDuration, formatHourCount, formatMoney } from './format.ts'

export type FactCard = {
  id: string
  kicker: string
  title: string
  detail: string
}

function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? ''
  if (names.length === 2) return `${names[0]} and ${names[1]}`
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`
}

function extremes(courses: CourseBreakdown[], value: (course: CourseBreakdown) => number, pick: 'max' | 'min') {
  const mark = courses.reduce((best, course) => {
    const next = value(course)
    if (pick === 'max') return next > best ? next : best
    return next < best ? next : best
  }, value(courses[0]))
  return courses.filter((course) => Math.abs(value(course) - mark) < 1e-9)
}

export function termFacts(result: TermResult): FactCard[] {
  const courses = result.courses
  const best = extremes(courses, (course) => course.hoursPerCredit, 'max')
  const least = extremes(courses, (course) => course.hoursPerCredit, 'min')
  const longest = extremes(courses, (course) => course.termHours, 'max')
  const tiedTime = longest.length > 1
  const timeLabel = result.hasTime ? formatCompactDuration(longest[0].termMinutes) : 'Unavailable'
  const moneyLabel = result.hasTime ? formatMoney(longest[0].allocation) : 'Unavailable'
  const timeDetail = result.hasTime
    ? tiedTime
      ? `${timeLabel} each · ${moneyLabel} each`
      : `${timeLabel} · ${moneyLabel}`
    : 'Unavailable'
  const minute = result.minuteTuition

  return [
    {
      id: 'best',
      kicker: 'Best bang for your buck',
      title: result.hasTime ? joinNames(best.map((course) => course.name)) : 'Unavailable',
      detail: result.hasTime ? `${formatHourCount(best[0].hoursPerCredit)} per credit` : 'Hours per credit',
    },
    {
      id: 'least',
      kicker: 'Least bang for your buck',
      title: result.hasTime ? joinNames(least.map((course) => course.name)) : 'Unavailable',
      detail: result.hasTime ? `${formatHourCount(least[0].hoursPerCredit)} per credit` : 'Hours per credit',
    },
    {
      id: 'time',
      kicker: 'Your biggest time commitment',
      title: result.hasTime ? joinNames(longest.map((course) => course.name)) : 'Unavailable',
      detail: timeDetail,
    },
    {
      id: 'zone',
      kicker: 'The cost of zoning out',
      title: minute === null ? 'Unavailable' : formatMoney(minute * 10),
      detail: '10 minutes in class',
    },
    {
      id: 'late',
      kicker: 'The price of being late',
      title: minute === null ? 'Unavailable' : formatMoney(minute * 5),
      detail: '5 minutes late to class',
    },
  ]
}
