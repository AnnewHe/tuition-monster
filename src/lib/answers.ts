import { calculateTerm, type CourseInput, type TermResult } from './calculations.ts'
import type { Answers, CourseDraft, FieldErrors, StepIndex } from '../types.ts'

export function emptyCourse(): CourseDraft {
  return {
    id: crypto.randomUUID(),
    name: '',
    weeklyMinutes: '',
    credits: '',
    noScheduledMeetingTime: false,
    manualWeeklyMinutes: '',
    asyncMinutes: '',
    estimateOverridden: false,
  }
}

export function emptyAnswers(): Answers {
  return {
    tuition: '',
    weeks: '',
    courses: [emptyCourse(), emptyCourse(), emptyCourse()],
  }
}

/** Blank starter rows stay empty. Rows the user actually filled are left as saved. */
function withStarterRows(courses: CourseDraft[]): CourseDraft[] {
  const entered = courses.some((course) => courseStarted(course))
  if (entered) return courses
  const next = [...courses]
  while (next.length < 3) next.push(emptyCourse())
  return next
}

export function parseNumber(value: string): number | null {
  const cleaned = value.trim().replace(/[$,]/g, '')
  if (!cleaned) return null
  if (!/^\d+(\.\d+)?$/.test(cleaned) && !/^\d+\.$/.test(cleaned)) return null
  const number = Number(cleaned)
  if (!Number.isFinite(number)) return null
  return number
}

function courseStarted(course: CourseDraft): boolean {
  return Boolean(
    course.name.trim() ||
      course.weeklyMinutes.trim() ||
      course.credits.trim() ||
      course.manualWeeklyMinutes?.trim() ||
      course.noScheduledMeetingTime,
  )
}

export function enteredCourses(answers: Answers): CourseDraft[] {
  return answers.courses.filter((course) => courseStarted(course))
}

/** Display string for credits × 60. The calculator uses the raw product. */
export function estimatedWeeklyMinutes(credits: string): string {
  const value = parseNumber(credits)
  if (value === null || value <= 0) return ''
  const minutes = Math.round(value * 60 * 1000) / 1000
  return String(minutes)
}

export function setNoScheduledMeetingTime(course: CourseDraft, checked: boolean): CourseDraft {
  if (checked === course.noScheduledMeetingTime) return course
  if (checked) {
    const custom = course.estimateOverridden === true && (course.asyncMinutes ?? '') !== ''
    const estimate = custom ? course.asyncMinutes : estimatedWeeklyMinutes(course.credits)
    return {
      ...course,
      noScheduledMeetingTime: true,
      manualWeeklyMinutes: course.weeklyMinutes,
      weeklyMinutes: estimate,
      asyncMinutes: estimate,
      estimateOverridden: custom,
    }
  }
  return {
    ...course,
    noScheduledMeetingTime: false,
    asyncMinutes: course.weeklyMinutes,
    weeklyMinutes: course.manualWeeklyMinutes ?? '',
  }
}

export function setCourseCredits(course: CourseDraft, credits: string): CourseDraft {
  if (!course.noScheduledMeetingTime || course.estimateOverridden) {
    return { ...course, credits }
  }
  const estimate = estimatedWeeklyMinutes(credits)
  return { ...course, credits, weeklyMinutes: estimate, asyncMinutes: estimate }
}

export function setWeeklyMinutes(course: CourseDraft, weeklyMinutes: string): CourseDraft {
  if (!course.noScheduledMeetingTime) {
    return { ...course, weeklyMinutes, manualWeeklyMinutes: weeklyMinutes }
  }
  return {
    ...course,
    weeklyMinutes,
    asyncMinutes: weeklyMinutes,
    estimateOverridden: true,
  }
}

export function resetAsyncEstimate(course: CourseDraft): CourseDraft {
  const estimate = estimatedWeeklyMinutes(course.credits)
  return {
    ...course,
    weeklyMinutes: estimate,
    asyncMinutes: estimate,
    estimateOverridden: false,
  }
}

/** Drop completely empty rows once the user has started another course. */
export function withoutBlankCourses(answers: Answers): Answers {
  const entered = enteredCourses(answers)
  if (entered.length === 0) return answers
  return { ...answers, courses: entered }
}

/**
 * Accept the current shape, and older saves that stored meetings-per-week
 * and minutes-per-meeting. Missing async flags stay off.
 * Weekly minutes are restored directly, or rebuilt as meetings × minutes.
 */
