import { toHiragana, toKatakana } from 'wanakana'
import type { Furi } from '../lessons/types'

export interface Seg {
  base: string
  rt?: string
}

const RUBY = /\{([^|}]+)\|([^}]+)\}/g

export function parseFuri(s: Furi): Seg[] {
  const out: Seg[] = []
  let last = 0
  for (const m of s.matchAll(RUBY)) {
    if (m.index > last) out.push({ base: s.slice(last, m.index) })
    out.push({ base: m[1], rt: m[2] })
    last = m.index + m[0].length
  }
  if (last < s.length) out.push({ base: s.slice(last) })
  return out
}

/** Kanji form: `{漢字|かんじ}` → 漢字 */
export const surface = (s: Furi) => s.replace(RUBY, '$1')
/** Kana-only form: `{漢字|かんじ}` → かんじ */
export const reading = (s: Furi) => s.replace(RUBY, '$2')
/** Text for text-to-speech: kanji form without dialogue labels or the ～ placeholder */
export const speechText = (s: Furi) =>
  surface(s)
    .replace(/(^|\n)[AB]：/g, '$1')
    .replace(/[～〜]/g, '')
    .replace(/―/g, '。')

export const hasKanji = (s: string) => /[㐀-鿿々]/.test(s)

const PUNCT = /[\s。、．，！？!?,.「」『』（）・…～〜―\-:：;；"'“”‘’]/g

/**
 * Normalize typed Japanese for comparison: romaji → kana, katakana → hiragana, no punctuation/spaces.
 * Round-tripping through katakana resolves ー the same way for typed and stored text.
 */
export const normalizeJa = (s: string) => toHiragana(toKatakana(s.trim().toLowerCase())).replace(PUNCT, '')

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const lit = (s: string) => esc(normalizeJa(s))

/**
 * Compile an answer pattern to a RegExp over normalized input.
 * `{漢字|かな}` accepts either form, `(…)` is optional, `[a/b]` is either.
 */
export function compileAnswer(pattern: Furi): RegExp {
  let re = ''
  let run = '' // literal text is normalized in runs so katakana "ー" converts in context
  const flush = (s: string) => {
    re += lit(run) + s
    run = ''
  }
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i]
    if (c === '{') {
      const end = pattern.indexOf('}', i)
      const [base, rt] = pattern.slice(i + 1, end).split('|')
      flush(`(?:${lit(base)}|${lit(rt)})`)
      i = end
    } else if (c === '(' || c === '[') flush('(?:')
    else if (c === ')') flush(')?')
    else if (c === ']') flush(')')
    else if (c === '/') flush('|')
    else run += c
  }
  flush('')
  return new RegExp(`^${re}$`)
}

export const matchesAny = (input: string, patterns: Furi[]) => {
  const n = normalizeJa(input)
  return n.length > 0 && patterns.some((p) => compileAnswer(p).test(n))
}

/** First alternative of a pattern, for showing the model answer: drops optional parts' brackets and picks the first choice. */
export function modelAnswer(pattern: Furi): Furi {
  let out = pattern
  // [a/b] → a  (innermost first)
  for (let prev = ''; prev !== out; ) {
    prev = out
    out = out.replace(/\[([^[\]]*)\]/g, (_, inner: string) => splitTop(inner)[0])
  }
  return out.replace(/[()]/g, '')
}

/** Split on "/" that is not inside {…} */
function splitTop(s: string) {
  const parts: string[] = []
  let depth = 0
  let cur = ''
  for (const c of s) {
    if (c === '{') depth++
    if (c === '}') depth--
    if (c === '/' && depth === 0) {
      parts.push(cur)
      cur = ''
    } else cur += c
  }
  parts.push(cur)
  return parts
}
