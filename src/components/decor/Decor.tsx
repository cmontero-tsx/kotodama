import { useMemo, type ReactNode } from 'react'

/** Shared SVG filters: rough brush edges and ink bleed. Rendered once in App. */
export function InkFilters() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <defs>
        <filter id="brush" x="-10%" y="-30%" width="120%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04 0.4" numOctaves="2" seed="3" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="rough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" />
        </filter>
        <filter id="wash" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.015 0.05" numOctaves="3" seed="11" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="14" result="d" />
          <feGaussianBlur in="d" stdDeviation="1.2" />
        </filter>
      </defs>
    </svg>
  )
}

/** Hanko-style seal with 言霊 */
export function Seal({ size = 44, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={`shrink-0 -rotate-3 ${className}`} aria-hidden>
      <g filter="url(#rough)">
        <rect x="3" y="3" width="42" height="42" rx="5" className="fill-crimson" />
        <rect x="6.5" y="6.5" width="35" height="35" rx="3" fill="none" stroke="#f3ead8" strokeWidth="1.3" opacity="0.85" />
        <text x="24" y="21.5" textAnchor="middle" fontFamily="Yuji Syuku, serif" fontSize="15" fill="#f6efe2">言</text>
        <text x="24" y="38" textAnchor="middle" fontFamily="Yuji Syuku, serif" fontSize="15" fill="#f6efe2">霊</text>
      </g>
    </svg>
  )
}

/** Layered sumi-e mountains with a vermilion sun */
export function InkMountains({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
      <defs>
        <linearGradient id="m1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--ink)" stopOpacity="0.16" />
          <stop offset="1" stopColor="var(--ink)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="m2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--ink)" stopOpacity="0.3" />
          <stop offset="0.9" stopColor="var(--ink)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="m3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--ink)" stopOpacity="0.62" />
          <stop offset="1" stopColor="var(--ink)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="292" cy="58" r="22" className="fill-crimson" opacity="0.85" filter="url(#rough)" />
      <g filter="url(#wash)">
        <path d="M0 120 L40 92 L70 104 L120 60 L150 82 L180 70 L230 100 L270 76 L310 96 L350 66 L400 92 L400 170 L0 170Z" fill="url(#m1)" />
        <path d="M0 138 L30 122 L62 128 L104 96 L132 116 L158 108 L196 128 L240 102 L262 112 L300 124 L340 104 L372 118 L400 112 L400 170 L0 170Z" fill="url(#m2)" />
        <path d="M-10 170 L20 150 L48 154 L84 130 L110 146 L140 140 L170 156 L196 150 L226 160 L260 144 L300 158 L340 150 L370 160 L410 152 L410 170Z" fill="url(#m3)" />
      </g>
      <g stroke="var(--ink)" strokeWidth="1.2" fill="none" opacity="0.5" strokeLinecap="round">
        <path d="M206 44 q4 -3 8 0 q4 -3 8 0" />
        <path d="M226 36 q3 -2 6 0 q3 -2 6 0" />
      </g>
    </svg>
  )
}

/** A brush stroke that draws itself in (used under headings) */
export function BrushStroke({ className = '', color = 'var(--crimson)', delay = 0 }: { className?: string; color?: string; delay?: number }) {
  return (
    <svg viewBox="0 0 220 16" preserveAspectRatio="none" className={className} aria-hidden>
      <path
        d="M4 10 C 40 4, 90 5, 130 7 S 200 8, 216 6"
        fill="none"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
        filter="url(#brush)"
        style={{ strokeDasharray: 230, ['--len' as string]: 230, animation: `draw 0.9s ${delay}s cubic-bezier(.5,0,.2,1) both` }}
      />
    </svg>
  )
}

/** Ensō (zen circle) progress ring */
export function Enso({ value, size = 88, children }: { value: number; size?: number; children?: ReactNode }) {
  const C = 2 * Math.PI * 40
  const v = Math.max(0.02, Math.min(1, value)) * 0.94 // a real ensō never quite closes
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-[100deg]" aria-hidden>
        <circle cx="50" cy="50" r="40" fill="none" stroke="var(--line)" strokeWidth="2" />
        <circle
          cx="50"
          cy="50"
          r="40"
          fill="none"
          stroke="var(--ink)"
          strokeWidth="7"
          strokeLinecap="round"
          filter="url(#brush)"
          style={{ strokeDasharray: `${C * v} ${C}`, ['--len' as string]: C, animation: 'draw 1.2s cubic-bezier(.5,0,.2,1) both' }}
        />
      </svg>
      <div className="relative text-center">{children}</div>
    </div>
  )
}

const LEAF = 'M12 1 L14 7 L20 5 L17 11 L23 13 L17 15 L19 21 L13 18 L12 24 L11 18 L5 21 L7 15 L1 13 L7 11 L4 5 L10 7 Z'

/** A few maple leaves drifting down. Decorative only; disabled with reduced motion or in settings. */
export function FallingLeaves({ count = 7 }: { count?: number }) {
  const leaves = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: `${(i * 97) % 100}%`,
        size: 12 + ((i * 7) % 10),
        dur: 16 + ((i * 5) % 12),
        delay: -((i * 3.7) % 20),
        sway: 3 + (i % 3),
        color: i % 3 === 0 ? 'var(--ochre)' : 'var(--crimson)',
        opacity: 0.35 + ((i * 13) % 30) / 100,
      })),
    [count],
  )
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden motion-reduce:hidden" aria-hidden>
      {leaves.map((l, i) => (
        <div key={i} className="absolute top-0" style={{ left: l.left, animation: `fall ${l.dur}s linear ${l.delay}s infinite` }}>
          <svg
            width={l.size}
            height={l.size}
            viewBox="0 0 24 24"
            style={{ animation: `sway ${l.sway}s ease-in-out ${l.delay}s infinite alternate`, opacity: l.opacity }}
          >
            <path d={LEAF} fill={l.color} />
            <path d="M12 24 L12 10" stroke={l.color} strokeWidth="1" />
          </svg>
        </div>
      ))}
    </div>
  )
}
