import type { ConjForm, ConjType, ConjWord, Furi } from '../lessons/types'

// Conjugation on furigana markup. The word must end in plain kana okurigana (e.g. `{食|た}べる`),
// except 来る, which is special-cased because its kanji reading changes.

const U: Record<string, { a: string; i: string; te: string; ta: string }> = {
  う: { a: 'わ', i: 'い', te: 'って', ta: 'った' },
  く: { a: 'か', i: 'き', te: 'いて', ta: 'いた' },
  ぐ: { a: 'が', i: 'ぎ', te: 'いで', ta: 'いだ' },
  す: { a: 'さ', i: 'し', te: 'して', ta: 'した' },
  つ: { a: 'た', i: 'ち', te: 'って', ta: 'った' },
  ぬ: { a: 'な', i: 'に', te: 'んで', ta: 'んだ' },
  ぶ: { a: 'ば', i: 'び', te: 'んで', ta: 'んだ' },
  む: { a: 'ま', i: 'み', te: 'んで', ta: 'んだ' },
  る: { a: 'ら', i: 'り', te: 'って', ta: 'った' },
}

const KURU = /\{来\|く\}る$/
const kuru = (w: Furi, kanjiReading: string, rest: string) => w.replace(KURU, `{来|${kanjiReading}}${rest}`)
const dropLast = (w: Furi, n = 1) => w.slice(0, -n)
const isIku = (w: Furi) => /(\{行\|い\}|^い)く$/.test(w)

/** ます-stem */
export function stem(w: Furi, t: ConjType): Furi {
  switch (t) {
    case 'ru': return dropLast(w)
    case 'suru': return dropLast(w, 2) + 'し'
    case 'kuru': return kuru(w, 'き', '')
    case 'u': return dropLast(w) + U[w.at(-1)!].i
    default: throw new Error(`no stem for ${t}`)
  }
}

/** plain negative (ない form) */
export function nai(w: Furi, t: ConjType): Furi {
  switch (t) {
    case 'ru': return dropLast(w) + 'ない'
    case 'suru': return dropLast(w, 2) + 'しない'
    case 'kuru': return kuru(w, 'こ', 'ない')
    case 'u': return w.endsWith('ある') ? dropLast(w, 2) + 'ない' : dropLast(w) + U[w.at(-1)!].a + 'ない'
    case 'i': return w.endsWith('いい') ? dropLast(w, 2) + 'よくない' : dropLast(w) + 'くない'
    case 'na':
    case 'noun': return w + 'じゃない'
  }
}

/** plain past (た form) */
export function ta(w: Furi, t: ConjType): Furi {
  switch (t) {
    case 'ru': return dropLast(w) + 'た'
    case 'suru': return dropLast(w, 2) + 'した'
    case 'kuru': return kuru(w, 'き', 'た')
    case 'u': return isIku(w) ? dropLast(w) + 'った' : dropLast(w) + U[w.at(-1)!].ta
    case 'i': return w.endsWith('いい') ? dropLast(w, 2) + 'よかった' : dropLast(w) + 'かった'
    case 'na':
    case 'noun': return w + 'だった'
  }
}

/** Plain non-past as it appears before んです / ので (な for nouns and な-adjectives) */
const plainNa = (w: Furi, t: ConjType) => (t === 'na' || t === 'noun' ? w + 'な' : w)

/** Returns the answer pattern for a form (may contain [a/b] alternatives, see compileAnswer). */
export function conjugate(w: Furi, t: ConjType, form: ConjForm): Furi {
  const isVerb = t === 'u' || t === 'ru' || t === 'suru' || t === 'kuru'
  switch (form) {
    case 'tai': return stem(w, t) + 'たい(です)'
    case 'takunai': return stem(w, t) + '[たくない(です)/たくありません]'
    case 'takatta': return stem(w, t) + 'たかった(です)'
    case 'tari': return ta(w, t) + 'り'
    case 'takoto': return ta(w, t) + 'ことが[あります/ある]'
    case 'takotonai': return ta(w, t) + 'ことが[ありません/ない(です)]'
    case 'ndesu': return plainNa(w, t) + '[んです/のです]'
    case 'nai-ndesu': return nai(w, t) + '[んです/のです]'
    case 'ta-ndesu': return ta(w, t) + '[んです/のです]'
    case 'sugiru':
    case 'sugimashita': {
      const base = isVerb ? stem(w, t) : t === 'i' ? (w.endsWith('いい') ? dropLast(w, 2) + 'よ' : dropLast(w)) : w
      return base + (form === 'sugiru' ? 'すぎる' : 'すぎました')
    }
    case 'ta-hougaii': return ta(w, t) + 'ほうがいい(です)(よ)'
    case 'nai-hougaii': return nai(w, t) + 'ほうがいい(です)(よ)'
    case 'node': return plainNa(w, t) + 'ので'
    case 'nakereba': return dropLast(nai(w, t)) + 'ければ[いけません/いけない]'
    case 'nakya': return dropLast(nai(w, t)) + 'きゃ[いけない/いけません/]'
    case 'deshouka': return w + 'でしょうか'
  }
}

export const FORM_HINTS: Record<ConjForm, string> = {
  tai: 'stem + たい',
  takunai: 'stem + たくない',
  takatta: 'stem + たかった',
  tari: 'た-form + り',
  takoto: 'た-form + ことがある',
  takotonai: 'た-form + ことがない',
  ndesu: 'plain form + んです',
  'nai-ndesu': 'ない-form + んです',
  'ta-ndesu': 'た-form + んです',
  sugiru: 'stem + すぎる',
  sugimashita: 'stem + すぎました',
  'ta-hougaii': 'た-form + ほうがいいです',
  'nai-hougaii': 'ない-form + ほうがいいです',
  node: 'plain form + ので',
  nakereba: 'ない → なければいけません',
  nakya: 'ない → なきゃいけない',
  deshouka: 'plain form + でしょうか',
}

export const wordsFor = (words: ConjWord[], types: ConjType[], form: ConjForm) =>
  words.filter((w) => types.includes(w.type) && !w.skip?.includes(form))
