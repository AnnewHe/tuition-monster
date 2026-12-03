import { Coin } from './Icons.tsx'
import { Puppy } from './Puppy.tsx'

type LandingProps = {
  canSeeResults: boolean
  onStart: () => void
  onResults: () => void
}

export function Landing({ canSeeResults, onStart, onResults }: LandingProps) {
  return (
    <section className="hero">
      <div className="hero__copy">
        <h1>
          How much does <em>one hour</em> of class cost you?
        </h1>
        <div className="hero__actions">
          <button type="button" className="btn btn--primary" onClick={onStart}>
            Feed Your Monster
          </button>
        </div>
        {canSeeResults && (
          <p className="hero__return">
            <button type="button" className="text-btn" onClick={onResults}>
              View My Last Receipt
            </button>
          </p>
        )}
      </div>
      <div className="hero__art">
        <Coin className="floater floater--a" />
        <Coin className="floater floater--b" />
        <Puppy mood="mischief" />
      </div>
    </section>
  )
}
