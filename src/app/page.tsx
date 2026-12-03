import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Crown,
  GraduationCap,
  Mic,
  PenTool,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import { CLASS_LEVELS, TOPIC_LIST } from "@/lib/constants";
import { Hero3DStage } from "@/components/home/Hero3DStage";
import { WordZenLogo } from "@/components/WordZenLogo";
import { prisma } from "@/lib/prisma";

export const revalidate = 60;

const PROGRESSION_ROWS = [
  {
    topic: "🔤 Spellings & Dictation",
    c1: "3–4 letter CVC & blends (cat, ship)",
    c2: "Silent-E & vowel teams (cake, train)",
    c3: "Compound & -ing/-ed rules (hopping)",
    c4: "Homophones & prefixes (weather, knowledge)",
    c5: "Silent letters & academic words (rhythm, necessary)",
  },
  {
    topic: "📖 Text Reading (AI Coach)",
    c1: "2–4 short sentences, slow highlight",
    c2: "4–6 sentence stories, 65 WPM target",
    c3: "Expressive dialogue reading, 85 WPM",
    c4: "Multi-paragraph stories, 105 WPM",
    c5: "Fluent intonation & complex passages, 125 WPM",
  },
  {
    topic: "🗣️ Conversation Buddy",
    c1: "2–3 turn greetings & favorite colors",
    c2: "4 turn daily routine chats",
    c3: "Role-plays (Book Fair) with polite phrases",
    c4: "5 turn teamwork & explaining 'because'",
    c5: "Debate & opinion defense with counterpoints",
  },
  {
    topic: "🧩 Fill in the Blanks",
    c1: "Tap bank: a/an, is/are",
    c2: "Tap bank: in/on/under, pronouns",
    c3: "Past tense, was/were & adjectives",
    c4: "Typed cloze: conjunctions & adverbs",
    c5: "Typed clauses, modals & idioms",
  },
  {
    topic: "✍️ Story Writing Studio",
    c1: "Week 4+ Picture + word bank (10–35 words)",
    c2: "Week 4+ 4-sentence frame (25–60 words)",
    c3: "Week 4+ Beginning–Middle–End (50–95w)",
    c4: "Week 3+ 2-paragraph tale (90–150w)",
    c5: "Week 3+ Dialogue & Power Words (140–230w)",
  },
];

const PREVIEW_COLORS = [
  "from-amber-300 to-amber-400 border-amber-600 text-amber-950",
  "from-emerald-400 to-emerald-500 border-emerald-700 text-white",
  "from-sky-400 to-cyan-500 border-sky-700 text-white",
  "from-rose-400 to-pink-500 border-rose-700 text-white",
];

const CLASS_STAIR_COLORS = [
  "from-emerald-400 to-teal-500",
  "from-amber-400 to-orange-500",
  "from-sky-400 to-cyan-500",
  "from-rose-400 to-pink-500",
  "from-violet-400 to-fuchsia-500",
];

