import type { VocabItem } from '../types'

// Genki I (3rd ed.) Lesson 12 vocabulary list (textbook pp. 274–275), checked against the 3rd-edition data in
// github.com/Hemostatic/genki-study-resources (lessons-3rd/lesson-12). English glosses are our own.
export const vocabSets = [
  { id: 'nouns', title: 'Nouns' },
  { id: 'adj', title: 'Adjectives' },
  { id: 'verbs', title: 'Verbs' },
  { id: 'expr', title: 'Adverbs & expressions' },
  { id: 'health', title: 'Health & illness', extra: true },
  { id: 'clinic', title: "At the doctor's", extra: true },
]

const nouns: Omit<VocabItem, 'set'>[] = [
  { id: 'onaka', ja: 'おなか', en: 'stomach; belly', pos: 'noun', note: 'Kanji: お腹', alt: ['お{腹|なか}'] },
  { id: 'ashi', ja: '{足|あし}', en: 'leg; foot', pos: 'noun' },
  { id: 'nodo', ja: 'のど', en: 'throat', pos: 'noun', note: 'Kanji: 喉', alt: ['{喉|のど}'] },
  { id: 'ha', ja: '{歯|は}', en: 'tooth', pos: 'noun' },
  { id: 'infuruenza', ja: 'インフルエンザ', en: 'influenza; the flu', pos: 'noun' },
  { id: 'kaze', ja: '{風邪|かぜ}', en: 'a cold (illness)', pos: 'noun', note: 'Same sound as 風 "wind", different kanji' },
  { id: 'seki', ja: 'せき', en: 'cough', pos: 'noun', note: 'Kanji: 咳', alt: ['{咳|せき}'] },
  { id: 'futsukayoi', ja: '{二日酔|ふつかよ}い', en: 'hangover', pos: 'noun' },
  { id: 'hoomushikku', ja: 'ホームシック', en: 'homesickness', pos: 'noun' },
  { id: 'arerugii', ja: 'アレルギー', en: 'allergy', pos: 'noun', note: '卵のアレルギー: an egg allergy' },
  { id: 'juusu', ja: 'ジュース', en: 'juice; soft drink', pos: 'noun' },
  { id: 'tamago', ja: '{卵|たまご}', en: 'egg', pos: 'noun' },
  { id: 'fuku', ja: '{服|ふく}', en: 'clothes', pos: 'noun' },
  { id: 'mono', ja: '{物|もの}', en: 'thing (a physical object)', pos: 'noun' },
  { id: 'purezento', ja: 'プレゼント', en: 'present; gift', pos: 'noun' },
  { id: 'kippu', ja: '{切符|きっぷ}', en: 'ticket (train, etc.)', pos: 'noun' },
  { id: 'dai', ja: '～{代|だい}', en: 'charge; fee (e.g. 電気代, electricity bill)', pos: 'suffix' },
  { id: 'youji', ja: '{用事|ようじ}', en: 'errand; something to take care of', pos: 'noun' },
  { id: 'otearai', ja: 'お{手洗|てあら}い', en: 'restroom; toilet', pos: 'noun', note: 'Politer than トイレ', alt: ['トイレ'] },
  { id: 'shiai', ja: '{試合|しあい}', en: 'match; game', pos: 'noun' },
  { id: 'seiji', ja: '{政治|せいじ}', en: 'politics', pos: 'noun' },
  { id: 'seiseki', ja: '{成績|せいせき}', en: 'grade (on a test or in a class)', pos: 'noun' },
  { id: 'kanojo', ja: '{彼女|かのじょ}', en: 'she; girlfriend', pos: 'noun' },
  { id: 'kare', ja: '{彼|かれ}', en: 'he; boyfriend', pos: 'noun' },
  { id: 'kareshi', ja: '{彼氏|かれし}', en: 'boyfriend', pos: 'noun', alt: ['{彼|かれ}'] },
  { id: 'imi', ja: '{意味|いみ}', en: 'meaning', pos: 'noun' },
]

