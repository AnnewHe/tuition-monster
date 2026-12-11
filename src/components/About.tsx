import { Puppy } from './Puppy.tsx'

type AboutProps = {
  onHome: () => void
}

export function About({ onHome }: AboutProps) {
  return (
    <article className="about">
      <div className="about__layout">
        <div>
          <p className="kicker">About</p>
          <h1>It eats your money and feeds you fun facts.</h1>
          <p>
            Tuition Monster was created by four out-of-state and international students who all
            agree on one thing: college is expensive.
          </p>
          <p>
            It started with a simple question: How much money are we wasting when we skip a
            lecture or spend the entire class scrolling on our phones?
          </p>
          <p>
            Turns out, one hour of class could cost you <mark className="mark-gold">ten cups of coffee</mark>.
            Ouch.
          </p>
          <p>
            So, if you can, go to class. Listen to your professor. Make those dollars count.
          </p>
          <p>
            We also built a little timer based on your tuition and class schedule. Keep it
            running during lectures. The next time you're tempted to scroll through Instagram,
            watch your dollars get eaten by a <mark className="mark-lavender">tiny monster</mark> instead.
          </p>
          <p>
            <em>Made by students, for students and their suffering wallets.</em>
          </p>
          <p>P.S. Your answers stay on your device.</p>
          <p className="about__home">
            <button type="button" className="text-btn" onClick={onHome}>
              Back to homepage
            </button>
          </p>
        </div>
        <aside className="about__art" aria-hidden="true">
          <Puppy mood="idle" className="puppy--feast" />
        </aside>
      </div>
    </article>
  )
}
