import { INDEX, useDue, useNow } from '../lib/hooks'
import { lessons } from '../lessons'
import type { Lesson } from '../lessons/types'
import { useProgress } from '../lib/progress'
import { href } from '../lib/router'
import { dayKey, mastery, streak } from '../lib/srs'
import { isCoreKey, lessonTasks } from '../lib/tasks'
import { BrushStroke, Enso, InkMountains } from './decor/Decor'
import { Ja } from './Ja'

const NUMERALS = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十']
/** 12 → 十二 */
export const kanjiNumber = (n: number) => (n <= 10 ? NUMERALS[n] : n < 20 ? '十' + NUMERALS[n - 10] : NUMERALS[Math.floor(n / 10)] + '十' + (n % 10 ? NUMERALS[n % 10] : ''))

/** Mastery of the lesson's core cards (what readiness is judged on) */
export function useLessonStats(L: Lesson) {
  const { p } = useProgress()
  return mastery(lessonTasks(L).coreKeys, p.srs)
}

function greeting() {
  const h = new Date().getHours()
  return h < 5 ? ['こんばんは', 'Burning the midnight oil'] : h < 11 ? ['おはようございます', 'Good morning'] : h < 18 ? ['こんにちは', 'Good afternoon'] : ['こんばんは', 'Good evening']
}

export function Home() {
  const { p } = useProgress()
  const due = useDue()
  const now = useNow()
  const days = streak(p.days)
  const today = p.days[dayKey()] ?? 0
  const nextDue = Object.entries(p.srs)
    .filter(([k, c]) => c.d > now && isCoreKey(INDEX, k))
    .reduce((m, [, c]) => Math.min(m, c.d), Infinity)
  const current = lessons.at(-1)!
  const [hello, helloEn] = greeting()

  return (
    <div className="space-y-8 pt-2">
      <section className="relative -mx-4 overflow-hidden">
        <InkMountains className="h-44 w-full sm:h-52" />
        <div className="absolute inset-x-4 top-6">
          <p className="eyebrow">{helloEn}</p>
          <h1 className="mt-1 font-brush text-[2.6rem] leading-tight" lang="ja">
            {hello}
          </h1>
        </div>
      </section>

      <section className="grid grid-cols-3 gap-3 text-center">
        <Stat value={days} label={days === 1 ? 'day streak' : 'day streak'} glyph="連" />
        <Stat value={today} label="answers today" glyph="今" />
        <Stat value={Object.keys(p.srs).filter((k) => INDEX.has(k)).length} label="cards learned" glyph="覚" />
      </section>

      <section className="card relative overflow-hidden p-5">
        <div className="pointer-events-none absolute -top-6 -right-3 font-brush text-[9rem] leading-none text-ink/[0.05]" aria-hidden>
          復
        </div>
        <p className="eyebrow">Review queue</p>
        {due > 0 ? (
          <>
            <p className="mt-2 font-display text-3xl">
              <span className="text-crimson tabular-nums">{due}</span> {due === 1 ? 'card is' : 'cards are'} waiting
            </p>
            <p className="mt-1 text-ink-2">Mistakes and cards that are due come back here.</p>
            <a href="#/review" className="btn btn-crimson mt-5 w-full">
              Begin review
            </a>
          </>
        ) : (
          <>
            <p className="mt-2 font-display text-3xl">The dōjō is quiet.</p>
            <p className="mt-1 text-ink-2">
              {nextDue < Infinity ? `Next review ${relTime(nextDue - now)}.` : 'Practice a lesson and missed cards will gather here.'}
            </p>
          </>
        )}
      </section>

      <section>
        <p className="eyebrow mb-3">{lessons.length > 1 ? 'Lessons' : 'Your lesson'}</p>
        <div className="space-y-3">
          {[...lessons].reverse().map((L) => (
            <LessonCard key={L.id} L={L} highlight={L === current} />
          ))}
        </div>
      </section>
    </div>
  )
}

export function LessonsPage() {
  return (
    <div className="space-y-6 pt-6">
      <header>
        <h1 className="font-brush text-[2.5rem] leading-tight">課</h1>
        <BrushStroke className="h-3 w-24" />
        <p className="mt-2 font-display text-xl text-ink-2 italic">{lessons.length} lessons</p>
      </header>
      <div className="space-y-3">
        {[...lessons].reverse().map((L) => (
          <LessonCard key={L.id} L={L} highlight />
        ))}
      </div>
    </div>
  )
}

function LessonCard({ L, highlight }: { L: Lesson; highlight: boolean }) {
  const s = useLessonStats(L)
  return (
    <a href={href('lesson', L.id)} className={`card flex items-center gap-4 p-4 transition hover:border-ink/40 ${highlight ? '' : 'opacity-90'}`}>
      <Enso value={s.progress} size={76}>
        <span className="font-display text-lg tabular-nums">{Math.round(s.progress * 100)}%</span>
      </Enso>
      <div className="min-w-0 flex-1">
        <p className="eyebrow">
          {L.book} · Lesson {L.number}
        </p>
        <p className="mt-0.5 flex items-baseline gap-2">
          <span className="font-brush text-2xl">第{kanjiNumber(L.number)}課</span>
          <Ja text={L.titleJa} furigana="all" className="text-xl" />
        </p>
        <p className="font-display text-lg text-ink-2 italic">{L.title}</p>
      </div>
      <span className="font-display text-2xl text-mute">›</span>
    </a>
  )
}

function Stat({ value, label, glyph }: { value: number; label: string; glyph: string }) {
  return (
    <div className="card relative overflow-hidden px-2 py-3">
      <span className="pointer-events-none absolute -right-1 -bottom-4 font-brush text-6xl text-ink/[0.06]" aria-hidden>
        {glyph}
      </span>
      <p className="font-display text-3xl tabular-nums">{value}</p>
      <BrushStroke className="mx-auto h-2 w-10" color="var(--ochre)" />
      <p className="mt-1 text-xs leading-tight text-mute">{label}</p>
    </div>
  )
}

export function relTime(ms: number) {
  const m = Math.round(ms / 60000)
  if (m < 60) return `in ${Math.max(1, m)} min`
  const h = Math.round(m / 60)
  if (h < 36) return `in ${h} h`
  return `in ${Math.round(h / 24)} days`
}
