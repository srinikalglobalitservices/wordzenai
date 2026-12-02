"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, ShieldCheck, UserPlus, Users } from "lucide-react";
import { TOPICS, TOPIC_LIST, TopicType } from "@/lib/constants";
import { getMonthInfoForWeek } from "@/lib/levels";

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarEmoji: string;
  isActive: boolean;
  classLevel: number | null;
  classCode: string | null;
  pinCode: string | null;
}

interface AdminLessonRow {
  id: string;
  classLevel: number;
  weekNumber: number;
  topicType: TopicType;
  title: string;
  isPublished: boolean;
  isCustom: boolean;
}

interface SafetyConfig {
  childSafeFilterEnabled: boolean;
  maxConversationTurns: number;
  encouragingToneOnly: boolean;
  allowAudioRecordingPlayback: boolean;
}

interface Props {
  stats: {
    students: number;
    teachers: number;
    parents: number;
    lessons: number;
    attempts: number;
    academicYearName: string;
  };
  users: AdminUserRow[];
  lessons: AdminLessonRow[];
  safetyConfig: SafetyConfig;
}

export function AdminDashboardClient({ stats, users, lessons, safetyConfig }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<"OVERVIEW" | "CURRICULUM" | "USERS" | "SAFETY">("OVERVIEW");
  const [classFilter, setClassFilter] = useState<number>(0);

  // Add user state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("STUDENT");
  const [classLevel, setClassLevel] = useState(1);
  const [userSection, setUserSection] = useState<"A" | "B">("A");
  const [pinCode, setPinCode] = useState("6789");
  const [userMsg, setUserMsg] = useState("");

  // Safety config state
  const [safety, setSafety] = useState<SafetyConfig>(safetyConfig);
  const [safetyMsg, setSafetyMsg] = useState("");

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setUserMsg("");
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, role, classLevel, section: userSection, pinCode }),
    });
    const data = await res.json();
    if (res.ok) {
      setUserMsg(`Created ${role} account for ${name}!`);
      setName("");
      setEmail("");
      router.refresh();
    } else {
      setUserMsg(data.error || "Failed to create user.");
    }
  }

  async function toggleUserActive(u: AdminUserRow) {
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: u.id, isActive: !u.isActive }),
    });
    router.refresh();
  }

  async function toggleLessonPublish(l: AdminLessonRow) {
    await fetch("/api/lessons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: l.id, isPublished: !l.isPublished }),
    });
    router.refresh();
  }

  async function saveSafety(e: React.FormEvent) {
    e.preventDefault();
    setSafetyMsg("");
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: "ai_safety", value: safety }),
    });
    if (res.ok) {
      setSafetyMsg("Saved AI safety & child guardrail settings!");
      router.refresh();
    }
  }

  const filteredLessons =
    classFilter === 0 ? lessons : lessons.filter((l) => l.classLevel === classFilter);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Admin Master Control Center
          </h1>
          <p className="text-xs text-slate-500">
            Active Track: <strong>{stats.academicYearName}</strong> · Manage Classes 1–5 Curriculum, Users &amp; AI Safety
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { key: "OVERVIEW", label: "📊 Coverage Matrix" },
            { key: "CURRICULUM", label: `📚 Curriculum CMS (${lessons.length})` },
            { key: "USERS", label: `👥 Users & PINs (${users.length})` },
            { key: "SAFETY", label: "🛡️ AI Safety Guardrails" },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key as typeof tab)}
              className={`rounded-2xl px-4 py-2 text-xs font-extrabold transition ${
                tab === t.key
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold text-slate-500">Students (C1–C5)</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-sky-600">{stats.students}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold text-slate-500">Teachers</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-violet-600">{stats.teachers}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold text-slate-500">Parents</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-emerald-600">{stats.parents}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold text-slate-500">Published Lessons</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-indigo-600">{stats.lessons}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold text-slate-500">Student Attempts</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-amber-600">{stats.attempts}</p>
        </div>
      </div>

      {tab === "OVERVIEW" && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 overflow-x-auto">
          <h2 className="font-display text-lg font-extrabold text-slate-900">
            Class 1–5 × All 9 English Topics Coverage Matrix
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Verifies that every class level includes every topic with progressive difficulty.
          </p>
          <table className="mt-4 w-full min-w-[700px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                <th className="px-4 py-3 font-extrabold">Topic</th>
                {[1, 2, 3, 4, 5].map((c) => (
                  <th key={c} className="px-4 py-3 font-extrabold">
                    Class {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {TOPIC_LIST.map((t) => (
                <tr key={t.type}>
                  <td className="px-4 py-3 font-bold text-slate-900">
                    {t.emoji} {t.label}
                  </td>
                  {[1, 2, 3, 4, 5].map((c) => {
                    const count = lessons.filter(
                      (l) => l.classLevel === c && l.topicType === t.type && l.isPublished
                    ).length;
                    return (
                      <td key={c} className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-extrabold ${
                            count > 0
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-700"
                          }`}
                        >
                          {count} active
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "CURRICULUM" && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-slate-900">
              <BookOpen className="h-5 w-5 text-indigo-600" />
              Curriculum Master Lessons
            </h2>
            <div className="flex gap-1.5">
              {[0, 1, 2, 3, 4, 5].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setClassFilter(c)}
                  className={`rounded-xl px-3 py-1 text-xs font-extrabold ${
                    classFilter === c ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {c === 0 ? "All" : `C${c}`}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase">
                  <th className="py-2.5 pr-3">Class / Month-Week</th>
                  <th className="py-2.5 pr-3">Topic</th>
                  <th className="py-2.5 pr-3">Title</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLessons.map((l) => (
                  <tr key={l.id}>
                    <td className="py-3 pr-3 font-bold text-slate-800">
                      Class {l.classLevel} · M{getMonthInfoForWeek(l.weekNumber).monthNumber}-W{l.weekNumber}
                    </td>
                    <td className="py-3 pr-3 font-semibold text-indigo-700">
                      {TOPICS[l.topicType].emoji} {TOPICS[l.topicType].shortLabel}
                    </td>
                    <td className="py-3 pr-3 font-semibold text-slate-900">
                      {l.title}
                      {l.isCustom && (
                        <span className="ml-2 rounded bg-violet-100 px-1.5 py-0.5 text-[10px] text-violet-800">
                          Teacher Custom
                        </span>
                      )}
                    </td>
                    <td className="py-3">
                      <button
                        type="button"
                        onClick={() => toggleLessonPublish(l)}
                        className={`rounded-full px-3 py-1 font-extrabold ${
                          l.isPublished
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {l.isPublished ? "Published" : "Hidden"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "USERS" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateUser}
            className="rounded-3xl border border-slate-200 bg-white p-6 space-y-3.5 lg:col-span-4"
          >
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-slate-900">
              <UserPlus className="h-5 w-5 text-indigo-600" /> Add User Account
            </h2>
            <input
              type="text"
              required
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="email"
              required
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
            >
              <option value="STUDENT">Student (Class 1–5)</option>
              <option value="PARENT">Parent</option>
              <option value="TEACHER">Teacher</option>
              <option value="ADMIN">Admin</option>
            </select>
            {(role === "STUDENT" || role === "TEACHER") && (
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={classLevel}
                  onChange={(e) => setClassLevel(Number(e.target.value))}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
                >
                  {[1, 2, 3, 4, 5].map((c) => (
                    <option key={c} value={c}>
                      Class {c}
                    </option>
                  ))}
                </select>
                <select
                  value={userSection}
                  onChange={(e) => setUserSection(e.target.value as "A" | "B")}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
                >
                  <option value="A">Sec A</option>
                  <option value="B">Sec B</option>
                </select>
                {role === "STUDENT" && (
                  <input
                    type="text"
                    maxLength={4}
                    placeholder="4-digit PIN"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold"
                  />
                )}
              </div>
            )}
            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-extrabold text-white hover:bg-indigo-700"
            >
              Create Account (pw: demo123)
            </button>
            {userMsg && <p className="text-xs font-bold text-emerald-700">{userMsg}</p>}
          </form>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 overflow-x-auto lg:col-span-8">
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-slate-900 mb-3">
              <Users className="h-5 w-5 text-slate-700" /> All Platform Accounts
            </h2>
            <table className="w-full min-w-[560px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase">
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">Role</th>
                  <th className="py-2 pr-3">Class / PIN</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-3 font-bold text-slate-900">
                      {u.avatarEmoji} {u.name}
                      <span className="block text-[11px] font-normal text-slate-500">{u.email}</span>
                    </td>
                    <td className="py-3 pr-3 font-extrabold text-indigo-700">{u.role}</td>
                    <td className="py-3 pr-3 text-slate-600">
                      {u.classLevel ? `Class ${u.classLevel} (${u.classCode}) · PIN ${u.pinCode}` : "—"}
                    </td>
                    <td className="py-3">
                      <button
                        type="button"
                        onClick={() => toggleUserActive(u)}
                        className={`rounded-full px-3 py-0.5 font-extrabold ${
                          u.isActive ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {u.isActive ? "Active" : "Disabled"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "SAFETY" && (
        <form
          onSubmit={saveSafety}
          className="mx-auto max-w-2xl rounded-3xl border border-amber-200 bg-white p-6 space-y-4"
        >
          <h2 className="flex items-center gap-2 font-display text-xl font-extrabold text-slate-900">
            <ShieldCheck className="h-5 w-5 text-amber-600" /> Child-Safe AI Guardrails
          </h2>
          <label className="flex items-center justify-between rounded-2xl border border-slate-200 p-4 text-sm font-semibold">
            <span>Enable Kid-Safe Content &amp; Topic Filter (Classes 1–5)</span>
            <input
              type="checkbox"
              checked={safety.childSafeFilterEnabled}
              onChange={(e) =>
                setSafety((s) => ({ ...s, childSafeFilterEnabled: e.target.checked }))
              }
              className="h-4 w-4 accent-amber-600"
            />
          </label>
          <label className="flex items-center justify-between rounded-2xl border border-slate-200 p-4 text-sm font-semibold">
            <span>Enforce Warm, Encouraging Tutor Feedback Only</span>
            <input
              type="checkbox"
              checked={safety.encouragingToneOnly}
              onChange={(e) => setSafety((s) => ({ ...s, encouragingToneOnly: e.target.checked }))}
              className="h-4 w-4 accent-amber-600"
            />
          </label>
          <label className="flex items-center justify-between rounded-2xl border border-slate-200 p-4 text-sm font-semibold">
            <span>Allow Parent &amp; Teacher Transcript/Audio Review</span>
            <input
              type="checkbox"
              checked={safety.allowAudioRecordingPlayback}
              onChange={(e) =>
                setSafety((s) => ({ ...s, allowAudioRecordingPlayback: e.target.checked }))
              }
              className="h-4 w-4 accent-amber-600"
            />
          </label>
          <div className="flex items-center justify-between rounded-2xl border border-slate-200 p-4 text-sm font-semibold">
            <span>Max AI Conversation Turns per Lesson</span>
            <input
              type="number"
              min={3}
              max={12}
              value={safety.maxConversationTurns}
              onChange={(e) =>
                setSafety((s) => ({ ...s, maxConversationTurns: Number(e.target.value) }))
              }
              className="w-20 rounded-xl border border-slate-200 px-3 py-1 text-center font-bold"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-amber-600 px-6 py-2.5 text-sm font-extrabold text-white hover:bg-amber-700"
          >
            Save Safety Settings
          </button>
          {safetyMsg && <p className="text-xs font-bold text-emerald-700">{safetyMsg}</p>}
        </form>
      )}
    </div>
  );
}
