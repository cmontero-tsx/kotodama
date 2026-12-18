import type { ReactNode } from 'react'
import { useNow } from '../lib/hooks'
import { relTime, vocabKey, type Plan } from '../lib/plan'
import { useProgress } from '../lib/progress'
import { href } from '../lib/router'
import { readKey } from '../lib/tasks'

const jp = (text: string) => <span className="font-jp">{text}</span>

function describe(plan: Plan, now: number): { glyph: string; title: ReactNode; detail: ReactNode; cta?: ReactNode } {
  const { step, lesson: L } = plan
  const nextReview = plan.nextDue < Infinity ? `Next review ${relTime(plan.nextDue - now)}.` : ''
  switch (step.kind) {
    case 'ahead':
      return {
        glyph: '待',
        title: `You’re on Lesson ${step.current.number}`,
        detail: `Lesson ${L.number} becomes your next step once Lesson ${step.current.number} meets its checklist. Everything here stays open if you want to look ahead.`,
        cta: `Go to Lesson ${step.current.number}`,
      }
    case 'review':
      return { glyph: '復', title: `Review ${plan.due} ${plan.due === 1 ? 'card' : 'cards'}`, detail: 'Start with what’s due. Cards from all your lessons come back in Review.', cta: 'Begin review' }
    case 'next-lesson':
      return {
        glyph: '進',
        title: `Ready for Lesson ${step.next.number}`,
        detail: `Lesson ${L.number} meets the checklist, and its cards keep coming back in Review.${plan.unseen ? ` Its ${plan.unseen} unstarted ${plan.unseen === 1 ? 'card stays' : 'cards stay'} in its Mixed drill if you want them.` : ''}`,
        cta: `Go to Lesson ${step.next.number}`,
      }
    case 'done':
      return { glyph: '済', title: 'Done for today', detail: [`You’ve started ${plan.newToday} new cards today.`, nextReview].filter(Boolean).join(' ') }
    case 'vocab':
      return { glyph: '語', title: 'Skim the vocabulary', detail: `Read through Lesson ${L.number}’s words once. The exercises use them.`, cta: 'Open the vocabulary' }
    case 'read':
      return {
        glyph: '文',
        title: step.first ? <>Read {jp(step.point.title)}</> : 'Time for the next grammar point',
        detail: step.unlocks ? (
          <>
            {step.first ? 'It' : <>Opening {jp(step.point.title)}</>} unlocks {step.unlocks} new {step.unlocks === 1 ? 'card' : 'cards'} for your Mixed drill.
          </>
        ) : (
          'Every grammar point is part of the checklist for moving on.'
        ),
        cta: <>Read {jp(step.point.title)}</>,
      }
    case 'mixed':
      return {
        glyph: '混',
        title: `${step.fresh ? 'Start' : 'Continue'} the Mixed drill`,
        detail: 'Vocabulary, kanji, grammar and conjugation in one session, with new cards in textbook order.',
        cta: `${step.fresh ? 'Start' : 'Continue'} Mixed drill`,
      }
    case 'caught-up':
      return {
        glyph: '了',
        title: 'Caught up',
        detail: [plan.ready.ready ? 'This lesson meets the checklist. Keep up with Review.' : 'Every card in this lesson has started. Reviews build your mastery from here.', nextReview].filter(Boolean).join(' '),
      }
  }
}

/**
 * The one recommended next step (crimson), with today's new-card count. `current` is the page it's shown on:
 * an action that leads back there calls `onRepeat` instead (a fresh round).
 */
export function StudyPlan({ plan, compact, current, onRepeat }: { plan: Plan; compact?: boolean; current?: string; onRepeat?: () => void }) {
  const now = useNow()
  const { p } = useProgress()
  const L = plan.lesson
  const d = describe(plan, now)
  const mixed = href('practice', L.id, 'mixed')
  const link = (to: string, className: string, children: ReactNode) =>
    to === current && onRepeat ? (
      <button type="button" onClick={onRepeat} className={className}>
        {children}
      </button>
    ) : (
      <a href={to} className={className}>
        {children}
      </a>
    )
  const first = L.grammar[0]
  const steps =
    plan.intro && first
      ? [
          { label: 'Skim the vocabulary', done: !!p.read[vocabKey(L)], to: href('lesson', L.id, 'vocab') },
          { label: <>Read {jp(first.title)}</>, done: !!p.read[readKey(L, first.id)], to: href('lesson', L.id, 'grammar', first.id) },
          { label: 'Start the Mixed drill', done: false, to: mixed },
        ]
      : []

  return (
    <section className={`card relative overflow-hidden text-left ${compact ? 'p-4' : 'p-5'} ${plan.to ? '' : 'border-moss/50'}`}>
      <div className="pointer-events-none absolute -top-6 -right-3 font-brush text-[9rem] leading-none text-ink/[0.05]" aria-hidden>
        {d.glyph}
      </div>
      <p className="eyebrow">{compact ? 'Next step' : `Today · Lesson ${(plan.step.kind === 'ahead' ? plan.step.current : L).number}`}</p>
      <p className={`mt-1.5 font-display leading-tight ${compact ? 'text-2xl' : 'text-3xl'}`}>
        {!plan.to && <span className="text-moss">✓ </span>}
        {d.title}
      </p>
      <p className="mt-1 text-ink-2">{d.detail}</p>

      {steps.length > 0 && (
        <ol className="mt-3 space-y-1">
          {steps.map((s, i) => (
            <li key={i}>
              <a href={s.to} className="flex items-baseline gap-2.5 py-0.5 hover:text-crimson">
                <span className="w-4 text-center font-display text-mute">{i + 1}</span>
                <span className={`flex-1 ${s.done ? 'text-mute' : ''}`}>{s.label}</span>
                {s.done && <span className="font-brush text-moss">済</span>}
              </a>
            </li>
          ))}
        </ol>
      )}

      <div className="mt-4">
        <p className="flex justify-between text-sm text-mute">
          <span>New cards today</span>
          <span className="tabular-nums">
            {plan.newToday} / {plan.newPerDay}
          </span>
        </p>
        <div className="mt-1 h-1 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-moss" style={{ width: `${Math.min(1, plan.newToday / plan.newPerDay) * 100}%` }} />
        </div>
      </div>

      {plan.to && link(plan.to, 'btn btn-crimson mt-5 w-full', d.cta)}
      {plan.practice && plan.step.kind !== 'mixed' && !plan.intro && current !== mixed && (
        <a href={mixed} className="mt-3 block w-full text-center font-display text-ink-2 hover:text-crimson">
          Or practice: Mixed drill ›
        </a>
      )}
    </section>
  )
}
