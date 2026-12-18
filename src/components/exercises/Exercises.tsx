import { useEffect, useMemo, useRef, useState } from 'react'
import { bind, unbind } from 'wanakana'
import { matchesAny, normalizeJa, reading, speechText, surface } from '../../lib/furigana'
import { useSettings } from '../../lib/progress'
import { speak, ttsSupported } from '../../lib/speech'
import { shuffle, type Prompt, type Reveal, type Task } from '../../lib/tasks'
import { Ja, SpeakButton, SpeakerIcon } from '../Ja'

export type OnAnswer = (correct: boolean, given?: string) => void

export function PromptView({ prompt, answered }: { prompt: Prompt; answered: boolean }) {
  const s = useSettings()
  const tts = ttsSupported()
  const audioOnly = prompt.audioOnly && tts && !answered
  useEffect(() => {
    if (prompt.audioOnly && prompt.speak) speak(prompt.speak, { rate: s.rate, voice: s.voice })
    // play once when the prompt appears
  }, [prompt]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="animate-rise text-center">
      <p className="mb-4 flex flex-wrap items-center justify-center gap-2 font-display text-[1.3rem] font-semibold text-ink-2">
        {prompt.label}
        {prompt.target && <span className="rounded-md border border-crimson/40 bg-crimson/10 px-2.5 py-0.5 font-jp text-[1.15rem] text-crimson">{prompt.target}</span>}
      </p>
      {audioOnly ? (
        <div className="flex items-center justify-center gap-4 py-4">
          <button
            type="button"
            onClick={() => speak(prompt.speak!, { rate: s.rate, voice: s.voice })}
            className="grid size-20 cursor-pointer place-items-center rounded-full bg-ink text-paper shadow-lg transition active:scale-95"
            aria-label="Play again"
          >
            <SpeakerIcon className="size-9" />
          </button>
          <button type="button" onClick={() => speak(prompt.speak!, { rate: 0.6, voice: s.voice })} className="btn btn-ghost min-h-10 px-3 text-base">
            Slower
          </button>
        </div>
      ) : (
        <>
          {prompt.ja && (
            <div className="flex items-center justify-center gap-3">
              <Ja text={prompt.ja} furigana={prompt.furigana} className={prompt.big ? 'text-[2.6rem] leading-[1.9]' : 'text-[1.45rem] leading-[2.1] text-left'} />
              {prompt.speak && !prompt.audioOnly && <SpeakButton text={prompt.speak} size="sm" />}
            </div>
          )}
          {prompt.en && <p className={`text-ink-2 ${prompt.ja ? 'mt-2 italic' : 'font-display text-[1.7rem] leading-snug text-ink'}`}>{prompt.en}</p>}
        </>
      )}
      {prompt.hint && <p className="chip mt-3">{prompt.hint}</p>}
    </div>
  )
}

export function RevealView({ r }: { r: Reveal }) {
  return (
    <div className="space-y-1">
      {r.ja && (
        <div className="flex items-center gap-2">
          <Ja text={r.ja} furigana="all" className="text-xl" />
          <SpeakButton text={speechText(r.ja)} size="sm" />
        </div>
      )}
      {r.en && <p className="whitespace-pre-line text-ink-2">{r.en}</p>}
      {r.note && <p className="text-sm text-mute">{r.note}</p>}
    </div>
  )
}

