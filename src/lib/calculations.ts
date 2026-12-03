export type CourseInput = {
  id: string
  name: string
  weeklyMinutes: number
  credits: number
}

export type CourseBreakdown = {
  id: string
  name: string
  weeklyMinutes: number
  credits: number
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
  hourlyTuition: number
  minuteTuition: number
  tuitionPerWeek: number
  totalCredits: number
  averageCostPerCredit: number
  courses: CourseBreakdown[]
}

function usable(value: number): boolean {
  return Number.isFinite(value) && value > 0
}

/**
 * Every course shares one hourly rate and one per-minute rate.
 * Tuition is split only by classroom time: allocation = T * m_i / M.
 * That equals the course's term hours times the shared hourly rate.
 */
export function calculateTerm(
  totalTuition: number,
  weeks: number,
  courses: CourseInput[],
): TermResult | null {
  if (!usable(totalTuition) || !usable(weeks) || courses.length === 0) return null
  if (courses.some((course) => !usable(course.weeklyMinutes) || !usable(course.credits))) return null

  const weeklyMinutes = courses.reduce((sum, course) => sum + course.weeklyMinutes, 0)
  if (!usable(weeklyMinutes)) return null

  const weeklyHours = weeklyMinutes / 60
  const totalMinutes = weeklyMinutes * weeks
  const totalHours = totalMinutes / 60
  if (!usable(totalHours) || !usable(totalMinutes)) return null

  const hourlyTuition = totalTuition / totalHours
  const minuteTuition = totalTuition / totalMinutes
  const totalCredits = courses.reduce((sum, course) => sum + course.credits, 0)
  const tuitionPerWeek = totalTuition / weeks
  const averageCostPerCredit = totalTuition / totalCredits
  if (
    !Number.isFinite(hourlyTuition) ||
    !Number.isFinite(minuteTuition) ||
    !Number.isFinite(tuitionPerWeek) ||
    !Number.isFinite(averageCostPerCredit)
  ) {
    return null
  }

  const breakdowns = courses.map((course) => {
    const share = course.weeklyMinutes / weeklyMinutes
    const allocation = totalTuition * share
    const termHours = (course.weeklyMinutes * weeks) / 60
    const hoursPerCredit = termHours / course.credits
    return {
      id: course.id,
      name: course.name,
      weeklyMinutes: course.weeklyMinutes,
      credits: course.credits,
      termMinutes: course.weeklyMinutes * weeks,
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
    courses: breakdowns,
  }
}

/** Elapsed classroom time priced at the full-precision hourly rate. */
export function consumedTuition(elapsedMs: number, hourlyTuition: number): number {
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) return 0
  if (!Number.isFinite(hourlyTuition) || hourlyTuition < 0) return 0
  return (elapsedMs / 1000) * (hourlyTuition / 3600)
}
