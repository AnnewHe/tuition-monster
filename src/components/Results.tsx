import { useEffect, useMemo, useRef, useState } from 'react'
import { AIRPODS_PRO_PRICE_USD, COFFEE_PRICE_USD } from '../config/equivalents.ts'
import type { CourseBreakdown, TermResult } from '../lib/calculations.ts'
import {
  formatClassroomSpan,
  formatMoney,
  formatPercent,
  formatPlain,
  formatQuantity,
} from '../lib/format.ts'
import { EquivalentArt } from './Icons.tsx'
import { FactStack } from './FactStack.tsx'
import { Puppy } from './Puppy.tsx'

const CHART_COLORS = [
  { fill: 'var(--color-blue)', hover: 'var(--color-blue-hover)' },
  { fill: 'var(--color-lavender)', hover: 'var(--color-lavender-hover)' },
  { fill: '#F4CD46', hover: '#DDB638' },
  { fill: '#95918B', hover: '#7D7973' },
  { fill: '#C4B6A6', hover: '#A89886' },
  { fill: '#7E8C99', hover: '#667480' },
]

type ResultsProps = {
  result: TermResult
  onEdit: () => void
  onStartTimer: () => void
  onHome: () => void
}

function shownMoney(value: number | null): string {
  return value === null ? 'Unavailable' : formatMoney(value)
}

function equivalentCount(quantity: number, singular: string, plural: string): string {
  const label = formatQuantity(quantity) === '1.0' ? singular : plural
  return `${formatQuantity(quantity)} ${label}`
}

export function Results({ result, onEdit, onStartTimer, onHome }: ResultsProps) {
  const creditCoffees = result.averageCostPerCredit / COFFEE_PRICE_USD
  const hourCoffees = result.hourlyTuition === null ? null : result.hourlyTuition / COFFEE_PRICE_USD
  const weekBuds = result.tuitionPerWeek / AIRPODS_PRO_PRICE_USD
  const phoneCount = result.totalTuition / 2000

  return (
    <article className="results">
      <section className="story money">
        <div>
          <h1 className="type-h1">One hour in class costs you...</h1>
          <p className="hero-figure" data-testid="hourly-tuition">
            {shownMoney(result.hourlyTuition)}
          </p>
          {hourCoffees !== null && (
            <p className="compare-line">≈ {equivalentCount(hourCoffees, 'cup of coffee', 'cups of coffee')}</p>
          )}
        </div>
        <aside className="money__art money__art--dog">
          <Puppy mood="idle" className="puppy--idle-motion puppy--glance" />
        </aside>
      </section>

      <section className="story money money--flip" aria-labelledby="credit-title">
        <aside className="money__art money__art--coffee" aria-hidden="true">
          <EquivalentArt id="coffee" />
        </aside>
        <div>
          <h2 id="credit-title" className="type-h1">
            One academic credit costs you...
          </h2>
          <p className="hero-figure" data-testid="credit-cost">
            {formatMoney(result.averageCostPerCredit)}
          </p>
          <p className="compare-line">≈ {equivalentCount(creditCoffees, 'cup of coffee', 'cups of coffee')}</p>
        </div>
      </section>

      <section className="story money" aria-labelledby="week-title">
        <div>
          <h2 id="week-title" className="type-h1">
            One week of school costs you...
          </h2>
          <p className="hero-figure" data-testid="weekly-tuition">
            {formatMoney(result.tuitionPerWeek)}
          </p>
          <p className="compare-line">
            ≈ {equivalentCount(weekBuds, 'pair of AirPods Pro', 'pairs of AirPods Pro')}
          </p>
        </div>
        <aside className="money__art money__art--airpods" aria-hidden="true">
          <EquivalentArt id="airpods" />
        </aside>
      </section>

      <section className="story money money--flip" aria-labelledby="term-title">
        <aside className="money__art money__art--phone" aria-hidden="true">
          <EquivalentArt id="phone" />
        </aside>
        <div>
          <h2 id="term-title" className="type-h1">
            Your tuition could buy...
          </h2>
          <p className="hero-figure" data-testid="term-tuition">
            {formatQuantity(phoneCount)}
          </p>
          <p className="phone-formula">≈ {formatMoney(result.totalTuition)} / $2,000 per iPhone Duo</p>
        </div>
      </section>

      <section className="story allocation-section" aria-labelledby="allocation-title">
        <h2 id="allocation-title" className="type-h1">
          Where does your money go?
        </h2>
        {result.hasTime && <ChartHint />}
        {result.hasTime ? (
          <AllocationChart courses={result.courses} totalTuition={result.totalTuition} />
        ) : (
          <p className="estimate-note">Unavailable</p>
        )}
      </section>

      <section className="story story--facts" aria-labelledby="facts-title">
        <h2 id="facts-title" className="type-h1">
          Your term in numbers
        </h2>
        <p className="chart-hint">Click the card to see the next fun fact.</p>
        <FactStack result={result} />
      </section>

      <section className="receipt" aria-labelledby="receipt-title">
        <h2 id="receipt-title" className="type-h1">
          Your tuition receipt
        </h2>
        <dl className="receipt__rows">
          <div>
            <dt>Total tuition</dt>
            <dd>{formatMoney(result.totalTuition)}</dd>
          </div>
          <div>
            <dt>Instructional weeks</dt>
            <dd>{formatPlain(result.weeks, Number.isInteger(result.weeks) ? 0 : 2)}</dd>
          </div>
          <div>
            <dt>Number of courses</dt>
            <dd>{formatPlain(result.courses.length)}</dd>
          </div>
          <div>
            <dt>Total credits</dt>
            <dd>{formatPlain(result.totalCredits, Number.isInteger(result.totalCredits) ? 0 : 1)}</dd>
          </div>
          <div>
            <dt>Weekly scheduled class time</dt>
            <dd>{formatClassroomSpan(result.scheduledWeeklyMinutes / 60)}</dd>
          </div>
          {result.hasAsync && (
            <div>
              <dt>Weekly estimated async time</dt>
              <dd>{formatClassroomSpan(result.asyncWeeklyMinutes / 60)}</dd>
            </div>
          )}
          <div>
            <dt>Total instructional time</dt>
            <dd>{formatClassroomSpan(result.totalHours)}</dd>
          </div>
          <div>
            <dt>Tuition per week</dt>
            <dd>{formatMoney(result.tuitionPerWeek)}</dd>
          </div>
          <div>
            <dt>Average cost per credit</dt>
            <dd>{formatMoney(result.averageCostPerCredit)}</dd>
          </div>
          <div>
            <dt>Average cost per hour</dt>
            <dd>{shownMoney(result.hourlyTuition)}</dd>
          </div>
          <div>
            <dt>Average cost per minute</dt>
            <dd>{shownMoney(result.minuteTuition)}</dd>
          </div>
        </dl>
        <div className="receipt__footer">
          {result.hasTime && (
            <>
              <p className="receipt__timer-note">
                Start the timer when class begins and watch your tuition tick away in real time.
              </p>
              <button type="button" className="btn btn--primary" onClick={onStartTimer}>
                Start class timer <span aria-hidden="true">→</span>
              </button>
            </>
          )}
          <div className="receipt__links">
            <button type="button" className="text-btn" onClick={onEdit}>
              Edit my answers
            </button>
            <button type="button" className="text-btn" onClick={onHome}>
              Back to home
            </button>
          </div>
        </div>
      </section>
    </article>
  )
}

