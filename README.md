# Kotodama 言霊

A personal Japanese dōjō for working through Genki I (3rd ed.). It has **Lesson 11 · 休みのあと After the Vacation** and **Lesson 12 · 病気 Feeling Ill**, each with the lesson's vocabulary list (plus its Useful Expressions), its kanji, and its grammar points, taught with original explanations, example sentences and exercises.

It runs on Cloudflare Workers behind Cloudflare Access (Google sign-in), with progress synced through D1.

## What's inside

- **Study:** a reader for each grammar point (explanation, formation table, examples with audio and tap-to-reveal English), a vocabulary list, and kanji cards.
- **Practice:** flashcards in both directions, word quiz, typed answers (romaji turns into kana as you type, via `wanakana`), kanji readings, conjugation drills, grammar cloze, sentence builder, translation, listening (browser ja-JP voice), and a mixed drill.
- **Review queue:** light spaced repetition with stages from 4 hours to 4 months. A miss comes back at the end of the session and is due for review 10 minutes later. If the checker rejects an answer that was actually fine, tap **I was right**.
- **Today:** Home and each lesson page show one recommended next step (crimson): review what's due, skim a new lesson's vocabulary, read the next grammar point when its cards are needed, or continue the Mixed drill until the day's new cards are started. Single-skill drills, flashcards, listening and useful expressions stay on the lesson page as optional extras.
- **Pacing:** new cards arrive in textbook order, a grammar point's cards wait until you've opened it under Study, and practice introduces at most 12 new core cards a day (Settings; **Learn more now** lifts it for a session).
- **Furigana:** *Smart* (the default) hides readings for words whose kanji are all within your WaniKani level (Settings, default 12). Tap any word to see its reading. The level data comes from [kanji-data](https://github.com/davidluzgouveia/kanji-data) and is approximate.
- **Sync:** progress is stored per user in D1, keyed by the email in the verified Cloudflare Access JWT. It merges card by card, so using two devices never loses answers.

## Run locally

```sh
pnpm install
pnpm dev          # http://localhost:5173 (also on the LAN/tailnet: vite listens on all interfaces)
```

`pnpm dev` runs the Worker and a local D1 inside Vite (`@cloudflare/vite-plugin`). There's no Access in front of localhost, so in dev the Worker signs you in as `dev@localhost`. That fallback is compiled out of the production build.

Checks:

```sh
pnpm typecheck
pnpm check:content   # validates every lesson's answers, conjugations and ids
```

## Redeploy

```sh
pnpm run deploy      # vite build + wrangler deploy → kotodama.<your-subdomain>.workers.dev
```

Wrangler must be logged in to your Cloudflare account (`pnpm wrangler whoami`). Point `database_id` in `wrangler.jsonc` at your own D1 database (`pnpm wrangler d1 create kotodama`). The D1 table is created automatically on first use.

Deploying uploads the Access settings from `.secrets.env` (gitignored) as Worker secrets. Create it once:

```sh
ACCESS_TEAM_DOMAIN=myteam.cloudflareaccess.com
ACCESS_AUD=<the Access application's AUD tag>
```

## Add a lesson

Each lesson is one folder in `src/lessons/`. Any folder with an `index.ts` that exports `lesson` is picked up automatically, and the newest lesson (highest `order`) becomes the default.

1. Copy `src/lessons/genki-12/` to `src/lessons/genki-13/`.
2. Edit the files:
   - `vocab.ts`: words, each with a stable `id` (progress is stored under it). Mark Useful Expressions sets `extra: true`: they're reference material, quizzed for meaning only and never core.
   - `kanji.ts`: the lesson's kanji, readings and example words
   - `grammar.ts`: explanations, examples, exercises and conjugation drills
   - `index.ts`: id `genki-13`, `order: 13`, title, and the words used in conjugation drills
3. Follow the question-bank rules below, run `pnpm check:content`, then `pnpm dev` to look it over.

Source for 3rd-edition vocabulary lists: `lessons-3rd/lesson-N/vocab-*` in [Hemostatic/genki-study-resources](https://github.com/Hemostatic/genki-study-resources/tree/master/lessons-3rd). Other online Genki lists (jpdb, kakimashou) are often the 2nd edition.

Markup used in the content:

| Syntax | Meaning |
| --- | --- |
| `{漢字\|かんじ}` | Kanji with its reading (furigana). Typed answers accept either form. |
| `＿＿` | The blank in cloze and choice exercises |
| `(…)` | Optional part of an accepted answer, e.g. `({私\|わたし}は)` |
| `[a/b]` | Either a or b, e.g. `[んです/のです]` |
| `A：…\nB：…` | Dialogue lines |

Exercise kinds: `choice` (list the correct option first; options are shuffled), `cloze`, `reorder` (tiles in the correct order, plus optional `extra` distractors and `alt` orders) and `translate` (English → Japanese, with every accepted answer).

Keep ids stable once you've studied a lesson: renaming an id resets that card's progress. Example sentences need an `id` too.

### Question-bank rules

Every card should test one decision you could get wrong, and the core should be small enough to finish. `pnpm check:content` enforces the parts marked ✓.

**Tiers.** *Core* cards count toward readiness, mastery and the Review queue, and the mixed drill covers all of them (✓). *Optional* cards (listening, Useful Expressions) keep their own schedule but only come up in their own mode. *Practice* cards (flashcards, the English → Japanese quiz, word listening, example flashcards) are never recorded. Only graded answers move a card.

**Vocabulary.** Each core word has three cards: meaning (multiple choice), production (typed) and reading (typed kana, for words with kanji). No dictation. Add `alt` for other accepted spellings (お腹 for おなか).

**Kanji.** A meaning card per kanji, plus reading cards for two example words (three when the third adds a reading; one when the kanji has no other common word, like 勉). A word that's already a vocabulary reading card in the same lesson isn't repeated (✓ no duplicate reading targets).

**Grammar exercises**, per point (✓ counts):

| Kind | Role | How many |
| --- | --- | --- |
| `cloze` | Form: type the part the point changes | 3–4 |
| `choice` | Usage: one card per claim the explanation makes (vs. a near miss: ので vs から, たい vs たがっている). `explain` is required and shown after answering. | 2–4 |
| `translate` | Production: English → Japanese, accepting every natural answer | 3–4 |
| `reorder` | Builders: a longer sentence from tiles | 2 |

Name the target construction in `en` or `hint` when several answers would be natural (`～ので`), never give the answer away in the prompt, and accept the spellings people really use (方 for ほう, なりません, bare なきゃ, すぎです). Add `requires: ['otherPoint']` when an exercise also leans on another point: it waits until both are opened (✓ ids exist).

**Conjugation drills.** `drill: [{ forms, types, patterns? }]`. Each entry makes one card per conjugation pattern (る-verb, する, 来る, う-verb by ending where the form needs it, い-adjective, いい, な-adjective, noun…), and each time it comes up it shows a word drawn at random from `conjWords` (this lesson's words twice as often as review words). Forms in one entry share a card (すぎる/すぎました). Leave out any type where the answer is just the word plus the label (✓): 行く → 行くんです teaches nothing, 静か → 静かなんです does. Give every pattern several words (✓ warns otherwise), and use `skip` on a word to avoid odd sentences.

**Budget.** At most 420 core cards per lesson, with conjugation at most 25% of them (✓). Lessons 11 and 12 sit around 290.

When you retire or merge cards, map the old keys in `src/lib/migrate.ts` so progress carries over. Migrated cards stay on each device and are recomputed after every sync; once you answer one, it syncs like any other card.

**Copyright:** only the vocabulary list and the grammar point names come from Genki. Write every explanation, example and exercise yourself.

## Cloudflare Access

The whole hostname is protected by a Cloudflare Access application that uses Google as the login method and allows a single email. The Worker verifies the `Cf-Access-Jwt-Assertion` JWT against the team domain and the app's AUD tag, which are Worker secrets (see Redeploy). Without a valid token the API returns 401 and the app keeps progress on the device only. Preview URLs are disabled so nothing bypasses Access.

A second Access application with a **Bypass** policy covers only `<hostname>/pwa` (the web app manifest and icons). Browsers fetch those without your sign-in cookie, so they must be public for the app to be installable as a PWA. Keep anything private out of `public/pwa/`.

## Install on your phone

Open the site, sign in, then use the browser menu: Firefox › **Add app to Home screen** (or Chrome › **Install app**). It opens full-screen like a native app. `public/sw.js` is a minimal service worker that only makes the app installable; it caches nothing.

