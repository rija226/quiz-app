# CLAUDE.md - Pub Quiz Trainer

## Goal

Every Wednesday our team (4 to 5 people) goes to a general-knowledge pub quiz and we photograph the questions. We keep losing. This project turns those photos into a private, interactive training web app (desktop and mobile) with accounts, several game modes, spaced repetition, a weekly team challenge, a leaderboard, badges and team role recommendations. The agent also generates new questions on the same topics.

Pub quizzes rarely repeat the exact same question, so memorizing the photos is not enough. The app must (1) make each of us remember what we got wrong, (2) widen our knowledge around the topics the quiz likes, and (3) help us split categories inside the team.

**Every fact in this app must be verified online. This is the most important rule in the project.**

## Working style

- Before writing code, do reconnaissance and present a short plan. Wait for approval.
- Work one phase at a time. At the end of each phase, STOP and report.
- When the user has to do something manually (Supabase dashboard, Vercel), give one step at a time and wait for confirmation before the next one.
- Libraries and APIs change. Before setting up Next.js, Supabase auth, styled-components or Motion, check the current official docs with WebFetch and use the latest stable versions.
- The user is on Windows and has never used Docker. Do not require Docker. If a Supabase CLI command needs Docker, give the SQL to paste into the Supabase SQL editor instead.
- Explicit prohibitions (see bottom) are as important as the positive rules.

## Language

- Questions, answers, explanations and clues stay in the original language of the photos. Never translate them.
- UI text: standard Croatian (točno, tjedan, tko, što), not Serbian or Bosnian forms.
- Code, comments, commit messages and docs: English.

## Tech stack (mandatory)

- Next.js (App Router) + TypeScript (strict)
- Styled Components for all styling, set up with the App Router registry as the Next.js docs describe
- Motion (formerly Framer Motion) for animations
- Supabase: Auth, Postgres with Row Level Security, Storage (avatars only)
- `@supabase/ssr` for cookie-based auth in Next.js
- Scoring and answer checking in Server Actions or Route Handlers, never in the browser
- Web app manifest so the app can be added to a phone home screen. Online connection is required.
- Hosting: Vercel
- Helper functions always live in separate `ComponentName.helpers.ts` files, never above a component in the same file
- If the frontend-design skill or plugin is available, use it for the visual design

## Folder structure

```
raw/photos/YYYY-MM-DD/   # input photos, one subfolder per quiz night (git-ignored, never deployed)
data/
  questions.json         # source of truth for all questions (extracted + generated)
  manifest.json          # list of processed photo paths
  review.md              # items that need the user's check
scripts/
  validate-questions.ts  # schema and rule checks for questions.json
  sync-questions.ts      # upserts verified questions into Supabase
  create-challenge.ts    # creates the weekly challenge
supabase/migrations/     # SQL migrations
src/ or app/             # Next.js app
```

If photos are HEIC, convert them to JPG with a script first (keep originals).

## Question data model (data/questions.json)

The file is `{ "groups": Group[], "questions": Question[] }`. The photos are TV slides from "UKP Opći kviz"; the model mirrors its round formats so the app can play them like the real quiz.

```ts
type Group = {                   // a block of questions answered together
  id: string;                    // "g-2026-11-25-asocijacija"
  type: "asocijacija" | "poveznica" | "blitzkrieg" | "pikado";
  quiz?: string; round?: string; title: string;
  hint?: string;                 // e.g. blitzkrieg: "Svi odgovori počinju slovom S."
  points?: number;               // points for the solution (asocijacija: 2)
  solution?: string;             // asocijacija final answer / poveznica link
  acceptedSolutions?: string[];
  explanation?: string;
  sources?: { url: string; title: string }[];  // required when solution is set
};

type Question = {
  id: string;                    // "p-2026-11-26-r2-07" (photo) or "g-000123" (generated)
  origin: "photo" | "generated";
  photo?: string;                // relative path to the source photo
  seenOn: string[];              // quiz dates (YYYY-MM-DD) when this question appeared
  quiz?: string;                 // "UKP Opći kviz 2026 – Vol. 22"
  round?: string;                // round and format as on the slide, e.g. "1. krug – Četverac na pariće"
  format: "single" | "abc" | "list" | "anagram";  // abc: pick from options; list: name all listItems; anagram: app scrambles the answer
  points?: number;               // points in the real quiz (0.5 to 3)
  groupId?: string;              // Group this question belongs to
  options?: string[];            // abc only: the quiz's own options in slide order (includes the answer)
  listItems?: string[];          // list only: every item that must be named
  category: string;              // normalized category, in Croatian
  tags: string[];
  question: string;
  answer: string;                // canonical answer
  acceptedAnswers: string[];     // all valid variants (see Answer variants)
  answerType: "text" | "person" | "place" | "number" | "year";
  numericValue?: number;         // required for "number" and "year"
  shortPrompt?: string;          // max ~6 words, e.g. "Pad Berlinskog zida" (matching and timeline modes)
  distractors: string[];         // exactly 3 plausible but definitely wrong options, same type as the answer
  explanation: string;           // 1-2 sentence fun fact shown after answering
  clues?: string[];              // 3 clues, hardest first
  difficulty: 1 | 2 | 3;
  teamAnswer?: string;           // what our team wrote, if visible on the photo
  teamGotWrong?: boolean;        // true if our team's answer was wrong
  derivedFrom?: string;          // generated only: id of the photo question that inspired it
  verification: {
    status: "verified" | "conflict" | "needs_review";
    sources: { url: string; title: string }[];
    checkedAt: string;           // YYYY-MM-DD
    note?: string;
  };
};
```

