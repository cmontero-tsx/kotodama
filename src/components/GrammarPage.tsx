import { useEffect, useState } from 'react'
import type { Lesson } from '../lessons/types'
import { speechText } from '../lib/furigana'
import { useStudyPlan } from '../lib/hooks'
import { useProgress } from '../lib/progress'
import { readKey as pointReadKey } from '../lib/tasks'
import { href } from '../lib/router'
import { BrushStroke } from './decor/Decor'
import { Ja, Rich, SpeakButton } from './Ja'
import { StudyPlan } from './StudyPlan'

export function GrammarPage({ lesson: L, id }: { lesson: Lesson; id: string }) {
  const { p, update } = useProgress()
  const plan = useStudyPlan(L)
  const i = L.grammar.findIndex((g) => g.id === id)
  const g = L.grammar[i]
  const [showEn, setShowEn] = useState(false)
  const [shown, setShown] = useState<Set<number>>(new Set())
  const readKey = pointReadKey(L, id)

  useEffect(() => {
    if (g && !p.read[readKey]) update((prev) => ({ ...prev, read: { ...prev.read, [readKey]: Date.now() } }))
  }, [g, readKey]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!g) return <p className="py-20 text-center">Grammar point not found.</p>
  const prev = L.grammar[i - 1]
  const next = L.grammar[i + 1]

  return (
    <article className="space-y-9 pt-6">
      <a href={href('lesson', L.id)} className="eyebrow inline-block hover:text-crimson">
        ‹ Lesson {L.number}
      </a>
      <header>
        <p className="eyebrow">
          Grammar {i + 1} of {L.grammar.length}
        </p>
        <h1 className="mt-2 font-jp text-[2rem] leading-snug font-semibold" lang="ja">
          {g.title}
        </h1>
        <BrushStroke className="mt-1 h-3 w-48" />
        <p className="mt-3 font-display text-xl text-ink-2 italic">{g.gist}</p>
      </header>

      <section className="space-y-4 text-[1.06rem] text-ink-2">
        {g.body.map((para, n) => (
          <p key={n}>
            <Rich text={para} />
          </p>
        ))}
      </section>

      <section>
        <h2 className="eyebrow mb-3">Formation</h2>
        <div className="card divide-y divide-line">
          {g.formation.map(([label, pattern]) => (
            <div key={label} className="px-4 py-3">
              <p className="text-sm text-mute">{label}</p>
              <Ja text={pattern} className="text-lg" />
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="eyebrow">Examples</h2>
          <button type="button" onClick={() => setShowEn((v) => !v)} className="chip cursor-pointer bg-card/70">
            {showEn ? 'Hide' : 'Show'} all English
          </button>
        </div>
        <ol className="space-y-3">
          {g.examples.map((ex, n) => {
            const visible = showEn || shown.has(n)
            return (
              <li key={n} className="card relative py-3 pr-3 pl-5">
                <span className="absolute top-3 bottom-3 left-0 w-[3px] rounded-r bg-crimson/70" />
                <div className="flex items-start gap-3">
                  <Ja text={ex.ja} className="min-w-0 flex-1 text-[1.3rem]" />
                  <SpeakButton text={speechText(ex.ja)} size="sm" className="mt-2" />
                </div>
                <button
                  type="button"
                  onClick={() => setShown((s) => new Set(s).add(n))}
                  className={`mt-1 block w-full cursor-pointer text-left whitespace-pre-line transition ${visible ? 'text-ink-2' : 'text-mute italic'}`}
                >
                  {visible ? ex.en : 'Tap to show the English'}
                </button>
                {visible && ex.note && <p className="mt-1 text-sm text-mute">{ex.note}</p>}
              </li>
            )
          })}
        </ol>
      </section>

      {g.notes && (
        <section className="card border-l-4 border-l-ochre p-4">
          <h2 className="eyebrow mb-2">Notes</h2>
          <ul className="list-disc space-y-1.5 pl-5 text-ink-2">
            {g.notes.map((n) => (
              <li key={n}>
                <Rich text={n} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="space-y-3">
        <p className="text-ink-2">
          The Mixed drill brings in this point’s cards in textbook order.{' '}
          <a href={href('practice', L.id, `g-${g.id}`)} className="whitespace-nowrap underline underline-offset-2 hover:text-crimson">
            Practice just this point
          </a>
        </p>
        <StudyPlan plan={plan} compact />
      </div>

      <nav className="grid grid-cols-2 gap-3">
        {prev ? (
          <a href={href('lesson', L.id, 'grammar', prev.id)} className="card px-4 py-3 hover:border-ink/40">
            <p className="text-xs text-mute">‹ Previous</p>
            <p className="font-jp text-sm">{prev.title}</p>
          </a>
        ) : (
          <span />
        )}
        {next && (
          <a href={href('lesson', L.id, 'grammar', next.id)} className="card px-4 py-3 text-right hover:border-ink/40">
            <p className="text-xs text-mute">Next ›</p>
            <p className="font-jp text-sm">{next.title}</p>
          </a>
        )}
      </nav>
    </article>
  )
}
