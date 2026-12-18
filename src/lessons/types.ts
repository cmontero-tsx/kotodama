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
  /** stable id, unique within the grammar point (the SRS key of its listening card). Existing ids are the old text hashes: keep them when editing the sentence. */
  id: string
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

/**
 * Each kind has one job (see README › Question bank):
 * `cloze` = form, `choice` = usage/contrast (pick what fits the situation), `translate` = production, `reorder` = sentence building.
 * `requires`: other grammar points of this lesson the learner must have opened before this card is introduced.
 */
export type Exercise = { id: string; requires?: string[] } & (
  /** Multiple choice; options[0] is correct (shuffled at runtime). `＿＿` marks the blank. `en` sets the scene. */
  | { kind: 'choice'; ja: Furi; en?: string; options: Furi[]; explain: string }
  /** Type the missing part. `＿＿` marks the blank. */
  | { kind: 'cloze'; ja: Furi; en?: string; answers: Furi[]; hint?: string; explain?: string }
  /** Build the sentence from tiles (given in the correct order). `alt` = other accepted full sentences. */
  | { kind: 'reorder'; en: string; tiles: Furi[]; extra?: Furi[]; alt?: Furi[] }
  /** Translate English → Japanese (typed). answers[0] is the model answer. */
  | { kind: 'translate'; en: string; answers: Furi[]; hint?: string }
)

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
  /**
   * Conjugation drill: one card per form family × conjugation pattern, showing a different word each time.
   * `forms` in one entry share a card (e.g. すぎる/すぎました); `patterns` limits which patterns get a card.
   */
  drill?: { forms: ConjForm[]; types: ConjType[]; patterns?: ConjPattern[] }[]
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

/** How a word changes for a form (see conjugate.ts `pattern`). Words with the same pattern share a card. */
export type ConjPattern =
  | 'ru' | 'suru' | 'kuru' | 'i' | 'ii' | 'na' | 'noun'
  /** う-verbs: `u` = regular, `u-ru` = ends in る (easily mistaken for a る-verb), `u-u` = う → わ in the ない-form, `aru` = ある → ない */
  | 'u' | 'u-ru' | 'u-u' | 'aru'
  /** た-form groups: く → いた, ぐ → いだ, す → した, う/つ → った, ぬ/ぶ/む → んだ, 行く → 行った */
  | 'u-ku' | 'u-gu' | 'u-su' | 'u-tsu' | 'u-mu' | 'iku'

export interface Lesson {
  id: string
  /** sort order in the lesson list */
  order: number
  book: string
  number: number
  title: string
  titleJa: Furi
  /** `extra` sets are reference material (Useful Expressions): recognition practice only, never part of the core */
  vocabSets: { id: string; title: string; extra?: boolean }[]
  vocab: VocabItem[]
  kanji: KanjiItem[]
  grammar: GrammarPoint[]
  /**
   * Words for the conjugation drills: this lesson's verbs/adjectives plus review words, so every pattern has
   * several words to rotate through. Adding words adds no cards.
   */
  conjWords: ConjWord[]
}
