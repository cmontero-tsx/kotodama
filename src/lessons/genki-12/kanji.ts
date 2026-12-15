import type { KanjiItem } from '../types'

// The 14 kanji introduced in Genki I (3rd ed.) Lesson 12 (Reading & Writing section).
// Readings are standard dictionary readings; example words are our own selection.
export const kanji: KanjiItem[] = [
  {
    char: '昔',
    meaning: 'long ago; old times',
    on: ['セキ'],
    kun: ['むかし'],
    words: [
      { ja: '{昔|むかし}', en: 'long ago; the old days' },
      { ja: '{昔々|むかしむかし}', en: 'once upon a time' },
      { ja: '{昔話|むかしばなし}', en: 'folk tale' },
    ],
  },
  {
    char: '々',
    meaning: 'repeat the previous kanji',
    on: [],
    kun: [],
    words: [
      { ja: '{時々|ときどき}', en: 'sometimes' },
      { ja: '{人々|ひとびと}', en: 'people' },
      { ja: '{色々|いろいろ}', en: 'various' },
    ],
  },
  {
    char: '神',
    meaning: 'god; spirit',
    on: ['シン', 'ジン'],
    kun: ['かみ'],
    words: [
      { ja: '{神様|かみさま}', en: 'God; a god' },
      { ja: '{神社|じんじゃ}', en: 'Shinto shrine' },
      { ja: '{神話|しんわ}', en: 'myth' },
      { ja: '{神戸|こうべ}', en: 'Kobe (city)' },
    ],
  },
  {
    char: '早',
    meaning: 'early',
    on: ['ソウ'],
    kun: ['はや・い'],
    words: [
      { ja: '{早|はや}い', en: 'early' },
      { ja: '{早|はや}く', en: 'early; quickly' },
      { ja: '{早起|はやお}き', en: 'getting up early' },
      { ja: '{早朝|そうちょう}', en: 'early morning' },
    ],
  },
  {
    char: '起',
    meaning: 'get up; wake',
    on: ['キ'],
    kun: ['お・きる', 'お・こす'],
    words: [
      { ja: '{起|お}きる', en: 'to get up; to wake up' },
      { ja: '{起|お}こす', en: 'to wake (someone) up' },
    ],
  },
  {
    char: '牛',
    meaning: 'cow',
    on: ['ギュウ'],
    kun: ['うし'],
    words: [
      { ja: '{牛|うし}', en: 'cow' },
      { ja: '{牛肉|ぎゅうにく}', en: 'beef' },
      { ja: '{牛乳|ぎゅうにゅう}', en: "(cow's) milk" },
      { ja: '{牛丼|ぎゅうどん}', en: 'beef bowl' },
    ],
  },
  {
    char: '使',
    meaning: 'use',
    on: ['シ'],
    kun: ['つか・う'],
    words: [
      { ja: '{使|つか}う', en: 'to use' },
      { ja: '{大使館|たいしかん}', en: 'embassy' },
      { ja: '{使用中|しようちゅう}', en: 'in use; occupied' },
    ],
  },
  {
    char: '働',
    meaning: 'work',
    on: ['ドウ'],
    kun: ['はたら・く'],
    words: [
      { ja: '{働|はたら}く', en: 'to work' },
      { ja: '{労働|ろうどう}', en: 'labor' },
    ],
  },
  {
    char: '連',
    meaning: 'take along; connect',
    on: ['レン'],
    kun: ['つ・れる'],
    words: [
      { ja: '{連|つ}れて{行|い}く', en: 'to take (someone) along' },
      { ja: '{連|つ}れて{帰|かえ}る', en: 'to bring (someone) back home' },
      { ja: '{連絡|れんらく}', en: 'contact; getting in touch' },
    ],
  },
  {
    char: '別',
    meaning: 'separate; another',
    on: ['ベツ'],
    kun: ['わか・れる'],
    words: [
      { ja: '{別|わか}れる', en: 'to break up; to part' },
      { ja: '{特別|とくべつ}', en: 'special' },
      { ja: '{別々|べつべつ}', en: 'separately' },
    ],
  },
  {
    char: '度',
    meaning: 'degree; times',
    on: ['ド'],
    kun: ['たび'],
    words: [
      { ja: '{今度|こんど}', en: 'next time; this time' },
      { ja: '{一度|いちど}', en: 'once; one time' },
      { ja: '{何度|なんど}', en: 'how many times; how many degrees' },
    ],
  },
  {
    char: '赤',
    meaning: 'red',
    on: ['セキ'],
    kun: ['あか・い'],
    words: [
      { ja: '{赤|あか}い', en: 'red' },
      { ja: '{赤|あか}ちゃん', en: 'baby' },
      { ja: '{赤道|せきどう}', en: 'the equator' },
    ],
  },
  {
    char: '青',
    meaning: 'blue',
    on: ['セイ'],
    kun: ['あお・い'],
    words: [
      { ja: '{青|あお}い', en: 'blue' },
      { ja: '{青年|せいねん}', en: 'young man; youth' },
    ],
  },
  {
    char: '色',
    meaning: 'color',
    on: ['ショク', 'シキ'],
    kun: ['いろ'],
    words: [
      { ja: '{色|いろ}', en: 'color' },
      { ja: '{茶色|ちゃいろ}', en: 'brown' },
      { ja: '{黄色|きいろ}', en: 'yellow' },
      { ja: '{景色|けしき}', en: 'scenery' },
    ],
  },
]
