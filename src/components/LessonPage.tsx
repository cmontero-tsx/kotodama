import { useMemo } from 'react'
import { lessons } from '../lessons'
import type { Lesson } from '../lessons/types'
import { INDEX, useDue } from '../lib/hooks'
import { useProgress } from '../lib/progress'
import { href } from '../lib/router'
import { mastery } from '../lib/srs'
import { lessonTasks, MODES, type ModeId } from '../lib/tasks'
import { ttsSupported } from '../lib/speech'
import { BrushStroke, Enso } from './decor/Decor'
import { kanjiNumber, useLessonStats } from './Home'
import { Ja } from './Ja'

export function LessonPage({ lesson: L }: { lesson: Lesson }) {
  const { p } = useProgress()
  const s = useLessonStats(L)
  const tts = ttsSupported()
  const { modeKeys, graded, coreKeys } = useMemo(() => {
    const { byMode, coreKeys } = lessonTasks(L)
    // Bars count the cards a mode grades. Flashcard modes grade nothing, so they show the cards they help with.
    const gradedTasks = (id: ModeId) => byMode[id].filter((t) => t.tier !== 'practice')
    const keysOf = (id: ModeId) => [...new Set((gradedTasks(id).length ? gradedTasks(id) : byMode[id]).map((t) => t.key))].filter((k) => INDEX.has(k))
    return {
      modeKeys: Object.fromEntries(MODES.map((m) => [m.id, keysOf(m.id)])),
      graded: Object.fromEntries(MODES.map((m) => [m.id, gradedTasks(m.id).length > 0])),
      coreKeys,
    }
  }, [L])
  const coreCount = L.vocab.filter((v) => !L.vocabSets.find((x) => x.id === v.set)?.extra).length
  return (
    <div className="space-y-10 pt-6">
      <header className="flex items-center gap-5">
        <div className="min-w-0 flex-1">
          <p className="eyebrow">
            {L.book} · Lesson {L.number}
          </p>
          <h1 className="mt-1 font-brush text-[2.7rem] leading-tight">第{kanjiNumber(L.number)}課</h1>
          <BrushStroke className="-mt-1 h-3 w-36" />
          <p className="mt-2 flex flex-wrap items-baseline gap-x-3">
            <Ja text={L.titleJa} furigana="all" className="text-2xl whitespace-nowrap" />
            <span className="font-display text-xl text-ink-2 italic">{L.title}</span>
          </p>
        </div>
        <Enso value={s.progress} size={96}>
          <span className="block font-display text-xl leading-none tabular-nums">{Math.round(s.progress * 100)}%</span>
          <span className="text-[0.65rem] tracking-wider text-mute uppercase">mastery</span>
        </Enso>
      </header>

      <Readiness lesson={L} keys={coreKeys} />

      <section>
        <SectionTitle glyph="学" title="Study" sub="Read first, then drill" />
        <div className="space-y-2.5">
          {L.grammar.map((g, i) => {
            const read = !!p.read[`${L.id}:g:${g.id}`]
            return (
              <a key={g.id} href={href('lesson', L.id, 'grammar', g.id)} className="card flex items-center gap-4 px-4 py-3 transition hover:border-ink/40">
                <span className="w-6 text-center font-display text-lg text-mute">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-jp text-lg leading-snug">{g.title}</p>
                  <p className="text-[0.95rem] leading-snug text-ink-2">{g.gist}</p>
                </div>
                {read && <span className="font-brush text-lg text-moss" title="Read">済</span>}
              </a>
            )
          })}
          <div className="grid grid-cols-2 gap-2.5">
            <a href={href('lesson', L.id, 'vocab')} className="card p-4 transition hover:border-ink/40">
              <p className="font-brush text-3xl">語彙</p>
              <p className="font-display text-lg">Vocabulary</p>
              <p className="text-sm text-mute">
                {coreCount} words{L.vocab.length > coreCount && ` + ${L.vocab.length - coreCount} useful expressions`}
              </p>
            </a>
            <a href={href('lesson', L.id, 'kanji')} className="card p-4 transition hover:border-ink/40">
              <p className="truncate font-jp text-3xl tracking-tight">{L.kanji.map((k) => k.char).join('')}</p>
              <p className="font-display text-lg">Kanji</p>
              <p className="text-sm text-mute">{L.kanji.length} characters</p>
            </a>
          </div>
        </div>
      </section>

      <section>
        <SectionTitle glyph="練" title="Practice" sub="Bars show mastery: a card is mastered after ~2 weeks of correct reviews. Flashcards aren't recorded, and listening keeps its own schedule, outside Review." />
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {MODES.map((m) => {
            const off = m.id === 'listen' && !tts
            const ms = mastery(modeKeys[m.id], p.srs)
            return (
              <a
                key={m.id}
                href={off ? undefined : href('practice', L.id, m.id)}
                className={`card group relative overflow-hidden px-4 py-3.5 transition hover:border-ink/40 ${off ? 'opacity-40' : ''}`}
              >
                <span className="pointer-events-none absolute -right-1 -bottom-3 font-brush text-6xl text-ink/[0.07] transition group-hover:text-crimson/20" aria-hidden>
                  {m.glyph}
                </span>
                <p className="font-display text-lg leading-tight font-semibold">{m.title}</p>
                <p className="text-sm leading-snug text-mute">{off ? 'No Japanese voice on this device' : m.sub}</p>
                <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-line">
                  <div className="h-full rounded-full bg-moss" style={{ width: `${ms.progress * 100}%` }} />
                </div>
                <p className="mt-1 text-xs text-mute tabular-nums">
                  {Math.round(ms.progress * 100)}%
                  {ms.unseen > 0 && ` · ${ms.unseen} new`}
                  {graded[m.id] && ms.due > 0 && <span className="text-crimson"> · {ms.due} due</span>}
                </p>
              </a>
            )
          })}
        </div>
      </section>
    </div>
  )
}

