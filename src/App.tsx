import { useEffect, useMemo, useRef, useState } from 'react'
import { About } from './components/About.tsx'
import { ClassTimer } from './components/Timer.tsx'
import { Landing } from './components/Landing.tsx'
import { Onboarding } from './components/Onboarding.tsx'
import { Results } from './components/Results.tsx'
import { Shell } from './components/Shell.tsx'
import { emptyAnswers, toTermResult } from './lib/answers.ts'
import {
  clearStoredAnswers,
  loadDraft,
  loadProfile,
  loadSession,
  saveDraft,
  saveProfile,
  saveSession,
} from './lib/storage.ts'
import type { Answers, Screen, StepIndex } from './types.ts'

export default function App() {
  const savedSession = loadSession()
  const savedDraft = loadDraft()
  const [screen, setScreen] = useState<Screen>(savedSession?.screen ?? 'landing')
  const [step, setStep] = useState<StepIndex>(savedDraft?.step ?? savedSession?.step ?? 1)
  const [answers, setAnswers] = useState<Answers>(
    () => savedDraft?.answers ?? loadProfile() ?? emptyAnswers(),
  )
  const [profile, setProfile] = useState<Answers | null>(() => loadProfile())
  const timerRunning = useRef(false)

  const result = useMemo(() => toTermResult(answers), [answers])
  const savedResult = useMemo(() => (profile ? toTermResult(profile) : null), [profile])

  useEffect(() => {
    const titles: Record<Screen, string> = {
      landing: 'Tuition Monster',
      about: 'About · Tuition Monster',
      onboarding: `Step 0${step} · Tuition Monster`,
      results: 'Your hourly tuition · Tuition Monster',
      timer: 'Class timer · Tuition Monster',
    }
    document.title = titles[screen]
  }, [screen, step])

  useEffect(() => {
    saveSession({ screen, step })
  }, [screen, step])

  useEffect(() => {
    saveDraft({ version: 1, step, answers })
  }, [step, answers])

  useEffect(() => {
    if ((screen === 'results' || screen === 'timer') && !result) setScreen('onboarding')
  }, [screen, result])

  function confirmLeave(next: () => void) {
    if (screen === 'timer' && timerRunning.current) {
      const leave = window.confirm('Stop the timer and leave? This session will end.')
      if (!leave) return
    }
    next()
  }

  function goHome() {
    confirmLeave(() => setScreen('landing'))
  }

  function startOnboarding() {
    if (result) setStep(1)
    setScreen('onboarding')
  }

  function reveal() {
    if (!toTermResult(answers)) return
    saveProfile(answers)
    setProfile(answers)
    setScreen('results')
  }

  function openResults() {
    if (result) {
      setScreen('results')
      return
    }
    if (profile && savedResult) {
      setAnswers(profile)
      setStep(1)
      setScreen('results')
    }
  }

  function clearSaved() {
    clearStoredAnswers()
    const fresh = emptyAnswers()
    setAnswers(fresh)
    setProfile(null)
    setStep(1)
  }

  return (
    <Shell screen={screen} onHome={goHome} onAbout={() => confirmLeave(() => setScreen('about'))}>
      {screen === 'landing' && (
        <Landing canSeeResults={Boolean(result || savedResult)} onStart={startOnboarding} onResults={openResults} />
      )}
      {screen === 'about' && <About onStart={startOnboarding} onClear={clearSaved} />}
      {screen === 'onboarding' && (
        <Onboarding
          answers={answers}
          step={step}
          onAnswers={setAnswers}
          onStep={setStep}
          onComplete={reveal}
          onHome={() => setScreen('landing')}
        />
      )}
      {screen === 'results' && result && (
        <Results
          result={result}
          onEdit={() => {
            setStep(1)
            setScreen('onboarding')
          }}
          onStartTimer={() => setScreen('timer')}
          onHome={goHome}
        />
      )}
      {screen === 'timer' && result && result.minuteTuition !== null && (
        <ClassTimer
          minuteTuition={result.minuteTuition}
          onReceipt={() => confirmLeave(() => setScreen('results'))}
          onHome={goHome}
          onRunningChange={(running) => {
            timerRunning.current = running
          }}
        />
      )}
    </Shell>
  )
}
