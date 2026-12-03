import { useEffect, useRef, useState } from 'react'
import { formatClock, formatMoney } from '../lib/format.ts'
import {
  elapsedMs as readElapsed,
  pauseStopwatch,
  readyStopwatch,
  resumeStopwatch,
  startStopwatch,
  tuitionForElapsed,
  type Stopwatch,
} from '../lib/stopwatch.ts'
import { Puppy } from './Puppy.tsx'

type TimerProps = {
  minuteTuition: number
  onReceipt: () => void
  onHome: () => void
  onRunningChange: (running: boolean) => void
}

export function ClassTimer({ minuteTuition, onReceipt, onHome, onRunningChange }: TimerProps) {
  const timerRef = useRef<Stopwatch>(readyStopwatch())
  const intervalRef = useRef<number | null>(null)
  const onRunningChangeRef = useRef(onRunningChange)
  onRunningChangeRef.current = onRunningChange

  const [timer, setTimer] = useState<Stopwatch>(readyStopwatch())
  const [elapsedMs, setElapsedMs] = useState(0)
  const spent = tuitionForElapsed(elapsedMs, minuteTuition)
  const running = timer.phase === 'running'

  function stopTick() {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }

  function publish(next: Stopwatch, now = Date.now()) {
    timerRef.current = next
    setTimer(next)
    setElapsedMs(readElapsed(next, now))
    onRunningChangeRef.current(next.phase === 'running')
  }

  function startTick() {
    stopTick()
    intervalRef.current = window.setInterval(() => {
      setElapsedMs(readElapsed(timerRef.current, Date.now()))
    }, 200)
  }

  function onPrimary() {
    const now = Date.now()
    const current = timerRef.current
    if (current.phase === 'ready') {
      publish(startStopwatch(now), now)
      startTick()
      return
    }
    if (current.phase === 'running') {
      const paused = pauseStopwatch(current, now)
      stopTick()
      publish(paused, now)
      return
    }
    const resumed = resumeStopwatch(current, now)
    publish(resumed, now)
    startTick()
  }

  function onReset() {
    stopTick()
    publish(readyStopwatch(), Date.now())
  }

  useEffect(() => {
    function onHide() {
      if (document.visibilityState !== 'visible') return
      setElapsedMs(readElapsed(timerRef.current, Date.now()))
    }
    document.addEventListener('visibilitychange', onHide)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      stopTick()
      onRunningChangeRef.current(false)
    }
  }, [])

  const primaryLabel = timer.phase === 'running' ? 'Pause' : timer.phase === 'paused' ? 'Resume' : 'Start'

  return (
    <article className="timer">
      <div className="timer__nav">
        <button type="button" className="text-btn" onClick={onReceipt}>
          Back to Receipt
        </button>
        <button type="button" className="text-btn" onClick={onHome}>
          Back to Home
        </button>
      </div>
      <h1 className="type-h1">Your monster has eaten...</h1>
      <p className="hero-figure" data-testid="timer-spent">
        {formatMoney(spent)}
      </p>
      <div className="clocks">
        <p>
          <span>Elapsed</span>
          <strong className="type-h2" data-testid="timer-elapsed">{formatClock(elapsedMs)}</strong>
        </p>
        <p>
          <span>Cost per minute</span>
          <strong className="type-h2">{formatMoney(minuteTuition)}</strong>
        </p>
      </div>
      <div className="timer__controls">
        <button type="button" className="btn btn--primary timer__primary" onClick={onPrimary}>
          {primaryLabel}
        </button>
        <button type="button" className="btn timer__reset" onClick={onReset} disabled={timer.phase === 'ready'}>
          Reset
        </button>
      </div>
      <aside className="mascot mascot--timer">
        <Puppy mood={running ? 'eating' : 'idle'} className={running ? '' : 'puppy--still'} />
      </aside>
      <p className="sr-only" aria-live="polite">
        {timer.phase === 'running' ? 'Timer running.' : timer.phase === 'paused' ? 'Timer paused.' : 'Timer ready.'}
      </p>
    </article>
  )
}