const adj: Omit<VocabItem, 'set'>[] = [
  { id: 'semai', ja: '{狭|せま}い', en: 'narrow; cramped (of a room)', pos: 'i-adj' },
  { id: 'hiroi', ja: '{広|ひろ}い', en: 'wide; spacious', pos: 'i-adj' },
  { id: 'warui', ja: '{悪|わる}い', en: 'bad', pos: 'i-adj' },
  { id: 'itai', ja: '{痛|いた}い', en: 'painful; sore', pos: 'i-adj' },
  { id: 'amai', ja: '{甘|あま}い', en: 'sweet', pos: 'i-adj' },
  { id: 'ooi', ja: '{多|おお}い', en: 'many; a lot', pos: 'i-adj', note: 'Used as a predicate: 宿題が多い. Not directly before a noun.' },
  { id: 'suteki', ja: '{素敵|すてき}', en: 'nice; lovely', pos: 'na-adj', note: 'Often written in kana: すてき' },
]

const verbs: Omit<VocabItem, 'set'>[] = [
  { id: 'aruku', ja: '{歩|ある}く', en: 'to walk', pos: 'u-verb' },
  { id: 'kazewohiku', ja: '{風邪|かぜ}をひく', en: 'to catch a cold', pos: 'u-verb' },
  { id: 'netsu', ja: '{熱|ねつ}がある', en: 'to have a fever', pos: 'u-verb' },
  { id: 'nodogakawaku', ja: 'のどが{渇|かわ}く', en: 'to get thirsty', pos: 'u-verb', alt: ['{喉|のど}が{渇|かわ}く'] },
  { id: 'harau', ja: '{払|はら}う', en: 'to pay', pos: 'u-verb', note: '～を払う' },
  { id: 'nakusu', ja: 'なくす', en: 'to lose (something)', pos: 'u-verb', note: '～をなくす' },
  { id: 'kyoumi', ja: '{興味|きょうみ}がある', en: 'to be interested (in …)', pos: 'u-verb', note: '〜に興味がある' },
  { id: 'sekigaderu', ja: 'せきが{出|で}る', en: 'to cough', pos: 'ru-verb', alt: ['{咳|せき}が{出|で}る'] },
  { id: 'wakareru', ja: '{別|わか}れる', en: 'to break up; to part from', pos: 'ru-verb', note: '〜と別れる' },
  { id: 'kinchou', ja: '{緊張|きんちょう}する', en: 'to get nervous', pos: 'irr-verb' },
  { id: 'shinpai', ja: '{心配|しんぱい}する', en: 'to worry', pos: 'irr-verb' },
]

const expr: Omit<VocabItem, 'set'>[] = [
  { id: 'odaijini', ja: 'お{大事|だいじ}に', en: 'Get well soon; take care', pos: 'expression' },
  { id: 'genkiganai', ja: '{元気|げんき}がない', en: "to look down; to have no energy", pos: 'expression' },
  { id: 'dekirudake', ja: 'できるだけ', en: 'as much as possible', pos: 'adverb' },
  { id: 'tabun', ja: '{多分|たぶん}', en: 'probably; maybe', pos: 'adverb', note: 'Pairs naturally with でしょう' },
  { id: 'mousugu', ja: 'もうすぐ', en: 'very soon', pos: 'adverb' },
  { id: 'hajimete', ja: '{初|はじ}めて', en: 'for the first time', pos: 'adverb' },
  { id: 'nisannichi', ja: '{二三日|にさんにち}', en: 'for two or three days', pos: 'expression' },
  { id: 'soreni', ja: 'それに', en: 'moreover; besides', pos: 'expression' },
  { id: 'onaji', ja: '{同|おな}じ', en: 'same', pos: 'expression', note: 'No な before a noun: 同じ服' },
]

