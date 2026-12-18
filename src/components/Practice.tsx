import { useState } from 'react'
import { lessons } from '../lessons'
import type { Lesson } from '../lessons/types'
import { INDEX } from '../lib/hooks'
import { useProgress } from '../lib/progress'
import { href } from '../lib/router'
import { ttsSupported } from '../lib/speech'
import { introducedToday, lessonTasks, MODES, pickTasks, reviewTasks, taskIndex, type ModeId, type Picked } from '../lib/tasks'
import { Session } from './Session'
import { StudyPlan } from './StudyPlan'

/** Practice a lesson mode (e.g. "conj") or a single grammar point ("g-ndesu"). `set` limits vocabulary modes to one vocab set. */
export function Practice({ lesson: L, mode, set }: { lesson: Lesson; mode: string; set?: string }) {
  const { p } = useProgress()
  const point = mode.startsWith('g-') ? L.grammar.find((g) => g.id === mode.slice(2)) : undefined
  const build = (more: boolean): Picked => {
    const { byMode, byPoint } = lessonTasks(L, true)
    const tts = ttsSupported()
    const words = set && set !== 'all' ? new Set(L.vocab.filter((v) => v.set === set).map((v) => `${L.id}:v:${v.id}:`)) : undefined
    const pool = (point ? byPoint[point.id] : (byMode[mode as ModeId] ?? []))
      .filter((t) => tts || !t.prompt.audioOnly)
      .filter((t) => !words || words.has(t.key.slice(0, t.key.lastIndexOf(':') + 1)))
    const newLeft = more ? Infinity : Math.max(0, p.settings.newPerDay - introducedToday(INDEX, p))
    return pickTasks(pool, p.settings.sessionSize, p, { newLeft, read: p.read, balance: mode === 'mixed' })
  }
  const [run, setRun] = useState(() => ({ n: 0, picked: build(false) }))
  /** "Learn more now" lifts the daily limit for one session */
  const again = (more = false) => setRun((r) => ({ n: r.n + 1, picked: build(more) }))
  const m = MODES.find((x) => x.id === mode)
  const setTitle = set && set !== 'all' ? L.vocabSets.find((s) => s.id === set)?.title : undefined
  const title = point ? point.title : [(m?.title ?? 'Practice') + (mode.startsWith('flash') ? ` · ${m?.sub}` : ''), setTitle].filter(Boolean).join(' · ')
  const exitTo = point ? href('lesson', L.id, 'grammar', point.id) : set ? href('lesson', L.id, 'vocab') : href('lesson', L.id)
  const here = set ? href('practice', L.id, mode, set) : href('practice', L.id, mode)
  const { capped } = run.picked
  const notice = capped > 0 && (
    <p className="text-[0.95rem] text-ink-2">
      Today's {p.settings.newPerDay} new cards are started, and {capped} more are waiting.{' '}
      <button type="button" onClick={() => again(true)} className="cursor-pointer underline underline-offset-2 hover:text-crimson">
        Learn more now
      </button>
    </p>
  )
  return (
    <Session
      key={run.n}
      tasks={run.picked.tasks}
      title={title}
      exitTo={exitTo}
      notice={notice}
      next={<StudyPlan lesson={L} compact current={here} onRepeat={() => again()} />}
      onAgain={() => again()}
    />
  )
}

export function Review() {
  const { p } = useProgress()
  const build = () => reviewTasks(taskIndex(lessons, true), p, Math.max(p.settings.sessionSize, 15), ttsSupported())
  const [run, setRun] = useState(() => ({ n: 0, tasks: build() }))
  const again = () => setRun((r) => ({ n: r.n + 1, tasks: build() }))
  const next = <StudyPlan compact current="#/review" onRepeat={again} />
  if (!run.tasks.length)
    return (
      <div className="space-y-8 py-16 text-center">
        <div>
          <p className="font-brush text-5xl">無</p>
          <p className="mt-4 font-display text-2xl">Nothing to review right now.</p>
          <p className="mt-1 text-ink-2">Anything you miss in practice will come back here.</p>
        </div>
        {next}
        <a href="#/" className="btn btn-ghost">
          Back home
        </a>
      </div>
    )
  return <Session key={run.n} tasks={run.tasks} title="Review" exitTo="#/" next={next} onAgain={again} />
}
