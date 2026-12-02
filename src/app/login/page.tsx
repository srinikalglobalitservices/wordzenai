"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, KeyRound, Lock, Mail, UserCheck } from "lucide-react";
import { WordZenLogo } from "@/components/WordZenLogo";

const DEMO_ACCOUNTS = [
  { label: "Class 1 Student", name: "Aarav (Age 6–7)", email: "aarav@wordzen.ai", badge: "🦁 Tier 1", color: "border-sky-200 bg-sky-50 hover:border-sky-400 text-sky-900" },
  { label: "Class 2 Student", name: "Diya (Age 7–8)", email: "diya@wordzen.ai", badge: "🐼 Tier 2", color: "border-emerald-200 bg-emerald-50 hover:border-emerald-400 text-emerald-900" },
  { label: "Class 3 Student", name: "Kabir (Age 8–9)", email: "kabir@wordzen.ai", badge: "🐯 Tier 3", color: "border-amber-200 bg-amber-50 hover:border-amber-400 text-amber-900" },
  { label: "Class 4 Student", name: "Meera (Age 9–10)", email: "meera@wordzen.ai", badge: "🦉 Tier 4", color: "border-violet-200 bg-violet-50 hover:border-violet-400 text-violet-900" },
  { label: "Class 5 Student", name: "Rohan (Age 10–11)", email: "rohan@wordzen.ai", badge: "🚀 Tier 5", color: "border-rose-200 bg-rose-50 hover:border-rose-400 text-rose-900" },
  { label: "Parent Portal", name: "Rajesh Sharma", email: "parent@wordzen.ai", badge: "👨‍👧‍👦 2 Kids", color: "border-teal-200 bg-teal-50 hover:border-teal-400 text-teal-900" },
  { label: "Teacher Portal", name: "Ms. Anjali Verma", email: "teacher@wordzen.ai", badge: "👩‍🏫 Class 1–5", color: "border-indigo-200 bg-indigo-50 hover:border-indigo-400 text-indigo-900" },
  { label: "Admin Portal", name: "Dr. Priya Nair", email: "admin@wordzen.ai", badge: "🛡️ Master", color: "border-slate-300 bg-slate-100 hover:border-slate-500 text-slate-900" },
];

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"EMAIL" | "PIN">("EMAIL");
  const [email, setEmail] = useState("aarav@wordzen.ai");
  const [password, setPassword] = useState("demo123");
  const [classCode, setClassCode] = useState("C1-A");
  const [pinCode, setPinCode] = useState("1111");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function signInWithEmail(targetEmail: string, targetPassword: string) {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, password: targetPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign-in failed.");
        setLoading(false);
        return;
      }
      router.push(data.redirectTo || "/student");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  }

  async function handlePinSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/pin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ classCode, pinCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid Class Code or PIN.");
        setLoading(false);
        return;
      }
      router.push(data.redirectTo || "/student");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#ecfeff] via-[#f7fdf9] to-[#fffbeb] px-4 py-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-emerald-700"
        >
          <ArrowLeft className="h-4 w-4" /> Back to WordZenAI Home
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          {/* Left: Login Form */}
          <div className="rounded-3xl border-2 border-emerald-100 bg-white p-6 shadow-lg shadow-emerald-100/60 sm:p-8 lg:col-span-5">
            <div className="space-y-3 border-b border-slate-100 pb-4">
              <WordZenLogo size="lg" subtitle="Learn Words. Improve Everyday." />
              <div>
                <h1 className="font-display text-xl font-extrabold text-slate-900">Sign In</h1>
                <p className="text-xs text-slate-500">Access your WordZen.ai portal</p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 rounded-2xl bg-emerald-50/80 p-1">
              <button
                type="button"
                onClick={() => {
                  setTab("EMAIL");
                  setError("");
                }}
                className={`rounded-xl py-2 text-xs font-extrabold transition ${
                  tab === "EMAIL" ? "bg-white text-emerald-700 shadow-sm" : "text-slate-600"
                }`}
              >
                Email &amp; Password
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab("PIN");
                  setError("");
                }}
                className={`rounded-xl py-2 text-xs font-extrabold transition ${
                  tab === "PIN" ? "bg-white text-sky-700 shadow-sm" : "text-slate-600"
                }`}
              >
                Kid Class PIN
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            {tab === "EMAIL" ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  signInWithEmail(email, password);
                }}
                className="mt-5 space-y-4"
              >
                <div>
                  <label className="block text-xs font-bold text-slate-700">Email Address</label>
                  <div className="relative mt-1">
                    <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">Password</label>
                  <div className="relative mt-1">
                    <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-3d w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 text-sm font-extrabold text-white disabled:opacity-50"
                >
                  {loading ? "Signing in..." : "Sign In"}
                </button>
              </form>
            ) : (
              <form onSubmit={handlePinSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    Class Code (e.g. C1-A, C2-A ... C5-A)
                  </label>
                  <input
                    type="text"
                    value={classCode}
                    onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                    placeholder="C1-A"
                    required
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-bold uppercase tracking-wider focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    4-Digit Kid PIN (1111 for C1, 2222 for C2 ...)
                  </label>
                  <div className="relative mt-1">
                    <KeyRound className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      maxLength={4}
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value)}
                      placeholder="1111"
                      required
                      className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm font-bold tracking-widest focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-sky-600 py-3 text-sm font-bold text-white shadow-md shadow-sky-200 hover:bg-sky-700 disabled:opacity-50 transition"
                >
                  {loading ? "Opening Student Portal..." : "Enter with Class PIN"}
                </button>
              </form>
            )}
          </div>

          {/* Right: 1-Click Demo Switcher for all 5 Classes & All 4 Portals */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg sm:p-8 lg:col-span-7">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-extrabold text-slate-900">
                  1-Click Demo Explorer
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Jump directly into any Class Level (1–5) or any Portal (password: <code className="font-mono font-bold">demo123</code>)
                </p>
              </div>
              <UserCheck className="h-5 w-5 text-indigo-600" />
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  disabled={loading}
                  onClick={() => signInWithEmail(acc.email, "demo123")}
                  className={`flex items-center justify-between rounded-2xl border p-3.5 text-left transition hover:shadow-sm disabled:opacity-50 ${acc.color}`}
                >
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wide opacity-80">
                      {acc.label}
                    </p>
                    <p className="mt-0.5 font-display text-sm font-extrabold">{acc.name}</p>
                    <p className="text-[11px] opacity-75">{acc.email}</p>
                  </div>
                  <span className="rounded-xl bg-white/80 px-2.5 py-1 text-xs font-bold shadow-xs">
                    {acc.badge}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
