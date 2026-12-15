import { useState } from 'react'
import type { Lesson } from '../lessons/types'
import { INDEX } from '../lib/hooks'
import { useProgress } from '../lib/progress'
import { href } from '../lib/router'
import { ttsSupported } from '../lib/speech'
import { lessonTasks, MODES, pickTasks, reviewTasks, type ModeId, type Task } from '../lib/tasks'
import { Session } from './Session'

/** Practice a lesson mode (e.g. "conj") or a single grammar point ("g-ndesu"). */
export function Practice({ lesson: L, mode }: { lesson: Lesson; mode: string }) {
  const { p } = useProgress()
  const point = mode.startsWith('g-') ? L.grammar.find((g) => g.id === mode.slice(2)) : undefined
  const build = (): Task[] => {
    const { byMode, byPoint } = lessonTasks(L)
    const tts = ttsSupported()
    const pool = (point ? byPoint[point.id] : (byMode[mode as ModeId] ?? [])).filter((t) => tts || !t.prompt.audioOnly)
    return pickTasks(pool, p.settings.sessionSize, p)
  }
  const [run, setRun] = useState(() => ({ n: 0, tasks: build() }))
  const title = point ? point.title : (MODES.find((m) => m.id === mode)?.title ?? 'Practice') + (mode.startsWith('flash') ? ` · ${MODES.find((m) => m.id === mode)?.sub}` : '')
  const exitTo = point ? href('lesson', L.id, 'grammar', point.id) : href('lesson', L.id)
  return <Session key={run.n} tasks={run.tasks} title={title} exitTo={exitTo} onAgain={() => setRun((r) => ({ n: r.n + 1, tasks: build() }))} />
}

export function Review() {
  const { p } = useProgress()
  const build = () => reviewTasks(INDEX, p, Math.max(p.settings.sessionSize, 15), ttsSupported())
  const [run, setRun] = useState(() => ({ n: 0, tasks: build() }))
  if (!run.tasks.length)
    return (
      <div className="py-24 text-center">
        <p className="font-brush text-5xl">無</p>
        <p className="mt-4 font-display text-2xl">Nothing to review right now.</p>
        <p className="mt-1 text-ink-2">Practice a lesson. Anything you miss will come back here.</p>
        <a href="#/" className="btn btn-ghost mt-8">
          Back home
        </a>
      </div>
    )
  return <Session key={run.n} tasks={run.tasks} title="Review" exitTo="#/" onAgain={() => setRun((r) => ({ n: r.n + 1, tasks: build() }))} />
}
