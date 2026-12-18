import type { Progress } from '../../shared/progress'
import type { Exercise, Furi, GrammarPoint, Lesson, VocabItem } from '../lessons/types'
import { conjugate, FORM_HINTS, FORM_LABELS, pattern, wordsFor } from './conjugate'
import { hasKanji, modelAnswer, reading, speechText, surface } from './furigana'

export interface Prompt {
  /** instruction shown above the question */
  label: string
  /** the thing to produce, set apart from the label (e.g. the target form in a conjugation drill) */
  target?: string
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

/**
 * core: counts toward readiness, mastery and the review queue.
 * optional: has its own schedule, but only comes up when you choose its mode (listening, Useful Expressions).
 * practice: never recorded: self-graded flashcards, and recognition or audio variants of a card that is graded elsewhere.
 */
export type Tier = 'core' | 'optional' | 'practice'
/** What a card exercises: the mixed drill balances each session across these */
export type Skill = 'vocab' | 'reading' | 'grammar' | 'conj' | 'listening'

interface Meta {
  /** SRS key. Several tasks can share one: they are variants of the same card. */
  key: string
  tier: Tier
  skill: Skill
  /** read keys of the grammar points that must be opened before this card is introduced */
  gate?: string[]
  /** relative chance of this variant being shown when its card comes up (default 1) */
  weight?: number
}

export type Task = Meta &
  (
    | { type: 'flash'; prompt: Prompt; back: Reveal }
    /** options[0] is correct; shuffled when shown */
    | { type: 'choice'; prompt: Prompt; options: { ja?: Furi; en?: string }[]; explain?: string; reveal?: Reveal }
    | { type: 'input'; prompt: Prompt; answers: Furi[]; explain?: string; reveal?: Reveal; kanaOnly?: boolean }
    | { type: 'reorder'; prompt: Prompt; tiles: Furi[]; extra: Furi[]; answers: Furi[] }
  )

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
  { id: 'conj', title: 'Conjugation', sub: 'One card per pattern', glyph: '活' },
  { id: 'cloze', title: 'Grammar', sub: 'Form & usage', glyph: '空' },
  { id: 'build', title: 'Sentence builder', sub: 'Order the pieces', glyph: '組' },
  { id: 'translate', title: 'Translation', sub: 'Both directions', glyph: '訳' },
  { id: 'listen', title: 'Listening', sub: 'Japanese voice', glyph: '聴' },
  { id: 'mixed', title: 'Mixed drill', sub: 'Every core card, balanced', glyph: '混' },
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
/** All variants of n randomly chosen cards */
const sampleCards = (tasks: Task[], n: number) => {
  const keys = new Set(sample([...new Set(tasks.map((t) => t.key))], n))
  return tasks.filter((t) => keys.has(t.key))
}
/** A random variant, honoring `weight` */
const weighted = (tasks: Task[]) => {
  let r = Math.random() * tasks.reduce((s, t) => s + (t.weight ?? 1), 0)
  return tasks.find((t) => (r -= t.weight ?? 1) < 0) ?? tasks[tasks.length - 1]
}
const stripTilde = (s: Furi) => s.replace(/^[～〜]/, '')
const fill = (ja: Furi, part: Furi) => ja.replace('＿＿', part)

/** Key under which a grammar point counts as opened (set by the grammar page) */
export const readKey = (L: Lesson, pointId: string) => `${L.id}:g:${pointId}`
export const isExtra = (L: Lesson, v: VocabItem) => !!L.vocabSets.find((s) => s.id === v.set)?.extra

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
// Core words: meaning (graded multiple choice), production (typed) and reading (typed kana).
// Useful Expressions are reference material: meaning only, and optional.
function vocabTasks(L: Lesson) {
  const out: Record<'mcJE' | 'mcEJ' | 'flashJE' | 'flashEJ' | 'type' | 'read' | 'listen', Task[]> = {
    mcJE: [], mcEJ: [], flashJE: [], flashEJ: [], type: [], read: [], listen: [],
  }
  for (const v of L.vocab) {
    const extra = isExtra(L, v)
    const k = `${L.id}:v:${v.id}`
    const say = reading(stripTilde(v.ja))
    const similar = (o: VocabItem) => +(o.set === v.set) + +(posGroup(o.pos) === posGroup(v.pos))
    const wrong = distractors(L.vocab.filter((o) => !sameSense(o.en, v.en)), v, similar)
    const back = { ja: v.ja, en: v.en, note: [POS_LABEL[v.pos], v.note].filter(Boolean).join(' · ') }
    const meaning = [v, ...wrong].map((o) => ({ en: o.en }))
    out.mcJE.push({ key: `${k}:m`, tier: extra ? 'optional' : 'core', skill: 'vocab', type: 'choice', prompt: { label: 'What does this mean?', ja: v.ja, speak: say, big: true }, options: meaning, reveal: back })
    out.listen.push({ key: `${k}:m`, tier: 'practice', skill: 'listening', type: 'choice', prompt: { label: 'Listen. What does it mean?', ja: v.ja, speak: say, audioOnly: true, big: true }, options: meaning, reveal: back })
    out.flashJE.push({ key: `${k}:m`, tier: 'practice', skill: 'vocab', type: 'flash', prompt: { label: 'Recall the meaning', ja: v.ja, speak: say, big: true }, back })
    if (extra) continue
    out.mcEJ.push({ key: `${k}:p`, tier: 'practice', skill: 'vocab', type: 'choice', prompt: { label: 'Which word means…', en: v.en, hint: POS_LABEL[v.pos] }, options: [v, ...wrong].map((o) => ({ ja: o.ja })), reveal: back })
    out.flashEJ.push({ key: `${k}:p`, tier: 'practice', skill: 'vocab', type: 'flash', prompt: { label: 'Say it in Japanese', en: v.en, hint: POS_LABEL[v.pos] }, back })
    out.type.push({ key: `${k}:p`, tier: 'core', skill: 'vocab', type: 'input', prompt: { label: 'Type it in Japanese', en: v.en, hint: POS_LABEL[v.pos] }, answers: [stripTilde(v.ja), ...(v.alt ?? [])], reveal: back })
    // No speaker on reading cards: the audio would give the answer away (it plays in the feedback instead)
    if (hasKanji(surface(v.ja)))
      out.read.push({ key: `${k}:r`, tier: 'core', skill: 'reading', type: 'input', prompt: { label: 'Type the reading', ja: v.ja, furigana: 'none', hint: v.en, big: true }, answers: [reading(stripTilde(v.ja))], reveal: back, kanaOnly: true })
  }
  return out
}

// ——— kanji ———
function kanjiTasks(L: Lesson, vocabRead: Task[]) {
  const meaning: Task[] = []
  const words: Task[] = []
  /** kanji-word cards that duplicate a vocabulary reading card, mapped to that card */
  const aliases = new Map<string, string>()
  const vocabKey = new Map(vocabRead.map((t) => [surface(t.prompt.ja!), t]))
  for (const k of L.kanji) {
    const wrong = distractors(L.kanji, k, () => 0)
    const readings = [k.on.join('・'), k.kun.join('・')].filter(Boolean).join('　／　')
    meaning.push({
      key: `${L.id}:k:${k.char}`,
      tier: 'core',
      skill: 'reading',
      type: 'choice',
      prompt: { label: 'What does this kanji mean?', ja: k.char, big: true },
      options: [k, ...wrong].map((o) => ({ en: o.meaning })),
      reveal: { ja: k.words.map((w) => w.ja).join('・'), en: k.meaning, note: readings || undefined },
    })
    for (const w of k.words) {
      const key = `${L.id}:kw:${surface(w.ja)}`
      const dup = vocabKey.get(surface(w.ja))
      if (dup && dup.type === 'input' && dup.answers.includes(reading(w.ja))) {
        aliases.set(key, dup.key)
        continue
      }
      // A word listed under two kanji (色々, 手紙…) is one card
      if (words.some((t) => t.key === key)) continue
      words.push({
        key,
        tier: 'core',
        skill: 'reading',
        type: 'input',
        prompt: { label: 'Type the reading', ja: w.ja, furigana: 'none', hint: w.en, big: true },
        answers: [reading(w.ja), ...(w.alt ?? [])],
        reveal: { ja: w.ja, en: w.en },
        kanaOnly: true,
      })
    }
  }
  return { meaning, words, aliases }
}

// ——— grammar ———
function grammarTasks(L: Lesson, g: GrammarPoint, lessonWords: Set<string>) {
  const gate = (requires: string[] = []) => [readKey(L, g.id), ...requires.map((id) => readKey(L, id))]
  const byKind: Record<Exercise['kind'], Task[]> = { choice: [], cloze: [], reorder: [], translate: [] }
  const all = L.grammar.flatMap((p) => p.examples)
  for (const e of g.exercises) {
    const meta = { key: `${L.id}:g:${g.id}:${e.id}`, tier: 'core', skill: 'grammar', gate: gate(e.requires) } as const
    if (e.kind === 'choice')
      byKind.choice.push({ ...meta, type: 'choice', prompt: { label: 'Choose what fits best', ja: e.ja, en: e.en }, options: e.options.map((ja) => ({ ja })), explain: e.explain, reveal: { ja: fill(e.ja, e.options[0]), en: e.en } })
    else if (e.kind === 'cloze')
      byKind.cloze.push({ ...meta, type: 'input', prompt: { label: 'Fill in the blank', ja: e.ja, en: e.en, hint: e.hint }, answers: e.answers, explain: e.explain, reveal: { ja: fill(e.ja, modelAnswer(e.answers[0])), en: e.en } })
    else if (e.kind === 'reorder')
      byKind.reorder.push({ ...meta, type: 'reorder', prompt: { label: 'Build the sentence', en: e.en }, tiles: e.tiles, extra: e.extra ?? [], answers: [e.tiles.join(''), ...(e.alt ?? [])] })
    else byKind.translate.push({ ...meta, type: 'input', prompt: { label: 'Translate into Japanese', en: e.en, hint: e.hint }, answers: e.answers, reveal: { ja: modelAnswer(e.answers[0]), en: e.en } })
  }
  // One card per form family × pattern; each variant is one word in one form of the family.
  const conj: Task[] = (g.drill ?? []).flatMap((d) =>
    d.forms.flatMap((form) =>
      wordsFor(L.conjWords, d.types, form)
        .filter((w) => !d.patterns || d.patterns.includes(pattern(w, form)))
        .map((w): Task => {
          const ans = conjugate(w.ja, w.type, form)
          return {
            key: `${L.id}:cp:${d.forms[0]}:${pattern(w, form)}`,
            tier: 'core',
            skill: 'conj',
            gate: gate(),
            weight: lessonWords.has(surface(w.ja)) ? 2 : 1,
            type: 'input',
            prompt: { label: 'Make it', target: FORM_LABELS[form], ja: w.ja, en: w.en, big: true },
            answers: [ans],
            explain: FORM_HINTS[form],
            reveal: { ja: modelAnswer(ans) },
          }
        }),
    ),
  )
  const listen: Task[] = g.examples.map((x) => ({
    key: `${L.id}:x:${g.id}:${x.id}`,
    tier: 'optional',
    skill: 'listening',
    gate: gate(),
    type: 'choice',
    prompt: { label: 'Listen. What was said?', ja: x.ja, speak: speechText(x.ja), audioOnly: true },
    options: [x, ...distractors(all, x, () => 0)].map((o) => ({ en: o.en })),
    reveal: { ja: x.ja, en: x.en },
  }))
  // Self-graded, and the grammar page already shows the English: practice only
  const read: Task[] = g.examples.map((x) => ({
    key: `${L.id}:t:${g.id}:${x.id}`,
    tier: 'practice',
    skill: 'grammar',
    gate: gate(),
    type: 'flash',
    prompt: { label: 'What does this mean?', ja: x.ja, speak: speechText(x.ja) },
    back: { en: x.en, note: x.note },
  }))
  return { ...byKind, ex: [...byKind.cloze, ...byKind.choice, ...byKind.reorder, ...byKind.translate], conj, listen, read }
}

export interface LessonTasks {
  byMode: Record<ModeId, Task[]>
  byPoint: Record<string, Task[]>
  /** what "ready for the next lesson" is judged on */
  coreKeys: string[]
  /** retired key → the key that replaced it (for carrying progress over) */
  aliases: Map<string, string>
}

const cache = new WeakMap<Lesson, LessonTasks>()

/**
 * Every task for a lesson, grouped by practice mode. Cached, since stats and the review index read it constantly.
 * Pass `fresh` to draw new distractors and samples (a new practice session).
 */
export function lessonTasks(L: Lesson, fresh = false): LessonTasks {
  const hit = cache.get(L)
  if (hit && !fresh) return hit
  const v = vocabTasks(L)
  const k = kanjiTasks(L, v.read)
  const lessonWords = new Set(L.vocab.map((w) => surface(stripTilde(w.ja))))
  const g = L.grammar.map((p) => grammarTasks(L, p, lessonWords))
  const byMode: Record<ModeId, Task[]> = {
    'flash-je': v.flashJE,
    'flash-ej': v.flashEJ,
    meaning: [...v.mcJE, ...v.mcEJ],
    produce: v.type,
    reading: [...v.read, ...k.words],
    kanji: [...k.meaning, ...k.words],
    conj: g.flatMap((x) => x.conj),
    cloze: g.flatMap((x) => [...x.cloze, ...x.choice]),
    build: g.flatMap((x) => x.reorder),
    translate: g.flatMap((x) => [...x.translate, ...x.read]),
    listen: [...v.listen, ...g.flatMap((x) => x.listen)],
    mixed: [],
  }
  // The mixed drill is a complete route through the core (graded variants only, nothing audio-only)
  byMode.mixed = [...v.mcJE, ...v.type, ...v.read, ...k.meaning, ...k.words, ...g.flatMap((x) => [...x.ex, ...x.conj])].filter((t) => t.tier === 'core')
  // Listening here is for variety: it doesn't touch the listening schedule, which belongs to the Listening mode
  const asPractice = (ts: Task[]) => ts.map((t): Task => ({ ...t, tier: 'practice' }))
  const byPoint = Object.fromEntries(
    L.grammar.map((p, i) => [p.id, [...g[i].ex, ...sampleCards(g[i].conj, 4), ...asPractice(sample(g[i].listen, 2)), ...sample(g[i].read, 2)]]),
  )
  const coreKeys = [...new Set(Object.values(byMode).flat().filter((t) => t.tier === 'core').map((t) => t.key))]
  const out = { byMode, byPoint, coreKeys, aliases: k.aliases }
  if (!hit) cache.set(L, out)
  return out
}

/** key → its graded variants (for reviews). Keys with no graded variant (practice only) are not listed. */
export function taskIndex(lessons: Lesson[], fresh = false) {
  const map = new Map<string, Task[]>()
  for (const L of lessons) {
    const { byMode } = lessonTasks(L, fresh)
    for (const t of Object.values(byMode).flat()) {
      if (t.tier === 'practice') continue
      const list = map.get(t.key) ?? []
      if (!list.includes(t)) list.push(t)
      map.set(t.key, list)
    }
  }
  return map
}

export const isCoreKey = (index: Map<string, Task[]>, key: string) => index.get(key)?.[0].tier === 'core'

/** Mixed-drill share of each skill (out of 12) */
const MIX: Partial<Record<Skill, number>> = { vocab: 3, reading: 3, grammar: 4, conj: 2 }
/** How many of an n-card mixed session go to a skill */
export const mixedQuota = (skill: Skill, n: number) => Math.round((n * (MIX[skill] ?? 0)) / 12)

export interface PickOptions {
  /** new core cards still allowed today */
  newLeft?: number
  /** grammar points opened (Progress.read); omit to ignore gating */
  read?: Record<string, number>
  /** spread the session across skills (mixed drill) */
  balance?: boolean
}

export interface Picked {
  tasks: Task[]
  /** new cards left out because today's new-card limit was reached */
  capped: number
  /** new cards that wait for their grammar point to be opened */
  gated: number
}

/**
 * Due cards first, then new cards in list (textbook) order, then the weakest. One variant per card.
 * New core cards are limited by `newLeft`; new grammar cards wait until their point has been opened.
 * Balanced (Mixed) sessions spread due cards, new cards and the rest across skills by MIX.
 */
export function pickTasks(tasks: Task[], n: number, p: Progress, opts: PickOptions = {}, now = Date.now()): Picked {
  const { newLeft = Infinity, read, balance } = opts
  const groups = new Map<string, Task[]>()
  for (const t of tasks) groups.set(t.key, [...(groups.get(t.key) ?? []), t])
  const cards = [...groups].map(([key, vs]) => {
    const tracked = vs.some((t) => t.tier !== 'practice')
    return { key, vs, tracked, c: tracked ? p.srs[key] : undefined }
  })
  const unseen = cards.filter((x) => x.tracked && !x.c).length
  let order = 0
  let gated = 0
  const cands: { key: string; score: number; due: boolean; isNew: boolean; skill: Skill }[] = []
  for (const { key, vs, tracked, c } of cards) {
    if (!c && read && vs[0].gate?.some((g) => !read[g])) {
      gated += tracked ? 1 : 0
      continue
    }
    // due first; then new cards in list (textbook) order, with untracked practice cards mixed in at random; then the rest
    const due = !!c && c.d <= now
    const score = due ? Math.random() * 0.9 : !tracked ? 1 + Math.random() * 0.9 : !c ? 1 + (order++ / unseen) * 0.9 : 2 + c.s / 10 + Math.random() * 0.9
    cands.push({ key, score, due, isNew: tracked && !c && vs[0].tier === 'core', skill: vs[0].skill })
  }
  cands.sort((a, b) => a.score - b.score)
  const out = new Set<string>()
  const count: Partial<Record<Skill, number>> = {}
  let fresh = 0
  const add = (c: (typeof cands)[number]) => {
    out.add(c.key)
    count[c.skill] = (count[c.skill] ?? 0) + 1
    if (c.isNew) fresh++
  }
  const take = (pool: typeof cands, balanced: boolean) => {
    for (const c of pool) {
      if (out.size >= n) return
      if (out.has(c.key) || (c.isNew && fresh >= newLeft)) continue
      if (balanced && (count[c.skill] ?? 0) >= mixedQuota(c.skill, n)) continue
      add(c)
    }
  }
  // Due cards always come first; balancing only decides which of them, and then what fills the rest
  const due = cands.filter((c) => c.due)
  if (balance) take(due, true)
  take(due, false)
  if (balance) {
    // New cards next, each to the skill furthest below its MIX share that has any left (textbook order within a skill).
    // Otherwise new vocab, first in textbook order, would use up the day's new cards before any grammar.
    const queues = new Map<Skill, typeof cands>()
    for (const c of cands) if (c.isNew && !out.has(c.key)) queues.set(c.skill, [...(queues.get(c.skill) ?? []), c])
    const freshBy: Partial<Record<Skill, number>> = {}
    const share = (s: Skill) => (freshBy[s] ?? 0) / (MIX[s] ?? 1)
    while (out.size < n && fresh < newLeft) {
      const skills = [...queues.keys()].filter((s) => queues.get(s)!.length)
      if (!skills.length) break
      const s = skills.reduce((a, b) => (share(b) < share(a) ? b : a))
      add(queues.get(s)!.shift()!)
      freshBy[s] = (freshBy[s] ?? 0) + 1
    }
    take(cands, true)
  }
  take(cands, false)
  // New cards the daily limit held back (offered as "Learn more now")
  const capped = fresh >= newLeft ? cands.filter((c) => c.isNew && !out.has(c.key)).length : 0
  const pick = (vs: Task[]) => weighted(vs.some((t) => t.tier !== 'practice') ? vs.filter((t) => t.tier !== 'practice') : vs)
  return { tasks: shuffle([...out].map((key) => pick(groups.get(key)!))), capped, gated }
}

/** Due core cards, oldest first, each shown with a random graded variant. */
export function reviewTasks(index: Map<string, Task[]>, p: Progress, n: number, tts: boolean, now = Date.now()) {
  return Object.entries(p.srs)
    .filter(([key, c]) => c.d <= now && isCoreKey(index, key))
    .sort((a, b) => a[1].d - b[1].d)
    .slice(0, n)
    .map(([key]) => {
      const vs = index.get(key)!
      const pool = vs.filter((t) => tts || !t.prompt.audioOnly)
      return weighted(pool.length ? pool : vs)
    })
}

/** Due core cards (optionally only those matching `only`) */
export const dueCount = (index: Map<string, Task[]>, p: Progress, now = Date.now(), only?: (key: string) => boolean) =>
  Object.entries(p.srs).filter(([key, c]) => c.d <= now && isCoreKey(index, key) && (!only || only(key))).length

/** New core cards first answered today */
export function introducedToday(index: Map<string, Task[]>, p: Progress, now = Date.now()) {
  const start = new Date(now).setHours(0, 0, 0, 0)
  return Object.entries(p.srs).filter(([key, c]) => (c.f ?? 0) >= start && isCoreKey(index, key)).length
}
