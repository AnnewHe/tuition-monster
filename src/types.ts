export type StepIndex = 1 | 2 | 3

export type Screen = 'landing' | 'about' | 'onboarding' | 'results' | 'timer'

export type CourseDraft = {
  id: string
  name: string
  weeklyMinutes: string
  credits: string
  noScheduledMeetingTime: boolean
  /** Scheduled minutes, kept while the course is asynchronous. */
  manualWeeklyMinutes: string
  /** Last asynchronous estimate, kept while the course is scheduled. */
  asyncMinutes: string
  /** True after the user edits the asynchronous estimate. */
  estimateOverridden: boolean
}

export type Answers = {
  tuition: string
  weeks: string
  courses: CourseDraft[]
}

export type FieldErrors = Record<string, string>
