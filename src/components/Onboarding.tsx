import { useEffect, useId, useRef, useState } from 'react'
import {
  emptyCourse,
  resetAsyncEstimate,
  setCourseCredits,
  setNoScheduledMeetingTime,
  setWeeklyMinutes,
  validateStep,
  withoutBlankCourses,
} from '../lib/answers.ts'
import type { Answers, FieldErrors, StepIndex } from '../types.ts'
import { Puppy, type PuppyMood } from './Puppy.tsx'

const STEPS: Record<StepIndex, { title: string; mood: PuppyMood; face: string }> = {
  1: { title: 'How much did you pay this term?', mood: 'idle', face: 'puppy--ask' },
  2: { title: 'How long is your term?', mood: 'idle', face: 'puppy--wink' },
  3: { title: 'What are you studying?', mood: 'idle', face: 'puppy--spark' },
}

type OnboardingProps = {
  answers: Answers
  step: StepIndex
  onAnswers: (answers: Answers) => void
  onStep: (step: StepIndex) => void
  onComplete: () => void
  onHome: () => void
}

export function Onboarding({ answers, step, onAnswers, onStep, onComplete, onHome }: OnboardingProps) {
  const [errors, setErrors] = useState<FieldErrors>({})
  const headingRef = useRef<HTMLHeadingElement>(null)
  const errorsRef = useRef<FieldErrors>({})
  const formErrorId = useId()
  const copy = STEPS[step]
  errorsRef.current = errors

  useEffect(() => {
    setErrors((current) => (Object.keys(current).length > 0 ? {} : current))
  }, [answers])

  useEffect(() => {
    const first = Object.keys(errorsRef.current)[0]
    if (!first) {
      headingRef.current?.focus()
      return
    }
    const target =
      first === 'form' ? document.getElementById('add-course') : document.getElementById(first)
    target?.focus()
  }, [step])

  function updateCourse(id: string, patch: Partial<Answers['courses'][number]>) {
    onAnswers({
      ...answers,
      courses: answers.courses.map((course) => (course.id === id ? { ...course, ...patch } : course)),
    })
  }

  function showErrors(next: FieldErrors) {
    setErrors(next)
    const first = Object.keys(next)[0]
    window.requestAnimationFrame(() => {
      const target =
        first === 'form'
          ? document.getElementById('add-course')
          : document.getElementById(first)
      target?.focus()
    })
  }

  function goBack() {
    setErrors({})
    if (step === 1) {
      onHome()
      return
    }
    onStep((step - 1) as StepIndex)
  }

  function goToStep(target: StepIndex) {
    if (target === step) return
    if (target < step) {
      setErrors({})
      onStep(target)
      return
    }
    let snapshot = answers
    for (let current = step; current < target; current += 1) {
      if (current === 3) snapshot = withoutBlankCourses(snapshot)
      const found = validateStep(current as StepIndex, snapshot)
      if (Object.keys(found).length > 0) {
        if (current !== step) onStep(current as StepIndex)
        showErrors(found)
        return
      }
    }
    if (snapshot !== answers) onAnswers(snapshot)
    setErrors({})
    onStep(target)
  }

  function goNext() {
    const snapshot = step === 3 ? withoutBlankCourses(answers) : answers
    const found = validateStep(step, snapshot)
    if (Object.keys(found).length > 0) {
      showErrors(found)
      return
    }
    if (snapshot !== answers) onAnswers(snapshot)
    if (step < 3) {
      setErrors({})
      onStep((step + 1) as StepIndex)
      return
    }
    onComplete()
  }

  const actionsRef = useRef({ goNext, goBack })
  actionsRef.current = { goNext, goBack }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (!event.altKey) return
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        actionsRef.current.goNext()
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        actionsRef.current.goBack()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function addCourse() {
    const course = emptyCourse()
    onAnswers({ ...answers, courses: [...answers.courses, course] })
    window.requestAnimationFrame(() => {
      document.getElementById(`course-${course.id}-name`)?.focus()
    })
  }

  return (
    <div className="wizard">
      <ol className="progress" aria-label="Onboarding steps">
        {([1, 2, 3] as StepIndex[]).map((number) => (
          <li key={number}>
            <button
              type="button"
              className="step-pip"
              aria-current={number === step ? 'step' : undefined}
              onClick={() => goToStep(number)}
            >
              Step {String(number).padStart(2, '0')}
            </button>
          </li>
        ))}
      </ol>
      <div className="onboard">
        <form
          key={step}
          className="step-panel"
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            goNext()
          }}
        >
          <h1 className="type-h1" ref={headingRef} tabIndex={-1} id="step-heading" data-testid="step-heading">
            {copy.title}
          </h1>

          {step === 1 && (
            <div className="field">
              <label className="sr-only" htmlFor="tuition">
                Tuition paid (USD)
              </label>
              <input
                id="tuition"
                inputMode="decimal"
                autoComplete="off"
                placeholder="Tuition paid (USD) e.g. 15000"
                value={answers.tuition}
                aria-invalid={errors.tuition ? true : undefined}
                aria-describedby={errors.tuition ? 'tuition-error' : undefined}
                onChange={(event) => onAnswers({ ...answers, tuition: event.target.value })}
              />
              {errors.tuition && (
                <p className="field__error" id="tuition-error" role="alert">
                  {errors.tuition}
                </p>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="field">
              <label className="sr-only" htmlFor="weeks">
                Instructional weeks
              </label>
              <input
                id="weeks"
                inputMode="numeric"
                autoComplete="off"
                placeholder="Instructional weeks e.g. 10"
                value={answers.weeks}
                aria-invalid={errors.weeks ? true : undefined}
                aria-describedby={errors.weeks ? 'weeks-error' : undefined}
                onChange={(event) => onAnswers({ ...answers, weeks: event.target.value })}
              />
              {errors.weeks && (
                <p className="field__error" id="weeks-error" role="alert">
                  {errors.weeks}
                </p>
              )}
            </div>
          )}

          {step === 3 && (
            <>
              <p className="guide" id="minutes-help">
                Add up your weekly lectures, labs, and sections.
              </p>
              <div className="course-table" role="table" aria-describedby="minutes-help">
                <div className="course-table__head" role="row">
                  <span role="columnheader">Course name</span>
                  <span role="columnheader">Credits</span>
                  <span role="columnheader">Minutes / week</span>
                  <span className="sr-only" role="columnheader">
                    Remove
                  </span>
                </div>
                {answers.courses.map((course, index) => {
                  const nameError = errors[`course-${course.id}-name`]
                  const minuteError = errors[`course-${course.id}-minutes`]
                  const creditError = errors[`course-${course.id}-credits`]
                  return (
                    <div className="course-row" role="row" key={course.id}>
                      <input
                        id={`course-${course.id}-name`}
                        role="cell"
                        aria-label="Course name"
                        autoComplete="off"
                        placeholder={index === 0 ? 'e.g. Calculus' : undefined}
                        value={course.name}
                        aria-invalid={nameError ? true : undefined}
                        aria-describedby={nameError ? `course-${course.id}-name-error` : undefined}
                        onChange={(event) => updateCourse(course.id, { name: event.target.value })}
                      />
                      <input
                        id={`course-${course.id}-credits`}
                        role="cell"
                        aria-label="Credits"
                        inputMode="decimal"
                        autoComplete="off"
                        placeholder={index === 0 ? 'e.g. 5' : undefined}
                        value={course.credits}
                        aria-invalid={creditError ? true : undefined}
                        aria-describedby={creditError ? `course-${course.id}-credits-error` : undefined}
                        onChange={(event) =>
                          updateCourse(course.id, setCourseCredits(course, event.target.value))
                        }
                      />
                      <input
                        id={`course-${course.id}-minutes`}
                        role="cell"
                        aria-label={course.noScheduledMeetingTime ? 'Estimated minutes per week' : 'Minutes per week'}
                        inputMode="decimal"
                        autoComplete="off"
                        placeholder={index === 0 ? 'e.g. 250' : undefined}
                        value={course.weeklyMinutes}
                        aria-invalid={minuteError ? true : undefined}
                        aria-describedby={
                          [
                            minuteError ? `course-${course.id}-minutes-error` : '',
                            course.noScheduledMeetingTime ? `course-${course.id}-async-note` : '',
                          ]
                            .filter(Boolean)
                            .join(' ') || undefined
                        }
                        onChange={(event) =>
                          updateCourse(course.id, setWeeklyMinutes(course, event.target.value))
                        }
                      />
                      <button
                        type="button"
                        className="remove-x"
                        aria-label={`Remove ${course.name.trim() || 'course'}`}
                        onClick={() =>
                          onAnswers({
                            ...answers,
                            courses: answers.courses.filter((item) => item.id !== course.id),
                          })
                        }
                      >
                        ×
                      </button>
                      <label className="course-async" htmlFor={`course-${course.id}-async`}>
                        <input
                          id={`course-${course.id}-async`}
                          type="checkbox"
                          checked={course.noScheduledMeetingTime}
                          onChange={(event) =>
                            updateCourse(course.id, setNoScheduledMeetingTime(course, event.target.checked))
                          }
                        />
                        No scheduled meeting time
                      </label>
                      {course.noScheduledMeetingTime && (
                        <p className="course-async__note" id={`course-${course.id}-async-note`}>
                          Estimated at 1 hour per credit per week. Edit if needed.
                          {course.estimateOverridden && (
                            <>
                              {' '}
                              <button
                                type="button"
                                className="text-btn course-async__reset"
                                onClick={() => updateCourse(course.id, resetAsyncEstimate(course))}
                              >
                                Reset estimate
                              </button>
                            </>
                          )}
                        </p>
                      )}
                      {nameError && (
                        <p className="field__error course-row__error" id={`course-${course.id}-name-error`} role="alert">
                          {nameError}
                        </p>
                      )}
                      {minuteError && (
                        <p
                          className="field__error course-row__error"
                          id={`course-${course.id}-minutes-error`}
                          role="alert"
                        >
                          {minuteError}
                        </p>
                      )}
                      {creditError && (
                        <p
                          className="field__error course-row__error"
                          id={`course-${course.id}-credits-error`}
                          role="alert"
                        >
                          {creditError}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
              {errors.form && (
                <p className="field__error" id={formErrorId} role="alert">
                  {errors.form}
                </p>
              )}
              <button id="add-course" type="button" className="text-btn add-course" onClick={addCourse}>
                Add Another Class
              </button>
            </>
          )}

          <div className="step-actions">
            <button type="button" className="btn" onClick={goBack}>
              Back
            </button>
            {step < 3 ? (
              <button type="submit" className="btn btn--primary">
                Next <span aria-hidden="true">→</span>
              </button>
            ) : (
              <button type="submit" className="btn btn--primary">
                View my receipt <span aria-hidden="true">→</span>
              </button>
            )}
          </div>
        </form>
        <aside className="mascot">
          <Puppy mood={copy.mood} className={copy.face} />
        </aside>
      </div>
    </div>
  )
}
