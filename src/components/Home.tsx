import { INDEX, useStudyPlan } from '../lib/hooks'
import { lessons } from '../lessons'
import type { Lesson } from '../lessons/types'
import { useProgress } from '../lib/progress'
import { href } from '../lib/router'
import { dayKey, mastery, streak } from '../lib/srs'
import { isCoreKey, lessonTasks } from '../lib/tasks'
import { BrushStroke, Enso, InkMountains } from './decor/Decor'
import { Ja } from './Ja'
import { StudyPlan } from './StudyPlan'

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
  const days = streak(p.days)
  const today = p.days[dayKey()] ?? 0
  const plan = useStudyPlan()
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

      <StudyPlan plan={plan} />

      <section className="grid grid-cols-3 gap-3 text-center">
        <Stat value={days} label="day streak" glyph="連" />
        <Stat value={today} label="answers today" glyph="今" />
        <Stat value={Object.keys(p.srs).filter((k) => isCoreKey(INDEX, k)).length} label="cards started" glyph="覚" />
      </section>

      <section>
        <p className="eyebrow mb-3">{lessons.length > 1 ? 'Lessons' : 'Your lesson'}</p>
        <div className="space-y-3">
          {lessons.map((L) => (
            <LessonCard key={L.id} L={L} current={L === plan.lesson} />
          ))}
        </div>
      </section>
    </div>
  )
}

export function LessonsPage() {
  const current = useStudyPlan().lesson
  return (
    <div className="space-y-6 pt-6">
      <header>
        <h1 className="font-brush text-[2.5rem] leading-tight">課</h1>
        <BrushStroke className="h-3 w-24" />
        <p className="mt-2 font-display text-xl text-ink-2 italic">{lessons.length} lessons</p>
      </header>
      <div className="space-y-3">
        {lessons.map((L) => (
          <LessonCard key={L.id} L={L} current={L === current} />
        ))}
      </div>
    </div>
  )
}

function LessonCard({ L, current }: { L: Lesson; current: boolean }) {
  const s = useLessonStats(L)
  return (
    <a href={href('lesson', L.id)} className={`card flex items-center gap-4 p-4 transition hover:border-ink/40 ${current ? 'border-crimson/50' : 'opacity-90'}`}>
      <Enso value={s.progress} size={76}>
        <span className="font-display text-lg tabular-nums">{Math.round(s.progress * 100)}%</span>
      </Enso>
      <div className="min-w-0 flex-1">
        <p className="eyebrow">
          {L.book} · Lesson {L.number}
          {current && <span className="ml-2 text-crimson">Current</span>}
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
