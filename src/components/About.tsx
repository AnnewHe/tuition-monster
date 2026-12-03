type AboutProps = {
  onStart: () => void
  onClear: () => void
}

export function About({ onStart, onClear }: AboutProps) {
  return (
    <article className="about">
      <p className="kicker">About</p>
      <h1>It eats hours, then tells you the price.</h1>
      <p>
        Tuition Monster turns one term of tuition into a cost per classroom hour. The big
        number is your whole bill divided by the time you spend sitting in class.
      </p>
      <p>
        Every course uses that same hourly rate. A course with more classroom time simply
        carries a larger share of the bill. The timer can stay open during class and count
        what that time represents. It never plays sound.
      </p>
      <p>Your answers stay on this device.</p>
      <button type="button" className="btn btn--primary" onClick={onStart}>
        Feed Your Monster
      </button>
      <p className="about__clear">
        <button type="button" className="text-btn" onClick={onClear}>
          Clear saved answers
        </button>
      </p>
    </article>
  )
}
