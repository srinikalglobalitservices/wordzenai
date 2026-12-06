"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpCircle,
  BookOpen,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  GraduationCap,
  History,
  LayoutGrid,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { TOPICS, TOPIC_LIST, TopicType, formatDisplayDate } from "@/lib/constants";
import type { AdminSection } from "@/lib/admin-data";
import type { StudentCredentialRow } from "@/lib/credentialsPdf";
import { getMonthInfoForWeek } from "@/lib/levels";

interface AdminUserRow {
  id: string;
  studentProfileId: string | null;
  name: string;
  email: string;
  role: string;
  avatarEmoji: string;
  isActive: boolean;
  classLevel: number | null;
  section: string | null;
  classCode: string | null;
  pinCode: string | null;
}

interface AdminTrashedUserRow extends AdminUserRow {
  deletedAt: string;
}

interface AdminYearArchiveRow {
  id: string;
  studentName: string;
  studentEmail: string;
  academicYearName: string;
  classLevel: number;
  section: string;
  classCode: string;
  xp: number;
  stars: number;
  lessonsCompleted: number;
  attemptsCount: number;
  avgScore: number | null;
  storiesCount: number;
  badgesCount: number;
  promotedToClass: number | null;
  promotedAt: string;
}

interface GraduatedAlumniRow {
  id: string;
  name: string;
  email: string;
  classLevel: number;
  classCode: string;
  graduatedAt: string;
  academicYearName: string;
  xp: number;
  stars: number;
  lessonsCompleted: number;
  avgScore: number | null;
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
    lessons: number;
    attempts: number;
    academicYearName: string;
  };
  users: AdminUserRow[];
  trashedUsers: AdminTrashedUserRow[];
  yearArchives: AdminYearArchiveRow[];
  graduatedAlumni: GraduatedAlumniRow[];
  suggestedNextYearName: string;
  lessons: AdminLessonRow[];
  safetyConfig: SafetyConfig;
  currentAdminId: string;
  initialSection?: AdminSection;
}

function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U"
  );
}

