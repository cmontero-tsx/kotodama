import type { Card, Progress } from '../../shared/progress'

const H = 36e5
const D = 24 * H
/** Wait before the next review, by stage (1–8). Stage 9 = burned (never due again). */
export const INTERVALS = [0, 4 * H, 8 * H, D, 3 * D, 7 * D, 14 * D, 30 * D, 120 * D]
export const MAX_STAGE = 9
/** A miss comes back for review after a short break, not straight after the session that already re-asked it */
const RELEARN = 10 * 60_000

export const RANKS = [
  { name: '見習', en: 'Novice', from: 1 },
  { name: '門弟', en: 'Disciple', from: 5 },
  { name: '剣士', en: 'Swordsman', from: 7 },
  { name: '達人', en: 'Master', from: 8 },
  { name: '極', en: 'Mastered', from: 9 },
]
export const rankOf = (stage: number) => [...RANKS].reverse().find((r) => stage >= r.from) ?? RANKS[0]

export const dayKey = (d = new Date()) => d.toLocaleDateString('en-CA')

/**
 * Record an answer. A correct answer only advances a card that is new or due, so extra practice can't inflate stages.
 * A wrong answer drops the card back and makes it due again in RELEARN (it joins the review queue).
 */
export function recordAnswer(p: Progress, key: string, correct: boolean, now = Date.now()): Progress {
  const old: Card | undefined = p.srs[key]
  let card: Card
  if (correct) {
    const advance = !old || old.d <= now
    const s = advance ? Math.min(MAX_STAGE, (old?.s ?? 0) + 1) : old.s
    card = { s, d: advance ? (s >= MAX_STAGE ? Infinity : now + INTERVALS[s]) : old.d, r: (old?.r ?? 0) + 1, w: old?.w ?? 0, t: now }
  } else {
    const s = old ? Math.max(1, old.s - (old.s >= 5 ? 2 : 1)) : 1
    card = { s, d: now + RELEARN, r: old?.r ?? 0, w: (old?.w ?? 0) + 1, t: now }
  }
  if (card.d === Infinity) card.d = 8.64e15 // JSON-safe "never"
  const f = old ? old.f : now
  if (f !== undefined) card.f = f
  return countAnswer({ ...p, srs: { ...p.srs, [key]: card } }, now)
}

/** Count an answer toward today's total and the streak (practice answers count too, but change no card) */
export function countAnswer(p: Progress, now = Date.now()): Progress {
  const day = dayKey(new Date(now))
  return { ...p, days: { ...p.days, [day]: (p.days[day] ?? 0) + 1 } }
}

/** Stage that counts as fully learned for mastery: ~2 weeks of correct answers given when due */
export const MASTERED = 6

/** Mastery of a set of cards: each counts min(stage, MASTERED) / MASTERED; unseen cards count 0. */
export function mastery(keys: string[], srs: Record<string, Card>, now = Date.now()) {
  const cards = keys.map((k) => srs[k]).filter(Boolean)
  return {
    total: keys.length,
    unseen: keys.length - cards.length,
    due: cards.filter((c) => c.d <= now).length,
    progress: keys.length ? cards.reduce((a, c) => a + Math.min(c.s, MASTERED), 0) / (MASTERED * keys.length) : 0,
  }
}

export const isDue = (c: Card | undefined, now = Date.now()) => !!c && c.d <= now

/** Consecutive days with at least one answer, ending today (or yesterday if today has none yet). */
export function streak(days: Record<string, number>) {
  let n = 0
  const d = new Date()
  if (!days[dayKey(d)]) d.setDate(d.getDate() - 1)
  while (days[dayKey(d)]) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}
