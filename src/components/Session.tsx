import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Card } from '../../shared/progress'
import { useProgress } from '../lib/progress'
import { countAnswer, recordAnswer } from '../lib/srs'
import type { Task } from '../lib/tasks'
import { BrushStroke, Enso } from './decor/Decor'
import { Choice, Flash, Input, Reorder, RevealView } from './exercises/Exercises'

interface Feedback {
  correct: boolean
  given?: string
}

interface Props {
  tasks: Task[]
  title: string
  exitTo: string
  onAgain?: () => void
  /** the recommended next step, shown right after the results (and when there is nothing to practice) */
  next?: ReactNode
  /** shown with the results, below the missed cards */
  notice?: ReactNode
}

/**
 * Runs a queue of tasks. Misses come back at the end of the session (once). Graded cards are recorded for spaced
 * repetition (a missed core card joins the review queue); practice-only tasks just count toward today's answers.
 */
export function Session({ tasks, title, exitTo, onAgain, next: nextStep, notice }: Props) {
  const { p, update } = useProgress()
  const [queue, setQueue] = useState(tasks)
  const [i, setI] = useState(0)
  const [fb, setFb] = useState<Feedback | null>(null)
  const [finished, setFinished] = useState(false)
  // first result per card in this session (only that one counts for spaced repetition)
  const first = useRef(new Map<string, { correct: boolean; before?: Card; task: Task }>())
  const requeued = useRef(new Set<string>())
  const task = queue[i]

  const next = () => {
    setFb(null)
    if (i + 1 < queue.length) setI(i + 1)
    else setFinished(true)
  }

  const onAnswer = (correct: boolean, given?: string) => {
    if (!first.current.has(task.key)) {
      first.current.set(task.key, { correct, before: p.srs[task.key], task })
      update((prev) => (task.tier === 'practice' ? countAnswer(prev) : recordAnswer(prev, task.key, correct)))
    }
    if (!correct && !requeued.current.has(task.key)) {
      requeued.current.add(task.key)
      setQueue((q) => [...q, task])
    }
    if (task.type === 'flash') next()
    else setFb({ correct, given })
  }

  /** Typed answers can be right in ways the checker doesn't know: let the user overrule it. */
  const overrule = () => {
    const f = first.current.get(task.key)
    if (f && !f.correct) {
      f.correct = true
      if (task.tier !== 'practice')
        update((prev) => {
          const srs = { ...prev.srs }
          if (f.before) srs[task.key] = f.before
          else delete srs[task.key]
          return recordAnswer({ ...prev, srs }, task.key, true)
        })
    }
    if (requeued.current.has(task.key)) {
      requeued.current.delete(task.key)
      setQueue((q) => q.filter((t, n) => n <= i || t !== task))
    }
    setFb({ correct: true })
  }

  useEffect(() => {
    if (!fb) return
    const on = (e: KeyboardEvent) => e.key === 'Enter' && (e.preventDefault(), next())
    const t = setTimeout(() => window.addEventListener('keydown', on), 50) // don't catch the Enter that submitted
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', on)
    }
  })

  if (!tasks.length)
    return (
      <div className="space-y-6 py-16 text-center">
        <p className="font-display text-2xl">Nothing to practice here right now.</p>
        {notice}
        {nextStep}
        <a href={exitTo} className="btn btn-ghost w-full">
          Back
        </a>
      </div>
    )

  if (finished) return <Summary results={[...first.current.values()]} title={title} exitTo={exitTo} onAgain={onAgain} next={nextStep} notice={notice} />

  const progress = i / queue.length
  const reveal = task.type === 'flash' ? undefined : task.type === 'reorder' ? { ja: task.answers[0], en: task.prompt.en } : task.reveal
  return (
    <div className="flex min-h-dvh flex-col pb-56">
      <header className="sticky top-0 z-20 -mx-4 bg-paper/90 px-4 pt-[max(env(safe-area-inset-top),0.75rem)] pb-3 backdrop-blur">
        <div className="flex items-center gap-3">
          <a href={exitTo} className="grid size-10 place-items-center rounded-full text-2xl text-ink-2 hover:text-crimson" aria-label="Quit">
            ×
          </a>
          <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-line">
            <div className="absolute inset-y-0 left-0 rounded-full bg-crimson transition-[width] duration-500" style={{ width: `${progress * 100}%` }} />
          </div>
          <span className="w-14 text-right font-display text-sm text-mute tabular-nums">
            {i + 1} / {queue.length}
          </span>
        </div>
        <p className="mt-1 text-center eyebrow">{title}</p>
      </header>

      <div className="flex-1 pt-6" key={i}>
        {task.type === 'choice' && <Choice task={task} onAnswer={onAnswer} done={!!fb} />}
        {task.type === 'input' && <Input task={task} onAnswer={onAnswer} done={!!fb} />}
        {task.type === 'reorder' && <Reorder task={task} onAnswer={onAnswer} done={!!fb} />}
        {task.type === 'flash' && <Flash task={task} onAnswer={onAnswer} />}
      </div>

      {fb && (
        <div className="fixed inset-x-0 bottom-0 z-30 animate-rise">
          <div className="mx-auto max-w-2xl px-3 pb-[max(env(safe-area-inset-bottom),0.75rem)]">
            <div className={`card border-t-4 p-4 shadow-2xl ${fb.correct ? 'border-t-moss' : 'border-t-crimson'}`}>
              <div className="mb-2 flex items-baseline gap-3">
                <span className={`font-brush text-2xl ${fb.correct ? 'text-moss' : 'text-crimson'}`}>{fb.correct ? '正解' : '惜しい'}</span>
                <span className="font-display text-lg">{fb.correct ? 'Correct' : 'Not quite'}</span>
              </div>
              {!fb.correct && fb.given && (
                <p className="mb-1 text-sm text-mute">
                  You wrote <span className="font-jp text-ink-2 line-through decoration-crimson/60">{fb.given}</span>
                </p>
              )}
              {reveal && <RevealView r={reveal} />}
              {/* usage questions always explain; conjugation shows its rule only after a miss */}
              {'explain' in task && task.explain && (!fb.correct || task.type === 'choice') && <p className="mt-2 text-sm text-ink-2">{task.explain}</p>}
              <div className="mt-4 flex gap-2">
                {!fb.correct && (task.type === 'input' || task.type === 'reorder') && (
                  <button type="button" onClick={overrule} className="btn btn-ghost px-3 text-base">
                    I was right
                  </button>
                )}
                <button type="button" onClick={next} className="btn btn-ink flex-1" autoFocus>
                  Continue
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Summary({ results, title, exitTo, onAgain, next, notice }: Omit<Props, 'tasks'> & { results: { correct: boolean; task: Task }[] }) {
  const right = results.filter((r) => r.correct).length
  const missed = results.filter((r) => !r.correct)
  const pct = results.length ? right / results.length : 0
  const verdict = pct === 1 ? ['完璧', 'Flawless'] : pct >= 0.8 ? ['見事', 'Well struck'] : pct >= 0.5 ? ['精進', 'Keep training'] : ['七転八起', 'Fall seven times, rise eight']
  return (
    <div className="animate-rise py-10 text-center">
      <p className="eyebrow">{title}</p>
      <div className="mt-6 flex justify-center">
        <Enso value={pct} size={150}>
          <span className="font-display text-4xl tabular-nums">
            {right}
            <span className="text-mute">/{results.length}</span>
          </span>
        </Enso>
      </div>
      <h2 className="mt-6 font-brush text-4xl">{verdict[0]}</h2>
      <BrushStroke className="mx-auto mt-1 h-3 w-40" />
      <p className="mt-2 font-display text-xl text-ink-2 italic">{verdict[1]}</p>

      {next && <div className="mt-8">{next}</div>}

      {missed.length > 0 && (
        <div className="mt-10 text-left">
          <p className="eyebrow mb-3">{missed.some(({ task }) => task.tier === 'core') ? 'Missed · core cards come back in Review' : 'Missed'}</p>
          <ul className="space-y-2">
            {missed.map(({ task }) => {
              const r = task.type === 'flash' ? task.back : task.type === 'reorder' ? { ja: task.answers[0], en: task.prompt.en } : (task.reveal ?? {})
              return (
                <li key={task.key} className="card px-4 py-3">
                  <RevealView r={{ ...r, en: r.en ?? task.prompt.en }} />
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {notice && <div className="mt-8">{notice}</div>}

      <div className={`mt-10 grid gap-3 ${onAgain ? 'grid-cols-2' : ''}`}>
        {onAgain && (
          <button type="button" onClick={onAgain} className="btn btn-ghost">
            Another round
          </button>
        )}
        <a href={exitTo} className="btn btn-ghost">
          Done
        </a>
      </div>
    </div>
  )
}
