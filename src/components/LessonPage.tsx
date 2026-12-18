import { useEffect, useMemo } from 'react'
import { lessons } from '../lessons'
import type { Lesson } from '../lessons/types'
import { INDEX, useStudyPlan } from '../lib/hooks'
import { READY, startKey, type Plan } from '../lib/plan'
import { useProgress } from '../lib/progress'
import { href } from '../lib/router'
import { mastery } from '../lib/srs'
import { lessonTasks, MODES, readKey, type ModeId, type Task } from '../lib/tasks'
import { ttsSupported } from '../lib/speech'
import { BrushStroke, Enso } from './decor/Decor'
import { kanjiNumber, useLessonStats } from './Home'
import { Ja } from './Ja'
import { StudyPlan } from './StudyPlan'

/** Single-skill modes: for weak spots (Mixed covers all of them) */
const FOCUS: ModeId[] = ['meaning', 'produce', 'reading', 'kanji', 'conj', 'cloze', 'build', 'translate']

export function LessonPage({ lesson: L }: { lesson: Lesson }) {
  const { p, update } = useProgress()
  const s = useLessonStats(L)
  const plan = useStudyPlan(L)
  const tts = ttsSupported()
  // opening the next lesson once yours is ready moves you on to it
  useEffect(() => {
    if (plan.start) update((prev) => ({ ...prev, read: { ...prev.read, [startKey(L)]: Date.now() } }))
  }, [plan.start, L, update])
  const modeKeys = useMemo(() => {
    const { byMode } = lessonTasks(L)
    // bars count the cards a mode grades: core cards (Listening has only optional ones)
    const graded = (id: ModeId) => (id === 'listen' ? (t: Task) => t.tier !== 'practice' : (t: Task) => t.tier === 'core')
    const keysOf = (id: ModeId) => [...new Set(byMode[id].filter(graded(id)).map((t) => t.key))].filter((k) => INDEX.has(k))
    return Object.fromEntries(MODES.map((m) => [m.id, keysOf(m.id)])) as Record<ModeId, string[]>
  }, [L])
  const mode = (id: ModeId) => MODES.find((m) => m.id === id)!
  const coreCount = L.vocab.filter((v) => !L.vocabSets.find((x) => x.id === v.set)?.extra).length
  const upNext = plan.step.kind === 'read' ? plan.step.point.id : undefined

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

      <div className="space-y-4">
        <StudyPlan plan={plan} />
        <Readiness plan={plan} />
      </div>

      <section>
        <SectionTitle glyph="学" title="Reference" sub="Read each grammar point when the plan asks: opening it adds its cards to your Mixed drill." />
        <div className="space-y-2.5">
          {L.grammar.map((g, i) => (
            <a key={g.id} href={href('lesson', L.id, 'grammar', g.id)} className={`card flex items-center gap-4 px-4 py-3 transition hover:border-ink/40 ${g.id === upNext ? 'border-crimson/50' : ''}`}>
              <span className="w-6 text-center font-display text-lg text-mute">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="font-jp text-lg leading-snug">{g.title}</p>
                <p className="text-[0.95rem] leading-snug text-ink-2">{g.gist}</p>
              </div>
              {g.id === upNext && <span className="font-display text-sm text-crimson">Up next</span>}
              {p.read[readKey(L, g.id)] && (
                <span className="font-brush text-lg text-moss" title="Read">
                  済
                </span>
              )}
            </a>
          ))}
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
        <SectionTitle glyph="練" title="Focus on a skill" sub="For weak spots. New cards here use the same daily allowance as the Mixed drill. Bars show mastery (about two weeks of correct reviews)." />
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {FOCUS.map((id) => (
            <ModeTile key={id} to={href('practice', L.id, id)} {...mode(id)} keys={modeKeys[id]} />
          ))}
        </div>
      </section>

      <section>
        <SectionTitle glyph="遊" title="Additional study" sub="Outside the core: flashcards aren't recorded, and listening and useful expressions keep their own schedule, outside Review." />
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {(['flash-je', 'flash-ej'] as const).map((id) => (
            <ModeTile key={id} to={href('practice', L.id, id)} {...mode(id)} tag="Practice only" />
          ))}
          <ModeTile
            to={tts ? href('practice', L.id, 'listen') : undefined}
            {...mode('listen')}
            sub={tts ? mode('listen').sub : 'No Japanese voice on this device'}
            keys={modeKeys.listen}
            tag="Separate schedule"
          />
          {L.vocabSets
            .filter((set) => set.extra)
            .map((set) => (
              <ModeTile
                key={set.id}
                to={href('practice', L.id, 'meaning', set.id)}
                glyph="句"
                title={set.title}
                sub="Word quiz"
                keys={L.vocab.filter((v) => v.set === set.id).map((v) => `${L.id}:v:${v.id}:m`)}
                tag="Separate schedule"
              />
            ))}
        </div>
      </section>
    </div>
  )
}

