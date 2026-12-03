"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { UserRole } from "@/lib/constants";
import { WordZenLogo } from "@/components/WordZenLogo";

interface PortalNavProps {
  userName: string;
  role: UserRole;
  avatarEmoji?: string;
  subtitle?: string;
}

const ROLE_STYLES: Record<UserRole, { label: string; badge: string; home: string }> = {
  STUDENT: { label: "Student Portal", badge: "bg-emerald-50 text-emerald-800 border-emerald-200", home: "/student" },
  PARENT: { label: "Parent Portal", badge: "bg-sky-50 text-sky-800 border-sky-200", home: "/parent" },
  TEACHER: { label: "Teacher Studio", badge: "bg-zinc-100 text-zinc-900 border-zinc-300", home: "/teacher" },
  ADMIN: { label: "Admin Console", badge: "bg-amber-50 text-amber-800 border-amber-200", home: "/admin" },
};

export function PortalNav({ userName, role, subtitle }: PortalNavProps) {
  const router = useRouter();
  const style = ROLE_STYLES[role];
  const isMonochrome = role === "TEACHER";
  const isFullWidth = role === "TEACHER" || role === "STUDENT";
  const initials = userName
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header
      className={`sticky top-0 z-30 border-b backdrop-blur ${
        isMonochrome
          ? "border-zinc-200 bg-white/95"
          : "border-slate-200 bg-white/95"
      }`}
    >
      <div
        className={`flex items-center justify-between px-4 py-3 sm:px-6 ${
          isFullWidth ? "w-full" : "mx-auto max-w-[1440px]"
        }`}
      >
        <div className="flex items-center gap-3">
          <Link href={style.home} className="shrink-0">
            <WordZenLogo
              size="md"
              subtitle={subtitle || "Learn Words. Improve Everyday."}
            />
          </Link>

          <span
            className={`hidden rounded-full border px-3 py-0.5 text-xs font-semibold sm:inline-flex ${style.badge}`}
          >
            {style.label}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className={`hidden rounded-lg border px-3 py-1.5 text-xs font-semibold md:inline-flex ${
              isMonochrome
                ? "border-zinc-200 text-zinc-700 hover:bg-zinc-100"
                : "border-emerald-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-800"
            }`}
          >
            Home
          </Link>
          <Link
            href="/login"
            className={`hidden rounded-lg border px-3 py-1.5 text-xs font-semibold sm:inline-flex ${
              isMonochrome
                ? "border-zinc-200 bg-zinc-50 text-zinc-800 hover:bg-zinc-100"
                : "border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100"
            }`}
          >
            Switch Account
          </Link>
          <div
            className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 ${
              isMonochrome ? "border-zinc-200 bg-zinc-50" : "border-slate-200 bg-slate-50"
            }`}
          >
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white ${
                isMonochrome ? "bg-zinc-900" : "bg-slate-800"
              }`}
            >
              {initials || "U"}
            </span>
            <span className="text-xs font-semibold text-zinc-900 sm:text-sm">{userName}</span>
          </div>
          <button
            onClick={handleLogout}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              isMonochrome
                ? "border-zinc-200 text-zinc-700 hover:bg-zinc-900 hover:text-white hover:border-zinc-900"
                : "border-slate-200 text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200"
            }`}
            title="Sign out"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
