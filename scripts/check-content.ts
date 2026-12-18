// Sanity-checks every lesson against the question-bank rules (see README, "Add a lesson"): answer patterns
// compile and accept their own model answers, conjugations build, ids are unique, each grammar point has the
// right mix of exercises, no conjugation card is a copy-and-add-the-suffix freebie, and the core stays within
// budget. Run with: pnpm check:content
import { readdirSync } from 'node:fs'
import { conjugate, FORM_LABELS, IRREGULAR, pattern, wordsFor } from '../src/lib/conjugate'
import { compileAnswer, matchesAny, modelAnswer, reading, surface } from '../src/lib/furigana'
import { lessonTasks } from '../src/lib/tasks'
import type { ConjForm, ConjType, Exercise, Lesson } from '../src/lessons/types'

const CORE_BUDGET = 420
const CONJ_SHARE = 0.25
/** cards per grammar point, by role: [min, max] */
const TEMPLATE: Record<Exercise['kind'], [number, number]> = { cloze: [3, 4], choice: [2, 4], translate: [3, 4], reorder: [2, 2] }

const dir = new URL('../src/lessons/', import.meta.url)
let problems = 0
const fail = (msg: string) => (problems++, console.log('✗', msg))
const warn = (msg: string) => console.log('!', msg)

const lessons: Lesson[] = []
for (const name of readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name))
  lessons.push(((await import(new URL(`${name}/index.ts`, dir).href)) as { lesson: Lesson }).lesson)

for (const L of lessons) {
  const dup = (ids: string[], what: string) => ids.forEach((id, i) => ids.indexOf(id) !== i && fail(`${L.id}: duplicate ${what} id "${id}"`))
  dup(L.vocab.map((v) => v.id), 'vocab')
  dup(L.grammar.map((g) => g.id), 'grammar')
  for (const v of L.vocab) if (!L.vocabSets.some((s) => s.id === v.set)) fail(`${L.id}: vocab ${v.id} has unknown set ${v.set}`)

  for (const g of L.grammar) {
    dup(g.exercises.map((e) => e.id), `exercise (${g.id})`)
    dup(g.examples.map((x) => x.id), `example (${g.id})`)
    for (const x of g.examples) if (!x.id) fail(`${g.id}: example without an id: ${x.ja}`)

    for (const [kind, [min, max]] of Object.entries(TEMPLATE)) {
      const n = g.exercises.filter((e) => e.kind === kind).length
      if (n < min || n > max) fail(`${g.id}: ${n} ${kind} exercise(s), expected ${min === max ? min : `${min}–${max}`}`)
    }

    for (const e of g.exercises) {
      for (const r of e.requires ?? []) if (r === g.id || !L.grammar.some((x) => x.id === r)) fail(`${g.id}/${e.id}: requires unknown point "${r}"`)
      if ((e.kind === 'choice' || e.kind === 'cloze') && !e.ja.includes('＿＿')) fail(`${g.id}/${e.id}: missing ＿＿ blank`)
      if (e.kind === 'choice' && new Set(e.options).size !== e.options.length) fail(`${g.id}/${e.id}: duplicate options`)
      const pats = e.kind === 'cloze' || e.kind === 'translate' ? e.answers : e.kind === 'reorder' ? [e.tiles.join(''), ...(e.alt ?? [])] : []
      for (const p of pats) {
        try {
          compileAnswer(p)
        } catch (err) {
          fail(`${g.id}/${e.id}: pattern "${p}" does not compile: ${err}`)
          continue
        }
        if (!matchesAny(surface(modelAnswer(p)), pats)) fail(`${g.id}/${e.id}: model answer (kanji) rejected: ${p}`)
        if (!matchesAny(reading(modelAnswer(p)), pats)) fail(`${g.id}/${e.id}: model answer (kana) rejected: ${p}`)
      }
    }

    // Conjugation: every answer builds, and none can be produced by copying the word and typing the label
    const pools = new Map<string, Set<string>>()
    for (const d of g.drill ?? [])
      for (const form of d.forms)
        for (const w of wordsFor(L.conjWords, d.types, form)) {
          const pat = pattern(w, form)
          if (d.patterns && !d.patterns.includes(pat)) continue
          const ans = conjugate(w.ja, w.type, form)
          const ansR = reading(modelAnswer(ans))
          if (!matchesAny(ansR, [ans])) fail(`${g.id}: conjugation ${form} of ${w.ja} → ${ans}`)
          const base = reading(w.ja).replace(/^[～〜]/, '')
          const tail = FORM_LABELS[form].replace(/^[～〜]/, '')
          const rest = ansR.startsWith(base) ? ansR.slice(base.length) : null
          if (rest && (tail.startsWith(rest) || rest.startsWith(tail))) fail(`${g.id}: ${form} of ${w.ja} is just the word + ${tail} (drop this type/pattern)`)
          const key = `${d.forms[0]}:${pat}`
          pools.set(key, (pools.get(key) ?? new Set()).add(w.ja))
        }
    for (const [key, words] of pools)
      if (words.size === 1 && !IRREGULAR.includes(key.split(':')[1] as (typeof IRREGULAR)[number])) warn(`${g.id}: card ${key} only ever shows ${[...words][0]}`)
  }

  // Budget, coverage and duplicates across the whole lesson
  const { byMode, coreKeys } = lessonTasks(L)
  const conj = coreKeys.filter((k) => k.includes(':cp:')).length
  const mixed = new Set(byMode.mixed.map((t) => t.key))
  for (const k of coreKeys) if (!mixed.has(k)) fail(`${L.id}: core card ${k} is missing from the mixed drill`)
  if (coreKeys.length > CORE_BUDGET) fail(`${L.id}: ${coreKeys.length} core cards (budget ${CORE_BUDGET})`)
  if (conj > coreKeys.length * CONJ_SHARE) fail(`${L.id}: ${conj} conjugation cards is over ${CONJ_SHARE * 100}% of core`)
  const readingTargets = new Map<string, Set<string>>()
  for (const t of byMode.reading)
    if (t.prompt.ja) readingTargets.set(surface(t.prompt.ja), (readingTargets.get(surface(t.prompt.ja)) ?? new Set()).add(t.key))
  for (const [word, keys] of readingTargets) if (keys.size > 1) fail(`${L.id}: ${word} has ${keys.size} reading cards: ${[...keys].join(', ')}`)

  const bySkill: Record<string, number> = {}
  for (const k of coreKeys) {
    const t = byMode.mixed.find((x) => x.key === k)
    if (t) bySkill[t.skill] = (bySkill[t.skill] ?? 0) + 1
  }
  console.log(
    `${L.id}: ${L.vocab.length} words, ${L.kanji.length} kanji, ${L.grammar.length} grammar points, ${L.grammar.reduce((n, g) => n + g.exercises.length, 0)} exercises · ` +
      `${coreKeys.length} core cards (${Object.entries(bySkill).map(([s, n]) => `${s} ${n}`).join(', ')}), conjugation ${Math.round((conj / coreKeys.length) * 100)}%`,
  )
}

