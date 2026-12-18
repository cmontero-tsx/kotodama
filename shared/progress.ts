// Progress document shared by the app and the Worker. Merging is per item, so two devices never overwrite each other.

/** One spaced-repetition card. Short keys keep the synced document small. */
export interface Card {
  /** SRS stage: 1 … 9 (9 = burned: never due again) */
  s: number
  /** next due time, ms */
  d: number
  /** times right / wrong */
  r: number
  w: number
  /** last answered, ms (newest wins when merging) */
  t: number
  /** first answered, ms (for the daily new-card limit). Missing on cards from before it existed. */
  f?: number
  /**
   * Derived by migration from retired cards rather than answered. Local only: the app recomputes it after every
   * sync and never uploads it, and any answered card beats it when merging. Answering the card clears it.
   */
  m?: true
}

export type FuriganaMode = 'smart' | 'all' | 'none'
export type Theme = 'auto' | 'light' | 'dark'

export interface Settings {
  furigana: FuriganaMode
  /** WaniKani level: kanji up to this level are treated as known in "smart" furigana mode */
  wkLevel: number
  theme: Theme
  /** speech rate for ja-JP text-to-speech */
  rate: number
  voice: string
  leaves: boolean
  sessionSize: number
  /** new core cards introduced per day, at most */
  newPerDay: number
  /** last changed, ms */
  t: number
}

export interface Progress {
  srs: Record<string, Card>
  settings: Settings
  /** answers per local day (yyyy-mm-dd) */
  days: Record<string, number>
  /** grammar points / sets opened in reading mode: id → ms */
  read: Record<string, number>
  /** "Reset progress" time: older cards are dropped on every device */
  resetAt: number
}

export const defaultSettings: Settings = {
  furigana: 'smart',
  wkLevel: 12,
  theme: 'auto',
  rate: 0.9,
  voice: '',
  leaves: true,
  sessionSize: 12,
  newPerDay: 12,
  t: 0,
}

export const emptyProgress = (): Progress => ({ srs: {}, settings: { ...defaultSettings }, days: {}, read: {}, resetAt: 0 })

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const num = (v: unknown, fallback = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback)

/** Coerce untrusted JSON into a valid Progress document. */
export function normalize(raw: unknown): Progress {
  const p = emptyProgress()
  if (!isObj(raw)) return p
  if (isObj(raw.srs)) {
    for (const [k, c] of Object.entries(raw.srs)) {
      if (isObj(c))
        p.srs[k] = {
          s: num(c.s, 1),
          d: num(c.d),
          r: num(c.r),
          w: num(c.w),
          t: num(c.t),
          ...(typeof c.f === 'number' && Number.isFinite(c.f) && { f: c.f }),
          ...(c.m === true && { m: true as const }),
        }
    }
  }
  if (isObj(raw.settings)) p.settings = { ...defaultSettings, ...(raw.settings as Partial<Settings>) }
  for (const field of ['days', 'read'] as const) {
    const src = raw[field]
    if (isObj(src)) for (const [k, v] of Object.entries(src)) p[field][k] = num(v)
  }
  p.resetAt = num(raw.resetAt)
  return p
}

function maxMerge(a: Record<string, number>, b: Record<string, number>) {
  const out = { ...a }
  for (const [k, v] of Object.entries(b)) out[k] = Math.max(out[k] ?? 0, v)
  return out
}

/** Union of two documents: newest card wins (an answered card always beats a derived one), newest settings win, counters take the max. */
export function merge(a: Progress, b: Progress): Progress {
  const resetAt = Math.max(a.resetAt, b.resetAt)
  const srs: Record<string, Card> = {}
  for (const doc of [a, b])
    for (const [k, card] of Object.entries(doc.srs)) {
      const cur = srs[k]
      if (card.t <= resetAt) continue
      if (!cur) {
        srs[k] = card
        continue
      }
      const win = !cur.m !== !card.m ? (card.m ? cur : card) : card.t > cur.t ? card : cur
      // Keep the earliest first answer, so a card introduced on two devices counts on the earlier day
      const f = Math.min(cur.f ?? Infinity, card.f ?? Infinity)
      srs[k] = f < (win.f ?? Infinity) ? { ...win, f } : win
    }
  const read = maxMerge(a.read, b.read)
  for (const k of Object.keys(read)) if (read[k] <= resetAt) delete read[k]
  return {
    srs,
    settings: b.settings.t > a.settings.t ? b.settings : a.settings,
    days: maxMerge(a.days, b.days),
    read,
    resetAt,
  }
}
