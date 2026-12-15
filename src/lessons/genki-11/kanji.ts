import type { KanjiItem } from '../types'

// The 16 kanji introduced in Genki I (3rd ed.) Lesson 11 (Reading & Writing section).
// Readings are standard dictionary readings; example words are our own selection.
export const kanji: KanjiItem[] = [
  {
    char: '手',
    meaning: 'hand',
    on: ['シュ'],
    kun: ['て'],
    words: [
      { ja: '{手|て}', en: 'hand' },
      { ja: '{手紙|てがみ}', en: 'letter' },
      { ja: '{上手|じょうず}', en: 'skillful; good at' },
      { ja: '{歌手|かしゅ}', en: 'singer' },
    ],
  },
  {
    char: '紙',
    meaning: 'paper',
    on: ['シ'],
    kun: ['かみ'],
    words: [
      { ja: '{紙|かみ}', en: 'paper' },
      { ja: '{手紙|てがみ}', en: 'letter' },
      { ja: '{和紙|わし}', en: 'Japanese paper (washi)' },
    ],
  },
  {
    char: '好',
    meaning: 'like; fond of',
    on: ['コウ'],
    kun: ['す・き', 'この・む'],
    words: [
      { ja: '{好|す}き', en: 'to like' },
      { ja: '{大好|だいす}き', en: 'to love; really like' },
      { ja: '{好物|こうぶつ}', en: 'favorite food' },
    ],
  },
  {
    char: '近',
    meaning: 'near',
    on: ['キン'],
    kun: ['ちか・い'],
    words: [
      { ja: '{近|ちか}い', en: 'near; close' },
      { ja: '{近|ちか}く', en: 'nearby' },
      { ja: '{最近|さいきん}', en: 'recently' },
      { ja: '{近所|きんじょ}', en: 'neighborhood' },
    ],
  },
  {
    char: '明',
    meaning: 'bright',
    on: ['メイ'],
    kun: ['あか・るい'],
    words: [
      { ja: '{明|あか}るい', en: 'bright; cheerful' },
      { ja: '{説明|せつめい}', en: 'explanation' },
      { ja: '{明日|あした}', en: 'tomorrow', alt: ['あす'] },
    ],
  },
  {
    char: '病',
    meaning: 'illness',
    on: ['ビョウ'],
    kun: ['やまい'],
    words: [
      { ja: '{病気|びょうき}', en: 'illness; sick' },
      { ja: '{病院|びょういん}', en: 'hospital' },
    ],
  },
  {
    char: '院',
    meaning: 'institution',
    on: ['イン'],
    kun: [],
    words: [
      { ja: '{病院|びょういん}', en: 'hospital' },
      { ja: '{大学院|だいがくいん}', en: 'graduate school' },
      { ja: '{入院|にゅういん}', en: 'being hospitalized' },
    ],
  },
  {
    char: '映',
    meaning: 'reflect; project',
    on: ['エイ'],
    kun: ['うつ・る'],
    words: [
      { ja: '{映画|えいが}', en: 'movie' },
      { ja: '{映画館|えいがかん}', en: 'movie theater' },
    ],
  },
  {
    char: '画',
    meaning: 'picture; stroke',
    on: ['ガ', 'カク'],
    kun: [],
    words: [
      { ja: '{映画|えいが}', en: 'movie' },
      { ja: '{漫画|まんが}', en: 'manga; comics' },
      { ja: '{画家|がか}', en: 'painter' },
    ],
  },
  {
    char: '歌',
    meaning: 'song; sing',
    on: ['カ'],
    kun: ['うた', 'うた・う'],
    words: [
      { ja: '{歌|うた}', en: 'song' },
      { ja: '{歌|うた}う', en: 'to sing' },
      { ja: '{歌手|かしゅ}', en: 'singer' },
    ],
  },
  {
    char: '市',
    meaning: 'city; market',
    on: ['シ'],
    kun: ['いち'],
    words: [
      { ja: '{市役所|しやくしょ}', en: 'city hall' },
      { ja: '{市場|いちば}', en: 'market', alt: ['しじょう'] },
    ],
  },
  {
    char: '所',
    meaning: 'place',
    on: ['ショ'],
    kun: ['ところ'],
    words: [
      { ja: '{所|ところ}', en: 'place' },
      { ja: '{台所|だいどころ}', en: 'kitchen' },
      { ja: '{近所|きんじょ}', en: 'neighborhood' },
    ],
  },
  {
    char: '勉',
    meaning: 'make an effort',
    on: ['ベン'],
    kun: [],
    words: [{ ja: '{勉強|べんきょう}', en: 'study' }],
  },
  {
    char: '強',
    meaning: 'strong',
    on: ['キョウ'],
    kun: ['つよ・い'],
    words: [
      { ja: '{強|つよ}い', en: 'strong' },
      { ja: '{勉強|べんきょう}', en: 'study' },
    ],
  },
  {
    char: '有',
    meaning: 'exist; have',
    on: ['ユウ'],
    kun: ['あ・る'],
    words: [
      { ja: '{有名|ゆうめい}', en: 'famous' },
      { ja: '{有料|ゆうりょう}', en: 'paid; there is a charge' },
    ],
  },
  {
    char: '旅',
    meaning: 'travel',
    on: ['リョ'],
    kun: ['たび'],
    words: [
      { ja: '{旅行|りょこう}', en: 'trip; travel' },
      { ja: '{旅館|りょかん}', en: 'Japanese-style inn' },
      { ja: '{旅|たび}', en: 'journey' },
    ],
  },
]
