import { useEffect, useState } from 'react'
import type { Lesson } from '../lessons/types'
import { reading } from '../lib/furigana'
import { useStudyPlan } from '../lib/hooks'
import { vocabKey } from '../lib/plan'
import { useProgress } from '../lib/progress'
import { href } from '../lib/router'
import { rankOf } from '../lib/srs'
import { BrushStroke } from './decor/Decor'
import { Ja, SpeakButton } from './Ja'
import { StudyPlan } from './StudyPlan'

const POS: Record<string, string> = {
  noun: 'n.',
  'i-adj': 'い-adj',
  'na-adj': 'な-adj',
  'u-verb': 'う-v',
  'ru-verb': 'る-v',
  'irr-verb': 'irr-v',
  adverb: 'adv.',
  expression: 'exp.',
  suffix: 'suffix',
}

export function VocabPage({ lesson: L }: { lesson: Lesson }) {
  const { p, update } = useProgress()
  const plan = useStudyPlan(L)
  const [set, setSet] = useState('all')
  const [hideEn, setHideEn] = useState(false)
  const items = L.vocab.filter((v) => set === 'all' || v.set === set)
  const key = vocabKey(L)

  // opening the list is the first step of a new lesson
  useEffect(() => {
    if (!p.read[key]) update((prev) => ({ ...prev, read: { ...prev.read, [key]: Date.now() } }))
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="space-y-6 pt-6">
      <a href={href('lesson', L.id)} className="eyebrow inline-block hover:text-crimson">
        ‹ Lesson {L.number}
      </a>
      <header>
        <h1 className="font-brush text-[2.5rem] leading-tight">語彙</h1>
        <BrushStroke className="h-3 w-32" />
        <p className="mt-2 font-display text-xl text-ink-2 italic">{L.vocab.length} words and phrases · italic tabs are Useful Expressions</p>
      </header>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {[{ id: 'all', title: 'All' }, ...L.vocabSets].map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSet(s.id)}
            className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 font-display text-base whitespace-nowrap transition ${
              set === s.id ? 'border-ink bg-ink text-paper' : 'border-line bg-card/60 text-ink-2'
            } ${'extra' in s && s.extra ? 'italic' : ''}`}
          >
            {s.title}
          </button>
        ))}
        <button type="button" onClick={() => setHideEn((h) => !h)} className="ml-auto shrink-0 cursor-pointer rounded-full border border-line px-3.5 py-1.5 font-display text-base text-ink-2">
          {hideEn ? 'Show' : 'Hide'} English
        </button>
      </div>

      <ul className="space-y-2">
        {items.map((v) => {
          const c = p.srs[`${L.id}:v:${v.id}:m`]
          return (
            <li key={v.id} className="card flex items-center gap-3 px-4 py-2.5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <Ja text={v.ja} furigana="all" className="text-[1.45rem]" />
                  <span className="text-xs text-mute">{POS[v.pos]}</span>
                </div>
                <p className={`leading-snug transition ${hideEn ? 'blur-sm select-none' : 'text-ink-2'}`} onClick={() => setHideEn(false)}>
                  {v.en}
                </p>
                {v.note && !hideEn && <p className="text-sm text-mute">{v.note}</p>}
              </div>
              {c && (
                <span className="font-brush text-sm text-ochre" title={`SRS stage ${c.s}`}>
                  {rankOf(c.s).name}
                </span>
              )}
              <SpeakButton text={reading(v.ja.replace(/^[～〜]/, ''))} size="sm" />
            </li>
          )
        })}
      </ul>

      <div className="grid grid-cols-2 gap-3">
        <a href={set === 'all' ? href('practice', L.id, 'flash-je') : href('practice', L.id, 'flash-je', set)} className="btn btn-ghost">
          Flashcards
        </a>
        <a href={set === 'all' ? href('practice', L.id, 'meaning') : href('practice', L.id, 'meaning', set)} className="btn btn-ink">
          Quiz me
        </a>
      </div>

      {plan.intro && <StudyPlan plan={plan} compact />}
    </div>
  )
}