// ——— multiple choice ———
export function Choice({ task, onAnswer, done }: { task: Extract<Task, { type: 'choice' }>; onAnswer: OnAnswer; done: boolean }) {
  const order = useMemo(() => shuffle(task.options.map((_, i) => i)), [task])
  const [picked, setPicked] = useState<number | null>(null)
  const pick = (i: number) => {
    if (done || picked !== null) return
    setPicked(i)
    onAnswer(i === 0)
  }
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const n = Number(e.key)
      if (n >= 1 && n <= order.length) pick(order[n - 1])
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  })
  return (
    <div className="space-y-6">
      <PromptView prompt={task.prompt} answered={picked !== null} />
      <div className="grid gap-2.5">
        {order.map((i, n) => {
          const o = task.options[i]
          const state = picked === null ? '' : i === 0 ? 'border-moss bg-moss/10' : i === picked ? 'border-crimson bg-crimson/10 animate-shake' : 'opacity-50'
          return (
            <button
              key={i}
              type="button"
              onClick={() => pick(i)}
              className={`card flex min-h-14 cursor-pointer items-center gap-3 px-4 py-2.5 text-left transition hover:border-ink/40 active:scale-[0.99] ${state}`}
            >
              <span className="font-display text-sm text-mute">{n + 1}</span>
              {o.ja ? <Ja text={o.ja} className="text-xl" /> : <span className="text-[1.05rem] whitespace-pre-line">{o.en}</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ——— typed answer (romaji → kana as you type) ———
export function Input({ task, onAnswer, done }: { task: Extract<Task, { type: 'input' }>; onAnswer: OnAnswer; done: boolean }) {
  const ref = useRef<HTMLInputElement>(null)
  const [empty, setEmpty] = useState(true)
  const [result, setResult] = useState<boolean | null>(null)
  useEffect(() => {
    const el = ref.current!
    bind(el, { IMEMode: true })
    el.focus({ preventScroll: true })
    return () => unbind(el)
  }, [])
  const submit = () => {
    const el = ref.current!
    if (done || result !== null || !el.value.trim()) return
    const value = el.value.replace(/n$/, 'ん')
    el.value = value
    // reading questions want kana; anything else accepts kanji or kana
    const ok = task.kanaOnly ? task.answers.some((a) => normalizeJa(value) === normalizeJa(a)) : matchesAny(value, task.answers)
    setResult(ok)
    onAnswer(ok, value)
  }
  const blankFill = task.prompt.ja?.includes('＿＿')
  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <PromptView prompt={task.prompt} answered={result !== null} />
      <div className="relative">
        <input
          ref={ref}
          lang="ja"
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="done"
          readOnly={result !== null}
          onInput={(e) => setEmpty(!e.currentTarget.value.trim())}
          placeholder={blankFill ? 'type the missing part…' : 'type in romaji or kana…'}
          className={`card w-full px-4 py-3.5 text-center font-jp text-2xl outline-none placeholder:font-serif placeholder:text-base placeholder:text-mute focus:border-ink/50 ${
            result === true ? 'border-moss bg-moss/10' : result === false ? 'animate-shake border-crimson bg-crimson/10' : ''
          }`}
        />
      </div>
      {result === null && (
        <button type="submit" disabled={empty} className="btn btn-ink w-full">
          Check
        </button>
      )}
    </form>
  )
}

// ——— sentence builder ———
export function Reorder({ task, onAnswer, done }: { task: Extract<Task, { type: 'reorder' }>; onAnswer: OnAnswer; done: boolean }) {
  const bank = useMemo(() => shuffle([...task.tiles, ...task.extra].map((t, i) => ({ t, i }))), [task])
  const [placed, setPlaced] = useState<number[]>([])
  const [result, setResult] = useState<boolean | null>(null)
  const locked = done || result !== null
  const check = () => {
    const sentence = placed.map((i) => bank.find((b) => b.i === i)!.t).join('')
    const ok = matchesAny(surface(sentence), task.answers)
    setResult(ok)
    onAnswer(ok, reading(sentence))
  }
  return (
    <div className="space-y-6">
      <PromptView prompt={task.prompt} answered={result !== null} />
      <div
        className={`card flex min-h-24 flex-wrap content-start items-center gap-2 p-3 ${
          result === true ? 'border-moss bg-moss/10' : result === false ? 'animate-shake border-crimson bg-crimson/10' : ''
        }`}
      >
        {placed.length === 0 && <span className="w-full text-center text-mute italic">Tap the pieces in order</span>}
        {placed.map((i) => (
          <button
            key={i}
            type="button"
            disabled={locked}
            onClick={() => setPlaced((p) => p.filter((x) => x !== i))}
            className="animate-rise cursor-pointer rounded-[3px] border border-ink/30 bg-paper px-3 py-1.5"
          >
            <Ja text={bank.find((b) => b.i === i)!.t} className="text-lg leading-[1.9]" />
          </button>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {bank.map(({ t, i }) => {
          const used = placed.includes(i)
          return (
            <button
              key={i}
              type="button"
              disabled={locked || used}
              onClick={() => setPlaced((p) => [...p, i])}
              className={`card cursor-pointer px-3 py-1.5 transition active:scale-95 ${used ? 'opacity-25' : 'hover:border-ink/40'}`}
            >
              <Ja text={t} className="text-lg leading-[1.9]" />
            </button>
          )
        })}
      </div>
      {result === null && (
        <button type="button" disabled={placed.length === 0} onClick={check} className="btn btn-ink w-full">
          Check
        </button>
      )}
    </div>
  )
}

// ——— flashcard (self-graded) ———
export function Flash({ task, onAnswer }: { task: Extract<Task, { type: 'flash' }>; onAnswer: OnAnswer }) {
  const [flipped, setFlipped] = useState(false)
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === ' ' || (e.key === 'Enter' && !flipped)) {
        e.preventDefault()
        setFlipped(true)
      } else if (flipped && (e.key === '1' || e.key === 'ArrowLeft')) onAnswer(false)
      else if (flipped && (e.key === '2' || e.key === 'ArrowRight' || e.key === 'Enter')) onAnswer(true)
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  })
  return (
    <div className="space-y-5">
      <div
        role="button"
        tabIndex={0}
        onClick={() => setFlipped(true)}
        className="card relative block min-h-72 w-full cursor-pointer px-5 py-8 text-center"
        aria-label={flipped ? undefined : 'Tap to reveal'}
      >
        <PromptView prompt={task.prompt} answered={flipped} />
        {flipped ? (
          <div className="mt-6 animate-rise border-t border-line pt-5 text-center">
            {task.back.ja && <Ja text={task.back.ja} furigana="all" className="text-3xl" />}
            {task.back.en && <p className={`whitespace-pre-line ${task.back.ja ? 'mt-1 text-ink-2' : 'font-display text-2xl'}`}>{task.back.en}</p>}
            {task.back.note && <p className="mt-2 text-sm text-mute">{task.back.note}</p>}
            {task.back.ja && (
              <span className="mt-3 inline-block" onClick={(e) => e.stopPropagation()}>
                <SpeakButton text={reading(task.back.ja.replace(/^[～〜]/, ''))} size="sm" />
              </span>
            )}
          </div>
        ) : (
          <p className="mt-8 text-sm text-mute italic">tap to reveal</p>
        )}
      </div>
      {flipped && (
        <div className="grid animate-rise grid-cols-2 gap-3">
          <button type="button" onClick={() => onAnswer(false)} className="btn btn-ghost text-crimson">
            Again
          </button>
          <button type="button" onClick={() => onAnswer(true)} className="btn btn-ink">
            Got it
          </button>
        </div>
      )}
    </div>
  )
}