`explanation` is the slide's "Jeste li znali?" text shortened to 1–2 sentences that a fetched source confirms. Slides that need audio (Glazbeni set "Prepoznaj izvođača i pjesmu", Double trouble part B) or a map/image to answer (Tema dana) are skipped and logged in `review.md`. "Odgovori N. kruga" summary slides are used only for cross-checking.

Categories: the UKP round names are formats, not topics, so always use the fixed list. Fixed list: Geografija, Povijest, Sport, Film i TV, Glazba, Znanost, Književnost, Umjetnost, Hrana i piće, Opće znanje (enforced by `scripts/validate-questions.ts`).

## Verification rules

These apply to answers from photos AND to every generated question.

1. Use WebSearch to find sources, then WebFetch the actual page and confirm the fact is stated there. Never rely on search snippets or on your own memory alone.
2. Sources needed:
   - Photo question with the official answer on the photo: at least 1 reliable source confirming it
   - Photo question without an answer on the photo: at least 2 independent sources
   - Generated question: at least 2 independent sources
3. Wikipedia counts as one source (all language versions together count as one). Independent second sources: Britannica, Hrvatska enciklopedija (enciklopedija.hr), official websites, scientific or government bodies, reputable news outlets.
4. Distractors must also be checked: each must be clearly wrong and must not be an acceptable answer.
5. Every accepted answer variant must refer to the same correct thing (not a different person, place or entity).
6. Avoid facts that change over time (current office holders, records, populations, "the newest", "the biggest so far") unless the question is anchored to a date, e.g. "Tko je bio X 2020.?".
7. Avoid ambiguous questions that have more than one defensible answer.
8. If sources disagree: status "conflict", explain the difference in `note`, add an entry to `review.md`.
9. If an official answer on a photo looks wrong (quizmaster error or unreadable handwriting): keep the original text, set status "conflict" or "needs_review", add an entry to `review.md` with the photo path. Never silently change it.
10. Never invent a source. Every URL in `sources` must have been fetched in the current session.
11. Only questions with status "verified" are synced to Supabase. Nothing unverified ever reaches the app.

## Answer variants and answer checking

There is NO "count it anyway" or self-override button anywhere in the app. Fairness comes from good accepted answers, so the agent must fill `acceptedAnswers` generously but correctly:

- Persons: full name and surname alone (also common short forms, e.g. "Da Vinci" and "Leonardo")
- Croatian and original spellings (Šekspir and Shakespeare, Peking and Beijing, München and Munchen)
- With and without articles (The Beatles and Beatles)
- Numbers as digits and as words, Roman numerals where common (Luj XIV. and Luj 14)
- Common abbreviations (SAD, USA, Sjedinjene Američke Države)

Server-side checking of a typed answer:

1. Normalize input and every accepted answer: lowercase, trim, remove punctuation and extra spaces, strip diacritics (č and ć to c, š to s, ž to z, đ to dj and d both accepted).
2. Correct if it matches the answer or any accepted answer.
3. Typo tolerance: Levenshtein distance up to 1 for answers of 8 characters or less, up to 2 for longer ones. Not applied to answers shorter than 4 characters, numbers or years.
4. A typo match is rejected if the input is equally close or closer to one of the distractors.
5. For `person`: a match on the surname alone is correct.
6. For `number` and `year`: exact match.

