import type { Progress } from '../../shared/progress'
import type { Furi, GrammarPoint, Lesson, VocabItem } from '../lessons/types'
import { conjugate, FORM_HINTS, wordsFor } from './conjugate'
import { hasKanji, modelAnswer, reading, speechText, surface } from './furigana'

export interface Prompt {
  /** instruction shown above the question */
  label: string
  ja?: Furi
  en?: string
  /** force furigana on/off (e.g. off when the reading is being tested) */
  furigana?: 'none' | 'all'
  /** Japanese text for the speaker button / auto-play */
  speak?: string
  /** listening: hide the text until answered */
  audioOnly?: boolean
  hint?: string
  big?: boolean
}

export interface Reveal {
  ja?: Furi
  en?: string
  note?: string
}

export type Task =
  | { key: string; type: 'flash'; prompt: Prompt; back: Reveal }
  /** options[0] is correct; shuffled when shown */
  | { key: string; type: 'choice'; prompt: Prompt; options: { ja?: Furi; en?: string }[]; explain?: string; reveal?: Reveal }
  | { key: string; type: 'input'; prompt: Prompt; answers: Furi[]; explain?: string; reveal?: Reveal; kanaOnly?: boolean }
  | { key: string; type: 'reorder'; prompt: Prompt; tiles: Furi[]; extra: Furi[]; answers: Furi[] }

export type ModeId =
  | 'flash-je'
  | 'flash-ej'
  | 'meaning'
  | 'produce'
  | 'reading'
  | 'kanji'
  | 'conj'
  | 'cloze'
  | 'build'
  | 'translate'
  | 'listen'
  | 'mixed'

export const MODES: { id: ModeId; title: string; sub: string; glyph: string }[] = [
  { id: 'flash-je', title: 'Flashcards', sub: 'Japanese → English', glyph: '札' },
  { id: 'flash-ej', title: 'Flashcards', sub: 'English → Japanese', glyph: '返' },
  { id: 'meaning', title: 'Word quiz', sub: 'Multiple choice', glyph: '選' },
  { id: 'produce', title: 'Type it', sub: 'English → Japanese', glyph: '書' },
  { id: 'reading', title: 'Readings', sub: 'Kana for kanji words', glyph: '読' },
  { id: 'kanji', title: 'Kanji', sub: 'Meanings & readings', glyph: '字' },
  { id: 'conj', title: 'Conjugation', sub: 'Build each form', glyph: '活' },
  { id: 'cloze', title: 'Grammar cloze', sub: 'Fill the blank', glyph: '空' },
  { id: 'build', title: 'Sentence builder', sub: 'Order the pieces', glyph: '組' },
  { id: 'translate', title: 'Translation', sub: 'Both directions', glyph: '訳' },
  { id: 'listen', title: 'Listening', sub: 'Japanese voice', glyph: '聴' },
  { id: 'mixed', title: 'Mixed drill', sub: 'All of the above', glyph: '混' },
]

const shuffle = <T,>(a: T[]) => {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}
export { shuffle }

const sample = <T,>(a: T[], n: number) => shuffle(a).slice(0, n)
const hash = (s: string) => {
  let h = 5381
  for (const c of s) h = (h * 33) ^ c.charCodeAt(0)
  return (h >>> 0).toString(36)
}
const stripTilde = (s: Furi) => s.replace(/^[～〜]/, '')
const fill = (ja: Furi, part: Furi) => ja.replace('＿＿', part)

const POS_LABEL: Record<VocabItem['pos'], string> = {
  noun: 'noun',
  'i-adj': 'い-adjective',
  'na-adj': 'な-adjective',
  'u-verb': 'う-verb',
  'ru-verb': 'る-verb',
  'irr-verb': 'irregular verb',
  adverb: 'adverb',
  expression: 'expression',
  suffix: 'suffix',
}
const posGroup = (p: VocabItem['pos']) => (p.endsWith('verb') ? 'verb' : p.endsWith('adj') ? 'adj' : p === 'noun' ? 'noun' : 'other')

