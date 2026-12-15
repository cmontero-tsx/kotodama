import type { VocabItem } from '../types'

// Genki I (3rd ed.) Lesson 11 vocabulary list (textbook pp. 256–257) and Useful Expressions (p. 271), checked against
// the 3rd-edition data in github.com/Hemostatic/genki-study-resources (lessons-3rd/lesson-11). English glosses are our own.
export const vocabSets = [
  { id: 'nouns', title: 'Nouns' },
  { id: 'verbs', title: 'Verbs' },
  { id: 'expr', title: 'Adverbs & expressions' },
  { id: 'jobs', title: 'Occupations' },
  { id: 'class', title: 'In class', extra: true },
  { id: 'classvocab', title: 'Class vocabulary', extra: true },
]

const nouns: Omit<VocabItem, 'set'>[] = [
  { id: 'gaikoku', ja: '{外国|がいこく}', en: 'foreign country', pos: 'noun' },
  { id: 'oosutoraria', ja: 'オーストラリア', en: 'Australia', pos: 'noun' },
  { id: 'kawa', ja: '{川|かわ}', en: 'river', pos: 'noun' },
  { id: 'onsen', ja: '{温泉|おんせん}', en: 'hot spring; spa', pos: 'noun' },
  { id: 'tsuri', ja: 'つり', en: 'fishing', pos: 'noun' },
  { id: 'mizuumi', ja: '{湖|みずうみ}', en: 'lake', pos: 'noun' },
  { id: 'yama', ja: '{山|やま}', en: 'mountain', pos: 'noun' },
  { id: 'kyanpu', ja: 'キャンプ', en: 'camping; camp', pos: 'noun' },
  { id: 'doraibu', ja: 'ドライブ', en: '(a) drive', pos: 'noun' },
  { id: 'jinja', ja: '{神社|じんじゃ}', en: 'Shinto shrine', pos: 'noun' },
  { id: 'bijutsukan', ja: '{美術館|びじゅつかん}', en: 'art museum', pos: 'noun' },
  { id: 'shachou', ja: '{社長|しゃちょう}', en: 'company president', pos: 'noun' },
  { id: 'kashu', ja: '{歌手|かしゅ}', en: 'singer', pos: 'noun' },
  { id: 'ruumumeeto', ja: 'ルームメート', en: 'roommate', pos: 'noun' },
  { id: 'hosutofamirii', ja: 'ホストファミリー', en: 'host family', pos: 'noun' },
  { id: 'shourai', ja: '{将来|しょうらい}', en: 'the future', pos: 'noun' },
  { id: 'yume', ja: '{夢|ゆめ}', en: 'dream', pos: 'noun' },
  { id: 'omatsuri', ja: 'お{祭|まつ}り', en: 'festival', pos: 'noun' },
  { id: 'oshougatsu', ja: 'お{正月|しょうがつ}', en: "New Year's", pos: 'noun' },
  { id: 'okashi', ja: 'お{菓子|かし}', en: 'snacks; sweets', pos: 'noun' },
  { id: 'biiru', ja: 'ビール', en: 'beer', pos: 'noun' },
  { id: 'omocha', ja: 'おもちゃ', en: 'toy', pos: 'noun' },
  { id: 'kongakki', ja: '{今学期|こんがっき}', en: 'this semester', pos: 'noun' },
  { id: 'raigakki', ja: '{来学期|らいがっき}', en: 'next semester', pos: 'noun' },
  { id: 'jugyou', ja: '{授業|じゅぎょう}', en: 'class (a lesson)', pos: 'noun' },
  { id: 'kochira', ja: 'こちら', en: 'this person (polite)', pos: 'noun', note: 'Used when introducing someone' },
]