export default async function HomePage() {
  const [totalLessons, studentCount, attemptCount, sampleUnits] = await Promise.all([
    prisma.lesson.count({ where: { isPublished: true } }),
    prisma.studentProfile.count(),
    prisma.lessonAttempt.count(),
    prisma.curriculumUnit.findMany({
      where: { classLevel: 1, weekNumber: { lte: 4 } },
      select: {
        weekNumber: true,
        title: true,
        _count: { select: { lessons: { where: { isPublished: true } } } },
      },
      orderBy: { weekNumber: "asc" },
    }),
  ]);

  const liveLevelPreview = sampleUnits.map((u, i) => ({
    num: u.weekNumber,
    label: `Month 1 · Week ${u.weekNumber}`,
    title: u.title,
    taskCount: u._count.lessons,
    color: PREVIEW_COLORS[i % PREVIEW_COLORS.length],
    done: i === 0,
    active: i === 1,
  }));
  return (
    <div className="min-h-screen bg-[#f7fdf9] text-slate-900 overflow-x-hidden">
      {/* Sunlit Mint & Sky Header */}
      <header className="sticky top-0 z-30 border-b border-emerald-100 bg-white/95 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="shrink-0">
            <WordZenLogo size="lg" subtitle="Learn Words. Improve Everyday." />
          </Link>

          <div className="hidden items-center gap-6 text-xs font-extrabold text-slate-600 md:flex">
            <a href="#classes" className="hover:text-emerald-600 transition">Classes 1–5</a>
            <a href="#levels" className="hover:text-emerald-600 transition">52-Week Levels</a>
            <a href="#portals" className="hover:text-emerald-600 transition">4 Portals</a>
            <a href="#matrix" className="hover:text-emerald-600 transition">Syllabus Matrix</a>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="hidden rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-extrabold text-emerald-800 hover:bg-emerald-100 sm:inline-flex"
            >
              Kid Class PIN
            </Link>
            <Link
              href="/login"
              className="btn-3d inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-2.5 text-xs font-extrabold text-white sm:text-sm"
            >
              Start Learning <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </nav>
      </header>

      {/* Sunlit Candy-Mint 3D Hero */}
      <section
        className="border-b border-emerald-100 pb-14 pt-8 sm:pt-12"
        style={{
          background:
            "radial-gradient(circle at 12% 18%, rgba(251,191,36,0.22), transparent 40%), radial-gradient(circle at 86% 24%, rgba(56,189,248,0.18), transparent 42%), linear-gradient(180deg, #ecfeff 0%, #f0fdf4 55%, #ffffff 100%)",
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border-2 border-amber-200 bg-amber-50 px-4 py-1.5 text-xs font-extrabold text-amber-900 shadow-2xs">
                <GraduationCap className="h-4 w-4 text-amber-600" />
                Classes 1–5 · 12 Months · 52 Weekly Adventure Levels
              </div>

              <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                Hi! I&apos;m{" "}
                <span className="bg-gradient-to-r from-emerald-600 via-teal-500 to-sky-500 bg-clip-text text-transparent">
                  WordZen
                </span>
                — Your English Speaking Partner!
              </h1>

              <p className="mt-5 max-w-2xl text-base text-slate-600 sm:text-lg">
                A bright, playful 3D world for <strong>Class 1 to Class 5</strong> kids to practice{" "}
                <strong>Spellings, Pronunciation, Reading, Speaking &amp; Story Writing</strong>{" "}
                across a full <strong>1-Year (12 Months · 52 Weeks)</strong> level path.
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link
                  href="/login"
                  className="btn-3d inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-7 py-4 font-display text-base font-extrabold text-white"
                >
                  🚀 Enter Student Adventure
                  <ArrowRight className="h-5 w-5" />
                </Link>
                <a
                  href="#portals"
                  className="btn-3d inline-flex items-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-300 px-6 py-4 font-display text-base font-extrabold text-slate-950 hover:bg-amber-400"
                >
                  Explore 4 Portals
                </a>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-3 sm:max-w-lg">
                <div className="card-3d rounded-2xl border-2 border-emerald-100 bg-white p-3.5 text-center">
                  <p className="font-display text-2xl font-extrabold text-emerald-600">{totalLessons}</p>
                  <p className="text-[11px] font-bold text-slate-500">Live Lessons (C1–C5)</p>
                </div>
                <div className="card-3d rounded-2xl border-2 border-amber-100 bg-white p-3.5 text-center">
                  <p className="font-display text-2xl font-extrabold text-amber-600">52 Weeks</p>
                  <p className="text-[11px] font-bold text-slate-500">12 Months = 1 Year</p>
                </div>
                <div className="card-3d rounded-2xl border-2 border-sky-100 bg-white p-3.5 text-center">
                  <p className="font-display text-2xl font-extrabold text-sky-600">{attemptCount}</p>
                  <p className="text-[11px] font-bold text-slate-500">{studentCount} Students Active</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <Hero3DStage />
            </div>
          </div>
        </div>
      </section>

      {/* Class 1-5 Toybox Cards */}
      <section id="classes" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="text-center">
          <span className="rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-extrabold text-emerald-800">
            Class-Wise Progression
          </span>
          <h2 className="mt-3 font-display text-3xl font-extrabold text-slate-900">
            Designed Separately for Class 1 to Class 5
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Class 1 starts gently with phonics spellings &amp; word pronunciation before unlocking guided sentences!
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[1, 2, 3, 4, 5].map((lvl, i) => {
            const cls = CLASS_LEVELS[lvl];
            return (
              <Link
                key={lvl}
                href="/login"
                className="card-3d flex flex-col justify-between rounded-3xl border-2 border-emerald-100 bg-white p-5"
              >
                <div>
                  <div
                    className={`node-3d-sphere flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${CLASS_STAIR_COLORS[i]} font-display text-2xl font-extrabold text-white`}
                  >
                    {lvl}
                  </div>
                  <h3 className="mt-4 font-display text-lg font-extrabold text-slate-900">
                    {cls.name}
                  </h3>
                  <p className="text-xs font-extrabold text-emerald-700">
                    {cls.ageRange} · {cls.badgeTitle}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {cls.focusSummary}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-slate-900">
                  Enter Class {lvl} <ArrowRight className="h-3.5 w-3.5 text-emerald-600" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Candy-Crush Weekly Level Preview */}
      <section id="levels" className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="grid gap-8 rounded-[2.25rem] border-2 border-amber-200 bg-gradient-to-br from-amber-50 via-white to-emerald-50 p-6 shadow-sm sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-5 flex flex-col justify-center">
            <span className="w-fit rounded-full bg-amber-200/80 px-3 py-1 text-xs font-extrabold text-amber-950">
              🎮 Candy-Crush Style Weekly Levels
            </span>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-slate-900">
              Finish Each Week&apos;s Tasks to Unlock the Next!
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              Track progress easily by <strong>Month + Week</strong> across the full{" "}
              <strong>12-Month (52-Week) Year</strong>. Every round level blends multiple fun tasks.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-2.5">
              {TOPIC_LIST.map((t) => (
                <div
                  key={t.type}
                  className={`flex items-center gap-2 rounded-2xl border px-3 py-2 text-xs font-extrabold ${t.bgSoftClass} ${t.borderClass} ${t.colorClass}`}
                >
                  <span className="text-base">{t.emoji}</span>
                  <span>{t.shortLabel}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col items-center justify-center rounded-3xl border border-amber-100 bg-white/95 p-6">
            <div className="grid gap-4 sm:grid-cols-2 w-full">
              {liveLevelPreview.map((lv) => (
                <div
                  key={lv.num}
                  className="card-3d flex items-center gap-4 rounded-3xl border border-slate-200 bg-white p-4"
                >
                  <div
                    className={`node-3d-sphere flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-full border-b-[5px] bg-gradient-to-b font-display ${lv.color}`}
                  >
                    {lv.done ? (
                      <Crown className="h-6 w-6" />
                    ) : (
                      <span className="text-xl font-extrabold">{lv.num}</span>
                    )}
                    <span className="text-[9px] font-extrabold uppercase">LVL {lv.num}</span>
                  </div>
                  <div>
                    <p className="text-[11px] font-extrabold uppercase text-emerald-700">
                      {lv.label} · {lv.taskCount} Tasks
                    </p>
                    <p className="font-display text-sm font-extrabold text-slate-900">
                      {lv.title}
                    </p>
                    <div className="mt-1 flex items-center gap-1">
                      {lv.done ? (
                        [1, 2, 3].map((s) => (
                          <Star key={s} className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                        ))
                      ) : lv.active ? (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
                          Task 1 → Task 2 Locked Path
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold text-slate-400">
                          Unlocks sequentially
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4 Portals Cards */}
      <section id="portals" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="text-center">
          <h2 className="font-display text-3xl font-extrabold text-slate-900">
            Four Connected Portals in One Platform
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Built for Students, Parents, Teachers, and School Admins.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/login"
            className="card-3d group rounded-3xl border-2 border-emerald-200 bg-white p-6"
          >
            <div className="node-3d-sphere flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white">
              <Mic className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-xl font-extrabold text-slate-900 group-hover:text-emerald-700">
              Student Portal
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              3D WordZen Buddy, 52-week Month-Week level map, Tricky Words review &amp; all 9 AI lesson players.
            </p>
          </Link>

          <Link
            href="/login"
            className="card-3d group rounded-3xl border-2 border-sky-200 bg-white p-6"
          >
            <div className="node-3d-sphere flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-cyan-600 text-white">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-xl font-extrabold text-slate-900 group-hover:text-sky-700">
              Parent Portal
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Multi-child switcher, 1-year progress gauge, 8-skill mastery scores, read-aloud/story portfolio &amp; goals.
            </p>
          </Link>

          <Link
            href="/login"
            className="card-3d group rounded-3xl border-2 border-rose-200 bg-white p-6"
          >
            <div className="node-3d-sphere flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-400 to-pink-600 text-white">
              <BookOpen className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-xl font-extrabold text-slate-900 group-hover:text-rose-700">
              Teacher Portal
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Class 1–5 roster, AI-assisted review queue, custom lesson creator for any week &amp; homework assignments.
            </p>
          </Link>

          <Link
            href="/login"
            className="card-3d group rounded-3xl border-2 border-amber-200 bg-white p-6"
          >
            <div className="node-3d-sphere flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-xl font-extrabold text-slate-900 group-hover:text-amber-700">
              Admin Portal
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Platform analytics across Classes 1–5, user &amp; Kid PIN manager, 52-week Curriculum CMS &amp; AI safety.
            </p>
          </Link>
        </div>
      </section>

      {/* Class 1-5 Progressive Difficulty Matrix */}
      <section id="matrix" className="mx-auto max-w-7xl px-4 pb-14 pt-2 sm:px-6">
        <div className="rounded-3xl border-2 border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-slate-900">
                Progressive Difficulty Across Classes 1 to 5
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Every topic is taught in every class—scaling in vocabulary, sentence length, grammar depth, and speaking fluency.
              </p>
            </div>
            <Link
              href="/login"
              className="btn-3d inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-700"
            >
              Test Any Class Level <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead>
                <tr className="border-b border-emerald-100 bg-emerald-50/70 text-slate-800">
                  <th className="rounded-tl-xl px-4 py-3 font-extrabold">Skill Topic</th>
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <th key={lvl} className="px-4 py-3 font-extrabold">
                      {CLASS_LEVELS[lvl].name}{" "}
                      <span className="block font-normal text-slate-500">
                        {CLASS_LEVELS[lvl].ageRange}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {PROGRESSION_ROWS.map((row) => (
                  <tr key={row.topic} className="hover:bg-emerald-50/30">
                    <td className="px-4 py-3.5 font-bold text-slate-900">{row.topic}</td>
                    <td className="px-4 py-3.5 text-slate-600">{row.c1}</td>
                    <td className="px-4 py-3.5 text-slate-600">{row.c2}</td>
                    <td className="px-4 py-3.5 text-slate-600">{row.c3}</td>
                    <td className="px-4 py-3.5 text-slate-600">{row.c4}</td>
                    <td className="px-4 py-3.5 text-slate-600">{row.c5}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Plus Vocabulary &amp; Phonics, Grammar Mastery, and Listening &amp; Comprehension in all 5 classes!
            </span>
            <span className="inline-flex items-center gap-1">
              <PenTool className="h-4 w-4 text-amber-600" /> Teachers can add custom lessons for any week &amp; class.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