/** Glosses sharing a sense ("he; boyfriend" / "boyfriend") would give a multiple-choice question two right answers */
const senses = (en: string) => en.toLowerCase().split(';').map((s) => s.trim())
const sameSense = (a: string, b: string) => senses(a).some((s) => senses(b).includes(s))

/** n distractors, preferring the most similar items (higher `similarity` first) */
function distractors<T>(pool: T[], self: T, similarity: (t: T) => number, n = 3) {
  return shuffle(pool.filter((t) => t !== self))
    .sort((a, b) => similarity(b) - similarity(a))
    .slice(0, n)
}

// ——— vocab ———
function vocabTasks(L: Lesson) {
  const out: Record<'mcJE' | 'mcEJ' | 'flashJE' | 'flashEJ' | 'type' | 'read' | 'listen' | 'dictate', Task[]> = {
    mcJE: [], mcEJ: [], flashJE: [], flashEJ: [], type: [], read: [], listen: [], dictate: [],
  }
  for (const v of L.vocab) {
    const k = `${L.id}:v:${v.id}`
    const say = reading(stripTilde(v.ja))
    const similar = (o: VocabItem) => +(o.set === v.set) + +(posGroup(o.pos) === posGroup(v.pos))
    const wrong = distractors(L.vocab.filter((o) => !sameSense(o.en, v.en)), v, similar)
    const typed = [stripTilde(v.ja), ...(v.alt ?? [])]
    const back = { ja: v.ja, en: v.en, note: [POS_LABEL[v.pos], v.note].filter(Boolean).join(' · ') }
    out.mcJE.push({ key: `${k}:m`, type: 'choice', prompt: { label: 'What does this mean?', ja: v.ja, speak: say, big: true }, options: [v, ...wrong].map((o) => ({ en: o.en })), reveal: back })
    out.listen.push({ key: `${k}:m`, type: 'choice', prompt: { label: 'Listen. What does it mean?', ja: v.ja, speak: say, audioOnly: true, big: true }, options: [v, ...wrong].map((o) => ({ en: o.en })), reveal: back })
    out.flashJE.push({ key: `${k}:m`, type: 'flash', prompt: { label: 'Recall the meaning', ja: v.ja, speak: say, big: true }, back })
    out.mcEJ.push({ key: `${k}:p`, type: 'choice', prompt: { label: 'Which word means…', en: v.en, hint: POS_LABEL[v.pos] }, options: [v, ...wrong].map((o) => ({ ja: o.ja })), reveal: back })
    out.flashEJ.push({ key: `${k}:p`, type: 'flash', prompt: { label: 'Say it in Japanese', en: v.en, hint: POS_LABEL[v.pos] }, back })
    out.type.push({ key: `${k}:p`, type: 'input', prompt: { label: 'Type it in Japanese', en: v.en, hint: POS_LABEL[v.pos] }, answers: typed, reveal: back })
    out.dictate.push({ key: `${k}:d`, type: 'input', prompt: { label: 'Listen and type what you hear', ja: v.ja, speak: say, audioOnly: true }, answers: [stripTilde(v.ja)], reveal: back })
    if (hasKanji(surface(v.ja)))
      out.read.push({ key: `${k}:r`, type: 'input', prompt: { label: 'Type the reading', ja: v.ja, furigana: 'none', hint: v.en, big: true, speak: say }, answers: [reading(stripTilde(v.ja))], reveal: back, kanaOnly: true })
  }
  return out
}

