"use client";

import { useState } from "react";
import { Calendar, CheckCircle2, Flame, Mic, Sliders, Sparkles, Star, Volume2 } from "lucide-react";
import { CLASS_LEVELS, formatDisplayDate, TOPICS, TOPIC_LIST, TopicType } from "@/lib/constants";
import { speakText } from "@/lib/speech/browserSpeech";

export interface ChildOverview {
  profileId: string;
  name: string;
  avatarEmoji: string;
  classLevel: number;
  classCode: string;
  pinCode: string;
  academicYearName: string;
  xp: number;
  stars: number;
  streakDays: number;
  dailyGoalMinutes: number;
  micEnabled: boolean;
  totalLessonsInClass: number;
  completedLessonsCount: number;
  skillScores: Record<TopicType, number | null>;
  recentAttempts: Array<{
    id: string;
    lessonTitle: string;
    topicType: TopicType;
    score: number;
    aiFeedback: string;
    teacherNote: string | null;
    transcript: string | null;
    createdAt: string;
  }>;
  stories: Array<{
    id: string;
    title: string;
    content: string;
    aiScore: number;
    aiFeedback: string;
    teacherNote: string | null;
    createdAt: string;
  }>;
  trickyWords: Array<{
    word: string;
    mistakeCount: number;
    mastered: boolean;
  }>;
  teacherMessages?: Array<{
    id: string;
    teacherName: string;
    subject: string;
    message: string;
    createdAt: string;
  }>;
}

