import type { Card, Progress } from '../../shared/progress'
import type { ConjForm, Lesson } from '../lessons/types'
import { pattern, wordsFor } from './conjugate'
import { surface } from './furigana'
import { INTERVALS } from './srs'
import { lessonTasks } from './tasks'

/** Retired forms whose skill lives on in another drill built on the same base: their cards seed that drill. */
const SUCCESSOR: Record<string, ConjForm> = { 'ta-ndesu': 'ta-hougaii', 'nai-ndesu': 'nai-hougaii' }

/** Conjugation used to be one card per word and form (`genki-12:c:sugiru:飲む`). Map those to today's pattern cards. */
function legacyConjugation(L: Lesson) {
  const map = new Map<string, { key: string; word: string }>()
  /** pattern card → the words it can show */
  const pool = new Map<string, Set<string>>()
  const drills = L.grammar.flatMap((g) => g.drill ?? [])
  const add = (legacy: string, form: ConjForm, inPool: boolean) => {
    const d = drills.find((x) => x.forms.includes(form))
    if (!d) return
    for (const w of wordsFor(L.conjWords, d.types, form)) {
      const pat = pattern(w, form)
      if (d.patterns && !d.patterns.includes(pat)) continue
      const key = `${L.id}:cp:${d.forms[0]}:${pat}`
      const word = surface(w.ja)
      const old = `${L.id}:c:${legacy}:${word}`
      if (!map.has(old)) map.set(old, { key, word })
      if (inPool) pool.set(key, (pool.get(key) ?? new Set()).add(word))
    }
  }
  for (const d of drills) for (const form of d.forms) add(form, form, true)
  for (const [legacy, form] of Object.entries(SUCCESSOR)) add(legacy, form, false)
  return { map, pool }
}

const lowerMedian = (xs: number[]) => [...xs].sort((a, b) => a - b)[(xs.length - 1) >> 1]
const same = (a: Card | undefined, b: Card) =>
  !!a && a.s === b.s && a.d === b.d && a.r === b.r && a.w === b.w && a.t === b.t && a.f === b.f && a.m === b.m

/**
 * Carry progress over to cards that replaced older ones. Deterministic and idempotent. The results are marked
 * derived (`m`): they stay on this device and are recomputed from the retired cards after every sync, so a device
 * with a stale copy can't spread a wrong guess, and a card you've actually answered is never replaced.
 *
 * Conjugation: each pattern card starts at the lower median of the words you had practiced (a word practiced in
 * several forms counts once, at its own lower median), capped at stage 3, or 2 if only one of several words was
 * ever seen. It keeps the earliest due date and the newest answer time of the cards it absorbs.
 */
export function migrate(p: Progress, lessons: Lesson[]): Progress {
  let srs: Record<string, Card> | undefined
  const set = (key: string, card: Card) => {
    if (same(p.srs[key], card)) return
    srs ??= { ...p.srs }
    srs[key] = card
  }
  const live = (c: Card) => c.t > p.resetAt
  /** no card yet, or only a derived one */
  const open = (key: string) => !p.srs[key] || !!p.srs[key].m
  for (const L of lessons) {
    for (const [from, to] of lessonTasks(L).aliases) {
      const src = p.srs[from]
      if (src && live(src) && open(to)) set(to, { ...src, m: true })
    }

    const { map, pool } = legacyConjugation(L)
    const absorbed = new Map<string, Map<string, Card[]>>()
    for (const [k, c] of Object.entries(p.srs)) {
      const m = map.get(k)
      if (!m || !open(m.key) || !live(c)) continue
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
        m: true,
      })
    }
  }
  return srs ? { ...p, srs } : p
}