// ——— kanji ———
function kanjiTasks(L: Lesson) {
  const meaning: Task[] = []
  const words: Task[] = []
  for (const k of L.kanji) {
    const wrong = distractors(L.kanji, k, () => 0)
    const readings = [k.on.join('・'), k.kun.join('・')].filter(Boolean).join('　／　')
    meaning.push({
      key: `${L.id}:k:${k.char}`,
      type: 'choice',
      prompt: { label: 'What does this kanji mean?', ja: k.char, big: true },
      options: [k, ...wrong].map((o) => ({ en: o.meaning })),
      reveal: { ja: k.words.map((w) => w.ja).join('・'), en: k.meaning, note: readings || undefined },
    })
    for (const w of k.words)
      words.push({
        key: `${L.id}:kw:${surface(w.ja)}`,
        type: 'input',
        prompt: { label: 'Type the reading', ja: w.ja, furigana: 'none', hint: w.en, big: true, speak: reading(w.ja) },
        answers: [reading(w.ja), ...(w.alt ?? [])],
        reveal: { ja: w.ja, en: w.en },
        kanaOnly: true,
      })
  }
  // 色々 and 別々 appear under two kanji: keep one task per key
  return { meaning, words: words.filter((t, i) => words.findIndex((u) => u.key === t.key) === i) }
}

// ——— grammar ———
function grammarTasks(L: Lesson, g: GrammarPoint) {
  const ex: Task[] = []
  const all = L.grammar.flatMap((p) => p.examples)
  for (const e of g.exercises) {
    const key = `${L.id}:g:${g.id}:${e.id}`
    if (e.kind === 'choice')
      ex.push({ key, type: 'choice', prompt: { label: 'Choose what fits', ja: e.ja, en: e.en }, options: e.options.map((ja) => ({ ja })), explain: e.explain, reveal: { ja: fill(e.ja, e.options[0]), en: e.en } })
    else if (e.kind === 'cloze')
      ex.push({ key, type: 'input', prompt: { label: 'Fill in the blank', ja: e.ja, en: e.en, hint: e.hint }, answers: e.answers, explain: e.explain, reveal: { ja: fill(e.ja, modelAnswer(e.answers[0])), en: e.en } })
    else if (e.kind === 'reorder')
      ex.push({ key, type: 'reorder', prompt: { label: 'Build the sentence', en: e.en }, tiles: e.tiles, extra: e.extra ?? [], answers: [e.tiles.join(''), ...(e.alt ?? [])] })
    else ex.push({ key, type: 'input', prompt: { label: 'Translate into Japanese', en: e.en, hint: e.hint }, answers: e.answers, reveal: { ja: modelAnswer(e.answers[0]), en: e.en } })
  }
  const conj: Task[] = (g.drill ?? []).flatMap((d) =>
    wordsFor(L.conjWords, d.types, d.form).map((w): Task => {
      const ans = conjugate(w.ja, w.type, d.form)
      return {
        key: `${L.id}:c:${d.form}:${surface(w.ja)}`,
        type: 'input',
        prompt: { label: `Make it ${d.label}`, ja: w.ja, en: w.en, hint: FORM_HINTS[d.form], big: true },
        answers: [ans],
        reveal: { ja: modelAnswer(ans) },
      }
    }),
  )
  const listen: Task[] = g.examples.map((x) => ({
    key: `${L.id}:x:${g.id}:${hash(x.ja)}`,
    type: 'choice',
    prompt: { label: 'Listen. What was said?', ja: x.ja, speak: speechText(x.ja), audioOnly: true },
    options: [x, ...distractors(all, x, () => 0)].map((o) => ({ en: o.en })),
    reveal: { ja: x.ja, en: x.en },
  }))
  const read: Task[] = g.examples.map((x) => ({
    key: `${L.id}:t:${g.id}:${hash(x.ja)}`,
    type: 'flash',
    prompt: { label: 'What does this mean?', ja: x.ja, speak: speechText(x.ja) },
    back: { en: x.en, note: x.note },
  }))
  return { ex, conj, listen, read }
}

