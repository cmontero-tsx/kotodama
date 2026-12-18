import type { Card, Progress } from '../../shared/progress'
import type { Lesson } from '../lessons/types'
import { pattern, wordsFor } from './conjugate'
import { surface } from './furigana'
import { INTERVALS } from './srs'
import { lessonTasks } from './tasks'

/** Conjugation used to be one card per word and form (`genki-12:c:sugiru:飲む`). Map those to today's pattern cards. */
function legacyConjugation(L: Lesson) {
  const map = new Map<string, { key: string; word: string }>()
  /** pattern card → the words it can show */
  const pool = new Map<string, Set<string>>()
  for (const g of L.grammar)
    for (const d of g.drill ?? [])
      for (const form of d.forms)
        for (const w of wordsFor(L.conjWords, d.types, form)) {
          const pat = pattern(w, form)
          if (d.patterns && !d.patterns.includes(pat)) continue
          const key = `${L.id}:cp:${d.forms[0]}:${pat}`
          const word = surface(w.ja)
          map.set(`${L.id}:c:${form}:${word}`, { key, word })
          pool.set(key, (pool.get(key) ?? new Set()).add(word))
        }
  return { map, pool }
}

const lowerMedian = (xs: number[]) => [...xs].sort((a, b) => a - b)[(xs.length - 1) >> 1]

/**
 * Carry progress over to cards that replaced older ones. Deterministic (every device computes the same result),
 * idempotent, and never overwrites a card that already exists. Retired cards are left in place and ignored.
 *
 * Conjugation: each pattern card starts at the lower median of the words you had practiced (a word practiced in
 * several forms counts once, at its own lower median), capped at stage 3, or 2 if only one of several words was
 * ever seen. It keeps the earliest due date and the newest answer time of the cards it absorbs.
 */
export function migrate(p: Progress, lessons: Lesson[]): Progress {
  let srs: Record<string, Card> | undefined
  const set = (key: string, card: Card) => {
    srs ??= { ...p.srs }
    srs[key] = card
  }
  const live = (c: Card) => c.t > p.resetAt
  for (const L of lessons) {
    for (const [from, to] of lessonTasks(L).aliases) if (p.srs[from] && live(p.srs[from]) && !p.srs[to]) set(to, p.srs[from])

    const { map, pool } = legacyConjugation(L)
    const absorbed = new Map<string, Map<string, Card[]>>()
    for (const [k, c] of Object.entries(p.srs)) {
      const m = map.get(k)
      if (!m || p.srs[m.key] || !live(c)) continue
      const byWord = absorbed.get(m.key) ?? new Map<string, Card[]>()
      absorbed.set(m.key, byWord.set(m.word, [...(byWord.get(m.word) ?? []), c]))
    }
    for (const [key, byWord] of absorbed) {
      const cards = [...byWord.values()].flat()
      const cap = byWord.size === 1 && (pool.get(key)?.size ?? 0) > 1 ? 2 : 3
      const s = Math.max(1, Math.min(cap, lowerMedian([...byWord.values()].map((cs) => lowerMedian(cs.map((c) => c.s))))))
      const t = Math.max(...cards.map((c) => c.t))
      set(key, {
        s,
        d: Math.min(...cards.map((c) => c.d), t + INTERVALS[s]),
        r: cards.reduce((n, c) => n + c.r, 0),
        w: cards.reduce((n, c) => n + c.w, 0),
        t,
      })
    }
  }
  return srs ? { ...p, srs } : p
}
