import type { ConjForm, Lesson } from '../types'
import { grammar } from './grammar'
import { kanji } from './kanji'
import { vocab, vocabSets } from './vocab'

const NO_WANT: ConjForm[] = ['tai', 'takatta']

export const lesson: Lesson = {
  id: 'genki-11',
  order: 11,
  book: 'Genki I',
  number: 11,
  title: 'After the Vacation',
  titleJa: '{休|やす}みのあと',
  vocabSets,
  vocab,
  kanji,
  grammar,
  // Words for the conjugation drills: this lesson's verbs plus review verbs, so each pattern rotates through
  // several words. `skip` leaves out combinations that would make an odd sentence.
  conjWords: [
    { ja: '{習|なら}う', type: 'u', en: 'to learn' },
    { ja: '{登|のぼ}る', type: 'u', en: 'to climb' },
    { ja: '{走|はし}る', type: 'u', en: 'to run' },
    { ja: '{取|と}る', type: 'u', en: 'to take (a class)' },
    { ja: '{飼|か}う', type: 'u', en: 'to keep (a pet)' },
    { ja: 'サボる', type: 'u', en: 'to skip (class)' },
    { ja: 'うそをつく', type: 'u', en: 'to tell a lie', skip: NO_WANT },
    { ja: 'おなかがすく', type: 'u', en: 'to get hungry', skip: [...NO_WANT, 'takunai', 'tari', 'takoto', 'takotonai'] },
    { ja: '{疲|つか}れる', type: 'ru', en: 'to get tired', skip: [...NO_WANT, 'tari', 'takoto', 'takotonai'] },
    { ja: 'やめる', type: 'ru', en: 'to quit' },
    { ja: 'けんかする', type: 'suru', en: 'to fight', skip: NO_WANT },
    { ja: '{紹介|しょうかい}する', type: 'suru', en: 'to introduce' },
    { ja: 'ダイエットする', type: 'suru', en: 'to go on a diet' },
    { ja: '{遅刻|ちこく}する', type: 'suru', en: 'to be late', skip: NO_WANT },
    { ja: '{留学|りゅうがく}する', type: 'suru', en: 'to study abroad' },
    { ja: '{行|い}く', type: 'u', en: 'to go' },
    { ja: '{飲|の}む', type: 'u', en: 'to drink' },
    { ja: '{泳|およ}ぐ', type: 'u', en: 'to swim' },
    { ja: '{急|いそ}ぐ', type: 'u', en: 'to hurry', skip: NO_WANT },
    { ja: '{書|か}く', type: 'u', en: 'to write' },
    { ja: '{歩|ある}く', type: 'u', en: 'to walk' },
    { ja: '{返|かえ}す', type: 'u', en: 'to return (a thing)' },
    { ja: '{遊|あそ}ぶ', type: 'u', en: 'to play; to hang out' },
    { ja: '{会|あ}う', type: 'u', en: 'to meet' },
    { ja: '{待|ま}つ', type: 'u', en: 'to wait' },
    { ja: '{話|はな}す', type: 'u', en: 'to talk' },
    { ja: '{帰|かえ}る', type: 'u', en: 'to go home' },
    { ja: '{食|た}べる', type: 'ru', en: 'to eat' },
    { ja: '{見|み}る', type: 'ru', en: 'to see; to watch' },
    { ja: '{寝|ね}る', type: 'ru', en: 'to sleep' },
    { ja: 'する', type: 'suru', en: 'to do' },
    { ja: '{来|く}る', type: 'kuru', en: 'to come' },
  ],
}
