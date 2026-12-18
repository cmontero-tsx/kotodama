import type { Progress } from '../../shared/progress'
import type { GrammarPoint, Lesson } from '../lessons/types'
import { href } from './router'
import { mastery } from './srs'
import { dueCount, introducedToday, isCoreKey, lessonTasks, mixedQuota, readKey, type Task } from './tasks'

/** Moving on: (nearly) every core card started, core cards ~60% mastered, review queue under control */
export const READY = { started: 0.9, mastery: 0.6, due: 50 }

/** Set when a lesson's vocabulary page is opened (first step of a new lesson) */
export const vocabKey = (L: Lesson) => `${L.id}:vocab`
/** Set when you move on to a lesson: its page is opened once the lesson before it is ready */
export const startKey = (L: Lesson) => `${L.id}:start`

type Index = Map<string, Task[]>

export function readiness(L: Lesson, lessons: Lesson[], index: Index, p: Progress, now: number) {
  const m = mastery(lessonTasks(L).coreKeys, p.srs, now)
  // backlog from this lesson and earlier ones: optional cards and later lessons don't hold you back
  const ids = lessons.filter((x) => x.order <= L.order).map((x) => x.id + ':')
  const due = dueCount(index, p, now, (k) => ids.some((id) => k.startsWith(id)))
  const started = m.total ? 1 - m.unseen / m.total : 0
  const toStart = Math.max(0, Math.ceil(READY.started * m.total) - (m.total - m.unseen))
  /** grammar points opened */
  const read = L.grammar.filter((g) => p.read[readKey(L, g.id)]).length
  return {
    started,
    mastery: m.progress,
    due,
    read,
    ready: started >= READY.started && read === L.grammar.length && m.progress >= READY.mastery && due <= READY.due,
    /** study days until 90% of the core is started, at the current pace */
    days: Math.ceil(toStart / Math.max(1, p.settings.newPerDay)),
  }
}
export type Readiness = ReturnType<typeof readiness>

const anyStarted = (L: Lesson, p: Progress) => lessonTasks(L).coreKeys.some((k) => p.srs[k])

/** The lesson you're on: the latest one you've moved on to (see startKey) or answered a core card in */
export const currentLesson = (lessons: Lesson[], p: Progress) => lessons.filter((L) => p.read[startKey(L)] || anyStarted(L, p)).at(-1) ?? lessons[0]

export type Step =
  | { kind: 'review' }
  | { kind: 'ahead'; current: Lesson }
  | { kind: 'next-lesson'; next: Lesson }
  | { kind: 'done' }
  | { kind: 'vocab' }
  | { kind: 'read'; point: GrammarPoint; unlocks: number; first: boolean }
  | { kind: 'mixed'; fresh: boolean }
  | { kind: 'caught-up' }

export interface Plan {
  lesson: Lesson
  step: Step
  /** where the recommended action goes */
  to?: string
  /** core cards due, across all lessons */
  due: number
  newToday: number
  newPerDay: number
  /** unseen core cards left in the lesson */
  unseen: number
  /** next time a core card comes due (Infinity if none) */
  nextDue: number
  ready: Readiness
  /** the lesson hasn't been started: show its first three steps */
  intro: boolean
  /** opening this lesson moves you on to it: it's after yours, and the lesson before it is ready */
  start: boolean
  /** the Mixed drill has something to serve */
  practice: boolean
}

/**
 * The one thing to do next, in this order: review what's due, move on when ready, start a new lesson (skim the
 * vocabulary, read the first grammar point), stop when today's new cards are used up, then read grammar points just in
 * time and continue the Mixed drill. A lesson after yours only points back to yours until the one before it is ready.
 */
export function studyPlan(lessons: Lesson[], index: Index, p: Progress, now: number, lesson?: Lesson): Plan {
  const current = currentLesson(lessons, p)
  const L = lesson ?? current
  const prev = lessons.filter((x) => x.order < L.order).at(-1)
  const later = L.order > current.order
  const ahead = later && !!prev && !readiness(prev, lessons, index, p, now).ready
  const due = dueCount(index, p, now)
  const newPerDay = Math.max(1, p.settings.newPerDay)
  const newToday = introducedToday(index, p, now)
  const newLeft = Math.max(0, newPerDay - newToday)
  const ready = readiness(L, lessons, index, p, now)
  const next = lessons.find((x) => x.order > L.order)
  const nextDue = Object.entries(p.srs)
    .filter(([k, c]) => c.d > now && isCoreKey(index, k))
    .reduce((m, [, c]) => Math.min(m, c.d), Infinity)

  // unseen core cards, one per key, and which of them are unlocked
  const seen = new Set<string>()
  const todo = lessonTasks(L).byMode.mixed.filter((t) => !p.srs[t.key] && !seen.has(t.key) && seen.add(t.key))
  const unlocked = (t: Task, read: Record<string, number>) => !t.gate?.some((g) => !read[g])
  const avail = todo.filter((t) => unlocked(t, p.read))
  const started = todo.length < lessonTasks(L).coreKeys.length
  const point = L.grammar.find((g) => !p.read[readKey(L, g.id)])
  const first = !!point && point === L.grammar[0]
  // read the next point when unlocked grammar runs short of its share of the next session's new cards (see pickTasks),
  // or nothing else is left to introduce
  const grammarLeft = avail.filter((t) => t.skill === 'grammar').length
  const short = grammarLeft < Math.max(1, mixedQuota('grammar', Math.min(p.settings.sessionSize, newLeft)))

  let step: Step
  if (ahead) step = { kind: 'ahead', current }
  else if (due > 0) step = { kind: 'review' }
  else if (ready.ready && next) step = { kind: 'next-lesson', next }
  else if (!started && !p.read[vocabKey(L)]) step = { kind: 'vocab' }
  else if (point && (first || (newLeft > 0 && (short || !avail.length)))) {
    const withPoint = { ...p.read, [readKey(L, point.id)]: now }
    const unlocks = todo.filter((t) => !unlocked(t, p.read) && unlocked(t, withPoint)).length
    step = { kind: 'read', point, unlocks, first }
  } else if (newLeft === 0) step = { kind: 'done' }
  else if (avail.length) step = { kind: 'mixed', fresh: !started }
  else step = { kind: 'caught-up' }

  const to =
    step.kind === 'ahead' ? href('lesson', step.current.id)
    : step.kind === 'review' ? '#/review'
    : step.kind === 'next-lesson' ? href('lesson', step.next.id)
    : step.kind === 'vocab' ? href('lesson', L.id, 'vocab')
    : step.kind === 'read' ? href('lesson', L.id, 'grammar', step.point.id)
    : step.kind === 'mixed' ? href('practice', L.id, 'mixed')
    : undefined
  const intro = !started && (step.kind === 'vocab' || (step.kind === 'read' && step.first) || step.kind === 'mixed')
  const practice = !ahead && (started || (newLeft > 0 && avail.length > 0))
  return { lesson: L, step, to, due, newToday, newPerDay, unseen: todo.length, nextDue, ready, intro, start: later && !ahead, practice }
}

export function relTime(ms: number) {
  const m = Math.round(ms / 60000)
  if (m < 60) return `in ${Math.max(1, m)} min`
  const h = Math.round(m / 60)
  if (h < 36) return `in ${h} h`
  return `in ${Math.round(h / 24)} days`
}