## Supabase design

Tables (the agent may refine, but keep the intent):

- `profiles`: id (= auth user id), nickname (unique), avatar_url, is_member (default false), focus_categories text[], created_at
- `questions`: mirror of verified questions from questions.json, plus `archived` boolean
- `user_progress`: user_id, question_id, box (1-5), due_at, correct_streak, times_seen, times_correct, in_mistakes, last_answered_at
- `attempts`: user_id, question_id, mode, given_answer, is_correct, response_ms, points, week_start, challenge_id (nullable), created_at
- `weekly_challenges`: id, week_start (unique), question_ids text[], created_at
- `challenge_runs`: user_id, challenge_id, started_at, finished_at, score; unique (user_id, challenge_id)
- `user_badges`: user_id, badge_code, earned_at
- Views or RPCs: weekly leaderboard, all-time leaderboard, per-user per-category stats (aggregates only)

Security:

- RLS on every table. A user who has not entered the invite code (`is_member = false`) can only see their own profile and the invite screen.
- The `questions` table is not readable by the browser. Server code reads it and strips `answer`, `acceptedAnswers` and the identity of the correct option before sending a question. The answer is revealed only in the response to a submitted answer.
- `attempts`, `user_progress`, `challenge_runs` and `user_badges` are written only by server code. Clients get no insert or update rights on them.
- Teammates see each other's points, leaderboard positions, badges and category strength. They never see each other's individual answers.
- `SUPABASE_SERVICE_ROLE_KEY`, `INVITE_CODE` and `QUESTION_TOKEN_SECRET` live only in server env vars. Never prefix them with `NEXT_PUBLIC_`, never commit them.

## Accounts

- Sign-in: email + password only (Supabase Auth, "Confirm email" off). No Google or other social login (user decision, 2026-11-27).
- After the first sign-in the user must enter the team invite code (env `INVITE_CODE`, checked on the server). Without it nothing else is accessible.
- Profile: nickname (required on first sign-in), avatar (letter on the chosen color by default, or upload: images only, max 2 MB, resized to 256 px, stored in the `avatars` bucket), earned badges.

## Weeks, scoring and leaderboard

- The quiz is every Wednesday at 19:00 (stored in `QUIZ` in `src/lib/game-rules.ts`, together with all other game numbers). Time zone: Europe/Zagreb (handle daylight saving time correctly).
- A week runs from Wednesday 1 hour before the quiz until the next Wednesday 1 hour before the quiz. The weekly leaderboard and the weekly challenge close at that moment.
- Two leaderboards: weekly (current week) and all-time (sum of all weeks).
- Ranked: the weekly challenge and all scored modes. Not ranked: Kartice (flashcards).
- Points for a correct answer: base = 100 x difficulty (100, 200, 300), plus a speed bonus of up to 50% of base that decreases linearly to 0 at 30 seconds (45 seconds for typed answers). Wrong answer = 0. There is no time limit.
- Mode multipliers: Upiši odgovor x1.5, Ponuđeni odgovori x1, Točno ili netočno x0.5. Later modes get multipliers in the same spirit (harder mode, higher multiplier).
- Response time is measured on the server: when a ranked question is served, the server issues a signed token (HMAC with `QUESTION_TOKEN_SECRET`) containing user id, question id and served timestamp. The bonus is calculated from that token, never from client time.
- Outside the weekly challenge, a question gives points to a user at most once per week. Practising it again still updates spaced repetition, but gives 0 points.
- Ties: fewer total answering time wins.

## Weekly challenge (Tjedni izazov)

- 20 questions, the same set for every team member, one attempt per person, played whenever each person has time (asynchronous).
- Composition: about 6 from the latest quiz night (questions with `teamGotWrong` first), about 8 newly generated this week, about 6 from the older pool weighted toward the team's weakest categories. Category mix should resemble the real quiz.
- Created by `scripts/create-challenge.ts` as part of the weekly workflow. Fallback: if a user opens the challenge and none exists for the current week, the server creates one from the pool with the same rules.
- Questions in the current challenge do not appear in practice modes for a user until that user has finished the challenge.
- After finishing, the user sees their own answers with explanations and sources, and everyone's scores. Not other people's answers.

## Team roles (Pokrivenost tima)

