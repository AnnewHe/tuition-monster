export type TimerPhase = 'ready' | 'running' | 'paused'

export type Stopwatch = {
  phase: TimerPhase
  accumulatedElapsedMs: number
  startedAtMs: number | null
}

export function readyStopwatch(): Stopwatch {
  return { phase: 'ready', accumulatedElapsedMs: 0, startedAtMs: null }
}

export function elapsedMs(timer: Stopwatch, now: number): number {
  if (timer.phase === 'running' && timer.startedAtMs !== null) {
    return timer.accumulatedElapsedMs + Math.max(0, now - timer.startedAtMs)
  }
  if (timer.phase === 'paused') return timer.accumulatedElapsedMs
  return 0
}

export function startStopwatch(now: number): Stopwatch {
  return { phase: 'running', accumulatedElapsedMs: 0, startedAtMs: now }
}

export function pauseStopwatch(timer: Stopwatch, now: number): Stopwatch {
  if (timer.phase !== 'running' || timer.startedAtMs === null) return timer
  return {
    phase: 'paused',
    accumulatedElapsedMs: timer.accumulatedElapsedMs + Math.max(0, now - timer.startedAtMs),
    startedAtMs: null,
  }
}

export function resumeStopwatch(timer: Stopwatch, now: number): Stopwatch {
  if (timer.phase !== 'paused') return timer
  return {
    phase: 'running',
    accumulatedElapsedMs: timer.accumulatedElapsedMs,
    startedAtMs: now,
  }
}

/** elapsedMs / 60000 × the full-precision per-minute rate. */
export function tuitionForElapsed(elapsed: number, minuteTuition: number): number {
  if (!Number.isFinite(elapsed) || elapsed <= 0) return 0
  if (!Number.isFinite(minuteTuition) || minuteTuition < 0) return 0
  return (elapsed / 60000) * minuteTuition
}
