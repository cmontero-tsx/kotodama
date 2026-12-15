// Sanity-checks every lesson: answer patterns compile and accept their own model answers,
// conjugations build, and SRS ids are unique. Run with: pnpm check:content
import { readdirSync } from 'node:fs'
import { conjugate, wordsFor } from '../src/lib/conjugate'
import { compileAnswer, matchesAny, modelAnswer, reading, surface } from '../src/lib/furigana'
import type { Lesson } from '../src/lessons/types'

const dir = new URL('../src/lessons/', import.meta.url)
let problems = 0
const fail = (msg: string) => (problems++, console.log('✗', msg))

for (const name of readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)) {
  const { lesson } = (await import(new URL(`${name}/index.ts`, dir).href)) as { lesson: Lesson }
  const dup = (ids: string[], what: string) => ids.forEach((id, i) => ids.indexOf(id) !== i && fail(`${lesson.id}: duplicate ${what} id "${id}"`))
  dup(lesson.vocab.map((v) => v.id), 'vocab')
  dup(lesson.grammar.map((g) => g.id), 'grammar')
  for (const v of lesson.vocab) if (!lesson.vocabSets.some((s) => s.id === v.set)) fail(`${lesson.id}: vocab ${v.id} has unknown set ${v.set}`)
  for (const g of lesson.grammar) {
    dup(g.exercises.map((e) => e.id), `exercise (${g.id})`)
    for (const e of g.exercises) {
      if ((e.kind === 'choice' || e.kind === 'cloze') && !e.ja.includes('＿＿')) fail(`${g.id}/${e.id}: missing ＿＿ blank`)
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
    for (const d of g.drill ?? [])
      for (const w of wordsFor(lesson.conjWords, d.types, d.form)) {
        const ans = conjugate(w.ja, w.type, d.form)
        if (!matchesAny(reading(modelAnswer(ans)), [ans])) fail(`${g.id}: conjugation ${d.form} of ${w.ja} → ${ans}`)
      }
  }
  console.log(`${lesson.id}: ${lesson.vocab.length} words, ${lesson.kanji.length} kanji, ${lesson.grammar.length} grammar points, ${lesson.grammar.reduce((n, g) => n + g.exercises.length, 0)} exercises`)
}
console.log(problems ? `${problems} problem(s)` : 'All content checks passed')
process.exit(problems ? 1 : 0)