/** A practice mode. `keys` adds a mastery bar; `to` undefined = unavailable on this device. */
function ModeTile({ to, glyph, title, sub, keys, tag }: { to?: string; glyph: string; title: string; sub: string; keys?: string[]; tag?: string }) {
  const { p } = useProgress()
  const ms = keys && mastery(keys, p.srs)
  return (
    <a href={to} className={`card group relative overflow-hidden px-4 py-3.5 transition hover:border-ink/40 ${to ? '' : 'opacity-40'}`}>
      <span className="pointer-events-none absolute -right-1 -bottom-3 font-brush text-6xl text-ink/[0.07] transition group-hover:text-crimson/20" aria-hidden>
        {glyph}
      </span>
      <p className="font-display text-lg leading-tight font-semibold">{title}</p>
      <p className="text-sm leading-snug text-mute">{sub}</p>
      {ms && (
        <>
          <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-moss" style={{ width: `${ms.progress * 100}%` }} />
          </div>
          <p className="mt-1 text-xs text-mute tabular-nums">
            {Math.round(ms.progress * 100)}%{ms.unseen > 0 && ` · ${ms.unseen} new`}
            {ms.due > 0 && <span className="text-crimson"> · {ms.due} due</span>}
          </p>
        </>
      )}
      {tag && <p className="mt-2 text-xs tracking-wide text-mute uppercase">{tag}</p>}
    </a>
  )
}

/** Checklist for moving on (see READY), with how long starting the cards takes at the current pace */
function Readiness({ plan }: { plan: Plan }) {
  const { p } = useProgress()
  const { lesson: L, ready: r } = plan
  const next = lessons.find((x) => x.order > L.order)
  // round down, so a check never reads 90% while still unticked
  const pct = (x: number) => `${Math.floor(x * 100)}%`
  const checks = [
    { ok: r.started >= READY.started, label: `Start ${pct(READY.started)} of the core cards`, value: `${pct(r.started)} started` },
    { ok: r.read === L.grammar.length, label: 'Read every grammar point', value: `${r.read} / ${L.grammar.length}` },
    { ok: r.mastery >= READY.mastery, label: `Reach ${pct(READY.mastery)} mastery`, value: pct(r.mastery) },
    { ok: r.due <= READY.due, label: `Keep reviews at ${READY.due} or fewer`, value: `${r.due} due` },
  ]
  return (
    <section className={`card px-4 py-3.5 ${r.ready ? 'border-moss/50' : ''}`}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-display text-lg font-semibold">{r.ready ? 'Ready for the next lesson' : 'Before the next lesson'}</p>
        {r.ready && next && plan.step.kind !== 'next-lesson' && (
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
      {r.days > 0 && (
        <p className="mt-2 text-sm text-ink-2">
          About {r.days} study {r.days === 1 ? 'day' : 'days'} to start {pct(READY.started)} at {p.settings.newPerDay} new cards a day.{' '}
          <a href="#/settings" className="whitespace-nowrap underline underline-offset-2 hover:text-crimson">
            Change pace
          </a>
        </p>
      )}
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
