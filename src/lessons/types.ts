/**
 * Japanese text with furigana markup: `{漢字|かんじ}`. Text outside braces is plain.
 * In typed-answer patterns, `(…)` marks an optional part.
 */
export type Furi = string

export type Pos = 'noun' | 'i-adj' | 'na-adj' | 'u-verb' | 'ru-verb' | 'irr-verb' | 'adverb' | 'expression' | 'suffix'

export interface VocabItem {
  /** stable id, unique within the lesson (used as the SRS key) */
  id: string
  ja: Furi
  en: string
  pos: Pos
  /** vocab set id (see Lesson.vocabSets) */
  set: string
  note?: string
  /** other accepted answers when typing it (e.g. a synonym) */
  alt?: Furi[]
}

export interface KanjiItem {
  char: string
  meaning: string
  on: string[]
  kun: string[]
  /** `alt`: other accepted readings (kana), e.g. あす for 明日 */
  words: { ja: Furi; en: string; alt?: string[] }[]
}

export interface Example {
  ja: Furi
  en: string
  note?: string
}

/** Word type for the conjugation engine */
export type ConjType = 'u' | 'ru' | 'suru' | 'kuru' | 'i' | 'na' | 'noun'
export interface ConjWord {
  ja: Furi
  type: ConjType
  en: string
  /** forms that would make an odd sentence with this word */
  skip?: ConjForm[]
}

export type Exercise =
  /** Multiple choice; options[0] is correct (shuffled at runtime). `＿＿` marks the blank. */
  | { id: string; kind: 'choice'; ja: Furi; en?: string; options: Furi[]; explain?: string }
  /** Type the missing part. `＿＿` marks the blank. */
  | { id: string; kind: 'cloze'; ja: Furi; en?: string; answers: Furi[]; hint?: string; explain?: string }
  /** Build the sentence from tiles (given in the correct order). `alt` = other accepted full sentences. */
  | { id: string; kind: 'reorder'; en: string; tiles: Furi[]; extra?: Furi[]; alt?: Furi[] }
  /** Translate English → Japanese (typed). answers[0] is the model answer. */
  | { id: string; kind: 'translate'; en: string; answers: Furi[]; hint?: string }

export interface GrammarPoint {
  id: string
  title: string
  /** one-line gist */
  gist: string
  /** explanation paragraphs; may contain furigana markup and **bold** */
  body: string[]
  /** how to form it: rows of [word type, pattern/example] */
  formation: [string, Furi][]
  examples: Example[]
  notes?: string[]
  exercises: Exercise[]
  /** conjugation drill for this point: which form to produce from each word */
  drill?: { form: ConjForm; label: string; types: ConjType[] }[]
}

export type ConjForm =
  | 'tai'
  | 'takunai'
  | 'takatta'
  | 'tari'
  | 'takoto'
  | 'takotonai'
  | 'ndesu'
  | 'nai-ndesu'
  | 'ta-ndesu'
  | 'sugiru'
  | 'sugimashita'
  | 'ta-hougaii'
  | 'nai-hougaii'
  | 'node'
  | 'nakereba'
  | 'nakya'
  | 'deshouka'

export interface Lesson {
  id: string
  /** sort order in the lesson list */
  order: number
  book: string
  number: number
  title: string
  titleJa: Furi
  /** `extra` sets are supplementary (Useful Expressions): practiced everywhere except the mixed drill */
  vocabSets: { id: string; title: string; extra?: boolean }[]
  vocab: VocabItem[]
  kanji: KanjiItem[]
  grammar: GrammarPoint[]
  /** extra words (from earlier lessons) used in conjugation drills */
  conjWords: ConjWord[]
}