- Per user per category stats: accuracy and number of answers. A category counts for a user only after 10 or more answers.
- A category is covered if at least one member has 70% or higher accuracy in it.
- Recommendation, recalculated every week when the challenge closes: each member gets 2 to 3 focus categories. Assign uncovered categories first, ordered by how often the category appears in the real quiz, to the member with the best accuracy in it who has fewer than 3 focus categories. Every member gets at least 2.
- Screens: "Tvoja područja" on the home screen (with a "Vježbaj svoja područja" shortcut) and a team heatmap of members x categories.

## Badges (Značke)

- Prvi koraci: 10 correct answers
- Stotka: 100 correct answers
- Niz od 7: practised 7 days in a row
- Savršen izazov: 20/20 in a weekly challenge
- Pobjednik tjedna: number 1 on a weekly leaderboard
- Specijalist: 50 correct answers in one category
- Lovac na greške: 25 questions cleared from Moje greške
- Brzi prsti: 10 correct in a row, each in under 5 seconds

Badges are awarded on the server and shown with a short celebration animation.

## Game modes

**MVP**
1. Ponuđeni odgovori: question + 4 shuffled options (answer + 3 distractors)
2. Upiši odgovor: free text, checked as described above
3. Kartice: flashcard, flip, self-grade "Znao sam" / "Nisam znao" (not ranked)
4. Moje greške: only questions this user answered wrong (with `teamGotWrong` questions added for everyone); a question leaves the list after 2 correct answers in a row

**Later**
5. Točno ili netočno: question + one proposed answer (correct or a distractor)
6. Brza runda: as many as possible in 60 seconds, combo multiplier (time and combo kept on the server; tiers in `BRZA` in `game-rules.ts`)
7. Poveži parove: 4 shortPrompts and 4 answers from the same category (x0.75; each pair is scored and recorded as its own question)
8. Poredaj po godini: 4 to 5 `year` items with shortPrompt, drag into order (boards of 5, x1; an item is correct when it sits in its right place)
9. Procjena broja: slider for `number`/`year`, points by closeness (linear to 0 at ±25 years / ±25 %; `PROCJENA` in `game-rules.ts`)
10. Tragovi: clues revealed one by one, fewer clues used means more points (x2 / x1.5 / x1, x0.5 with the question; reveals counted on the server in `clue_reveals`; every clue verified like a fact)
11. Simulacija kviza: rounds and categories like a real quiz night, score at the end

**Spaced repetition (Leitner, per user, stored in Supabase)**
- Intervals: box 1 = same day, box 2 = 1 day, box 3 = 3 days, box 4 = 7 days, box 5 = 14 days
- Correct: move up one box. Wrong: back to box 1.
- "Nastavi učenje" serves due questions first, then new ones. `teamGotWrong` questions start in box 1 for everyone.

## Design: "Opće neznanje"

- The full design lives in `docs/design/`. Before any UI change read `docs/design/README.md` and the matching file (components: `04-komponente.md`, screens: `05-ekrani.md`; UI texts there are literal).
- All tokens are in `src/styles/theme.ts`. No hard-coded colors, spacing, shadows or durations in components; use `props.theme` or `src/styles/mixins.ts`.
- Shared styled primitives: `src/components/ui.ts`. Auth/profile helpers: `src/lib/profile.ts`. Supabase clients: `src/lib/supabase/server.ts` (user client and service-role admin client). Session refresh and sign-in redirect: `src/proxy.ts`.
- Correct/wrong is never shown by color alone. Touch targets at least 44 × 44 px. Every animation has a reduced-motion version.

## Look and feel: TV quiz show

- Dark navy background, gold and electric blue accents, soft spotlight gradients
- Dramatic answer reveal: the chosen option glows amber only while the server checks it (no artificial delay), then turns green or red and the correct answer lights up
- Subtle elapsed-time indicator for the speed bonus (no countdown, there is no time limit)
- Combo counter, confetti on a perfect round, badge celebrations
- Optional sound effects and `navigator.vibrate` on mobile, both switchable in settings
- Keyboard shortcuts on desktop: 1-4 for options, Enter to confirm, Space to flip a card
- Mobile-first, large touch targets, works equally well on desktop
- Original design: no logos, names, music or graphics of any real TV show
- After every answer show the explanation and the source links

## Phase 1: Extract questions from photos

Needs no app and no Supabase.