function AccountSummaryCells({ u, muted = false }: { u: AdminUserRow; muted?: boolean }) {
  const avatarTone = muted
    ? "bg-zinc-200 text-zinc-800"
    : u.role === "ADMIN"
      ? "bg-red-900 text-white"
      : "bg-zinc-950 text-white";

  return (
    <>
      <td className="py-3.5 pr-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${avatarTone}`}
          >
            {getInitials(u.name)}
          </span>
          <div>
            <p className="font-semibold text-zinc-950">{u.name}</p>
            <p className="text-[11px] text-zinc-500">{u.email}</p>
          </div>
        </div>
      </td>
      <td className="py-3.5 pr-3">
        <span
          className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
            u.role === "ADMIN"
              ? "border-red-200 bg-red-50 text-red-900"
              : "border-zinc-200 bg-zinc-100 text-zinc-900"
          }`}
        >
          {u.role}
        </span>
      </td>
      <td className="py-3.5 pr-3 text-zinc-700">
        {u.classLevel ? `Class ${u.classLevel} (${u.classCode}) · PIN ${u.pinCode}` : "—"}
      </td>
    </>
  );
}

export function AdminDashboardClient({
  stats,
  users,
  trashedUsers,
  yearArchives,
  graduatedAlumni,
  suggestedNextYearName,
  lessons,
  safetyConfig,
  currentAdminId,
  initialSection = "OVERVIEW",
}: Props) {
  const router = useRouter();
  const [section, setSection] = useState<AdminSection>(initialSection);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Filters
  const [classFilter, setClassFilter] = useState<number>(0);
  const [lessonSearch, setLessonSearch] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | "STUDENT" | "TEACHER" | "ADMIN">("ALL");

  // Add user state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("STUDENT");
  const [classLevel, setClassLevel] = useState(1);
  const [userSection, setUserSection] = useState<"A" | "B">("A");
  const [pinCode, setPinCode] = useState("6789");
  const [creatingUser, setCreatingUser] = useState(false);
  const [userMsg, setUserMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [accountActionMsg, setAccountActionMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [confirmTrashId, setConfirmTrashId] = useState<string | null>(null);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [trashSearch, setTrashSearch] = useState("");
  const [confirmPermanentId, setConfirmPermanentId] = useState<string | null>(null);
  const [trashMsg, setTrashMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [confirmPromoteUserId, setConfirmPromoteUserId] = useState<string | null>(null);

  // Promotion & rollover state
  const [promoScope, setPromoScope] = useState<"ALL" | "CLASS" | "STUDENT">("ALL");
  const [promoClassLevel, setPromoClassLevel] = useState<number>(1);
  const [promoStudentProfileId, setPromoStudentProfileId] = useState<string>("");
  const [promoStudentSearch, setPromoStudentSearch] = useState<string>("");
  const [promoStudentClassFilter, setPromoStudentClassFilter] = useState<number>(0);
  const [promoNewYearName, setPromoNewYearName] = useState<string>(suggestedNextYearName);
  const [confirmPromotion, setConfirmPromotion] = useState(false);
  const [promoting, setPromoting] = useState(false);
  const [promoError, setPromoError] = useState("");
  const [promoResult, setPromoResult] = useState<{
    academicYearName: string;
    promotedCount: number;
    graduatedCount: number;
    pinChangedCount: number;
    affectedAccounts: Array<{
      studentName: string;
      email: string;
      previousClassLevel: number;
      previousClassCode: string;
      classLevel: number;
      section: string;
      classCode: string;
      pinCode: string;
      pinChanged: boolean;
      graduated: boolean;
    }>;
  } | null>(null);
  const [archiveSearch, setArchiveSearch] = useState("");

  // Safety config state
  const [safety, setSafety] = useState<SafetyConfig>(safetyConfig);
  const [savingSafety, setSavingSafety] = useState(false);
  const [safetyMsg, setSafetyMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Bulk Excel import state
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [importingExcel, setImportingExcel] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [importError, setImportError] = useState("");
  const [importedAccounts, setImportedAccounts] = useState<StudentCredentialRow[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setUserMsg(null);
    setCreatingUser(true);
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, role, classLevel, section: userSection, pinCode }),
    });
    const data = await res.json();
    setCreatingUser(false);
    if (res.ok) {
      setUserMsg({ type: "ok", text: `Created ${role} account for ${name}.` });
      setName("");
      setEmail("");
      router.refresh();
    } else {
      setUserMsg({ type: "err", text: data.error || "Failed to create user." });
    }
  }

  function selectSection(next: AdminSection) {
    setMobileDrawerOpen(false);
    setConfirmTrashId(null);
    setConfirmPermanentId(null);
    setConfirmPromoteUserId(null);
    setConfirmPromotion(false);

    const targetUrl =
      next === "TRASH"
        ? "/admin/trash"
        : next === "OVERVIEW"
          ? "/admin"
          : `/admin?section=${next}`;

    if (initialSection === "TRASH" && next !== "TRASH") {
      router.push(targetUrl);
      return;
    }
    if (initialSection !== "TRASH" && next === "TRASH") {
      router.push("/admin/trash");
      return;
    }

    setSection(next);
    if (typeof window !== "undefined") {
      const currentFull = window.location.pathname + window.location.search;
      if (currentFull !== targetUrl) {
        window.history.replaceState(null, "", targetUrl);
      }
    }
  }

  async function toggleUserActive(u: AdminUserRow) {
    if (u.id === currentAdminId) return;
    setAccountActionMsg(null);
    setBusyUserId(u.id);
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: u.id, isActive: !u.isActive }),
    });
    const data = await res.json().catch(() => ({}));
    setBusyUserId(null);
    if (res.ok) {
      setAccountActionMsg({
        type: "ok",
        text: `${u.name} is now ${!u.isActive ? "Active" : "Disabled"}.`,
      });
      router.refresh();
    } else {
      setAccountActionMsg({ type: "err", text: data.error || "Unable to update account status." });
    }
  }

  async function handleMoveToTrash(u: AdminUserRow) {
    if (u.id === currentAdminId) return;
    setAccountActionMsg(null);
    setBusyUserId(u.id);
    const res = await fetch(`/api/admin/users?id=${encodeURIComponent(u.id)}`, {
      method: "DELETE",
    });
    const data = await res.json().catch(() => ({}));
    setBusyUserId(null);
    setConfirmTrashId(null);
    if (res.ok) {
      setAccountActionMsg({ type: "ok", text: `Moved ${u.name} (${u.email}) to Trash.` });
      router.refresh();
    } else {
      setAccountActionMsg({ type: "err", text: data.error || "Unable to move account to Trash." });
    }
  }

  async function handleRestoreUser(u: AdminTrashedUserRow) {
    setTrashMsg(null);
    setBusyUserId(u.id);
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: u.id, action: "RESTORE" }),
    });
    const data = await res.json().catch(() => ({}));
    setBusyUserId(null);
    if (res.ok) {
      setTrashMsg({ type: "ok", text: `Restored ${u.name} (${u.email}) to active accounts.` });
      router.refresh();
    } else {
      setTrashMsg({ type: "err", text: data.error || "Unable to restore account." });
    }
  }

  async function handlePermanentDelete(u: AdminTrashedUserRow) {
    setTrashMsg(null);
    setBusyUserId(u.id);
    const res = await fetch(`/api/admin/users?id=${encodeURIComponent(u.id)}&permanent=true`, {
      method: "DELETE",
    });
    const data = await res.json().catch(() => ({}));
    setBusyUserId(null);
    setConfirmPermanentId(null);
    if (res.ok) {
      setTrashMsg({ type: "ok", text: `Permanently deleted ${u.name} (${u.email}).` });
      router.refresh();
    } else {
      setTrashMsg({ type: "err", text: data.error || "Unable to delete account permanently." });
    }
  }

  async function runPromotion(payload: {
    scope: "ALL" | "CLASS" | "STUDENT";
    fromClassLevel?: number;
    studentProfileId?: string;
    newAcademicYearName?: string;
  }): Promise<{ ok: boolean; error?: string; result?: NonNullable<typeof promoResult> }> {
    setPromoting(true);
    setPromoError("");
    const res = await fetch("/api/admin/promote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    setPromoting(false);
    setConfirmPromotion(false);
    if (!res.ok) {
      const msg = data.error || "Unable to complete student promotion.";
      setPromoError(msg);
      return { ok: false, error: msg };
    }
    const result = {
      academicYearName: data.academicYearName,
      promotedCount: Number(data.promotedCount ?? 0),
      graduatedCount: Number(data.graduatedCount ?? 0),
      pinChangedCount: Number(data.pinChangedCount ?? 0),
      affectedAccounts: Array.isArray(data.affectedAccounts) ? data.affectedAccounts : [],
    };
    setPromoResult(result);
    if (result.academicYearName && result.academicYearName !== stats.academicYearName) {
      setPromoNewYearName(result.academicYearName);
    }
    router.refresh();
    return { ok: true, result };
  }

  async function handlePromoteSingleUser(u: AdminUserRow) {
    if (!u.studentProfileId) return;
    setAccountActionMsg(null);
    setBusyUserId(u.id);
    const res = await runPromotion({
      scope: "STUDENT",
      studentProfileId: u.studentProfileId,
    });
    setBusyUserId(null);
    setConfirmPromoteUserId(null);
    if (res.ok && res.result) {
      const first = res.result.affectedAccounts[0];
      if (first?.graduated) {
        setAccountActionMsg({
          type: "ok",
          text: `${u.name} graduated Class 5 and moved to Graduated Alumni with records archived.`,
        });
      } else if (first) {
        setAccountActionMsg({
          type: "ok",
          text: `Promoted ${u.name} from ${first.previousClassCode} to ${first.classCode} (PIN ${first.pinCode}). Past class data preserved.`,
        });
      }
    } else {
      setAccountActionMsg({
        type: "err",
        text: res.error || "Unable to promote student.",
      });
    }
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
    setSafetyMsg(null);
    setSavingSafety(true);
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: "ai_safety", value: safety }),
    });
    setSavingSafety(false);
    if (res.ok) {
      setSafetyMsg({ type: "ok", text: "Saved AI safety and guardrail settings." });
      router.refresh();
    } else {
      setSafetyMsg({ type: "err", text: "Unable to save safety settings." });
    }
  }

  async function handleDownloadCredentialsPdf(
    rows: StudentCredentialRow[],
    academicYearOverride?: string
  ) {
    if (rows.length === 0) return;
    setDownloadingPdf(true);
    setImportError("");
    try {
      const res = await fetch("/api/admin/students/credentials-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accounts: rows,
          academicYearName: academicYearOverride || stats.academicYearName,
          loginUrl: `${window.location.origin}/login`,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setImportError(err.error || "Unable to generate credentials PDF.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `wordzenai-student-credentials-${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setImportError("Unable to download credentials PDF. Please click Download Credentials PDF.");
    } finally {
      setDownloadingPdf(false);
    }
  }

  async function handleBulkImport(e: React.FormEvent) {
    e.preventDefault();
    if (!excelFile) {
      setImportError("Please select an Excel (.xlsx, .xls) or CSV file first.");
      return;
    }
    setImportError("");
    setImportingExcel(true);

    try {
      const formData = new FormData();
      formData.append("file", excelFile);

      const res = await fetch("/api/admin/students/import", {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setImportError(data.error || "Unable to import students from this file.");
        setImportingExcel(false);
        return;
      }

      const accounts = Array.isArray(data.accounts)
        ? (data.accounts as StudentCredentialRow[])
        : [];
      setImportedAccounts(accounts);
      setExcelFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      router.refresh();

      if (accounts.length > 0) {
        await handleDownloadCredentialsPdf(accounts);
      }
    } catch {
      setImportError("Network error while uploading Excel roster. Please try again.");
    } finally {
      setImportingExcel(false);
    }
  }

  const filteredLessons = useMemo(() => {
    const q = lessonSearch.trim().toLowerCase();
    return lessons.filter((l) => {
      if (classFilter !== 0 && l.classLevel !== classFilter) return false;
      if (!q) return true;
      const weekTag = `m${getMonthInfoForWeek(l.weekNumber).monthNumber}-w${l.weekNumber}`;
      return (
        l.title.toLowerCase().includes(q) ||
        TOPICS[l.topicType].shortLabel.toLowerCase().includes(q) ||
        weekTag.includes(q) ||
        `week ${l.weekNumber}`.includes(q)
      );
    });
  }, [lessons, classFilter, lessonSearch]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.classCode?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [users, roleFilter, userSearch]);

  const filteredTrashedUsers = useMemo(() => {
    const q = trashSearch.trim().toLowerCase();
    return trashedUsers.filter((u) => {
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        (u.classCode?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [trashedUsers, trashSearch]);

  const activeStudentsList = useMemo(
    () => users.filter((u) => u.role === "STUDENT" && u.studentProfileId && u.classLevel !== null),
    [users]
  );

  const filteredPromoStudents = useMemo(() => {
    const q = promoStudentSearch.trim().toLowerCase();
    return activeStudentsList.filter((st) => {
      if (promoStudentClassFilter !== 0 && st.classLevel !== promoStudentClassFilter) {
        return false;
      }
      if (!q) return true;
      return (
        st.name.toLowerCase().includes(q) ||
        st.email.toLowerCase().includes(q) ||
        (st.classCode?.toLowerCase().includes(q) ?? false) ||
        (st.pinCode?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [activeStudentsList, promoStudentClassFilter, promoStudentSearch]);

  const selectedPromoStudent = useMemo(() => {
    if (filteredPromoStudents.length === 0) return null;
    return (
      filteredPromoStudents.find((u) => u.studentProfileId === promoStudentProfileId) ??
      filteredPromoStudents[0]
    );
  }, [filteredPromoStudents, promoStudentProfileId]);

  const promoTargetStudents = useMemo(() => {
    if (promoScope === "ALL") return activeStudentsList;
    if (promoScope === "CLASS") {
      return activeStudentsList.filter((u) => u.classLevel === promoClassLevel);
    }
    return selectedPromoStudent ? [selectedPromoStudent] : [];
  }, [activeStudentsList, promoScope, promoClassLevel, selectedPromoStudent]);

  const promoAdvancingCount = promoTargetStudents.filter((u) => (u.classLevel ?? 1) < 5).length;
  const promoGraduatingCount = promoTargetStudents.filter((u) => (u.classLevel ?? 1) >= 5).length;

  const filteredArchives = useMemo(() => {
    const q = archiveSearch.trim().toLowerCase();
    return yearArchives.filter((ar) => {
      if (!q) return true;
      return (
        ar.studentName.toLowerCase().includes(q) ||
        ar.studentEmail.toLowerCase().includes(q) ||
        ar.academicYearName.toLowerCase().includes(q) ||
        ar.classCode.toLowerCase().includes(q)
      );
    });
  }, [yearArchives, archiveSearch]);

  const NAV_GROUPS: Array<{
    group: string;
    items: Array<{
      key: AdminSection;
      label: string;
      description: string;
      icon: typeof LayoutGrid;
      badge?: number;
    }>;
  }> = [
    {
      group: "Platform",
      items: [
        {
          key: "OVERVIEW",
          label: "Coverage Matrix",
          description: "Inspect published lesson distribution across Classes 1–5 and all 9 skill domains",
          icon: LayoutGrid,
        },
        {
          key: "CURRICULUM",
          label: "Curriculum CMS",
          description: "Search, filter, and publish or hide lessons across the 52-week catalog",
          icon: BookOpen,
          badge: lessons.length,
        },
      ],
    },
    {
      group: "Governance",
      items: [
        {
          key: "USERS",
          label: "Users & PINs",
          description: "Provision Admin, Teacher, and Student accounts and manage classroom access",
          icon: Users,
          badge: users.length,
        },
        {
          key: "IMPORT",
          label: "Bulk Excel Import",
          description: "Upload Excel rosters (Name, Class, Section) to auto-create student accounts & PDF logins",
          icon: FileSpreadsheet,
          badge: importedAccounts.length > 0 ? importedAccounts.length : undefined,
        },
        {
          key: "PROMOTION",
          label: "Promotion & Rollover",
          description: "Promote classes into the next academic year while soft-archiving past class records",
          icon: ArrowUpCircle,
          badge: yearArchives.length > 0 ? yearArchives.length : undefined,
        },
        {
          key: "TRASH",
          label: "Trash",
          description: "Restore soft-deleted accounts or permanently remove them from the platform",
          icon: Trash2,
          badge: trashedUsers.length,
        },
        {
          key: "SAFETY",
          label: "AI Safety Guardrails",
          description: "Configure child-safe content filters, conversation limits, and transcript rules",
          icon: ShieldCheck,
        },
      ],
    },
  ];

  const allNavItems = NAV_GROUPS.flatMap((g) => g.items);
  const currentNav = allNavItems.find((item) => item.key === section) ?? allNavItems[0];

  function renderSidebarBody(isExpanded: boolean) {
    return (
      <div className="flex h-full flex-col justify-between p-3">
        <div className="space-y-5">
          {/* Sidebar Header */}
          {isExpanded ? (
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-red-900">
                    Admin Console
                  </p>
                  <p className="mt-0.5 text-xs font-bold text-zinc-950">System Governance</p>
                </div>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-red-900 text-xs font-bold text-white">
                  A
                </span>
              </div>
              <p className="mt-2 border-t border-zinc-200 pt-2 text-[11px] font-medium text-zinc-600">
                {stats.academicYearName}
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              title="Expand Admin Console sidebar"
              className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-red-900 text-xs font-bold text-white hover:bg-red-950 transition"
            >
              A
            </button>
          )}

          {/* Navigation Groups */}
          <div className="space-y-4">
            {NAV_GROUPS.map((grp) => (
              <div key={grp.group} className="space-y-1">
                {isExpanded && (
                  <p className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    {grp.group}
                  </p>
                )}
                {grp.items.map((item) => {
                  const Icon = item.icon;
                  const active = section === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      title={item.label}
                      onClick={() => selectSection(item.key)}
                      className={`relative flex w-full items-center rounded-lg transition ${
                        isExpanded
                          ? "justify-between px-3 py-2.5 text-xs font-semibold"
                          : "justify-center p-2.5"
                      } ${
                        active
                          ? "bg-red-900 text-white shadow-2xs"
                          : "text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 shrink-0" />
                        {isExpanded && <span>{item.label}</span>}
                      </span>
                      {isExpanded && item.badge !== undefined && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            active
                              ? "bg-white/20 text-white"
                              : "border border-zinc-200 bg-zinc-100 text-zinc-800"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                      {!isExpanded && item.badge !== undefined && !active && (
                        <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-red-900" />
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {isExpanded && (
          <div className="rounded-xl border border-zinc-900 bg-zinc-950 p-3.5 text-white">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold">WordZenAI Master</p>
              <span className="h-2 w-2 rounded-full bg-red-700" />
            </div>
            <p className="mt-1 text-[11px] text-zinc-300">
              {stats.lessons} published · {users.filter((u) => u.isActive).length} active accounts
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex w-full min-h-[calc(100vh-61px)] bg-zinc-50 text-zinc-950">
      {/* Flush Collapsible Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 border-r border-zinc-200 bg-white transition-all duration-200 ${
          sidebarOpen ? "w-64" : "w-[72px]"
        }`}
      >
        <div className="sticky top-[61px] h-[calc(100vh-61px)] overflow-y-auto">
          {renderSidebarBody(sidebarOpen)}
        </div>
      </aside>

      {/* Mobile Slide-Over Sidebar Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 overflow-y-auto border-r border-zinc-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
              <span className="text-sm font-bold text-zinc-950">Admin Console</span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}

      {/* Main Executive Workspace */}
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 space-y-6">
        {/* Top Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white px-5 py-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-100 lg:hidden"
              title="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className="hidden lg:inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-100 transition"
              title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            >
              {sidebarOpen ? (
                <PanelLeftClose className="h-4 w-4" />
              ) : (
                <PanelLeftOpen className="h-4 w-4" />
              )}
            </button>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
                {currentNav.label}
              </h1>
              <p className="text-xs text-zinc-500">{currentNav.description}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => selectSection("IMPORT")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-900 hover:bg-zinc-100 transition"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-red-900" /> Import Excel
            </button>
            <button
              type="button"
              onClick={() => selectSection("PROMOTION")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-900 hover:bg-zinc-100 transition"
            >
              <ArrowUpCircle className="h-3.5 w-3.5 text-red-900" /> Promote Year
            </button>
            <button
              type="button"
              onClick={() => selectSection("TRASH")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-900 hover:bg-zinc-100 transition"
            >
              <Trash2 className="h-3.5 w-3.5 text-red-900" /> Trash ({trashedUsers.length})
            </button>
            <button
              type="button"
              onClick={() => selectSection("SAFETY")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-900 hover:bg-zinc-100 transition"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-red-900" /> AI Guardrails
            </button>
            <button
              type="button"
              onClick={() => selectSection("USERS")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-900 px-4 py-2 text-xs font-semibold text-white hover:bg-red-950 transition"
            >
              <UserPlus className="h-3.5 w-3.5" /> Add Account
            </button>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Students (C1–C5)
              </p>
              <GraduationCap className="h-4 w-4 text-zinc-700" />
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight text-zinc-950">{stats.students}</p>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Teachers
              </p>
              <UserCheck className="h-4 w-4 text-zinc-700" />
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight text-zinc-950">{stats.teachers}</p>
          </div>

          <div className="rounded-2xl border border-zinc-200 border-t-2 border-t-red-900 bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-red-900">
                Published Lessons
              </p>
              <BookOpen className="h-4 w-4 text-red-900" />
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight text-red-900">{stats.lessons}</p>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Student Attempts
              </p>
              <CheckCircle2 className="h-4 w-4 text-zinc-700" />
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight text-zinc-950">{stats.attempts}</p>
          </div>
        </div>

        {/* 1. COVERAGE MATRIX */}
        {section === "OVERVIEW" && (
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 overflow-x-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-zinc-200">
              <div>
                <h2 className="text-base font-bold text-zinc-950">
                  Class 1–5 Across All 9 Skill Topics
                </h2>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Active published lessons per class tier across the 52-week curriculum.
                </p>
              </div>
              <span className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-900">
                {stats.lessons} Total Active
              </span>
            </div>

            <table className="mt-4 w-full min-w-[700px] text-left text-xs">
              <thead>
                <tr className="bg-zinc-950 text-white">
                  <th className="rounded-l-lg px-4 py-3 font-semibold uppercase tracking-wide">
                    Skill Domain
                  </th>
                  {[1, 2, 3, 4, 5].map((c, idx) => (
                    <th
                      key={c}
                      className={`px-4 py-3 font-semibold uppercase tracking-wide ${
                        idx === 4 ? "rounded-r-lg" : ""
                      }`}
                    >
                      Class {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {TOPIC_LIST.map((t) => (
                  <tr key={t.type} className="hover:bg-zinc-50 transition">
                    <td className="px-4 py-3.5 font-semibold text-zinc-950">{t.label}</td>
                    {[1, 2, 3, 4, 5].map((c) => {
                      const count = lessons.filter(
                        (l) => l.classLevel === c && l.topicType === t.type && l.isPublished
                      ).length;
                      return (
                        <td key={c} className="px-4 py-3.5">
                          <span
                            className={`inline-block rounded-md border px-2.5 py-0.5 text-xs font-semibold ${
                              count > 0
                                ? "border-zinc-200 bg-zinc-50 text-zinc-900"
                                : "border-red-200 bg-red-50 text-red-900"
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

        {/* 2. CURRICULUM CMS */}
        {section === "CURRICULUM" && (
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-base font-bold text-zinc-950">
                  <BookOpen className="h-4 w-4 text-red-900" />
                  Curriculum Master Lessons
                </h2>
                <p className="text-xs text-zinc-500">
                  Showing {filteredLessons.length} of {lessons.length} lessons
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    value={lessonSearch}
                    onChange={(e) => setLessonSearch(e.target.value)}
                    placeholder="Search title, topic, M1-W1..."
                    className="w-56 rounded-lg border border-zinc-200 bg-zinc-50 py-1.5 pl-8 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-red-900 focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="flex gap-1">
                  {[0, 1, 2, 3, 4, 5].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setClassFilter(c)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        classFilter === c
                          ? "bg-red-900 text-white"
                          : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
                      }`}
                    >
                      {c === 0 ? "All" : `C${c}`}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 uppercase text-zinc-500">
                    <th className="py-3 pr-3 font-semibold">Class / Month-Week</th>
                    <th className="py-3 pr-3 font-semibold">Topic</th>
                    <th className="py-3 pr-3 font-semibold">Title</th>
                    <th className="py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {filteredLessons.map((l) => (
                    <tr key={l.id} className="hover:bg-zinc-50 transition">
                      <td className="py-3 pr-3 font-semibold text-zinc-900">
                        Class {l.classLevel} · M{getMonthInfoForWeek(l.weekNumber).monthNumber}-W
                        {l.weekNumber}
                      </td>
                      <td className="py-3 pr-3">
                        <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-medium text-zinc-800">
                          {TOPICS[l.topicType].shortLabel}
                        </span>
                      </td>
                      <td className="py-3 pr-3 font-semibold text-zinc-950">
                        {l.title}
                        {l.isCustom && (
                          <span className="ml-2 rounded border border-red-200 bg-red-50 px-1.5 py-0.5 text-[10px] font-semibold text-red-900">
                            Teacher Custom
                          </span>
                        )}
                      </td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() => toggleLessonPublish(l)}
                          className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                            l.isPublished
                              ? "bg-zinc-950 text-white hover:bg-zinc-800"
                              : "border border-red-200 bg-red-50 text-red-900 hover:bg-red-100"
                          }`}
                        >
                          {l.isPublished ? "Published" : "Hidden"}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredLessons.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-xs text-zinc-500">
                        No lessons match your current filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. USERS & PINS */}
        {section === "USERS" && (
          <div className="grid gap-6 xl:grid-cols-12">
            <form
              onSubmit={handleCreateUser}
              className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4 xl:col-span-4 self-start"
            >
              <div className="border-b border-zinc-200 pb-3">
                <h2 className="flex items-center gap-2 text-base font-bold text-zinc-950">
                  <UserPlus className="h-4 w-4 text-red-900" /> Add User Account
                </h2>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Default demo password: <span className="font-mono font-semibold">demo123</span>
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Arjun Mehta"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-950 focus:border-red-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="user@wordzen.ai"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-950 focus:border-red-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700">Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-semibold text-zinc-950 focus:border-red-900 focus:outline-none"
                >
                  <option value="STUDENT">Student (Class 1–5)</option>
                  <option value="TEACHER">Teacher</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>

              {(role === "STUDENT" || role === "TEACHER") && (
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-600">Class</label>
                    <select
                      value={classLevel}
                      onChange={(e) => setClassLevel(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs font-semibold text-zinc-950 focus:border-red-900 focus:outline-none"
                    >
                      {[1, 2, 3, 4, 5].map((c) => (
                        <option key={c} value={c}>
                          Class {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-600">Section</label>
                    <select
                      value={userSection}
                      onChange={(e) => setUserSection(e.target.value as "A" | "B")}
                      className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs font-semibold text-zinc-950 focus:border-red-900 focus:outline-none"
                    >
                      <option value="A">Sec A</option>
                      <option value="B">Sec B</option>
                    </select>
                  </div>
                  {role === "STUDENT" && (
                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-600">PIN</label>
                      <input
                        type="text"
                        maxLength={4}
                        placeholder="6789"
                        value={pinCode}
                        onChange={(e) => setPinCode(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-zinc-200 px-2.5 py-2 text-xs font-bold text-zinc-950 focus:border-red-900 focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={creatingUser}
                className="w-full rounded-lg bg-red-900 py-2.5 text-sm font-semibold text-white hover:bg-red-950 disabled:opacity-50 transition"
              >
                {creatingUser ? "Creating..." : "Create Account (pw: demo123)"}
              </button>

              {userMsg && (
                <p
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                    userMsg.type === "ok"
                      ? "border-zinc-200 bg-zinc-50 text-zinc-900"
                      : "border-red-200 bg-red-50 text-red-900"
                  }`}
                >
                  {userMsg.text}
                </p>
              )}

              <div className="border-t border-zinc-200 pt-3">
                <button
                  type="button"
                  onClick={() => selectSection("IMPORT")}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-zinc-50 py-2 text-xs font-semibold text-zinc-900 hover:bg-zinc-100 transition"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 text-red-900" />
                  Need many students? Bulk Import Excel
                </button>
              </div>
            </form>

            <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4 overflow-x-auto xl:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-base font-bold text-zinc-950">
                  <Users className="h-4 w-4 text-zinc-900" />
                  All Platform Accounts ({filteredUsers.length})
                </h2>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                    <input
                      type="text"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Search name, email, C1-A..."
                      className="w-48 rounded-lg border border-zinc-200 bg-zinc-50 py-1.5 pl-8 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-red-900 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {(["ALL", "STUDENT", "TEACHER", "ADMIN"] as const).map((rf) => (
                      <button
                        key={rf}
                        type="button"
                        onClick={() => setRoleFilter(rf)}
                        className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                          roleFilter === rf
                            ? "bg-zinc-950 text-white"
                            : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
                        }`}
                      >
                        {rf === "ALL" ? "All" : rf}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => selectSection("TRASH")}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-semibold text-red-900 hover:bg-red-100 transition"
                    >
                      <Trash2 className="h-3 w-3" /> Trash ({trashedUsers.length})
                    </button>
                  </div>
                </div>
              </div>

              {accountActionMsg && (
                <div
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs font-semibold ${
                    accountActionMsg.type === "ok"
                      ? "border-zinc-200 bg-zinc-50 text-zinc-900"
                      : "border-red-200 bg-red-50 text-red-900"
                  }`}
                >
                  <span>{accountActionMsg.text}</span>
                  {accountActionMsg.type === "ok" && trashedUsers.length > 0 && (
                    <button
                      type="button"
                      onClick={() => selectSection("TRASH")}
                      className="text-red-900 underline underline-offset-2 hover:text-red-950"
                    >
                      Open Trash
                    </button>
                  )}
                </div>
              )}

              <table className="w-full min-w-[640px] text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 uppercase text-zinc-500">
                    <th className="py-3 pr-3 font-semibold">Account</th>
                    <th className="py-3 pr-3 font-semibold">Role</th>
                    <th className="py-3 pr-3 font-semibold">Class / PIN</th>
                    <th className="py-3 pr-3 font-semibold">Status</th>
                    <th className="py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {filteredUsers.map((u) => {
                    const isSelf = u.id === currentAdminId;
                    const isBusy = busyUserId === u.id;
                    const confirmingDelete = confirmTrashId === u.id;
                    const confirmingPromote = confirmPromoteUserId === u.id;
                    const canPromote = u.role === "STUDENT" && Boolean(u.studentProfileId);
                    return (
                      <tr key={u.id} className="hover:bg-zinc-50 transition">
                        <AccountSummaryCells u={u} />
                        <td className="py-3.5 pr-3">
                          <button
                            type="button"
                            disabled={isSelf || isBusy}
                            onClick={() => toggleUserActive(u)}
                            title={isSelf ? "You cannot disable your own active admin account" : undefined}
                            className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                              isSelf ? "cursor-not-allowed opacity-60 " : ""
                            }${
                              u.isActive
                                ? "bg-zinc-950 text-white hover:bg-zinc-800"
                                : "border border-red-200 bg-red-50 text-red-900 hover:bg-red-100"
                            }`}
                          >
                            {u.isActive ? "Active" : "Disabled"}
                          </button>
                        </td>
                        <td className="py-3.5 text-right">
                          {isSelf ? (
                            <span className="text-[11px] font-medium text-zinc-400">Signed in</span>
                          ) : confirmingDelete ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleMoveToTrash(u)}
                                className="rounded-md bg-red-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-950 disabled:opacity-50 transition"
                              >
                                {isBusy ? "Moving..." : "Confirm Delete"}
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setConfirmTrashId(null)}
                                className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-100 transition"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : confirmingPromote ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handlePromoteSingleUser(u)}
                                className="rounded-md bg-zinc-950 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-zinc-800 disabled:opacity-50 transition"
                              >
                                {isBusy
                                  ? "Archiving..."
                                  : u.classLevel === 5
                                    ? "Confirm Graduate"
                                    : `Confirm C${(u.classLevel ?? 1) + 1}`}
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setConfirmPromoteUserId(null)}
                                className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-100 transition"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              {canPromote && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => {
                                    setConfirmTrashId(null);
                                    setConfirmPromoteUserId(u.id);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-900 hover:bg-zinc-100 disabled:opacity-50 transition"
                                >
                                  <ArrowUpCircle className="h-3 w-3 text-red-900" />
                                  {u.classLevel === 5 ? "Graduate" : "Promote"}
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => {
                                  setConfirmPromoteUserId(null);
                                  setConfirmTrashId(u.id);
                                }}
                                className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-900 hover:bg-red-100 disabled:opacity-50 transition"
                              >
                                <Trash2 className="h-3 w-3" /> Delete
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-xs text-zinc-500">
                        No accounts match your search filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. BULK EXCEL IMPORT */}
        {section === "IMPORT" && (
          <div className="grid gap-6 xl:grid-cols-12">
            <form
              onSubmit={handleBulkImport}
              className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4 xl:col-span-5 self-start"
            >
              <div className="flex items-start justify-between gap-3 border-b border-zinc-200 pb-4">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-bold text-zinc-950">
                    <FileSpreadsheet className="h-4 w-4 text-red-900" />
                    Import Students from Excel
                  </h2>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    Creates student accounts in real time and prepares a printable login PDF.
                  </p>
                </div>
                <a
                  href="/api/admin/students/template"
                  download
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 hover:bg-zinc-100 transition"
                >
                  <Download className="h-3.5 w-3.5 text-red-900" />
                  Sample .xlsx
                </a>
              </div>

              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-xs text-zinc-700 space-y-1.5">
                <p className="font-semibold text-zinc-950">Required Excel Columns</p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded border border-zinc-300 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-zinc-900">
                    Student Name
                  </span>
                  <span className="rounded border border-zinc-300 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-zinc-900">
                    Class (1–5)
                  </span>
                  <span className="rounded border border-zinc-300 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-zinc-900">
                    Section (A or B)
                  </span>
                </div>
                <p className="text-[11px] text-zinc-500">
                  Unique emails, random passwords, and Class PINs are generated automatically
                  unless custom Email/Password columns are included.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Select Excel File (.xlsx, .xls, or .csv)
                </label>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50/70 px-4 py-7 text-center hover:border-red-900 hover:bg-red-50/30 transition">
                  <Upload className="h-6 w-6 text-red-900" />
                  <span className="mt-2 text-xs font-semibold text-zinc-900">
                    {excelFile ? excelFile.name : "Choose an Excel or CSV file"}
                  </span>
                  <span className="mt-0.5 text-[11px] text-zinc-500">
                    {excelFile
                      ? `${Math.max(1, Math.round(excelFile.size / 1024))} KB selected`
                      : "Max 300 students per batch · Up to 5 MB"}
                  </span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={(e) => {
                      const picked = e.target.files?.[0] ?? null;
                      setExcelFile(picked);
                      setImportError("");
                    }}
                    className="sr-only"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={importingExcel || !excelFile}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-red-900 py-2.5 text-sm font-semibold text-white hover:bg-red-950 disabled:opacity-50 transition"
              >
                <FileSpreadsheet className="h-4 w-4" />
                {importingExcel ? "Creating Accounts..." : "Create Accounts & Download PDF"}
              </button>

              {importError && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-900">
                  {importError}
                </p>
              )}
            </form>

            <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4 overflow-x-auto xl:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4">
                <div>
                  <h2 className="text-base font-bold text-zinc-950">
                    Generated Student Credentials
                  </h2>
                  <p className="text-xs text-zinc-500">
                    {importedAccounts.length > 0
                      ? "Accounts created live. Download the PDF now—passwords are encrypted in the database."
                      : "Upload an Excel roster to preview and download student login credentials."}
                  </p>
                </div>

                {importedAccounts.length > 0 && (
                  <button
                    type="button"
                    disabled={downloadingPdf}
                    onClick={() => handleDownloadCredentialsPdf(importedAccounts)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-red-900 px-4 py-2 text-xs font-semibold text-white hover:bg-red-950 disabled:opacity-50 transition"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {downloadingPdf ? "Preparing PDF..." : "Download Credentials PDF"}
                  </button>
                )}
              </div>

              {importedAccounts.length === 0 ? (
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-8 text-center space-y-2">
                  <p className="text-sm font-semibold text-zinc-900">No Batch Imported Yet</p>
                  <p className="text-xs text-zinc-500 max-w-md mx-auto">
                    Upload an Excel sheet with columns{" "}
                    <strong className="text-zinc-900">Student Name</strong>,{" "}
                    <strong className="text-zinc-900">Class</strong>, and{" "}
                    <strong className="text-zinc-900">Section</strong>. Every generated PDF
                    includes Student Name, Class, Section, Email, Password, and Class PIN.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-900 bg-zinc-950 px-4 py-3 text-xs text-white">
                    <span className="font-semibold">
                      {importedAccounts.length} Student{" "}
                      {importedAccounts.length === 1 ? "Account" : "Accounts"} Provisioned in
                      Real Time
                    </span>
                    <span className="rounded border border-red-800 bg-red-950 px-2.5 py-0.5 text-[11px] font-semibold text-red-100">
                      PDF Ready
                    </span>
                  </div>

                  <table className="w-full min-w-[600px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-zinc-200 uppercase text-zinc-500">
                        <th className="py-2.5 pr-3 font-semibold">#</th>
                        <th className="py-2.5 pr-3 font-semibold">Student Name</th>
                        <th className="py-2.5 pr-3 font-semibold">Class</th>
                        <th className="py-2.5 pr-3 font-semibold">Section</th>
                        <th className="py-2.5 pr-3 font-semibold">Email</th>
                        <th className="py-2.5 pr-3 font-semibold">Password</th>
                        <th className="py-2.5 font-semibold">PIN</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {importedAccounts.map((acc, idx) => (
                        <tr key={acc.email} className="hover:bg-zinc-50">
                          <td className="py-3 pr-3 text-zinc-500">{idx + 1}</td>
                          <td className="py-3 pr-3 font-semibold text-zinc-950">{acc.name}</td>
                          <td className="py-3 pr-3 text-zinc-800">Class {acc.classLevel}</td>
                          <td className="py-3 pr-3 font-semibold text-zinc-900">{acc.section}</td>
                          <td className="py-3 pr-3 font-mono text-[11px] text-zinc-700">
                            {acc.email}
                          </td>
                          <td className="py-3 pr-3 font-mono font-bold text-red-900">
                            {acc.password}
                          </td>
                          <td className="py-3 font-mono text-[11px] text-zinc-700">
                            {acc.classCode} · {acc.pinCode}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}
            </div>
          </div>
        )}

        {/* 5. AI SAFETY GUARDRAILS */}
        {section === "SAFETY" && (
          <div className="grid gap-6 xl:grid-cols-12">
            <form
              onSubmit={saveSafety}
              className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4 xl:col-span-8"
            >
              <div className="flex items-center gap-3 border-b border-zinc-200 pb-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-900">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-zinc-950">
                    Child-Safe AI Guardrails
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Control moderation, encouragement tone, and speaking boundaries across Classes 1–5.
                  </p>
                </div>
              </div>

              <label className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50/60 p-4 text-sm font-semibold text-zinc-900 cursor-pointer hover:bg-zinc-50">
                <span>Enable Kid-Safe Content &amp; Topic Filter (Classes 1–5)</span>
                <input
                  type="checkbox"
                  checked={safety.childSafeFilterEnabled}
                  onChange={(e) =>
                    setSafety((s) => ({ ...s, childSafeFilterEnabled: e.target.checked }))
                  }
                  className="h-4 w-4 accent-red-900"
                />
              </label>

              <label className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50/60 p-4 text-sm font-semibold text-zinc-900 cursor-pointer hover:bg-zinc-50">
                <span>Enforce Warm, Encouraging Tutor Feedback Only</span>
                <input
                  type="checkbox"
                  checked={safety.encouragingToneOnly}
                  onChange={(e) =>
                    setSafety((s) => ({ ...s, encouragingToneOnly: e.target.checked }))
                  }
                  className="h-4 w-4 accent-red-900"
                />
              </label>

              <label className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50/60 p-4 text-sm font-semibold text-zinc-900 cursor-pointer hover:bg-zinc-50">
                <span>Allow Teacher Transcript/Audio Review</span>
                <input
                  type="checkbox"
                  checked={safety.allowAudioRecordingPlayback}
                  onChange={(e) =>
                    setSafety((s) => ({ ...s, allowAudioRecordingPlayback: e.target.checked }))
                  }
                  className="h-4 w-4 accent-red-900"
                />
              </label>

              <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50/60 p-4 text-sm font-semibold text-zinc-900">
                <span>Max AI Conversation Turns per Lesson</span>
                <input
                  type="number"
                  min={3}
                  max={12}
                  value={safety.maxConversationTurns}
                  onChange={(e) =>
                    setSafety((s) => ({ ...s, maxConversationTurns: Number(e.target.value) }))
                  }
                  className="w-20 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-center font-bold text-zinc-950 focus:border-red-900 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={savingSafety}
                  className="rounded-lg bg-red-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-red-950 disabled:opacity-50 transition"
                >
                  {savingSafety ? "Saving..." : "Save Safety Settings"}
                </button>
                {safetyMsg && (
                  <p
                    className={`text-xs font-semibold ${
                      safetyMsg.type === "ok" ? "text-zinc-900" : "text-red-900"
                    }`}
                  >
                    {safetyMsg.text}
                  </p>
                )}
              </div>
            </form>

            <div className="rounded-2xl border border-zinc-200 bg-zinc-950 p-6 text-white space-y-4 xl:col-span-4 self-start">
              <div className="inline-flex rounded-lg border border-red-800 bg-red-950/80 px-2.5 py-1 text-[11px] font-semibold text-red-100">
                Active Policy Summary
              </div>
              <h3 className="text-base font-bold">Student AI Protection</h3>
              <ul className="space-y-2.5 text-xs text-zinc-300">
                <li className="flex items-center justify-between border-b border-zinc-800 pb-2">
                  <span>Content Filter</span>
                  <strong className="text-white">
                    {safety.childSafeFilterEnabled ? "Enabled" : "Off"}
                  </strong>
                </li>
                <li className="flex items-center justify-between border-b border-zinc-800 pb-2">
                  <span>Encouraging Tone</span>
                  <strong className="text-white">
                    {safety.encouragingToneOnly ? "Enforced" : "Standard"}
                  </strong>
                </li>
                <li className="flex items-center justify-between border-b border-zinc-800 pb-2">
                  <span>Teacher Review Access</span>
                  <strong className="text-white">
                    {safety.allowAudioRecordingPlayback ? "Allowed" : "Restricted"}
                  </strong>
                </li>
                <li className="flex items-center justify-between">
                  <span>Conversation Cap</span>
                  <strong className="text-white">{safety.maxConversationTurns} turns</strong>
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* 6. TRASH */}
        {section === "TRASH" && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-red-200 bg-red-50/70 px-5 py-4 text-xs text-zinc-800 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="font-bold text-red-900">Deleted Accounts Quarantine</p>
                <p className="text-zinc-700">
                  Accounts in Trash cannot sign in and are hidden from active metrics, rosters, and
                  leaderboards. Restore to reactivate access, or use Delete Forever to erase the
                  account record permanently while keeping custom lessons intact.
                </p>
              </div>
              <button
                type="button"
                onClick={() => selectSection("USERS")}
                className="rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-900 hover:bg-zinc-100 transition"
              >
                Back to Users & PINs
              </button>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4 overflow-x-auto">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-base font-bold text-zinc-950">
                  <Trash2 className="h-4 w-4 text-red-900" />
                  Trashed Accounts ({filteredTrashedUsers.length})
                </h2>

                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    value={trashSearch}
                    onChange={(e) => setTrashSearch(e.target.value)}
                    placeholder="Search deleted accounts..."
                    className="w-60 rounded-lg border border-zinc-200 bg-zinc-50 py-1.5 pl-8 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-red-900 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {trashMsg && (
                <div
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                    trashMsg.type === "ok"
                      ? "border-zinc-200 bg-zinc-50 text-zinc-900"
                      : "border-red-200 bg-red-50 text-red-900"
                  }`}
                >
                  {trashMsg.text}
                </div>
              )}

              <table className="w-full min-w-[660px] text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 uppercase text-zinc-500">
                    <th className="py-3 pr-3 font-semibold">Account</th>
                    <th className="py-3 pr-3 font-semibold">Role</th>
                    <th className="py-3 pr-3 font-semibold">Class / PIN</th>
                    <th className="py-3 pr-3 font-semibold">Deleted On</th>
                    <th className="py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {filteredTrashedUsers.map((u) => {
                    const isBusy = busyUserId === u.id;
                    const confirmingForever = confirmPermanentId === u.id;
                    return (
                      <tr key={u.id} className="hover:bg-zinc-50 transition">
                        <AccountSummaryCells u={u} muted />
                        <td className="py-3.5 pr-3 text-zinc-600">
                          {formatDisplayDate(u.deletedAt)}
                        </td>
                        <td className="py-3.5 text-right">
                          {confirmingForever ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handlePermanentDelete(u)}
                                className="rounded-md bg-red-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-950 disabled:opacity-50 transition"
                              >
                                {isBusy ? "Deleting..." : "Confirm Permanent Delete"}
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setConfirmPermanentId(null)}
                                className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-100 transition"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleRestoreUser(u)}
                                className="inline-flex items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-950 hover:bg-zinc-100 disabled:opacity-50 transition"
                              >
                                <RotateCcw className="h-3 w-3" /> Restore
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setConfirmPermanentId(u.id)}
                                className="inline-flex items-center gap-1 rounded-md bg-red-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-950 disabled:opacity-50 transition"
                              >
                                <Trash2 className="h-3 w-3" /> Delete Forever
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {filteredTrashedUsers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-xs text-zinc-500">
                        {trashedUsers.length === 0
                          ? "Trash is currently empty. Deleted accounts from Users & PINs will appear here."
                          : "No trashed accounts match your search filter."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 7. PROMOTION & ACADEMIC YEAR ROLLOVER */}
        {section === "PROMOTION" && (
          <div className="space-y-6">
            <div className="grid gap-6 xl:grid-cols-12">
              <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4 xl:col-span-5 self-start">
                <div className="border-b border-zinc-200 pb-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-red-900">
                    Soft-Archive Rollover
                  </p>
                  <h2 className="mt-0.5 text-base font-bold text-zinc-950">
                    Promote Students to Next Class
                  </h2>
                  <p className="mt-1 text-xs text-zinc-500">
                    All attempts, stories, tricky words, and badges are soft-archived (never erased)
                    into Past Class History. Promoted students immediately see only their new class
                    lessons.
                  </p>
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-700">Promotion Scope</label>
                  <div className="mt-1.5 grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: "ALL", label: "All Classes" },
                        { id: "CLASS", label: "Single Class" },
                        { id: "STUDENT", label: "Single Student" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setPromoScope(opt.id);
                          setConfirmPromotion(false);
                          setPromoError("");
                        }}
                        className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                          promoScope === opt.id
                            ? "bg-zinc-950 text-white"
                            : "border border-zinc-200 bg-zinc-50 text-zinc-800 hover:bg-zinc-100"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {promoScope === "ALL" && (
                  <div>
                    <label className="text-xs font-semibold text-zinc-700">
                      New Academic Year Label
                    </label>
                    <input
                      type="text"
                      value={promoNewYearName}
                      onChange={(e) => setPromoNewYearName(e.target.value)}
                      placeholder="2027–2028 Academic Year"
                      className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-xs text-zinc-950 focus:border-red-900 focus:outline-none"
                    />
                    <p className="mt-1 text-[11px] text-zinc-500">
                      Current track: {stats.academicYearName}. All 52 weeks across Classes 1–5 carry
                      forward automatically.
                    </p>
                  </div>
                )}

                {promoScope === "CLASS" && (
                  <div>
                    <label className="text-xs font-semibold text-zinc-700">Class to Promote</label>
                    <select
                      value={promoClassLevel}
                      onChange={(e) => {
                        setPromoClassLevel(Number(e.target.value));
                        setConfirmPromotion(false);
                      }}
                      className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-xs font-semibold text-zinc-950 focus:border-red-900 focus:outline-none"
                    >
                      <option value={1}>Class 1 → Class 2</option>
                      <option value={2}>Class 2 → Class 3</option>
                      <option value={3}>Class 3 → Class 4</option>
                      <option value={4}>Class 4 → Class 5</option>
                      <option value={5}>Class 5 → Graduate to Alumni Archive</option>
                    </select>
                  </div>
                )}

                {promoScope === "STUDENT" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-semibold text-zinc-700">Select Student</label>
                      <span className="text-[11px] font-medium text-zinc-500">
                        {filteredPromoStudents.length} of {activeStudentsList.length} shown
                      </span>
                    </div>

                    {/* Class Filter Pills */}
                    <div className="flex flex-wrap gap-1.5">
                      {[0, 1, 2, 3, 4, 5].map((cls) => (
                        <button
                          key={cls}
                          type="button"
                          onClick={() => {
                            setPromoStudentClassFilter(cls);
                            setConfirmPromotion(false);
                          }}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                            promoStudentClassFilter === cls
                              ? "bg-zinc-950 text-white"
                              : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
                          }`}
                        >
                          {cls === 0 ? "All Classes" : `Class ${cls}`}
                        </button>
                      ))}
                    </div>

                    {/* Search Bar */}
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                      <input
                        type="text"
                        value={promoStudentSearch}
                        onChange={(e) => {
                          setPromoStudentSearch(e.target.value);
                          setConfirmPromotion(false);
                        }}
                        placeholder="Search student name, email, C1-A, PIN..."
                        className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2 pl-8 pr-8 text-xs text-zinc-950 placeholder:text-zinc-400 focus:border-red-900 focus:bg-white focus:outline-none"
                      />
                      {promoStudentSearch && (
                        <button
                          type="button"
                          aria-label="Clear student search"
                          onClick={() => {
                            setPromoStudentSearch("");
                            setConfirmPromotion(false);
                          }}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-800"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Scrollable Filtered Student Picker */}
                    <div className="max-h-52 overflow-y-auto divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-white">
                      {filteredPromoStudents.map((st) => {
                        const isSelected =
                          selectedPromoStudent?.studentProfileId === st.studentProfileId;
                        const outcomeLabel =
                          (st.classLevel ?? 1) >= 5
                            ? "→ Graduate"
                            : `→ Class ${(st.classLevel ?? 1) + 1}`;
                        return (
                          <button
                            key={st.studentProfileId}
                            type="button"
                            onClick={() => {
                              setPromoStudentProfileId(st.studentProfileId ?? "");
                              setConfirmPromotion(false);
                            }}
                            className={`flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left transition ${
                              isSelected ? "bg-red-50/80" : "hover:bg-zinc-50"
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                                  isSelected
                                    ? "bg-red-900 text-white"
                                    : "bg-zinc-950 text-white"
                                }`}
                              >
                                {getInitials(st.name)}
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-xs font-semibold text-zinc-950">
                                  {st.name}
                                </p>
                                <p className="truncate text-[11px] text-zinc-500">{st.email}</p>
                              </div>
                            </div>
                            <div className="shrink-0 text-right">
                              <p className="text-[11px] font-semibold text-zinc-800">
                                {st.classCode} · PIN {st.pinCode}
                              </p>
                              <p
                                className={`text-[10px] font-bold ${
                                  (st.classLevel ?? 1) >= 5 ? "text-red-900" : "text-zinc-500"
                                }`}
                              >
                                {outcomeLabel}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                      {filteredPromoStudents.length === 0 && (
                        <div className="px-4 py-6 text-center text-xs text-zinc-500">
                          No active students match your search or class filter.
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Preview Box */}
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 space-y-2 text-xs">
                  <p className="font-bold text-zinc-950">Rollover Preview</p>
                  {promoScope === "STUDENT" && selectedPromoStudent && (
                    <div className="flex items-center justify-between text-zinc-700">
                      <span>Selected Student</span>
                      <strong className="text-zinc-950">
                        {selectedPromoStudent.name} ({selectedPromoStudent.classCode}{" "}
                        {(selectedPromoStudent.classLevel ?? 1) >= 5
                          ? "→ Graduate"
                          : `→ C${(selectedPromoStudent.classLevel ?? 1) + 1}-${selectedPromoStudent.section ?? "A"}`}
                        )
                      </strong>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-zinc-700">
                    <span>Advancing to Next Class</span>
                    <strong className="text-zinc-950">{promoAdvancingCount}</strong>
                  </div>
                  <div className="flex items-center justify-between text-zinc-700">
                    <span>Class 5 Graduating (Soft-Archived)</span>
                    <strong className="text-red-900">{promoGraduatingCount}</strong>
                  </div>
                  <p className="pt-1 border-t border-zinc-200 text-[11px] text-zinc-500">
                    Existing student PINs stay unchanged unless another student in the target section
                    already uses that code.
                  </p>
                </div>

                {promoError && (
                  <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-900">
                    {promoError}
                  </p>
                )}

                {!confirmPromotion ? (
                  <button
                    type="button"
                    disabled={promoTargetStudents.length === 0 || promoting}
                    onClick={() => setConfirmPromotion(true)}
                    className="w-full rounded-lg bg-red-900 py-2.5 text-sm font-semibold text-white hover:bg-red-950 disabled:opacity-50 transition"
                  >
                    Preview &amp; Promote ({promoTargetStudents.length})
                  </button>
                ) : (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 space-y-2.5">
                    <p className="text-xs font-semibold text-red-900">
                      Confirm soft-archiving current progress and promoting{" "}
                      {promoTargetStudents.length} student(s)?
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={promoting}
                        onClick={() =>
                          runPromotion({
                            scope: promoScope,
                            fromClassLevel: promoScope === "CLASS" ? promoClassLevel : undefined,
                            studentProfileId:
                              promoScope === "STUDENT"
                                ? selectedPromoStudent?.studentProfileId ?? undefined
                                : undefined,
                            newAcademicYearName:
                              promoScope === "ALL" ? promoNewYearName : undefined,
                          })
                        }
                        className="flex-1 rounded-lg bg-red-900 py-2 text-xs font-semibold text-white hover:bg-red-950 disabled:opacity-50 transition"
                      >
                        {promoting ? "Promoting..." : "Confirm Rollover"}
                      </button>
                      <button
                        type="button"
                        disabled={promoting}
                        onClick={() => setConfirmPromotion(false)}
                        className="rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 transition"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4 overflow-x-auto xl:col-span-7">
                {promoResult ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-red-900">
                          Rollover Completed · {promoResult.academicYearName}
                        </p>
                        <h2 className="text-base font-bold text-zinc-950">
                          {promoResult.promotedCount} Promoted · {promoResult.graduatedCount} Graduated
                          {promoResult.pinChangedCount > 0
                            ? ` · ${promoResult.pinChangedCount} PIN Reassigned`
                            : ""}
                        </h2>
                      </div>
                      {promoResult.affectedAccounts.some((a) => !a.graduated) && (
                        <button
                          type="button"
                          disabled={downloadingPdf}
                          onClick={() =>
                            handleDownloadCredentialsPdf(
                              promoResult.affectedAccounts
                                .filter((a) => !a.graduated)
                                .map((a) => ({
                                  name: a.studentName,
                                  classLevel: a.classLevel,
                                  section: a.section,
                                  email: a.email,
                                  password: "Unchanged (existing)",
                                  classCode: a.classCode,
                                  pinCode: a.pinCode,
                                })),
                              promoResult.academicYearName
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-50 transition"
                        >
                          <Download className="h-3.5 w-3.5" />
                          {downloadingPdf ? "Preparing PDF..." : "Download Updated PIN PDF"}
                        </button>
                      )}
                    </div>

                    <table className="w-full min-w-[540px] text-left text-xs">
                      <thead>
                        <tr className="border-b border-zinc-200 uppercase text-zinc-500">
                          <th className="py-2.5 pr-3 font-semibold">Student</th>
                          <th className="py-2.5 pr-3 font-semibold">Move</th>
                          <th className="py-2.5 pr-3 font-semibold">Class PIN</th>
                          <th className="py-2.5 font-semibold text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100">
                        {promoResult.affectedAccounts.map((a) => (
                          <tr key={a.email} className="hover:bg-zinc-50">
                            <td className="py-3 pr-3">
                              <p className="font-semibold text-zinc-950">{a.studentName}</p>
                              <p className="text-[11px] text-zinc-500">{a.email}</p>
                            </td>
                            <td className="py-3 pr-3 font-semibold text-zinc-800">
                              {a.graduated
                                ? `${a.previousClassCode} → Graduated`
                                : `${a.previousClassCode} → ${a.classCode}`}
                            </td>
                            <td className="py-3 pr-3 text-zinc-700">
                              {a.graduated ? "Archived" : `${a.classCode} / ${a.pinCode}`}
                            </td>
                            <td className="py-3 text-right">
                              <span
                                className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                                  a.graduated
                                    ? "border-red-200 bg-red-50 text-red-900"
                                    : a.pinChanged
                                      ? "border-zinc-900 bg-zinc-950 text-white"
                                      : "border-zinc-200 bg-zinc-100 text-zinc-900"
                                }`}
                              >
                                {a.graduated
                                  ? "Alumni"
                                  : a.pinChanged
                                    ? "New PIN"
                                    : "PIN Kept"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </>
                ) : (
                  <div className="space-y-4">
                    <h2 className="flex items-center gap-2 text-base font-bold text-zinc-950">
                      <GraduationCap className="h-4 w-4 text-red-900" />
                      Active Class Distribution ({activeStudentsList.length} Students)
                    </h2>
                    <div className="grid gap-3 sm:grid-cols-5">
                      {[1, 2, 3, 4, 5].map((cls) => {
                        const cnt = activeStudentsList.filter((u) => u.classLevel === cls).length;
                        return (
                          <div
                            key={cls}
                            className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-center"
                          >
                            <p className="text-[11px] font-bold uppercase text-zinc-500">
                              Class {cls}
                            </p>
                            <p className="mt-1 text-2xl font-bold text-zinc-950">{cnt}</p>
                            <p className="mt-0.5 text-[11px] text-zinc-500">
                              {cls < 5 ? `→ Class ${cls + 1}` : "→ Graduate"}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                    <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-xs text-zinc-600 space-y-1.5">
                      <p className="font-semibold text-zinc-950">How Soft-Archive Promotion Works</p>
                      <p>
                        1. Every promoted student&apos;s active scores, XP, stars, stories, tricky
                        words, and badges are saved into an immutable Year Archive snapshot and
                        soft-archived. Nothing is deleted.
                      </p>
                      <p>
                        2. Classes 1–4 advance to the next class (C1→C2, C2→C3, C3→C4, C4→C5)
                        starting cleanly at Level 1 (0/52) of their new class lessons.
                      </p>
                      <p>
                        3. Class 5 graduates are archived into Alumni History cleanly without moving
                        into deleted Trash.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Archived Academic Year Snapshots */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4 overflow-x-auto">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-base font-bold text-zinc-950">
                  <History className="h-4 w-4 text-red-900" />
                  Soft-Archived Past Class Records ({filteredArchives.length})
                </h2>

                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    value={archiveSearch}
                    onChange={(e) => setArchiveSearch(e.target.value)}
                    placeholder="Search student, class, year..."
                    className="w-60 rounded-lg border border-zinc-200 bg-zinc-50 py-1.5 pl-8 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-red-900 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <table className="w-full min-w-[680px] text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 uppercase text-zinc-500">
                    <th className="py-3 pr-3 font-semibold">Student</th>
                    <th className="py-3 pr-3 font-semibold">Past Year &amp; Class</th>
                    <th className="py-3 pr-3 font-semibold">Completed / Score</th>
                    <th className="py-3 pr-3 font-semibold">XP / Stars / Badges</th>
                    <th className="py-3 font-semibold text-right">Outcome</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {filteredArchives.map((ar) => (
                    <tr key={ar.id} className="hover:bg-zinc-50">
                      <td className="py-3 pr-3">
                        <p className="font-semibold text-zinc-950">{ar.studentName}</p>
                        <p className="text-[11px] text-zinc-500">{ar.studentEmail}</p>
                      </td>
                      <td className="py-3 pr-3 text-zinc-700">
                        <p className="font-semibold text-zinc-900">
                          Class {ar.classLevel} ({ar.classCode})
                        </p>
                        <p className="text-[11px] text-zinc-500">{ar.academicYearName}</p>
                      </td>
                      <td className="py-3 pr-3 text-zinc-700">
                        {ar.lessonsCompleted} lessons ·{" "}
                        {ar.avgScore !== null ? `${ar.avgScore}% avg` : "No attempts"}
                      </td>
                      <td className="py-3 pr-3 text-zinc-700">
                        {ar.xp} XP · {ar.stars} stars · {ar.badgesCount} badges
                      </td>
                      <td className="py-3 text-right">
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                            ar.promotedToClass
                              ? "border-zinc-200 bg-zinc-100 text-zinc-900"
                              : "border-red-200 bg-red-50 text-red-900"
                          }`}
                        >
                          {ar.promotedToClass
                            ? `Promoted → C${ar.promotedToClass}`
                            : "Graduated C5"}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filteredArchives.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-xs text-zinc-500">
                        {yearArchives.length === 0
                          ? "No promotion history archived yet. Promoting students preserves all previous class records here."
                          : "No archived records match your search filter."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {graduatedAlumni.length > 0 && (
              <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4 overflow-x-auto">
                <h2 className="flex items-center gap-2 text-base font-bold text-zinc-950">
                  <UserCheck className="h-4 w-4 text-red-900" />
                  Graduated Class 5 Alumni ({graduatedAlumni.length})
                </h2>
                <table className="w-full min-w-[560px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-zinc-200 uppercase text-zinc-500">
                      <th className="py-2.5 pr-3 font-semibold">Graduate</th>
                      <th className="py-2.5 pr-3 font-semibold">Final Class</th>
                      <th className="py-2.5 pr-3 font-semibold">Final Record</th>
                      <th className="py-2.5 font-semibold text-right">Graduated On</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {graduatedAlumni.map((al) => (
                      <tr key={al.id} className="hover:bg-zinc-50">
                        <td className="py-3 pr-3">
                          <p className="font-semibold text-zinc-950">{al.name}</p>
                          <p className="text-[11px] text-zinc-500">{al.email}</p>
                        </td>
                        <td className="py-3 pr-3 text-zinc-700">
                          {al.classCode} ({al.academicYearName})
                        </td>
                        <td className="py-3 pr-3 text-zinc-700">
                          {al.lessonsCompleted} lessons · {al.xp} XP ·{" "}
                          {al.avgScore !== null ? `${al.avgScore}% avg` : "—"}
                        </td>
                        <td className="py-3 text-right text-zinc-600">
                          {formatDisplayDate(al.graduatedAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
