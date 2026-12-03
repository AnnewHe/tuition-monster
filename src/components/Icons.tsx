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
      <path d="M24 28 h32 l-3.5 36 h-25 z" {...stroke} fill="#F7F3EC" />
      <path d="M20 24 h40 v6 h-40 z" {...stroke} fill="#F7F3EC" />
      <path d="M26 18 h28 a4 4 0 0 1 4 4 v2 h-36 v-2 a4 4 0 0 1 4 -4 z" {...stroke} fill="#F3EFE8" />
      <circle cx="40" cy="46" r="7" fill="#3E7A4A" stroke="#262626" strokeWidth="2.25" />
    </svg>
  )
}

export function AirPodsIcon() {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true">
      <rect x="18" y="20" width="44" height="42" rx="10" {...stroke} fill="#F7F3EC" />
      <path d="M18 36 h44" {...stroke} />
      <circle cx="40" cy="48" r="2.4" fill="#F4CD46" stroke="#262626" strokeWidth="1.75" />
    </svg>
  )
}

export function PhoneIcon() {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true">
      <rect x="14" y="12" width="32" height="52" rx="5" {...stroke} fill="#F7F3EC" />
      <rect x="18" y="18" width="24" height="40" rx="2" {...stroke} fill="var(--color-lavender)" />
      <circle cx="30" cy="15.5" r="1.3" fill="#262626" />
      <rect x="30" y="18" width="32" height="52" rx="5" {...stroke} fill="#F7F3EC" />
      <rect x="34" y="24" width="24" height="40" rx="2" {...stroke} fill="var(--color-blue)" />
      <circle cx="46" cy="21.5" r="1.3" fill="#262626" />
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