export function normalizeAnswers(value: unknown): Answers | null {
  if (!value || typeof value !== 'object') return null
  const answers = value as Record<string, unknown>
  if (typeof answers.tuition !== 'string' || typeof answers.weeks !== 'string') return null
  if (!Array.isArray(answers.courses)) return null

  const courses: CourseDraft[] = []
  for (const item of answers.courses) {
    const course = normalizeCourse(item)
    if (course) courses.push(course)
  }

  return {
    tuition: answers.tuition,
    weeks: answers.weeks,
    courses: withStarterRows(courses),
  }
}

function normalizeCourse(value: unknown): CourseDraft | null {
  if (!value || typeof value !== 'object') return null
  const course = value as Record<string, unknown>
  if (typeof course.id !== 'string' || typeof course.name !== 'string') return null

  let weeklyMinutes = ''
  if (typeof course.weeklyMinutes === 'string') {
    weeklyMinutes = course.weeklyMinutes
  } else if (typeof course.meetingsPerWeek === 'string' && typeof course.meetingMinutes === 'string') {
    const meetings = Number(course.meetingsPerWeek)
    const minutes = Number(course.meetingMinutes)
    const product = meetings * minutes
    if (Number.isFinite(product) && product > 0) weeklyMinutes = String(product)
  }

  const credits = typeof course.credits === 'string' ? course.credits : ''
  const noScheduledMeetingTime = course.noScheduledMeetingTime === true
  const manualWeeklyMinutes = typeof course.manualWeeklyMinutes === 'string' ? course.manualWeeklyMinutes : ''
  const asyncMinutes = typeof course.asyncMinutes === 'string' ? course.asyncMinutes : ''
  const estimateOverridden =
    course.estimateOverridden === true ||
    (noScheduledMeetingTime &&
      course.estimateOverridden !== false &&
      weeklyMinutes !== '' &&
      weeklyMinutes !== estimatedWeeklyMinutes(credits))
  return {
    id: course.id,
    name: course.name,
    weeklyMinutes,
    credits,
    noScheduledMeetingTime,
    manualWeeklyMinutes,
    asyncMinutes: noScheduledMeetingTime ? asyncMinutes || weeklyMinutes : asyncMinutes,
    estimateOverridden,
  }
}

export function validateStep(step: StepIndex, answers: Answers): FieldErrors {
  const errors: FieldErrors = {}

  if (step === 1) {
    const tuition = parseNumber(answers.tuition)
    if (tuition === null || tuition <= 0) {
      errors.tuition = 'Enter your tuition in US dollars, greater than zero.'
    }
  }

  if (step === 2) {
    const weeks = answers.weeks.trim()
    if (!/^[1-9]\d*$/.test(weeks)) {
      errors.weeks = 'Enter a whole number of weeks.'
    }
  }

  if (step === 3) {
    const courses = enteredCourses(answers)
    if (courses.length === 0) {
      errors.form = 'Add at least one course.'
    }
    for (const course of courses) {
      if (!course.name.trim()) {
        errors[`course-${course.id}-name`] = 'Give this course a name.'
      }
      const minutes = parseNumber(course.weeklyMinutes)
      if (minutes === null || minutes <= 0) {
        errors[`course-${course.id}-minutes`] = 'Enter weekly classroom minutes greater than zero.'
      }
      const credits = parseNumber(course.credits)
      if (credits === null || credits <= 0) {
        errors[`course-${course.id}-credits`] = 'Enter credits greater than zero.'
      }
    }
  }

  return errors
}

export function toTermResult(answers: Answers): TermResult | null {
  const ready = withoutBlankCourses(answers)
  for (const step of [1, 2, 3] as StepIndex[]) {
    if (Object.keys(validateStep(step, ready)).length > 0) return null
  }

  const tuition = parseNumber(ready.tuition)
  const weeks = parseNumber(ready.weeks)
  if (tuition === null || weeks === null) return null

  const courses: CourseInput[] = ready.courses.map((course) => ({
    id: course.id,
    name: course.name.trim(),
    weeklyMinutes: parseNumber(course.weeklyMinutes) ?? 0,
    credits: parseNumber(course.credits) ?? 0,
    noScheduledMeetingTime: course.noScheduledMeetingTime === true,
  }))

  return calculateTerm(tuition, weeks, courses)
}
