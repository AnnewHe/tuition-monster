export type StepIndex = 1 | 2 | 3

export type Screen = 'landing' | 'about' | 'onboarding' | 'results' | 'timer'

export type CourseDraft = {
  id: string
  name: string
  weeklyMinutes: string
  credits: string
}

export type Answers = {
  tuition: string
  weeks: string
  courses: CourseDraft[]
}

export type FieldErrors = Record<string, string>