/** Every task for a lesson, grouped by practice mode. */
export function lessonTasks(L: Lesson) {
  const v = vocabTasks(L)
  const k = kanjiTasks(L)
  const g = L.grammar.map((p) => grammarTasks(L, p))
  const ex = g.flatMap((x) => x.ex)
  const byMode: Record<ModeId, Task[]> = {
    'flash-je': v.flashJE,
    'flash-ej': v.flashEJ,
    meaning: [...v.mcJE, ...v.mcEJ],
    produce: v.type,
    reading: [...v.read, ...k.words],
    kanji: [...k.meaning, ...k.words],
    conj: g.flatMap((x) => x.conj),
    cloze: ex.filter((t) => t.type === 'choice' || (t.type === 'input' && t.prompt.label === 'Fill in the blank')),
    build: ex.filter((t) => t.type === 'reorder'),
    translate: [...ex.filter((t) => t.prompt.label === 'Translate into Japanese'), ...g.flatMap((x) => x.read)],
    listen: [...v.listen, ...v.dictate, ...g.flatMap((x) => x.listen)],
    mixed: [],
  }
  const extra = new Set(L.vocab.filter((w) => L.vocabSets.find((s) => s.id === w.set)?.extra).map((w) => `${L.id}:v:${w.id}:`))
  const core = (t: Task) => !extra.has(t.key.slice(0, t.key.lastIndexOf(':') + 1))
  byMode.mixed = [...v.mcJE, ...v.type, ...v.read].filter(core).concat(k.meaning, ex, g.flatMap((x) => [...x.conj, ...x.listen]))
  const byPoint = Object.fromEntries(
    L.grammar.map((p, i) => [p.id, [...g[i].ex, ...sample(g[i].conj, 5), ...sample(g[i].listen, 2), ...sample(g[i].read, 2)]]),
  )
  // What "ready for the next lesson" is judged on: everything except listening-only cards and useful expressions
  const coreModes: ModeId[] = ['meaning', 'produce', 'reading', 'kanji', 'conj', 'cloze', 'build', 'translate']
  const coreKeys = [...new Set(coreModes.flatMap((m) => byMode[m]).filter(core).map((t) => t.key))]
  return { byMode, byPoint, coreKeys }
}

/** key → all task variants (for reviews) */
export function taskIndex(lessons: Lesson[]) {
  const map = new Map<string, Task[]>()
  for (const L of lessons) {
    const { byMode } = lessonTasks(L)
    for (const t of Object.values(byMode).flat()) {
      const list = map.get(t.key) ?? []
      if (!list.includes(t)) list.push(t)
      map.set(t.key, list)
    }
  }
  return map
}

/** Prefer due, then new, then weakest; avoid two variants of the same card in one session. */
export function pickTasks(tasks: Task[], n: number, p: Progress, now = Date.now()) {
  const score = (t: Task) => {
    const c = p.srs[t.key]
    return (!c ? 1 : c.d <= now ? 0 : 2 + c.s / 10) + Math.random() * 0.9
  }
  const seen = new Set<string>()
  const out: Task[] = []
  for (const t of [...tasks].sort((a, b) => score(a) - score(b))) {
    if (seen.has(t.key)) continue
    seen.add(t.key)
    out.push(t)
    if (out.length >= n) break
  }
  return shuffle(out)
}

/** Due cards, oldest first, each shown with a random non-flashcard variant. */
export function reviewTasks(index: Map<string, Task[]>, p: Progress, n: number, tts: boolean, now = Date.now()) {
  return Object.entries(p.srs)
    .filter(([key, c]) => c.d <= now && index.has(key))
    .sort((a, b) => a[1].d - b[1].d)
    .slice(0, n)
    .map(([key]) => {
      const vs = index.get(key)!
      const pool = vs.filter((t) => t.type !== 'flash' && (tts || !t.prompt.audioOnly))
      const pick = pool.length ? pool : vs
      return pick[Math.floor(Math.random() * pick.length)]
    })
}

export const dueCount = (index: Map<string, Task[]>, p: Progress, now = Date.now()) =>
  Object.entries(p.srs).filter(([key, c]) => c.d <= now && index.has(key)).length
