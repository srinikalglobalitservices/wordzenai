# WordZenAI Portable Curriculum Package (Database-Agnostic)

This folder holds the **complete, standalone curriculum content** for **Classes 1 to 5**, organized strictly by:

`Class (1–5) -> Month (1–12) -> Week (1–52) -> Sequential Tasks (Task 1, Task 2, Task 3...) -> Full Lesson Content`

It has **zero framework or database lock-in** and is also the **direct single source of truth** loaded by `prisma/seed.ts`.

## Files Included

- [`wordzenai-master-curriculum.json`](./wordzenai-master-curriculum.json) — Complete dataset with all 5 classes, all 12 months, all 52 weeks per class, and every task's full `content` JSON.
- [`class-1.json`](./class-1.json) through [`class-5.json`](./class-5.json) — Individual class curriculum files in the same `months -> weeks -> tasks` hierarchy.

## Structure of Every Task

Each item inside `classes[].months[].weeks[].tasks[]` contains:

- `taskNumber` (`1, 2, 3...` sequential order inside that week)
- `topicType` (`SPELLING | REPEAT_SPEAK | VOCABULARY | READING | CONVERSATION | GRAMMAR | FILL_BLANKS | COMPREHENSION | STORY_WRITING`)
- `title`, `subtitle`, `difficultyTier`, `estimatedMinutes`, `xpReward`, `orderIndex`
- `content` — Complete structured lesson payload ready for any UI or database.

## Integrating Into Any Database

### 1. Any Prisma Database (PostgreSQL, MySQL, SQLite, CockroachDB)
`prisma/seed.ts` automatically reads `curriculum/wordzenai-master-curriculum.json`, so after switching `DATABASE_URL` and provider:
```bash
npm run db:deploy
```

### 2. MongoDB / Document Databases
Each class document (`curriculum/class-1.json` ... `class-5.json`) or flattened task records can be inserted directly as JSON documents:
```js
import fs from "node:fs";
const master = JSON.parse(fs.readFileSync("./curriculum/wordzenai-master-curriculum.json", "utf8"));
// Insert master.classes into a `curricula` collection, or flatten months -> weeks -> tasks into a `lessons` collection.
```

### 3. Supabase / Raw SQL / Custom APIs
Loop cleanly through `master.classes -> months -> weeks -> tasks` and store `JSON.stringify(task.content)` in any `json` / `jsonb` / `text` column.

## Updating & Re-exporting

If you update curriculum generators in `prisma/curriculum-data.ts` or `prisma/curriculum-yearly.ts`, refresh all JSON exports with:
```bash
npm run curriculum:export
```
