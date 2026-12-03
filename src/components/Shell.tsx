import type { ReactNode } from 'react'
import type { Screen } from '../types.ts'

type ShellProps = {
  screen: Screen
  onHome: () => void
  onAbout: () => void
  children: ReactNode
}

export function Shell({ screen, onHome, onAbout, children }: ShellProps) {
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <div className="shell">
        <header className="nav">
          <button type="button" className="wordmark" onClick={onHome}>
            Tuition Monster
          </button>
          <button
            type="button"
            className="nav__link"
            aria-current={screen === 'about' ? 'page' : undefined}
            onClick={onAbout}
          >
            About
          </button>
        </header>
        <main id="content">{children}</main>
        <footer className="footer">Saved in this browser. Nothing is uploaded.</footer>
      </div>
    </>
  )
}