// Useful Expressions (textbook p. 293–294)
const health: Omit<VocabItem, 'set'>[] = [
  { id: 'geri', ja: '{下痢|げり}です', en: 'I have diarrhea.', pos: 'expression' },
  { id: 'benpi', ja: '{便秘|べんぴ}です', en: "I'm constipated.", pos: 'expression' },
  { id: 'seiri', ja: '{生理|せいり}です', en: "I'm on my period.", pos: 'expression' },
  { id: 'kafunshou', ja: '{花粉症|かふんしょう}です', en: 'I have hay fever.', pos: 'expression' },
  { id: 'arerugiigaarimasu', ja: 'アレルギーがあります', en: "I'm allergic (to …).", pos: 'expression', note: '～にアレルギーがあります: 卵にアレルギーがあります' },
  { id: 'mushiba', ja: '{虫歯|むしば}があります', en: 'I have a cavity.', pos: 'expression' },
  { id: 'kushami', ja: 'くしゃみが{出|で}ます', en: 'I keep sneezing.', pos: 'expression' },
  { id: 'hanamizu', ja: '{鼻水|はなみず}が{出|で}ます', en: 'I have a runny nose.', pos: 'expression' },
  { id: 'kayui', ja: '{背中|せなか}がかゆいです', en: 'My back itches.', pos: 'expression' },
  { id: 'hasshin', ja: '{発疹|はっしん}があります', en: 'I have a rash.', pos: 'expression' },
  { id: 'memai', ja: 'めまいがします', en: 'I feel dizzy.', pos: 'expression' },
  { id: 'haita', ja: '{吐|は}きました', en: 'I threw up.', pos: 'expression' },
  { id: 'kibun', ja: '{気分|きぶん}が{悪|わる}いです', en: "I don't feel well.", pos: 'expression' },
  { id: 'yakedo', ja: 'やけどをしました', en: 'I burned myself.', pos: 'expression' },
  { id: 'kossetsu', ja: '{足|あし}を{骨折|こっせつ}しました', en: 'I broke my leg.', pos: 'expression' },
  { id: 'kega', ja: 'けがをしました', en: 'I got hurt.', pos: 'expression' },
]

const clinic: Omit<VocabItem, 'set'>[] = [
  { id: 'naikai', ja: '{内科医|ないかい}', en: 'internist; general physician', pos: 'noun' },
  { id: 'hifukai', ja: '{皮膚科医|ひふかい}', en: 'dermatologist', pos: 'noun' },
  { id: 'gekai', ja: '{外科医|げかい}', en: 'surgeon', pos: 'noun' },
  { id: 'sanfujinkai', ja: '{産婦人科医|さんふじんかい}', en: 'OB-GYN', pos: 'noun' },
  { id: 'seikeigekai', ja: '{整形外科医|せいけいげかい}', en: 'orthopedic surgeon', pos: 'noun' },
  { id: 'gankai', ja: '{眼科医|がんかい}', en: 'eye doctor; ophthalmologist', pos: 'noun', note: 'Also 目医者 (めいしゃ)', alt: ['{目医者|めいしゃ}'] },
  { id: 'shikai', ja: '{歯科医|しかい}', en: 'dentist', pos: 'noun', note: 'Also 歯医者 (はいしゃ), common in conversation', alt: ['{歯医者|はいしゃ}'] },
  { id: 'jibikai', ja: '{耳鼻科医|じびかい}', en: 'ear, nose and throat doctor', pos: 'noun' },
  { id: 'kouseibusshitsu', ja: '{抗生物質|こうせいぶっしつ}', en: 'antibiotic', pos: 'noun' },
  { id: 'rentogen', ja: 'レントゲン', en: 'X-ray', pos: 'noun' },
  { id: 'shujutsu', ja: '{手術|しゅじゅつ}', en: 'surgery; an operation', pos: 'noun' },
  { id: 'chuusha', ja: '{注射|ちゅうしゃ}', en: 'injection; a shot', pos: 'noun' },
  { id: 'taionkei', ja: '{体温計|たいおんけい}', en: 'thermometer', pos: 'noun' },
  { id: 'tenteki', ja: '{点滴|てんてき}', en: 'IV drip', pos: 'noun' },
]

export const vocab: VocabItem[] = [
  ...nouns.map((v) => ({ ...v, set: 'nouns' })),
  ...adj.map((v) => ({ ...v, set: 'adj' })),
  ...verbs.map((v) => ({ ...v, set: 'verbs' })),
  ...expr.map((v) => ({ ...v, set: 'expr' })),
  ...health.map((v) => ({ ...v, set: 'health' })),
  ...clinic.map((v) => ({ ...v, set: 'clinic' })),
]