1. List all photos in `raw/photos/` that are not in `manifest.json`.
2. Read each photo with the Read tool (it can view images). Work in batches of about 10.
3. Photos differ. For each photo, detect what it shows: questions only, questions with official answers, questions with our team's answers and the official answers, or something else (scoreboard, blurry, unrelated). Skip and log anything that is not questions.
4. Transcribe each question, the official answer and our team's answer exactly as written. Set `teamGotWrong` when our answer was wrong. If text is unreadable, set "needs_review" and log it in `review.md`.
5. If there is no official answer, find it online following the 2-source rule.
6. Fill all fields: category, tags, answerType, acceptedAnswers, distractors, explanation, clues, difficulty, shortPrompt when it makes sense.
7. Verify each answer, accepted answer and distractor.
8. Deduplicate: if a question already exists from an earlier quiz night, add the date to `seenOn` instead of creating a new item.
9. Write `scripts/validate-questions.ts` and run it. It checks: schema, unique ids, exactly 3 distractors, no distractor equals the answer or an accepted answer after normalization, numericValue present for number/year, source counts per the verification rules.
10. Update `manifest.json`.
11. STOP and report: questions per category, verified / conflict / needs_review counts, how many `teamGotWrong`, what is in `review.md`.

## Phase 2: Foundation

1. Guide the user, one step at a time, through: creating the Supabase project, enabling the email provider in Supabase, filling `.env.local`.
2. Ask the user for the quiz start time.
3. Next.js app skeleton with styled-components registry, Motion, Croatian UI, TV show theme tokens.
4. Migrations: all tables, RLS policies, views, avatars bucket.
5. Auth: email sign-in and registration, nickname onboarding, invite code gate, profile page with avatar upload.
6. `scripts/sync-questions.ts`: upserts verified questions. Never deletes a question that has attempts; sets `archived` instead.
7. STOP and report, including how the user can test sign-in.

## Phase 3: Game MVP and leaderboard

1. Home screen: due count, streak, "Nastavi učenje", Tvoja područja placeholder.
2. Modes 1 to 4, spaced repetition, server-side answer checking and scoring with signed tokens.
3. Weekly and all-time leaderboard.
4. Settings: sound, vibration.
5. STOP and report.

## Phase 4: Weekly challenge, badges, team roles

1. `scripts/create-challenge.ts` and the challenge flow with server fallback.
2. Badges.
3. Category stats, team heatmap, focus category recommendations.
4. STOP and report.

## Phase 5: Generate new verified questions

1. Analyze topics and categories in the photo questions and how often each appears.
2. Generate related questions: same topic, neighboring facts, questions a quizmaster would plausibly ask next. Prioritize topics of `teamGotWrong` questions.
3. Weight categories by how often they appear in the real quiz.
4. Each generated question: `origin: "generated"`, `derivedFrom`, full verification with 2 independent sources.
5. No duplicates or near-duplicates of existing questions.
6. Target: 30 questions that pass verification, in batches of 10. Discard any question that cannot be verified; never lower the bar to reach the target.
7. Validate, sync, STOP and report: generated, discarded and why, distribution by category.

This phase may be run before Phases 2 to 4 if the user asks.

## Phase 6: More game modes

Modes 5 to 11, one or two at a time, with a STOP after each batch.

## Weekly workflow

After each quiz the user drops new photos into `raw/photos/YYYY-MM-DD/` and says "Obradi nove slike". Then:

1. Phase 1 for new photos only (never re-process photos listed in `manifest.json`)
2. Generate 30 new related questions (Phase 5 rules)
3. Validate and sync to Supabase (`npm run validate`, `npm run sync`)
4. Create the weekly challenge for the new week (`npm run challenge`; this also crowns last week's winner and recomputes focus categories). Run it after the sync so the new questions are in it.
5. STOP and report

## Prohibitions

- NEVER sync a question to Supabase unless its status is "verified"
- NEVER invent, guess or reconstruct a source URL
- NEVER verify from memory without fetching a page
- NEVER silently change an official answer from a photo
- NEVER translate the original questions
- NEVER add a self-override, "count it anyway" or similar button
- NEVER check answers or calculate points in the browser
- NEVER send the correct answer to the browser before the user has answered
- NEVER show a teammate's individual answers to other users
- NEVER expose the service role key, invite code or token secret to the client or commit them
- NEVER use Tailwind or CSS modules
- NEVER require Docker
- NEVER add push or email notifications, an admin panel or in-app question editing
- NEVER include `raw/` photos in the deployed app
- NEVER start the next phase without the user's approval
