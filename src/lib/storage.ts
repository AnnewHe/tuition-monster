import { normalizeAnswers } from './answers.ts'
import type { Answers, Screen, StepIndex } from '../types.ts'

const DRAFT_KEY = 'tuition-monster-draft'
const PROFILE_KEY = 'tuition-monster-profile'
const TIMER_KEY = 'tuition-monster-timers'
const SESSION_KEY = 'tuition-monster-session'

export type DraftRecord = {
  version: 1
  step: StepIndex
  answers: Answers
}

export type SessionRecord = {
  screen: Screen
  step: StepIndex
}

function local(): Storage | null {
  try {
    return localStorage
  } catch {
    return null
  }
}

function session(): Storage | null {
  try {
    return sessionStorage
  } catch {
    return null
  }
}

function read(store: Storage | null, key: string): unknown {
  if (!store) return null
  try {
    const raw = store.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function normalizeStep(value: unknown): StepIndex | null {
  if (value === 4) return 3
  if (value === 1 || value === 2 || value === 3) return value
  return null
}

function isScreen(value: unknown): value is Screen {
  return (
    value === 'landing' ||
    value === 'about' ||
    value === 'onboarding' ||
    value === 'results' ||
    value === 'timer'
  )
}

export function loadDraft(): DraftRecord | null {
  const value = read(local(), DRAFT_KEY)
  if (!value || typeof value !== 'object') return null
  const draft = value as { step?: unknown; answers?: unknown }
  const answers = normalizeAnswers(draft.answers)
  const step = normalizeStep(draft.step)
  if (!answers || !step) return null
  return { version: 1, step, answers }
}

export function saveDraft(draft: DraftRecord) {
  local()?.setItem(DRAFT_KEY, JSON.stringify(draft))
}

export function loadProfile(): Answers | null {
  return normalizeAnswers(read(local(), PROFILE_KEY))
}

export function saveProfile(answers: Answers) {
  local()?.setItem(PROFILE_KEY, JSON.stringify(answers))
}

export function clearStoredAnswers() {
  const store = local()
  store?.removeItem(DRAFT_KEY)
  store?.removeItem(PROFILE_KEY)
  store?.removeItem(TIMER_KEY)
}

export function loadSession(): SessionRecord | null {
  const value = read(session(), SESSION_KEY)
  if (!value || typeof value !== 'object') return null
  const record = value as { screen?: unknown; step?: unknown }
  const step = normalizeStep(record.step)
  if (!isScreen(record.screen) || !step) return null
  return { screen: record.screen, step }
}

export function saveSession(record: SessionRecord) {
  session()?.setItem(SESSION_KEY, JSON.stringify(record))
}