const READY = { started: 0.9, mastery: 0.6, due: 50 }

/** Checklist for moving on: (nearly) every core card started, core cards ~60% mastered, review queue under control. */
function Readiness({ lesson: L, keys }: { lesson: Lesson; keys: string[] }) {
  const { p } = useProgress()
  // backlog from this lesson and earlier ones: optional cards and later lessons don't hold you back
  const upTo = useMemo(() => {
    const ids = lessons.filter((x) => x.order <= L.order).map((x) => x.id + ':')
    return (key: string) => ids.some((id) => key.startsWith(id))
  }, [L])
  const due = useDue(upTo)
  const m = mastery(keys, p.srs)
  const started = m.total ? 1 - m.unseen / m.total : 0
  const next = lessons.find((x) => x.order > L.order)
  const checks = [
    { ok: started >= READY.started, label: 'Start nearly every core card', value: `${Math.round(started * 100)}% started` },
    { ok: m.progress >= READY.mastery, label: `Reach ${READY.mastery * 100}% on core cards`, value: `${Math.round(m.progress * 100)}%` },
    { ok: due <= READY.due, label: `Keep your review queue under ${READY.due}`, value: `${due} due` },
  ]
  const ready = checks.every((c) => c.ok)
  return (
    <section className={`card px-4 py-3.5 ${ready ? 'border-moss/50' : ''}`}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-display text-lg font-semibold">{ready ? 'Ready for the next lesson' : 'Before the next lesson'}</p>
        {ready && next && (
          <a href={href('lesson', next.id)} className="font-display text-moss hover:underline">
            Lesson {next.number} ›
          </a>
        )}
      </div>
      <ul className="mt-1.5 space-y-1">
        {checks.map((c) => (
          <li key={c.label} className="flex items-baseline gap-2 text-[0.95rem]">
            <span className={`w-4 text-center ${c.ok ? 'text-moss' : 'text-mute'}`}>{c.ok ? '✓' : '○'}</span>
            <span className={`flex-1 ${c.ok ? 'text-mute' : ''}`}>{c.label}</span>
            <span className="text-sm text-mute tabular-nums">{c.value}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-mute">Core cards: vocab, kanji, grammar and conjugation. Listening, flashcards and useful expressions are optional.</p>
    </section>
  )
}

export function SectionTitle({ glyph, title, sub }: { glyph: string; title: string; sub?: string }) {
  return (
    <div className="mb-4 flex items-end gap-3">
      <span className="font-brush text-4xl leading-none text-crimson">{glyph}</span>
      <div>
        <h2 className="font-display text-2xl leading-none font-semibold">{title}</h2>
        {sub && <p className="mt-1 text-sm text-mute">{sub}</p>}
      </div>
    </div>
  )
}
