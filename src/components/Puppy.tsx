export type PuppyMood = 'idle' | 'hungry' | 'curious' | 'eating' | 'happy' | 'mischief'

type PuppyProps = {
  mood?: PuppyMood
  className?: string
}

/**
 * Temporary mascot. Replace this SVG, or the mood class names, when final
 * artwork arrives. Mood classes: puppy--idle, hungry, curious, eating, happy, mischief.
 * This is an original drawing. It is not a university mascot.
 */
const ink = '#292929'
const contour = {
  stroke: ink,
  strokeWidth: 3,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}
const eyeLine = {
  stroke: ink,
  strokeWidth: 2.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

export function Puppy({ mood = 'idle', className = '' }: PuppyProps) {
  return (
    <svg
      className={`puppy puppy--${mood} ${className}`.trim()}
      viewBox="0 0 320 300"
      aria-hidden="true"
    >
      <g className="puppy__deco puppy__deco-ask" aria-hidden="true">
        <path
          d="M62 70 q0 -24 20 -24 q18 0 18 16 q0 14 -16 18 v8"
          fill="none"
          stroke="var(--color-lavender)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="84" cy="100" r="3.2" fill="var(--color-lavender)" />
      </g>
      <g className="puppy__deco puppy__deco-pop" aria-hidden="true">
        <path d="M248 78 l16 -10" stroke="#F4CD46" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M256 98 l18 1" stroke="#F4CD46" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M246 116 l14 12" stroke="#F4CD46" strokeWidth="3.5" strokeLinecap="round" />
      </g>
      <g className="puppy__deco puppy__deco-spark" aria-hidden="true">
        <polygon points="64,92 68,82 72,92 82,96 72,100 68,110 64,100 54,96" fill="#F4CD46" />
        <polygon points="286,150 289,142 292,150 300,153 292,156 289,164 286,156 278,153" fill="#F4CD46" />
        <polygon points="96,46 99,40 102,46 108,49 102,52 99,58 96,52 90,49" fill="#F4CD46" />
      </g>
      <g className="puppy__coins" aria-hidden="true">
        <ellipse cx="46" cy="248" rx="22" ry="8" fill="#F4CD46" {...contour} />
        <ellipse cx="46" cy="240" rx="22" ry="8" fill="#F4CD46" {...contour} />
        <ellipse cx="46" cy="232" rx="22" ry="8" fill="#F4CD46" {...contour} />
      </g>
      <g className="puppy__actor">
        <g className="puppy__body">
          <g className="puppy__coin-back" aria-hidden="true">
            <circle cx="88" cy="164" r="26" fill="#F4CD46" {...contour} />
            <text
              x="88"
              y="172"
              textAnchor="middle"
              fontFamily="Inter, Arial, sans-serif"
              fontSize="22"
              fill={ink}
            >
              $
            </text>
          </g>
          <path
            className="puppy__tail-feast"
            d="M108 188 C90 166 54 164 42 184 C30 204 54 214 80 206 C98 200 112 194 110 188 Z"
            fill="#F4EFE6"
            {...contour}
          />
          <path className="puppy__tail" d="M86 198 C52 176 50 220 88 216" fill="none" {...contour} />
          <ellipse cx="158" cy="216" rx="78" ry="42" fill="#F4EFE6" {...contour} />
          <path
            d="M120 198 C146 168 198 166 216 200 C198 218 142 220 120 198 Z"
            fill="var(--color-lavender)"
            {...contour}
          />
          <ellipse cx="214" cy="232" rx="18" ry="12" fill="#F4EFE6" {...contour} />
        </g>
        <g className="puppy__head">
          <circle cx="170" cy="128" r="70" fill="#F4EFE6" {...contour} />
          <polygon points="114,118 126,40 168,104" fill="#A39E96" {...contour} />
          <polygon points="130,98 138,62 158,102" fill="#F7F3EC" stroke={ink} strokeWidth="2" strokeLinejoin="round" />
          <polygon points="188,102 216,36 238,122" fill="#A39E96" {...contour} />
          <polygon points="200,100 216,56 228,112" fill="#F7F3EC" stroke={ink} strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="136" cy="128" rx="30" ry="24" fill="#A39E96" {...contour} />
          <g className="puppy__eyes-open">
            <g className="puppy__blink">
              <ellipse cx="134" cy="126" rx="8" ry="9" fill="#F7F4EF" {...eyeLine} />
              <circle className="puppy__pupil" cx="136" cy="128" r="3.4" fill={ink} />
              <circle className="puppy__pupil" cx="138" cy="124" r="1.3" fill="#F7F4EF" />
              <g className="puppy__eye-right">
                <ellipse cx="200" cy="120" rx="6.5" ry="8" fill="#F7F4EF" {...eyeLine} />
                <circle className="puppy__pupil" cx="202" cy="122" r="3" fill={ink} />
                <circle className="puppy__pupil" cx="204" cy="118" r="1.2" fill="#F7F4EF" />
              </g>
            </g>
          </g>
          <g className="puppy__eyes-happy">
            <path d="M122 128 Q134 114 146 128" fill="none" {...contour} />
            <path d="M188 120 Q200 108 212 120" fill="none" {...contour} />
          </g>
          <g className="puppy__eyes-star">
            <polygon points="134,114 137,123 147,123 139,129 142,138 134,133 126,138 129,129 121,123 131,123" fill={ink} />
            <polygon points="200,108 203,117 213,117 205,123 208,132 200,127 192,132 195,123 187,117 197,117" fill={ink} />
          </g>
          <path className="puppy__wink" d="M188 122 Q200 112 214 122" fill="none" {...contour} />
          <ellipse cx="170" cy="152" rx="8" ry="6" fill={ink} />
          <path className="puppy__mouth-closed" d="M150 166 Q170 180 196 162" fill="none" {...contour} />
          <ellipse className="puppy__mouth-o" cx="170" cy="172" rx="7" ry="6.5" fill="none" {...contour} />
          <path className="puppy__mouth-eager" d="M154 167 Q170 178 192 165 Q170 172 154 167 Z" fill={ink} />
          <ellipse className="puppy__tongue-eager" cx="170" cy="174" rx="5" ry="3" fill="#EAA363" stroke={ink} strokeWidth="2" />
          <path className="puppy__mouth-open" d="M150 164 Q170 190 196 162 Q170 174 150 164 Z" fill={ink} />
          <ellipse className="puppy__tongue" cx="172" cy="178" rx="9" ry="6" fill="#EAA363" stroke={ink} strokeWidth="2" />
          <circle cx="214" cy="150" r="7" fill="#EAA363" />
        </g>
      </g>
      <g className="puppy__coin">
        <circle cx="252" cy="52" r="26" fill="#F4CD46" {...contour} />
        <text
          x="252"
          y="60"
          textAnchor="middle"
          fontFamily="Inter, Arial, sans-serif"
          fontSize="22"
          fill={ink}
        >
          $
        </text>
      </g>
    </svg>
  )
}