export function ParentDashboardClient({ childrenData }: { childrenData: ChildOverview[] }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const child = childrenData[selectedIdx];

  const [goalMinutes, setGoalMinutes] = useState(child?.dailyGoalMinutes ?? 15);
  const [micEnabled, setMicEnabled] = useState(child?.micEnabled ?? true);
  const [savingGoal, setSavingGoal] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");

  if (!child) {
    return (
      <div className="mx-auto max-w-4xl p-8 text-center text-slate-600">
        No linked student profiles found for this parent account yet.
      </div>
    );
  }

  function handleSelectChild(idx: number) {
    setSelectedIdx(idx);
    setGoalMinutes(childrenData[idx].dailyGoalMinutes);
    setMicEnabled(childrenData[idx].micEnabled);
    setSavedNotice("");
  }

  async function saveGoals() {
    setSavingGoal(true);
    setSavedNotice("");
    const res = await fetch("/api/parent/goals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentProfileId: child.profileId,
        dailyGoalMinutes: goalMinutes,
        micEnabled,
      }),
    });
    setSavingGoal(false);
    if (res.ok) {
      setSavedNotice("Saved daily goals & safety preferences!");
    }
  }

  const classMeta = CLASS_LEVELS[child.classLevel];
  const progressPct = Math.round(
    (child.completedLessonsCount / Math.max(1, child.totalLessonsInClass)) * 100
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
      {/* Child Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Parent Progress &amp; Coaching Hub
          </h1>
          <p className="text-xs text-slate-500">
            Track 1-year English growth across Speaking, Spelling, Reading, Grammar &amp; Story Writing
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {childrenData.map((c, idx) => (
            <button
              key={c.profileId}
              type="button"
              onClick={() => handleSelectChild(idx)}
              className={`flex items-center gap-2 rounded-2xl border px-4 py-2 text-sm font-extrabold transition ${
                idx === selectedIdx
                  ? "border-emerald-500 bg-emerald-50 text-emerald-900 shadow-xs"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <span>{c.avatarEmoji}</span>
              <span>
                {c.name} (Class {c.classLevel})
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold text-slate-500">Enrolled Class &amp; Year</p>
          <p className="mt-1 font-display text-xl font-extrabold text-slate-900">
            {classMeta.name} · {classMeta.badgeTitle}
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs text-emerald-700 font-semibold">
            <Calendar className="h-3.5 w-3.5" /> {child.academicYearName}
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold text-slate-500">1-Year Track Progress</p>
          <p className="mt-1 font-display text-xl font-extrabold text-indigo-600">
            {child.completedLessonsCount} / {child.totalLessonsInClass} Lessons ({progressPct}%)
          </p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-indigo-600" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold text-slate-500">Consistency &amp; Rewards</p>
          <div className="mt-1 flex items-center gap-4">
            <span className="flex items-center gap-1 font-display text-xl font-extrabold text-amber-600">
              <Flame className="h-5 w-5" /> {child.streakDays}d
            </span>
            <span className="flex items-center gap-1 font-display text-xl font-extrabold text-amber-500">
              <Star className="h-5 w-5 fill-amber-400" /> {child.stars}
            </span>
            <span className="flex items-center gap-1 font-display text-xl font-extrabold text-sky-600">
              <Sparkles className="h-5 w-5" /> {child.xp} XP
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Kid PIN Login: <strong>{child.classCode}</strong> / PIN <strong>{child.pinCode}</strong>
          </p>
        </div>

        {/* Daily Goal Control */}
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
              <Sliders className="h-4 w-4" /> Daily Practice Goal
            </span>
            <select
              value={goalMinutes}
              onChange={(e) => setGoalMinutes(Number(e.target.value))}
              className="rounded-xl border border-emerald-300 bg-white px-2.5 py-1 text-xs font-bold"
            >
              <option value={10}>10 mins/day</option>
              <option value={15}>15 mins/day</option>
              <option value={20}>20 mins/day</option>
              <option value={30}>30 mins/day</option>
            </select>
          </div>
          <label className="flex items-center justify-between text-xs font-semibold text-emerald-950">
            <span className="flex items-center gap-1.5">
              <Mic className="h-3.5 w-3.5" /> Voice Mic Enabled
            </span>
            <input
              type="checkbox"
              checked={micEnabled}
              onChange={(e) => setMicEnabled(e.target.checked)}
              className="h-4 w-4 accent-emerald-600"
            />
          </label>
          <button
            type="button"
            onClick={saveGoals}
            disabled={savingGoal}
            className="w-full rounded-xl bg-emerald-600 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-700"
          >
            {savingGoal ? "Saving..." : "Save Controls"}
          </button>
          {savedNotice && <p className="text-[11px] font-bold text-emerald-800">{savedNotice}</p>}
        </div>
      </div>

      {/* 8-Skill Mastery Grid */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <h2 className="font-display text-lg font-extrabold text-slate-900">
          9-Skill English Mastery (Class {child.classLevel})
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TOPIC_LIST.map((t) => {
            const score = child.skillScores[t.type];
            return (
              <div key={t.type} className={`rounded-2xl border p-4 ${t.bgSoftClass} ${t.borderClass}`}>
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-extrabold ${t.colorClass}`}>
                    {t.emoji} {t.shortLabel}
                  </span>
                  <span className="font-display text-sm font-extrabold text-slate-900">
                    {score !== null ? `${score}%` : "Not started"}
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/80">
                  <div
                    className="h-full rounded-full bg-slate-800"
                    style={{ width: `${score ?? 0}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Activity + Stories + Tricky Words */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4 lg:col-span-7">
          <h2 className="font-display text-lg font-extrabold text-slate-900">
            Recent Spoken &amp; Practice Sessions
          </h2>
          {child.recentAttempts.length === 0 ? (
            <p className="text-sm text-slate-500">No completed lessons yet.</p>
          ) : (
            <div className="space-y-3">
              {child.recentAttempts.map((a) => (
                <div key={a.id} className="rounded-2xl border border-slate-200 p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-indigo-700">
                      {TOPICS[a.topicType].emoji} {a.lessonTitle}
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">
                      {a.score}%
                    </span>
                  </div>
                  <p className="text-xs text-slate-700">{a.aiFeedback}</p>
                  {a.transcript && (
                    <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
                      <span className="italic">&ldquo;{a.transcript}&rdquo;</span>
                      <button
                        type="button"
                        onClick={() => speakText(a.transcript || "", { rate: 0.9 })}
                        className="ml-2 shrink-0 text-indigo-600 hover:text-indigo-800"
                        title="Listen to transcript"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                  {a.teacherNote && (
                    <p className="text-xs font-bold text-violet-700">
                      👩‍🏫 Teacher Note: {a.teacherNote}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6 lg:col-span-5">
          {/* Messages from Teacher */}
          <div className="rounded-3xl border border-emerald-200 bg-emerald-50/60 p-6 space-y-3">
            <h2 className="font-display text-lg font-extrabold text-emerald-950">
              💬 Messages from Teacher
            </h2>
            {!child.teacherMessages || child.teacherMessages.length === 0 ? (
              <p className="text-xs text-slate-500">No messages from teacher yet.</p>
            ) : (
              child.teacherMessages.map((pm) => (
                <div key={pm.id} className="rounded-2xl border border-emerald-200 bg-white p-4 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-bold text-emerald-700">
                    <span>{pm.teacherName}</span>
                    <span>{formatDisplayDate(pm.createdAt)}</span>
                  </div>
                  <p className="font-display text-sm font-extrabold text-slate-900">{pm.subject}</p>
                  <p className="text-xs text-slate-600">{pm.message}</p>
                </div>
              ))
            )}
          </div>

          {/* Stories */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-3">
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Child&apos;s Story Writing Portfolio
            </h2>
            {child.stories.length === 0 ? (
              <p className="text-xs text-slate-500">No stories submitted yet.</p>
            ) : (
              child.stories.map((s) => (
                <div key={s.id} className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <p className="font-display text-sm font-extrabold text-slate-900">{s.title}</p>
                    <span className="text-xs font-extrabold text-emerald-700">{s.aiScore}%</span>
                  </div>
                  <p className="text-xs text-slate-700">{s.content}</p>
                  <button
                    type="button"
                    onClick={() => speakText(`${s.title}. ${s.content}`, { rate: 0.9 })}
                    className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 hover:underline"
                  >
                    <Volume2 className="h-3.5 w-3.5" /> Hear Story Read Aloud
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Tricky Words */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-3">
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Spelling &amp; Pronunciation Focus Words
            </h2>
            {child.trickyWords.length === 0 ? (
              <p className="text-xs text-slate-500">No tricky words flagged yet!</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {child.trickyWords.map((tw) => (
                  <span
                    key={tw.word}
                    className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold ${
                      tw.mastered
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {tw.mastered && <CheckCircle2 className="h-3.5 w-3.5" />}
                    {tw.word}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
