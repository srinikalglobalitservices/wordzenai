# WordZenAI — AI English Learning Platform (Classes 1–5)

**WordZenAI** is a full-stack Next.js English learning platform designed for **Class 1 to Class 5** students (ages 6–11). It features a **1-Year (12-Month / 52-Week)** structured mastery path with **792 non-repetitive lessons**, 9 interactive English skill players, an auto-speaking 3D learning companion (**Zeni**), voice recognition & reading/story AI evaluation, **Section A & Section B** classroom scoping, and dedicated portals for **Students, Parents, Teachers, and Admins**.

---

## Table of Contents

1. [Platform Highlights](#platform-highlights)
2. [Curriculum & 9 Learning Domains](#curriculum--9-learning-domains)
3. [Role-Based Portals](#role-based-portals)
4. [Tech Stack](#tech-stack)
5. [Project Folder Structure](#project-folder-structure)
6. [Database Schema & Portability](#database-schema--portability)
7. [Environment Variables](#environment-variables)
8. [Installation, Running & Deployment](#installation-running--deployment)
9. [All NPM Scripts](#all-npm-scripts)
10. [API Endpoints Reference](#api-endpoints-reference)
11. [Seeded Demo Accounts (Emails, Class Codes & PINs)](#seeded-demo-accounts-emails-class-codes--pins)
12. [Technical Notes & Troubleshooting](#technical-notes--troubleshooting)

---

## Platform Highlights

- **792 Unique Lessons Across 5 Classes & 52 Weeks:** Non-repetitive, class-tiered lessons across 12 academic months (`158` lessons each in Classes 1–3, `159` lessons each in Classes 4–5).
- **Database-Agnostic Curriculum Export:** Complete curriculum JSON packages stored in [`curriculum/`](./curriculum) (`wordzenai-master-curriculum.json` + `class-1.json` to `class-5.json`) ready to import into Prisma, PostgreSQL, MySQL, MongoDB, Supabase, or custom backends ([curriculum/README.md](./curriculum/README.md)).
- **Sequential Mastery & Fair Replay Scoring:** Tasks inside each week/level unlock strictly in order (`Task 1 -> Task 2 -> Task 3...`), and subsequent weekly levels unlock only once every task in the current level is completed. Replaying completed tasks keeps best accuracy cleanly without double-counting Gold Stars or Total Points.
- **Interactive 3D Partner (Zeni AI) & Voice Engine:** Interactive 3D mascot ([`Buddy3D.tsx`](./src/components/student/Buddy3D.tsx)) powered by browser `SpeechSynthesis` and `SpeechRecognition` ([`browserSpeech.ts`](./src/lib/speech/browserSpeech.ts)), featuring a monotonic `speechGeneration` + timer cancellation guard so old question audio never bleeds into the next question.
- **Built-In AI Evaluation + Optional LLM Support:** Pronunciation/WPM alignment, guided dialogue practice, and story scoring run cleanly offline using [`src/lib/ai/tutor.ts`](./src/lib/ai/tutor.ts) and optionally upgrade when `GEMINI_API_KEY` or `OPENAI_API_KEY` is provided.
- **Multi-Section Classrooms (`Section A` & `Section B`):** Every class tier supports sections `A` and `B` across Student Leaderboards, Teacher filtering, homework assignments, announcements, and parent messaging.

---

## Curriculum & 9 Learning Domains

### Lesson Distribution (52 Weeks · 12 Months = 792 Lessons)

| Class | Tier Badge | Age Range | Weeks | Total Lessons | Primary Focus |
| --- | --- | --- | --- | --- | --- |
| **Class 1** | Phonics Explorer | Ages 6–7 | 52 | **158** | CVC spellings, blends, short/long vowels, picture words, nouns/articles, 2–3 turn greetings |
| **Class 2** | Sentence Builder | Ages 7–8 | 52 | **158** | Silent-E, vowel teams, prepositions, pronouns, 4-sentence story frames, daily routine speaking |
| **Class 3** | Fluency Voyager | Ages 8–9 | 52 | **158** | Compound/root words, `-ing`/`-ed` rules, expressive dialogue reading, role-play chats |
| **Class 4** | Expression Crafter | Ages 9–10 | 52 | **159** | Homophones, prefixes, typed cloze grammar, 2-paragraph stories, 5-turn collaborative chats |
| **Class 5** | Confident Speaker | Ages 10–11 | 52 | **159** | Silent letters, academic vocabulary, clauses/modals/idioms, debates, 200-word stories |

### 9 Interactive Lesson Players (`src/components/players/`)

| `topicType` | Player Component | What Students Do |
| --- | --- | --- |
| `SPELLING` | `SpellingPlayer.tsx` | Listen to target word (normal/slow phonics/example sentence), type or tap scrambled letter tiles, review instant phonics hints; auto-speaks new words on advance |
| `REPEAT_SPEAK` | `RepeatSpeakPlayer.tsx` | Listen to Zeni pronounce target words/sentences (`normal` / `slow`), repeat via mic (or text fallback), receive word-by-word pronunciation match |
| `READING` | `ReadingPlayer.tsx` | Tap any word to hear pronunciation, follow word-highlighted slow/normal reading coach, read aloud via mic for WPM & accuracy scoring |
| `CONVERSATION` | `ConversationPlayer.tsx` | Guided real-life roleplay dialogue turns with starter hint chips, voice/text reply, gentle grammar/confidence tips |
| `FILL_BLANKS` | `FillBlanksPlayer.tsx` | Interactive sentence-completion challenges (tap word bank or typed cloze) with instant grammar rules and hints |
| `STORY_WRITING` | `StoryWritingPlayer.tsx` | Creative story studio with themed prompt, tappable spoken Word Bank, sentence starters, target word counter, rubric tips, and AI Story Coach evaluation |
| `VOCABULARY` | `VocabularyPlayer.tsx` | Spoken word discovery cards (part of speech, pronunciation guide, meaning, rhyming/synonym note) followed by a meaning match quiz |
| `GRAMMAR` | `GrammarPlayer.tsx` | Concise spoken grammar rule cards with examples + multiple-choice challenges with explanations |
| `COMPREHENSION` | `ComprehensionPlayer.tsx` | Audio-assisted short passages paired with comprehension checks and answer explanations |

---

## Role-Based Portals

1. **Public Home (`/`) & Authentication (`/login`)**
   - Public overview of Classes 1–5, 52-week roadmap, syllabus matrix, live stats, and auto-speaking 3D Zeni showcase.
   - Sign in with **Email + Password** (`/api/auth/login`), **Student Class Code + PIN** (`/api/auth/pin-login`), or one-click demo buttons.
2. **Student Portal (`/student` & `/student/lesson/[id]`)**
   - Full-width responsive layout with a flush sticky sidebar (collapsible to a `64px` icon rail) and mobile drawer.
   - **Current Level Card** & **1-Year (12-Month / 52-Week) Level Path** with Month (`M1`–`M12`) filters and sequential task locking.
   - **Kid-Friendly Progress Labels:** `Days in a Row`, `Gold Stars`, and `Total Points`.
   - **Class & Section Leaderboard:** Class average, section average, rank, and cross-section (`A` & `B`) student standings.
   - **Live Alerts, Announcements & Teacher Messages:** Read/unread notification tracking in `localStorage`, live top alert banner, notification dropdown, and Zeni text-to-speech playback.
   - **Curriculum Library (`All 9 Topics`), `Tricky Words` Practice Bank, and `Storybook & Badges`.**
3. **Teacher Studio (`/teacher`)**
   - High-contrast monochrome educator workspace strictly scoped by **Class (`All`, `C1`–`C5`)** and **Section (`All`, `Sec A`, `Sec B`)**.
   - Views: **Class Performance** (class cards + 9-skill breakdown), **Top Performers** leaderboard, **Student Roster** (with Class Code, PIN, Parent details, Avg Score), **AI Review Queue** (lesson attempts & story feedback), **Homework & Tasks**, **Create Lesson**, **Message Parents**, and **Announcements** (`All Students`, `One Class + Section`, or `One Student`).
4. **Parent Portal (`/parent`)**
   - Linked-child switcher, daily learning goal minutes & mic controls (`/api/parent/goals`), 9-skill mastery breakdown, recent activity & AI feedback, tricky words, published stories, and teacher messages.
5. **Admin Console (`/admin`)**
   - Platform KPIs (`Students`, `Teachers`, `Parents`, `Lessons`, `Attempts`), user activation & student/parent/teacher account management (`/api/admin/users`), lesson browser & publish toggles (`/api/lessons`), and AI safety settings (`/api/admin/settings`).

---

## Tech Stack

- **Framework:** Next.js `16.4.6` (App Router, React `19.3.0`)
- **Language & Styling:** TypeScript `^5`, Tailwind CSS `^4.3.3` (`@tailwindcss/postcss`), `lucide-react` icons
- **ORM & Database:** Prisma `^6.6.0` (SQLite for zero-config local dev / PostgreSQL for multi-user production)
- **Authentication:** `jose` JWT HTTP-only cookie (`wordzen_session`, 7-day expiry) + `bcryptjs` password hashing
- **Speech & Audio:** Browser Web Speech API (`window.speechSynthesis` & `SpeechRecognition` / `webkitSpeechRecognition`)

---

## Project Folder Structure

```text
WordZenAI/
├── curriculum/
│   ├── README.md                          # Guide for integrating JSON curriculum into any DB
│   ├── wordzenai-master-curriculum.json   # Complete Classes 1–5 master export (792 lessons)
│   └── class-1.json ... class-5.json      # Per-class Month -> Week -> Task JSON files
├── prisma/
│   ├── schema.prisma                      # 16-model Prisma schema (SQLite / PostgreSQL compatible)
│   ├── seed.ts                            # Seeds academic year, users, sections, 792 lessons, sample data
│   ├── curriculum-data.ts                 # Class lesson assembly & curriculum helpers
│   ├── curriculum-yearly.ts               # 52-week curriculum structure & expansion logic
│   └── banks/
│       ├── types.ts
│       └── class1-weeks.ts ... class5-weeks.ts
├── public/
│   ├── wordzenai-logo.jpeg                # WordZenAI brand mark & wordmark logo
│   └── wordzenai-mark.png                 # Navbar brand icon
├── scripts/
│   ├── export-curriculum.ts               # Generates curriculum/*.json from TS curriculum banks
│   └── switch-db.mjs                      # Switches prisma/schema.prisma between sqlite & postgresql
├── src/
│   ├── app/
│   │   ├── page.tsx                       # Landing homepage (/)
│   │   ├── login/page.tsx                 # Email/Password + Kid Class PIN login (/login)
│   │   ├── student/page.tsx               # Student Portal server entry (/student)
│   │   ├── student/lesson/[id]/page.tsx   # Interactive lesson wrapper with sequential unlock gate
│   │   ├── teacher/page.tsx               # Teacher Studio server entry (/teacher)
│   │   ├── parent/page.tsx                # Parent Portal server entry (/parent)
│   │   ├── admin/page.tsx                 # Admin Console server entry (/admin)
│   │   └── api/                           # Route handlers (auth, lessons, ai, teacher, parent, admin)
│   ├── components/
│   │   ├── PortalNav.tsx                  # Shared portal header with monogram avatar & navigation
│   │   ├── WordZenLogo.tsx                # Brand logo component
│   │   ├── home/Hero3DStage.tsx           # Auto-speaking 3D hero companion on /
│   │   ├── student/                       # Buddy3D.tsx & StudentDashboardClient.tsx
│   │   ├── players/                       # LessonPlayerShell.tsx + 9 activity players
│   │   ├── teacher/TeacherDashboardClient.tsx
│   │   ├── parent/ParentDashboardClient.tsx
│   │   └── admin/AdminDashboardClient.tsx
│   └── lib/
│       ├── auth.ts                        # JWT cookie helpers, bcrypt verification, requireRole()
│       ├── constants.ts                   # TopicType metadata, CLASS_LEVELS, formatDisplayDate()
│       ├── lesson-types.ts                # TypeScript schemas for all 9 lesson JSON payloads
│       ├── levels.ts                      # Month/Week/Level builder & task unlock logic
│       ├── prisma.ts                      # Singleton PrismaClient
│       ├── progression.ts                 # Student sequential unlock & active task resolver
│       ├── ai/tutor.ts                    # Local + LLM reading/conversation/story evaluators
│       └── speech/browserSpeech.ts        # Safe generation-guarded TTS & STT wrappers
├── .env.example                           # Template environment variables
├── .gitignore                             # Excludes .env*, /prisma/*.db*, node_modules, .next
├── DEPLOYMENT.md                          # Production PostgreSQL deployment guide
├── next.config.ts
└── package.json
```

---

## Database Schema & Portability

[`prisma/schema.prisma`](./prisma/schema.prisma) defines **16 models** supporting both **SQLite** and **PostgreSQL**:

- **Accounts & Scopes:** `User`, `AcademicYear`, `StudentProfile` (`classLevel`, `section`, `classCode`, `pinCode`, `xp`, `stars`, `streakDays`, `dailyGoalMinutes`, `micEnabled`), `ParentChildLink`, `TeacherClassAssignment`
- **Curriculum & Delivery:** `CurriculumUnit` (`academicYearId`, `classLevel`, `weekNumber`, `quarter`, `title`, `theme`), `Lesson` (`unitId`, `classLevel`, `topicType`, `title`, `contentJson`, `xpReward`, `orderIndex`, `isPublished`, `isCustom`)
- **Progress & Assessment:** `LessonAttempt`, `StorySubmission`, `TrickyWord`, `Badge`, `StudentBadge`
- **Classroom & Platform:** `Assignment` (`classLevel`, `section`, `dueDate`), `Announcement` (`targetScope`, `targetClassLevel`, `targetSection`, `targetStudentProfileId`), `ParentMessage`, `PlatformSetting` (`ai_safety`)

### Switching Between SQLite and PostgreSQL

```bash
# Switch provider to PostgreSQL for production (Neon, Supabase, Railway, RDS)
npm run db:postgres
# Set PostgreSQL DATABASE_URL in .env, then run:
npm run db:deploy

# Switch back to local SQLite development anytime
npm run db:sqlite
npx prisma generate
```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for full PostgreSQL steps.

---

## Environment Variables

Copy [`.env.example`](./.env.example) to `.env`:

```env
# Development (SQLite)
DATABASE_URL="file:./dev.db"

# Production (PostgreSQL - e.g. Neon, Supabase, Railway, AWS RDS)
# DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/wordzenai?sslmode=require"

# Required in production (generate a long random string)
AUTH_SECRET="replace-with-a-secure-random-secret"

# Optional AI Providers (built-in local evaluator works if omitted)
GEMINI_API_KEY=""
OPENAI_API_KEY=""
```

- **Important:** `DATABASE_URL` is required by Prisma in `.env`.
- `AUTH_SECRET` defaults to a local development secret in `src/lib/auth.ts` if omitted locally; set a strong random value in production.
- `GEMINI_API_KEY` / `OPENAI_API_KEY` are optional—WordZenAI includes built-in local evaluation when no external API key is configured.

---

## Installation, Running & Deployment

### Prerequisites

- **Node.js** `20+` and **npm**

### Quick Setup After Cloning

```bash
git clone https://github.com/srinikalglobalitservices/wordzenai.git
cd wordzenai
npm install
cp .env.example .env      # On Windows PowerShell: copy .env.example .env
npm run db:deploy         # Generates Prisma client, pushes schema, seeds 792 lessons & accounts
```

### Running Locally

- **Recommended (Fastest — Zero Per-Click Compile Delay):**

  ```bash
  npm run build
  npm run start
  ```

- **Development Mode (Live File Reload):**

  ```bash
  npm run dev
  ```

Open **[http://localhost:3000](http://localhost:3000)** (or **[http://localhost:3000/login](http://localhost:3000/login)**).

---

## All NPM Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts Next.js development server (`next dev --webpack`) |
| `npm run build` | Builds optimized production bundle (`next build --webpack`) |
| `npm run start` | Runs compiled production server (`next start`) |
| `npm run lint` | Runs ESLint across the repository |
| `npm run db:push` | Pushes Prisma schema changes to configured `DATABASE_URL` (`npx prisma db push`) |
| `npm run db:seed` | Seeds academic year, users, badges, sample progress, and 792 lessons (`npx tsx prisma/seed.ts`) |
| `npm run db:deploy` | Runs `prisma generate && prisma db push && tsx prisma/seed.ts` |
| `npm run db:postgres` | Switches `prisma/schema.prisma` datasource provider to `postgresql` |
| `npm run db:sqlite` | Switches `prisma/schema.prisma` datasource provider to `sqlite` |
| `npm run curriculum:export` | Exports all 792 lessons into `curriculum/*.json` |

---

## API Endpoints Reference

| Endpoint | Methods | Purpose |
| --- | --- | --- |
| `/api/auth/login` | `POST` | Email + password login; sets `wordzen_session` HTTP-only JWT cookie |
| `/api/auth/pin-login` | `POST` | Student login via `classCode` (`C1-A`..`C5-B`) + 4-digit `pinCode` |
| `/api/auth/logout` | `POST` | Clears session cookie |
| `/api/auth/me` | `GET` | Returns currently signed-in session user |
| `/api/lessons` | `GET`, `POST`, `PATCH` | Lists lessons or creates/updates custom/published lessons (Teacher/Admin) |
| `/api/lessons/attempt` | `POST` | Saves task attempt, enforces sequential lock & best-score reward delta, updates `TrickyWord`, `XP`, `Stars` |
| `/api/ai/conversation` | `POST` | Generates guided conversation reply & confidence feedback |
| `/api/ai/evaluate-reading` | `POST` | Computes word-level reading alignment, accuracy %, and WPM |
| `/api/ai/evaluate-story` | `POST` | Evaluates student story submission, saves `StorySubmission`, awards first-time stars/points |
| `/api/teacher/assignments` | `POST`, `DELETE` | Assigns or removes Class/Section homework tasks |
| `/api/teacher/announcements` | `POST`, `DELETE` | Posts or deletes announcements scoped to `ALL`, `CLASS` (+ `section`), or `STUDENT` |
| `/api/teacher/parent-messages` | `POST`, `DELETE` | Sends or deletes teacher notes to linked parents/students |
| `/api/teacher/reviews` | `POST` | Adds teacher review note to a student attempt or story |
| `/api/parent/goals` | `PATCH` | Parent updates child's `dailyGoalMinutes` and `micEnabled` toggle |
| `/api/admin/users` | `GET`, `POST`, `PATCH` | Admin creates accounts or toggles active status |
| `/api/admin/settings` | `GET`, `POST` | Admin reads/updates `ai_safety` configuration |

---

## Seeded Demo Accounts (Emails, Class Codes & PINs)

All seeded accounts share the default demo password: **`demo123`**.

### Staff & Parent Accounts

| Role | Name | Email | Password |
| --- | --- | --- | --- |
| **Admin** | Dr. Priya Nair | `admin@wordzen.ai` | `demo123` |
| **Teacher** | Ms. Anjali Verma | `teacher@wordzen.ai` | `demo123` |
| **Parent** (Aarav C1-A & Meera C4-A) | Rajesh Sharma | `parent@wordzen.ai` | `demo123` |
| **Parent** (Remaining Students) | Anita Patel | `anita@wordzen.ai` | `demo123` |

### Student Accounts (Classes 1–5 · Sections A & B)

| Class & Section | Student Name | Email | Class Code | PIN | Password |
| --- | --- | --- | --- | --- | --- |
| Class 1 · Sec A | Aarav Sharma | `aarav@wordzen.ai` | `C1-A` | `1111` | `demo123` |
| Class 1 · Sec A | Zoya Khan | `zoya@wordzen.ai` | `C1-A` | `1112` | `demo123` |
| Class 1 · Sec B | Vivaan Nair | `vivaan@wordzen.ai` | `C1-B` | `1121` | `demo123` |
| Class 2 · Sec A | Diya Patel | `diya@wordzen.ai` | `C2-A` | `2222` | `demo123` |
| Class 2 · Sec B | Ananya Verma | `ananya@wordzen.ai` | `C2-B` | `2221` | `demo123` |
| Class 3 · Sec A | Kabir Singh | `kabir@wordzen.ai` | `C3-A` | `3333` | `demo123` |
| Class 3 · Sec B | Reyansh Gupta | `reyansh@wordzen.ai` | `C3-B` | `3321` | `demo123` |
| Class 4 · Sec A | Meera Sharma | `meera@wordzen.ai` | `C4-A` | `4444` | `demo123` |
| Class 4 · Sec A | Ishaan Verma | `ishaan@wordzen.ai` | `C4-A` | `4445` | `demo123` |
| Class 4 · Sec B | Kavya Joshi | `kavya@wordzen.ai` | `C4-B` | `4421` | `demo123` |
| Class 5 · Sec A | Rohan Iyer | `rohan@wordzen.ai` | `C5-A` | `5555` | `demo123` |
| Class 5 · Sec B | Aditya Rao | `aditya@wordzen.ai` | `C5-B` | `5521` | `demo123` |

---

## Technical Notes & Troubleshooting

- **First-Click Slowness in Dev Mode:** Running `npm run dev` compiles Next.js routes lazily on first visit (`--webpack`). For instant page navigation (`~20ms`–`130ms`), build and serve using `npm run build && npm run start`.
- **Browser Audio Autoplay Policy:** Some browsers block un-interacted speech playback on cold direct landing hits (`/`). `Hero3DStage` and `StudentDashboardClient` automatically unlock speech on the user's first pointer/key interaction or tap.
- **Microphone Availability:** Live voice recognition uses `SpeechRecognition` / `webkitSpeechRecognition` (best supported in Chrome/Edge). Every speaking and reading activity also supports editable text input and quick simulation fallbacks.
- **Hydration-Safe Date Formatting:** All UI dates format through [`formatDisplayDate()`](./src/lib/constants.ts) using deterministic `"en-US"` + `timeZone: "UTC"` settings to guarantee zero SSR/client hydration mismatches.
- **Ignored Local Files:** `.env`, `prisma/*.db*`, `node_modules/`, and `.next/` are intentionally excluded via [`.gitignore`](./.gitignore) and are recreated safely via `npm install`, `cp .env.example .env`, and `npm run db:deploy`.
