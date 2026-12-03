/** Animation timings. Applied as CSS variables in main.tsx. */
export const motion = {
  stepMs: 280,
  chewMs: 2200,
  blinkMs: 5200,
  coinDriftMs: 7000,
}

export function applyMotionTokens() {
  const root = document.documentElement
  root.style.setProperty('--step-ms', `${motion.stepMs}ms`)
  root.style.setProperty('--chew-ms', `${motion.chewMs}ms`)
  root.style.setProperty('--blink-ms', `${motion.blinkMs}ms`)
  root.style.setProperty('--coin-drift-ms', `${motion.coinDriftMs}ms`)
}
