import { useState } from 'react'
import type { Lesson } from '../lessons/types'
import { reading } from '../lib/furigana'
import { useSettings } from '../lib/progress'
import { href } from '../lib/router'
import { wkLevelOf } from '../lib/wanikani'
import { BrushStroke } from './decor/Decor'
import { Ja, SpeakButton } from './Ja'

export function KanjiPage({ lesson: L }: { lesson: Lesson }) {
  const s = useSettings()
  const [open, setOpen] = useState(L.kanji[0]?.char)
  const k = L.kanji.find((x) => x.char === open)
  return (
    <div className="space-y-6 pt-6">
      <a href={href('lesson', L.id)} className="eyebrow inline-block hover:text-crimson">
        ‹ Lesson {L.number}
      </a>
      <header>
        <h1 className="font-brush text-[2.5rem] leading-tight">漢字</h1>
        <BrushStroke className="h-3 w-32" />
        <p className="mt-2 font-display text-xl text-ink-2 italic">The {L.kanji.length} kanji of this lesson</p>
      </header>

      <div className="grid grid-cols-5 gap-2 sm:grid-cols-7">
        {L.kanji.map((x) => {
          const wk = wkLevelOf(x.char)
          const known = wk !== undefined && wk <= s.wkLevel
          return (
            <button
              key={x.char}
              type="button"
              onClick={() => setOpen(x.char)}
              className={`card relative aspect-square cursor-pointer transition ${open === x.char ? 'border-crimson ring-1 ring-crimson' : 'hover:border-ink/40'}`}
            >
              <span className="font-jp text-[2rem]" lang="ja">
                {x.char}
              </span>
              {known && <span className="absolute top-1 right-1.5 size-1.5 rounded-full bg-moss" title="Within your WaniKani level" />}
            </button>
          )
        })}
      </div>

      {k && (
        <section key={k.char} className="card animate-rise p-5">
          <div className="flex items-start gap-5">
            <span className="font-jp text-[5.5rem] leading-none" lang="ja">
              {k.char}
            </span>
            <div className="min-w-0 flex-1 pt-1">
              <p className="font-display text-2xl leading-tight">{k.meaning}</p>
              {k.on.length > 0 && (
                <p className="mt-2 text-sm">
                  <span className="text-mute">on　</span>
                  <span className="font-jp text-base">{k.on.join('、')}</span>
                </p>
              )}
              {k.kun.length > 0 && (
                <p className="text-sm">
                  <span className="text-mute">kun　</span>
                  <span className="font-jp text-base">{k.kun.join('、')}</span>
                </p>
              )}
              {wkLevelOf(k.char) && <p className="chip mt-2">WaniKani level {wkLevelOf(k.char)}</p>}
            </div>
          </div>
          <ul className="mt-5 divide-y divide-line border-t border-line">
            {k.words.map((w) => (
              <li key={w.ja} className="flex items-center gap-3 py-2.5">
                <Ja text={w.ja} furigana="all" className="text-xl" />
                <span className="min-w-0 flex-1 text-ink-2">{w.en}</span>
                <SpeakButton text={reading(w.ja)} size="sm" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid grid-cols-2 gap-3">
        <a href={href('practice', L.id, 'kanji')} className="btn btn-ink">
          Drill kanji
        </a>
        <a href={href('practice', L.id, 'reading')} className="btn btn-ghost">
          Readings
        </a>
      </div>
    </div>
  )
}
