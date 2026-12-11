import { useRef, useState } from 'react'
import { termFacts } from '../lib/facts.ts'
import type { TermResult } from '../lib/calculations.ts'
import { Puppy } from './Puppy.tsx'

const FLIP_MS = 220

type FactStackProps = {
  result: TermResult
}

export function FactStack({ result }: FactStackProps) {
  const cards = termFacts(result)
  const [index, setIndex] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const [nod, setNod] = useState(false)
  const busy = useRef(false)
  const nodTimer = useRef(0)
  const front = cards[index]
  const tone = index % 2 === 0 ? 'blue' : 'lavender'

  function reduced() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  function nudge() {
    if (reduced()) return
    window.clearTimeout(nodTimer.current)
    setNod(true)
    nodTimer.current = window.setTimeout(() => setNod(false), 460)
  }

  function go(next: number) {
    setIndex((next + cards.length) % cards.length)
    nudge()
  }

  function advance() {
    if (busy.current) return
    const next = (index + 1) % cards.length
    if (reduced()) {
      go(next)
      return
    }
    busy.current = true
    setLeaving(true)
    window.setTimeout(() => {
      go(next)
      setLeaving(false)
      busy.current = false
    }, FLIP_MS)
  }

  function back() {
    if (busy.current) return
    go(index - 1)
  }

  return (
    <div className="facts-board">
      <div className="facts-board__stage">
        <div className="facts-pile">
          <div className="facts-pile__backs" aria-hidden="true">
            <div className={`facts-card facts-card--back facts-card--back2 is-${tone}`} />
            <div className={`facts-card facts-card--back facts-card--back1 ${tone === 'blue' ? 'is-lavender' : 'is-blue'}`} />
          </div>
          <button
            type="button"
            className={`facts-card facts-card--front is-${tone}${leaving ? ' is-leaving' : ''}`}
            onClick={advance}
            aria-label={`${front.kicker}. Next card.`}
          >
            <p className="facts-card__heading">{front.kicker}</p>
            <h3>{front.title}</h3>
            <p className="facts-card__detail">{front.detail}</p>
          </button>
        </div>
        <button type="button" className="facts-dog" onClick={advance} aria-label="Next card">
          <Puppy mood="idle" className={`puppy--idle-motion puppy--cards${nod ? ' is-nodding' : ''}`} />
        </button>
      </div>
      <div className="facts-nav">
        <button type="button" className="facts-chevron" onClick={back} aria-label="Previous card">
          ‹
        </button>
        <span className="facts-count">
          {index + 1} / {cards.length}
        </span>
        <button type="button" className="facts-chevron" onClick={advance} aria-label="Next card">
          ›
        </button>
      </div>
    </div>
  )
}
