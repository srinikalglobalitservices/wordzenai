# WordZenAI

AI-powered English learning platform for **Classes 1–5** featuring a structured **12-Month / 52-Week** level progression, **792 non-repetitive lessons** across 9 English skills, an interactive 3D speaking partner (**Zeni**), and role-based portals for **Students, Parents, Teachers, and Admins**.

## Key Features

- **Classes 1–5 Curriculum (792 Unique Lessons):** Organized across 12 months / 52 weeks (`curriculum/` JSON exports & `prisma/` banks) covering Spellings, Repeat & Speak, Reading, Speaking, Blanks, Story Writing, Words, Grammar, and Comprehension.
- **Student Portal (`/student`):** Playful sidebar navigation with Current Level indicator, sequential Task 1 -> Task 2 unlocking, auto-speaking 3D Pocket Buddy (Zeni), Class & Section performance leaderboard, Teacher Messages, Announcements, and live unread Alerts.
- **Teacher Studio (`/teacher`):** Monochrome educator studio scoped strictly by **Class (1–5)** and **Section (A/B)** with Class Performance metrics, Top Performers leaderboard, Student Roster, AI Review Queue, Homework & Tasks, Lesson Builder, Parent Messaging, and Announcements.
- **Parent (`/parent`) & Admin (`/admin`) Portals:** Skill progress tracking, daily goal controls, teacher messages, and curriculum/user management.
- **Database Flexible (SQLite + PostgreSQL):** Zero-config SQLite locally with one-command PostgreSQL switching ([DEPLOYMENT.md](./DEPLOYMENT.md)).

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy [.env.example](./.env.example) to `.env` and adjust values as needed:

   ```bash
   cp .env.example .env
   ```

3. **Set up & seed the database**

   ```bash
   npm run db:deploy
   ```

4. **Start the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Demo Accounts (`/login`)

Default seeded password for demo accounts: `demo123` (students can also sign in with Class Code + PIN).

| Role | Name | Email |
| --- | --- | --- |
| Student (Class 1) | Aarav Sharma | `aarav@wordzen.ai` |
| Student (Class 2) | Diya Patel | `diya@wordzen.ai` |
| Student (Class 3) | Kabir Singh | `kabir@wordzen.ai` |
| Student (Class 4) | Meera Sharma | `meera@wordzen.ai` |
| Student (Class 5) | Rohan Iyer | `rohan@wordzen.ai` |
| Parent | Rajesh Sharma | `parent@wordzen.ai` |
| Teacher | Ms. Anjali Verma | `teacher@wordzen.ai` |
| Admin | Dr. Priya Nair | `admin@wordzen.ai` |

## Useful Scripts

- `npm run dev` — Run Next.js development server
- `npm run build` — Production build
- `npm run lint` — Run ESLint
- `npm run db:deploy` — Generate Prisma client, push schema, and seed curriculum
- `npm run db:postgres` / `npm run db:sqlite` — Switch Prisma datasource provider
- `npm run curriculum:export` — Export curriculum JSON files into `curriculum/`

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Database & ORM:** Prisma (SQLite for local dev / PostgreSQL for production)
- **Auth:** JWT (`jose`) + `bcryptjs` HTTP-only cookies
- **Voice & AI:** Web Speech API (`SpeechSynthesis` / `SpeechRecognition`) with built-in evaluator + optional Gemini / OpenAI keys

## Exact Commands Someone Runs After Cloning

- git clone https://github.com/srinikalglobalitservices/wordzenai.git
- cd wordzenai
- npm install
- cp .env.example .env      # On PowerShell: copy .env.example .env
- npm run db:deploy         # Creates & seeds SQLite DB with all 792 lessons + demo accounts
- npm run dev               # Runs at http://localhost:3000 with full UI & output