const verbs: Omit<VocabItem, 'set'>[] = [
  { id: 'usowotsuku', ja: 'うそをつく', en: 'to tell a lie', pos: 'u-verb' },
  { id: 'onakagasuku', ja: 'おなかがすく', en: 'to get hungry', pos: 'u-verb' },
  { id: 'kau', ja: '{飼|か}う', en: 'to keep (a pet)', pos: 'u-verb', note: '～を飼う' },
  { id: 'saboru', ja: 'サボる', en: 'to skip (class)', pos: 'u-verb', note: '～をサボる' },
  { id: 'toru', ja: '{取|と}る', en: 'to take (a class); to get (a grade)', pos: 'u-verb', note: '～を取る' },
  { id: 'narau', ja: '{習|なら}う', en: 'to learn (from someone)', pos: 'u-verb', note: '～を習う' },
  { id: 'noboru', ja: '{登|のぼ}る', en: 'to climb', pos: 'u-verb', note: '〔place〕に登る' },
  { id: 'hashiru', ja: '{走|はし}る', en: 'to run', pos: 'u-verb' },
  { id: 'tsukareru', ja: '{疲|つか}れる', en: 'to get tired', pos: 'ru-verb', note: '疲れています = I am tired' },
  { id: 'yameru', ja: 'やめる', en: 'to quit; to stop', pos: 'ru-verb', note: '～をやめる' },
  { id: 'kenka', ja: 'けんかする', en: 'to fight; to quarrel', pos: 'irr-verb', note: '〔person〕とけんかする' },
  { id: 'shoukai', ja: '{紹介|しょうかい}する', en: 'to introduce', pos: 'irr-verb', note: '〔person〕に〔person〕を紹介する' },
  { id: 'daietto', ja: 'ダイエットする', en: 'to go on a diet', pos: 'irr-verb' },
  { id: 'chikoku', ja: '{遅刻|ちこく}する', en: 'to be late', pos: 'irr-verb', note: '～に遅刻する' },
  { id: 'ryuugaku', ja: '{留学|りゅうがく}する', en: 'to study abroad', pos: 'irr-verb', note: '〔place〕に留学する' },
]

const expr: Omit<VocabItem, 'set'>[] = [
  { id: 'shusshin', ja: '{出身|しゅっしん}', en: 'coming from (a place); hometown', pos: 'noun', note: '〔place〕の出身です' },
  { id: 'hisashiburi', ja: '{久|ひさ}しぶり', en: "it's been a long time", pos: 'expression', alt: ['(お){久|ひさ}しぶり(です)'] },
  { id: 'maamaa', ja: 'まあまあ', en: 'so-so; okay', pos: 'adverb' },
  { id: 'motto', ja: 'もっと', en: 'more', pos: 'adverb' },
  { id: 'ato', ja: '{後|あと}', en: 'after (an event)', pos: 'noun', note: '〔event〕の後' },
  { id: 'soshite', ja: 'そして', en: 'and then; and', pos: 'expression' },
  { id: 'dake', ja: '～だけ', en: 'just …; only …', pos: 'suffix' },
  { id: 'ten', ja: '～{点|てん}', en: '… points (score)', pos: 'suffix' },
]

const jobs: Omit<VocabItem, 'set'>[] = [
  { id: 'shokugyou', ja: '{職業|しょくぎょう}', en: 'occupation', pos: 'noun' },
  { id: 'sakka', ja: '{作家|さっか}', en: 'writer; author', pos: 'noun' },
  { id: 'jaanarisuto', ja: 'ジャーナリスト', en: 'journalist', pos: 'noun' },
  { id: 'keisatsukan', ja: '{警察官|けいさつかん}', en: 'police officer', pos: 'noun' },
  { id: 'shouboushi', ja: '{消防士|しょうぼうし}', en: 'firefighter', pos: 'noun' },
  { id: 'kyoushi', ja: '{教師|きょうし}', en: 'schoolteacher', pos: 'noun' },
  { id: 'kenkyuusha', ja: '{研究者|けんきゅうしゃ}', en: 'researcher', pos: 'noun' },
  { id: 'uchuuhikoushi', ja: '{宇宙飛行士|うちゅうひこうし}', en: 'astronaut', pos: 'noun' },
  { id: 'supootsusenshu', ja: 'スポーツ{選手|せんしゅ}', en: 'athlete', pos: 'noun' },
  { id: 'daitouryou', ja: '{大統領|だいとうりょう}', en: 'president (of a country)', pos: 'noun' },
  { id: 'haiyuu', ja: '{俳優|はいゆう}', en: 'actor; actress', pos: 'noun' },
  { id: 'kangoshi', ja: '{看護師|かんごし}', en: 'nurse', pos: 'noun' },
  { id: 'shefu', ja: 'シェフ', en: 'chef', pos: 'noun' },
  { id: 'mangaka', ja: '{漫画家|まんがか}', en: 'manga artist', pos: 'noun' },
]

