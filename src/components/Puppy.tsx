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
export function Puppy({ mood = 'idle', className = '' }: PuppyProps) {
  return (
    <svg
      className={`puppy puppy--${mood} ${className}`.trim()}
      viewBox="0 0 320 300"
      aria-hidden="true"
    >
      <g className="puppy__coin">
        <circle cx="252" cy="52" r="26" fill="#F4CD46" stroke="#292929" strokeWidth="3" />
        <text
          x="252"
          y="60"
          textAnchor="middle"
          fontFamily="Inter, Arial, sans-serif"
          fontSize="22"
          fill="#292929"
        >
          $
        </text>
      </g>
      <g className="puppy__actor">
        <path
          className="puppy__tail"
          d="M86 198 C52 176 50 220 88 216"
          fill="none"
          stroke="#292929"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <ellipse cx="158" cy="216" rx="78" ry="42" fill="#F4EFE6" stroke="#292929" strokeWidth="3" />
        <path
          d="M120 198 C146 168 198 166 216 200 C198 218 142 220 120 198 Z"
          fill="#A39BCF"
          stroke="#292929"
          strokeWidth="3"
        />
        <circle cx="170" cy="128" r="70" fill="#F4EFE6" stroke="#292929" strokeWidth="3" />
        <polygon
          points="114,118 126,40 168,104"
          fill="#A39E96"
          stroke="#292929"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <polygon
          points="130,98 138,62 158,102"
          fill="#F7F3EC"
          stroke="#292929"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <polygon
          points="188,102 216,36 238,122"
          fill="#A39E96"
          stroke="#292929"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <polygon
          points="200,100 216,56 228,112"
          fill="#F7F3EC"
          stroke="#292929"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <ellipse cx="136" cy="128" rx="30" ry="24" fill="#A39E96" stroke="#292929" strokeWidth="3" />
        <g className="puppy__eyes-open">
          <g className="puppy__blink">
            <ellipse cx="134" cy="126" rx="8" ry="9" fill="#F7F4EF" stroke="#292929" strokeWidth="2.5" />
            <circle cx="136" cy="128" r="3.4" fill="#292929" />
            <ellipse cx="200" cy="120" rx="6.5" ry="8" fill="#F7F4EF" stroke="#292929" strokeWidth="2.5" />
            <circle cx="202" cy="122" r="3" fill="#292929" />
            <circle cx="138" cy="124" r="1.3" fill="#F7F4EF" />
            <circle cx="204" cy="118" r="1.2" fill="#F7F4EF" />
          </g>
        </g>
        <g className="puppy__eyes-happy">
          <path d="M122 128 Q134 114 146 128" fill="none" stroke="#292929" strokeWidth="3" strokeLinecap="round" />
          <path d="M188 120 Q200 108 212 120" fill="none" stroke="#292929" strokeWidth="3" strokeLinecap="round" />
        </g>
        <ellipse cx="170" cy="152" rx="8" ry="6" fill="#292929" />
        <path
          className="puppy__mouth-closed"
          d="M150 166 Q170 180 196 162"
          fill="none"
          stroke="#292929"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          className="puppy__mouth-open"
          d="M150 164 Q170 190 196 162 Q170 174 150 164 Z"
          fill="#292929"
        />
        <ellipse className="puppy__tongue" cx="172" cy="178" rx="9" ry="6" fill="#EAA363" stroke="#292929" strokeWidth="2" />
        <circle cx="214" cy="150" r="7" fill="#EAA363" />
        <ellipse cx="214" cy="232" rx="18" ry="12" fill="#F4EFE6" stroke="#292929" strokeWidth="3" />
      </g>
    </svg>
  )
}
