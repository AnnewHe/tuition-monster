import type { ReactNode } from 'react'

const stroke = {
  fill: 'none',
  stroke: '#262626',
  strokeWidth: 2.25,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
}

export function Coin({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="24" fill="#F4CD46" stroke="#262626" strokeWidth="2.5" />
      <text
        x="32"
        y="40"
        textAnchor="middle"
        fontFamily="Inter, Arial, sans-serif"
        fontSize="22"
        fontWeight="700"
        fill="#262626"
      >
        $
      </text>
    </svg>
  )
}

export function CoffeeIcon() {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true">
      <path d="M24 34 h28 l-3 24 h-22 z" {...stroke} fill="#F7F3EC" />
      <path d="M25 42 h26 l-1 8 h-24 z" {...stroke} fill="#75BCE0" />
      <path d="M22 30 h32 a4 4 0 0 1 0 8 h-32 z" {...stroke} fill="#F4CD46" />
      <path d="M52 40 h6 a6 6 0 0 1 0 12 h-5" {...stroke} />
      <path d="M30 22 q3 6 6 0" {...stroke} />
      <path d="M40 18 q3 7 6 0" {...stroke} />
    </svg>
  )
}

export function AirPodsIcon() {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true">
      <path d="M18 36 h44 v22 a8 8 0 0 1 -8 8 h-28 a8 8 0 0 1 -8 -8 z" {...stroke} fill="#F7F3EC" />
      <path d="M18 36 h44 v8 h-44 z" {...stroke} fill="#F3EFE8" />
      <path d="M22 28 h36 a6 6 0 0 1 6 6 v4 h-48 v-4 a6 6 0 0 1 6 -6 z" {...stroke} fill="#F7F3EC" />
      <path d="M28 24 a6 6 0 0 1 8 4 v10 h-6 v-8 a3 3 0 0 0 -3 -3 z" {...stroke} fill="#A39BCF" />
      <path d="M44 24 a6 6 0 0 0 -8 4 v10 h6 v-8 a3 3 0 0 1 3 -3 z" {...stroke} fill="#A39BCF" />
      <circle cx="40" cy="58" r="2" fill="#F4CD46" stroke="#262626" strokeWidth="1.5" />
    </svg>
  )
}

export function PhoneIcon() {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true">
      <path d="M14 18 h24 v44 h-24 a4 4 0 0 1 -4 -4 v-36 a4 4 0 0 1 4 -4 z" {...stroke} fill="#F7F3EC" />
      <path d="M42 18 h24 a4 4 0 0 1 4 4 v36 a4 4 0 0 1 -4 4 h-24 z" {...stroke} fill="#F7F3EC" />
      <path d="M18 24 h16 v32 h-16 z" {...stroke} fill="#75BCE0" />
      <path d="M46 24 h16 v32 h-16 z" {...stroke} fill="#A39BCF" />
      <path d="M38 18 v44" {...stroke} />
      <path d="M38 22 h4" {...stroke} />
      <path d="M38 58 h4" {...stroke} />
    </svg>
  )
}

const illustrations: Record<string, () => ReactNode> = {
  coffee: CoffeeIcon,
  airpods: AirPodsIcon,
  phone: PhoneIcon,
}

export function EquivalentArt({ id }: { id: string }) {
  const Art = illustrations[id]
  if (!Art) return <Coin />
  return <Art />
}