// Answers that must keep being accepted (or rejected): each was a real complaint or a deliberate decision
const lesson = (id: string) => lessons.find((L) => L.id === id)!
const exercise = (L: string, id: string) => {
  const e = lesson(L).grammar.flatMap((g) => g.exercises).find((x) => x.id === id)
  if (!e || !('answers' in e)) throw new Error(`no typed exercise ${L}/${id}`)
  return e.answers
}
const conj = (ja: string, type: ConjType, form: ConjForm) => [conjugate(ja, type, form)]
const vocab = (L: string, id: string) => {
  const t = lessonTasks(lesson(L)).byMode.produce.find((x) => x.key.startsWith(`${L}:v:${id}:`))
  if (!t || t.type !== 'input') throw new Error(`no typed vocab card ${L}/${id}`)
  return t.answers
}
const cases: [string, string[], string, boolean][] = [
  ['ほうがいい with 方', conj('{食|た}べる', 'ru', 'ta-hougaii'), '食べた方がいいです', true],
  ['ほうがいい in kana', conj('{食|た}べる', 'ru', 'ta-hougaii'), 'たべたほうがいい', true],
  ['ないほうがいい with 方', conj('{飲|の}む', 'u', 'nai-hougaii'), '飲まない方がいいですよ', true],
  ['なければなりません', conj('{行|い}く', 'u', 'nakereba'), '行かなければなりません', true],
  ['なければいけないです', conj('{行|い}く', 'u', 'nakereba'), '行かなければいけないです', true],
  ['bare なきゃ (drill)', conj('{行|い}く', 'u', 'nakya'), '行かなきゃ', true],
  ['bare なきゃ (k6)', exercise('genki-12', 'k6'), 'なきゃ', true],
  ['bare なきゃ (k10)', exercise('genki-12', 'k10'), '土曜日に働かなきゃ', true],
  ['なければなりません (k10)', exercise('genki-12', 'k10'), '私は土曜日も働かなければなりません', true],
  ['すぎです (s12)', exercise('genki-12', 's12'), 'すぎです', true],
  ['すぎです (s11)', exercise('genki-12', 's11'), 'このジュースは甘すぎです', true],
  ['方がいい (h9)', exercise('genki-12', 'h9'), '病院に行った方がいいです', true],
  ['だから is not ので (o4)', exercise('genki-12', 'o4'), 'だから', false],
  ['な before ので (o4)', exercise('genki-12', 'o4'), 'ので', false],
  ['から is fine where ので is not required (o5)', exercise('genki-12', 'o5'), 'から', true],
  ['でしょうか is the point (d11)', exercise('genki-12', 'd11'), 'この近くにトイレがありますか', false],
  ['でしょうか with すみません (d11)', exercise('genki-12', 'd11'), 'すみません、この近くにトイレはあるでしょうか', true],
  ['お腹 for おなか', vocab('genki-12', 'onaka'), 'お腹', true],
  ['喉が渇く', vocab('genki-12', 'nodogakawaku'), '喉が渇く', true],
  ['たいです for own wish (t12 is choice; t5 cloze)', exercise('genki-11', 't5'), 'たいです', true],
  ['たり order is free (r13)', exercise('genki-11', 'r13'), '日曜日はゲームをしたり映画を見たりします', true],
  ['お寺 optional お (y11)', exercise('genki-11', 'y11'), '寺や神社が見たい', true],
  ['今日は before the reason (o13)', exercise('genki-12', 'o13'), '今日は雨なので出かけません', true],
  ['出掛ける spelling (o13)', exercise('genki-12', 'o13'), '雨が降っているので今日は出掛けません', true],
  ['subject in o14', exercise('genki-12', 'o14'), '私は疲れたので早く寝ます', true],
  ['多分 before the topic (d10)', exercise('genki-12', 'd10'), '多分彼は田中さんの彼氏でしょう', true],
  ['多分 before the topic (d17)', exercise('genki-12', 'd17'), '多分明日は寒いでしょう', true],
  ['progressive negative (n7)', exercise('genki-12', 'n7'), 'ていないんです', true],
  ['を in n11', exercise('genki-12', 'n11'), 'それをどこで買ったんですか', true],
  ['なくちゃ (k10)', exercise('genki-12', 'k10'), '土曜日に働かなくちゃいけません', true],
  ['なくては (k15)', exercise('genki-12', 'k15'), '明日は早く起きなくてはいけません', true],
  ['過ぎ spelling (s10)', exercise('genki-12', 's10'), '歩き過ぎました', true],
  ['過ぎ spelling (drill)', conj('{歩|ある}く', 'u', 'sugimashita'), '歩き過ぎました', true],
  ['plain form before でしょうか (d5)', exercise('genki-12', 'd5'), 'きますでしょうか', false],
  ['は一度も order (c10)', exercise('genki-11', 'c10'), 'ダイエットをしたことは一度もありません', true],
  ['casual ことある (c13)', exercise('genki-11', 'c13'), '京都に行ったことある', true],
  ['"yesterday" is required (r10)', exercise('genki-11', 'r10'), '勉強したり寝たりしました', false],
  ['"on Sundays" is required (r13)', exercise('genki-11', 'r13'), '映画を見たりゲームをしたりします', false],
]
for (const [what, pats, input, ok] of cases) if (matchesAny(input, pats) !== ok) fail(`answer check "${what}": ${input} should be ${ok ? 'accepted' : 'rejected'}`)

// Model answers are what the reveal shows: they should read like the prompt asked for
const models: [string, string[], string][] = [
  ['o14', exercise('genki-12', 'o14'), '疲れたので早く寝ます'],
  ['～なきゃいけない', conj('{歩|ある}く', 'u', 'nakya'), '歩かなきゃいけない'],
  ['～たほうがいいです', conj('{飲|の}む', 'u', 'ta-hougaii'), '飲んだほうがいいです'],
  ['～たい', conj('{食|た}べる', 'ru', 'tai'), '食べたい'],
  ['～すぎました', conj('{歩|ある}く', 'u', 'sugimashita'), '歩きすぎました'],
]
for (const [what, pats, want] of models) if (surface(modelAnswer(pats[0])) !== want) fail(`model answer for ${what}: ${surface(modelAnswer(pats[0]))}, expected ${want}`)

console.log(problems ? `${problems} problem(s)` : 'All content checks passed')
process.exit(problems ? 1 : 0)
