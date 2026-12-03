export type CourseInput = {
  id: string
  name: string
  weeklyMinutes: number
  credits: number
  noScheduledMeetingTime?: boolean
}

export type CourseBreakdown = {
  id: string
  name: string
  weeklyMinutes: number
  credits: number
  async: boolean
  termMinutes: number
  termHours: number
  hoursPerCredit: number
  share: number
  allocation: number
}

export type TermResult = {
  totalTuition: number
  weeks: number
  weeklyMinutes: number
  weeklyHours: number
  totalMinutes: number
  totalHours: number
  hourlyTuition: number | null
  minuteTuition: number | null
  hasTime: boolean
  tuitionPerWeek: number
  totalCredits: number
  averageCostPerCredit: number
  scheduledWeeklyMinutes: number
  asyncWeeklyMinutes: number
  hasAsync: boolean
  courses: CourseBreakdown[]
}

function usable(value: number): boolean {
  return Number.isFinite(value) && value > 0
}

/**
 * Effective minutes are the value the user kept: a scheduled meeting time,
 * the credits × 60 estimate, or a custom asynchronous estimate.
 */
export function effectiveWeeklyMinutes(course: CourseInput): number {
  return course.weeklyMinutes
}

/**
 * Every course shares one hourly rate and one per-minute rate.
 * Tuition is split by instructional time: allocation = T * m_i / M.
 * Async minutes are credits × 60. Cost per credit stays total tuition / total credits.
 */
export function calculateTerm(
  totalTuition: number,
  weeks: number,
  courses: CourseInput[],
): TermResult | null {
  if (!usable(totalTuition) || !usable(weeks) || courses.length === 0) return null
  if (
    courses.some(
      (course) =>
        !usable(course.credits) ||
        !Number.isFinite(course.weeklyMinutes) ||
        course.weeklyMinutes < 0,
    )
  ) {
    return null
  }

  const weeklyMinutes = courses.reduce((sum, course) => sum + effectiveWeeklyMinutes(course), 0)
  if (!Number.isFinite(weeklyMinutes) || weeklyMinutes < 0) return null
  const hasTime = weeklyMinutes > 0
  const scheduledWeeklyMinutes = courses.reduce(
    (sum, course) => sum + (course.noScheduledMeetingTime ? 0 : course.weeklyMinutes),
    0,
  )
  const asyncWeeklyMinutes = courses.reduce(
    (sum, course) => sum + (course.noScheduledMeetingTime ? course.weeklyMinutes : 0),
    0,
  )

  const weeklyHours = weeklyMinutes / 60
  const totalMinutes = weeklyMinutes * weeks
  const totalHours = totalMinutes / 60
  const hourlyTuition = hasTime ? totalTuition / totalHours : null
  const minuteTuition = hasTime ? totalTuition / totalMinutes : null
  const totalCredits = courses.reduce((sum, course) => sum + course.credits, 0)
  const tuitionPerWeek = totalTuition / weeks
  const averageCostPerCredit = totalTuition / totalCredits
  if (
    (hourlyTuition !== null && !Number.isFinite(hourlyTuition)) ||
    (minuteTuition !== null && !Number.isFinite(minuteTuition)) ||
    !Number.isFinite(tuitionPerWeek) ||
    !Number.isFinite(averageCostPerCredit)
  ) {
    return null
  }

  const breakdowns = courses.map((course) => {
    const minutes = effectiveWeeklyMinutes(course)
    const share = hasTime ? minutes / weeklyMinutes : 0
    const allocation = hasTime ? totalTuition * share : 0
    const termHours = (minutes * weeks) / 60
    const hoursPerCredit = termHours / course.credits
    return {
      id: course.id,
      name: course.name,
      weeklyMinutes: minutes,
      credits: course.credits,
      async: course.noScheduledMeetingTime === true,
      termMinutes: minutes * weeks,
      termHours,
      hoursPerCredit,
      share,
      allocation,
    }
  })

  return {
    totalTuition,
    weeks,
    weeklyMinutes,
    weeklyHours,
    totalMinutes,
    totalHours,
    hourlyTuition,
    minuteTuition,
    tuitionPerWeek,
    totalCredits,
    averageCostPerCredit,
    scheduledWeeklyMinutes,
    asyncWeeklyMinutes,
    hasAsync: courses.some((course) => course.noScheduledMeetingTime === true),
    hasTime,
    courses: breakdowns,
  }
}

/** Elapsed classroom time priced at the full-precision hourly rate. */
export function consumedTuition(elapsedMs: number, hourlyTuition: number): number {
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) return 0
  if (!Number.isFinite(hourlyTuition) || hourlyTuition < 0) return 0
  return (elapsedMs / 1000) * (hourlyTuition / 3600)
}
