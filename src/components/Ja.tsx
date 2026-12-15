import { useState } from 'react'
import type { Furi } from '../lessons/types'
import { parseFuri } from '../lib/furigana'
import { useSettings } from '../lib/progress'
import { speak } from '../lib/speech'
import { knownKanji } from '../lib/wanikani'

const KANJI = /[㐀-鿿]/g

/**
 * Japanese text with furigana. "smart" mode hides readings for words whose kanji are all within the user's
 * WaniKani level. Hidden readings can be revealed by tapping the word.
 */
export function Ja({ text, furigana, className = '' }: { text: Furi; furigana?: 'none' | 'all'; className?: string }) {
  const s = useSettings()
  const mode = furigana ?? s.furigana
  const known = knownKanji(s.wkLevel)
  const [shown, setShown] = useState<Set<number>>(new Set())
  const lines = text.split('\n')
  let idx = 0
  return (
    <span className={`ja ${className}`} lang="ja">
      {lines.map((line, li) => (
        <span key={li} className={lines.length > 1 ? 'block' : undefined}>
          {parseFuri(line).map((seg) => {
            const i = idx++
            if (!seg.rt)
              return (
                <span key={i}>
                  {seg.base.split('＿＿').map((t, n) => (
                    <span key={n}>
                      {n > 0 && <span className="blank" aria-label="blank" />}
                      {t}
                    </span>
                  ))}
                </span>
              )
            const auto = mode === 'all' || (mode === 'smart' && !(seg.base.match(KANJI) ?? []).every((k) => known.has(k)))
            const visible = auto || shown.has(i)
            const toggle = furigana === 'none' ? undefined : () => setShown((prev) => new Set(prev).add(i))
            return (
              <ruby key={i} onClick={visible ? undefined : toggle} className={visible || !toggle ? undefined : 'cursor-help'}>
                {seg.base}
                <rt className={visible ? undefined : 'hide'}>{seg.rt}</rt>
              </ruby>
            )
          })}
        </span>
      ))}
    </span>
  )
}

export function SpeakButton({ text, className = '', size = 'md', rate }: { text: string; className?: string; size?: 'sm' | 'md' | 'lg'; rate?: number }) {
  const s = useSettings()
  const dim = size === 'lg' ? 'size-16' : size === 'sm' ? 'size-8' : 'size-10'
  return (
    <button
      type="button"
      aria-label="Play audio"
      onClick={(e) => {
        e.stopPropagation()
        speak(text, { rate: rate ?? s.rate, voice: s.voice })
      }}
      className={`grid ${dim} shrink-0 cursor-pointer place-items-center rounded-full border border-line text-ink-2 transition hover:border-crimson hover:text-crimson active:scale-95 ${className}`}
    >
      <SpeakerIcon className={size === 'lg' ? 'size-7' : size === 'sm' ? 'size-4' : 'size-5'} />
    </button>
  )
}

export function SpeakerIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" />
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
    </svg>
  )
}

/** Inline **bold** and *italic* plus furigana markup for explanation text */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('**') ? (
          <strong key={i} className="font-semibold text-ink">
            <Mixed text={p.slice(2, -2)} />
          </strong>
        ) : p.startsWith('*') ? (
          <em key={i}>{p.slice(1, -1)}</em>
        ) : (
          <Mixed key={i} text={p} />
        ),
      )}
    </>
  )
}

/** English text with embedded Japanese runs rendered in the Japanese font */
function Mixed({ text }: { text: string }) {
  const parts = text.split(/([　-ヿ㐀-鿿！-｠～]+)/g)
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <span key={i} lang="ja" className="font-jp">
            {p}
          </span>
        ) : (
          p
        ),
      )}
    </>
  )
}