// Useful Expressions: In Japanese class
const klass: Omit<VocabItem, 'set'>[] = [
  { id: 'dochirademo', ja: 'どちらでもいいです', en: 'Either one is fine.', pos: 'expression' },
  { id: 'onajidesu', ja: '{同|おな}じです', en: "It's the same.", pos: 'expression' },
  { id: 'daitaionaji', ja: 'だいたい{同|おな}じです', en: "It's about the same.", pos: 'expression' },
  { id: 'chotto', ja: 'ちょっと{違|ちが}います', en: "That's a little off.", pos: 'expression' },
  { id: 'tsukaemasen', ja: '{使|つか}えません', en: "You can't use that (here).", pos: 'expression' },
  { id: 'damedesu', ja: 'だめです', en: "That's no good.", pos: 'expression' },
  { id: 'tewoagete', ja: '{手|て}をあげてください', en: 'Please raise your hand.', pos: 'expression' },
  { id: 'yondekite', ja: '{読|よ}んできてください', en: 'Please read it before class.', pos: 'expression' },
  { id: 'shukudaiwodashite', ja: '{宿題|しゅくだい}を{出|だ}してください', en: 'Please hand in your homework.', pos: 'expression' },
  { id: 'peeji', ja: '{10|じゅっ}ページを{開|ひら}いてください', en: 'Please open to page 10.', pos: 'expression' },
  { id: 'tojite', ja: '{教科書|きょうかしょ}を{閉|と}じてください', en: 'Please close your textbook.', pos: 'expression' },
  { id: 'tonari', ja: 'となりの{人|ひと}に{聞|き}いてください', en: 'Ask the person next to you.', pos: 'expression' },
  { id: 'yamete', ja: 'やめてください', en: 'Please stop.', pos: 'expression' },
  { id: 'owarimasu', ja: '{今日|きょう}はこれで{終|お}わります', en: "That's all for today.", pos: 'expression' },
]

// Useful Expressions: Japanese class vocabulary
const classvocab: Omit<VocabItem, 'set'>[] = [
  { id: 'shimekiri', ja: 'しめきり', en: 'deadline', pos: 'noun' },
  { id: 'renshuu', ja: '{練習|れんしゅう}', en: 'practice; an exercise', pos: 'noun' },
  { id: 'imi', ja: '{意味|いみ}', en: 'meaning', pos: 'noun' },
  { id: 'hatsuon', ja: '{発音|はつおん}', en: 'pronunciation', pos: 'noun' },
  { id: 'bunpou', ja: '{文法|ぶんぽう}', en: 'grammar', pos: 'noun' },
  { id: 'shitsumon', ja: '{質問|しつもん}', en: 'question', pos: 'noun' },
  { id: 'kotae', ja: '{答|こた}え', en: 'answer', pos: 'noun' },
  { id: 'rei', ja: '{例|れい}', en: 'example', pos: 'noun' },
  { id: 'kakko', ja: 'かっこ', en: 'parentheses ( )', pos: 'noun' },
  { id: 'maru', ja: 'まる', en: 'circle 〇 (correct)', pos: 'noun' },
  { id: 'batsu', ja: 'ばつ', en: 'cross ✕ (wrong)', pos: 'noun' },
  { id: 'kudaketa', ja: 'くだけた{言|い}い{方|かた}', en: 'casual way of saying it', pos: 'noun' },
  { id: 'katai', ja: 'かたい{言|い}い{方|かた}', en: 'stiff, bookish way of saying it', pos: 'noun' },
  { id: 'teineina', ja: 'ていねいな{言|い}い{方|かた}', en: 'polite way of saying it', pos: 'noun' },
  { id: 'hougen', ja: '{方言|ほうげん}', en: 'dialect', pos: 'noun' },
  { id: 'kyoutsuugo', ja: '{共通語|きょうつうご}', en: 'standard Japanese; common language', pos: 'noun' },
  { id: 'tatoeba', ja: 'たとえば', en: 'for example', pos: 'expression' },
  { id: 'hokani', ja: 'ほかに', en: 'anything else?; besides that', pos: 'expression' },
  { id: 'ban', ja: '～{番|ばん}', en: 'number … (item)', pos: 'suffix' },
  { id: 'gyoume', ja: '～{行目|ぎょうめ}', en: 'line … (of a text)', pos: 'suffix' },
  { id: 'futarizutsu', ja: '{二人|ふたり}ずつ', en: 'two people at a time', pos: 'expression' },
]

export const vocab: VocabItem[] = [
  ...nouns.map((v) => ({ ...v, set: 'nouns' })),
  ...verbs.map((v) => ({ ...v, set: 'verbs' })),
  ...expr.map((v) => ({ ...v, set: 'expr' })),
  ...jobs.map((v) => ({ ...v, set: 'jobs' })),
  ...klass.map((v) => ({ ...v, set: 'class' })),
  ...classvocab.map((v) => ({ ...v, set: 'classvocab' })),
]