function AllocationChart({
  courses,
  totalTuition,
}: {
  courses: CourseBreakdown[]
  totalTuition: number
}) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const [keyFocusId, setKeyFocusId] = useState<string | null>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const pointerRef = useRef<string>('mouse')
  const slices = useMemo(() => buildSlices(courses), [courses])
  const active = slices.find((slice) => slice.id === activeId) ?? null
  const anchor = active ? annotationPoint(active.mid) : null

  useEffect(() => {
    function dismiss(event: PointerEvent) {
      if (!stageRef.current?.contains(event.target as Node)) setActiveId(null)
    }
    document.addEventListener('pointerdown', dismiss)
    function markKeyboard(event: KeyboardEvent) {
      if (event.key === 'Tab') pointerRef.current = 'key'
    }
    window.addEventListener('keydown', markKeyboard)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      window.removeEventListener('keydown', markKeyboard)
    }
  }, [])

  return (
    <div className="allocation">
      <div className="chart-stage" ref={stageRef}>
        <div className="donut">
          <svg viewBox="0 0 200 200" role="img" aria-label="Tuition allocation by classroom time">
            {slices.map((slice) => (
              <path
                key={slice.id}
                d={slice.path}
                fill={activeId === slice.id ? slice.hover : slice.fill}
                className="donut__slice"
                stroke="#262626"
                strokeWidth={keyFocusId === slice.id ? 3.25 : 1.5}
                tabIndex={0}
                role="button"
                aria-label={`${sliceLabel(slice)}, ${formatPercent(slice.share)}, ${formatMoney(slice.allocation)}`}
                onPointerDown={(event) => {
                  pointerRef.current = event.pointerType
                }}
                onPointerEnter={(event) => {
                  if (event.pointerType === 'mouse') setActiveId(slice.id)
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType === 'mouse') setActiveId(null)
                }}
                onClick={() => {
                  if (pointerRef.current === 'mouse') return
                  setActiveId((current) => (current === slice.id ? null : slice.id))
                }}
                onFocus={() => {
                  setActiveId(slice.id)
                  setKeyFocusId(pointerRef.current === 'key' ? slice.id : null)
                }}
                onBlur={() => {
                  setActiveId(null)
                  setKeyFocusId((current) => (current === slice.id ? null : current))
                }}
              />
            ))}
          </svg>
          <div className="donut__center">
            <span>Total</span>
            <strong className="type-h2" style={{ fontSize: centerSize(totalTuition) }}>
              {formatMoney(totalTuition)}
            </strong>
          </div>
        </div>
        {active && anchor && (
          <>
            <svg className="annotation-line" viewBox="0 0 100 100" aria-hidden="true">
              <line x1={anchor.edgeX} y1={anchor.edgeY} x2={anchor.labelX} y2={anchor.labelY} />
            </svg>
            <div
              className="annotation"
              role="status"
              style={{ left: `${anchor.labelX}%`, top: `${anchor.labelY}%` }}
            >
              <strong>{active.name}</strong>
              {active.async && <span>Async</span>}
              <span>{formatPercent(active.share)}</span>
              <span>{formatMoney(active.allocation)}</span>
            </div>
          </>
        )}
      </div>
      <ul className="share-legend">
        {slices.map((slice) => (
          <li key={slice.id}>
            <button
              type="button"
              className="legend-chip"
              onMouseEnter={() => setActiveId(slice.id)}
              onMouseLeave={() => setActiveId(null)}
              onFocus={() => setActiveId(slice.id)}
              onBlur={() => setActiveId(null)}
            >
              <i style={{ background: slice.fill }} aria-hidden="true" />
              {slice.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

type Slice = CourseBreakdown & { fill: string; hover: string; path: string; mid: number }

function centerSize(totalTuition: number): string {
  const digits = formatMoney(totalTuition).length
  if (digits > 14) return 'min(1.35rem, 5.2cqi)'
  if (digits > 11) return 'min(1.7rem, 6.6cqi)'
  return 'min(2rem, 8cqi)'
}

function ChartHint() {
  const [coarse, setCoarse] = useState(false)
  useEffect(() => {
    const query = window.matchMedia('(hover: none), (pointer: coarse)')
    const update = () => setCoarse(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return (
    <p className="chart-hint">
      {coarse ? 'Tap a slice to see more details.' : 'Hover over a slice to see more details.'}
    </p>
  )
}

function sliceLabel(course: CourseBreakdown): string {
  return course.async ? `${course.name}, async` : course.name
}

function buildSlices(courses: CourseBreakdown[]): Slice[] {
  if (courses.length === 1) {
    return [
      {
        ...courses[0],
        fill: CHART_COLORS[0].fill,
        hover: CHART_COLORS[0].hover,
        path: donutPath(100, 100, 90, 62, 0, 359.999),
        mid: 20,
      },
    ]
  }

  let angle = 0
  return courses.map((course, index) => {
    const sweep = course.share * 360
    const path = donutPath(100, 100, 90, 62, angle, angle + sweep)
    const mid = angle + sweep / 2
    const paint = CHART_COLORS[index % CHART_COLORS.length]
    angle += sweep
    return { ...course, fill: paint.fill, hover: paint.hover, path, mid }
  })
}

function annotationPoint(midDegrees: number) {
  const radians = ((midDegrees - 90) * Math.PI) / 180
  const dx = Math.cos(radians)
  const dy = Math.sin(radians)
  return {
    edgeX: 50 + dx * 40,
    edgeY: 50 + dy * 40,
    labelX: clamp(50 + dx * 47, 16, 84),
    labelY: clamp(50 + dy * 47, 14, 86),
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function donutPath(
  cx: number,
  cy: number,
  outer: number,
  inner: number,
  start: number,
  end: number,
): string {
  const large = end - start > 180 ? 1 : 0
  const [x1, y1] = polar(cx, cy, outer, start)
  const [x2, y2] = polar(cx, cy, outer, end)
  const [x3, y3] = polar(cx, cy, inner, end)
  const [x4, y4] = polar(cx, cy, inner, start)
  return `M ${x1} ${y1} A ${outer} ${outer} 0 ${large} 1 ${x2} ${y2} L ${x3} ${y3} A ${inner} ${inner} 0 ${large} 0 ${x4} ${y4} Z`
}

function polar(cx: number, cy: number, radius: number, degrees: number): [number, number] {
  const radians = ((degrees - 90) * Math.PI) / 180
  return [cx + radius * Math.cos(radians), cy + radius * Math.sin(radians)]
}
