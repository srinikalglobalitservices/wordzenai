"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AudioLines,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  Calendar,
  CheckCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  Compass,
  Crown,
  FileCheck,
  FileText,
  Flame,
  Layers,
  Lock,
  Megaphone,
  Menu,
  MessageCircle,
  MessageSquareHeart,
  PanelLeftClose,
  PanelLeftOpen,
  PenTool,
  Play,
  Puzzle,
  Sparkles,
  SpellCheck,
  Star,
  Trophy,
  Type,
  Volume2,
  X,
} from "lucide-react";
import { CLASS_LEVELS, formatDisplayDate, TOPICS, TOPIC_LIST, TopicType } from "@/lib/constants";
import {
  AdventureLevel,
  buildAdventureLevels,
  getMonthInfoForWeek,
  LevelLessonRef,
  LevelTaskRef,
} from "@/lib/levels";
import { speakText, stopSpeaking } from "@/lib/speech/browserSpeech";
import { Buddy3D, BuddyMood } from "@/components/student/Buddy3D";

function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "ST"
  );
}

function TopicIcon({ type, className = "h-3.5 w-3.5" }: { type: TopicType; className?: string }) {
  switch (type) {
    case "SPELLING":
      return <SpellCheck className={className} />;
    case "REPEAT_SPEAK":
      return <AudioLines className={className} />;
    case "READING":
      return <BookOpen className={className} />;
    case "CONVERSATION":
      return <MessageCircle className={className} />;
    case "FILL_BLANKS":
      return <Puzzle className={className} />;
    case "STORY_WRITING":
      return <PenTool className={className} />;
    case "VOCABULARY":
      return <Layers className={className} />;
    case "GRAMMAR":
      return <FileCheck className={className} />;
    case "COMPREHENSION":
      return <FileText className={className} />;
  }
}

function getAnnouncementScopeLabel(scope: string, classLevel: number, section?: string | null) {
  if (scope === "STUDENT") return "Direct Note";
  if (scope === "CLASS") return `Class ${classLevel}${section ? `-${section}` : ""}`;
  return "All Students";
}

interface UnitItem {
  id: string;
  weekNumber: number;
  quarter: number;
  title: string;
  theme: string;
  difficultyLabel: string;
  lessonCount: number;
  completedCount: number;
}

interface TeacherMessageItem {
  id: string;
  kind: "REVIEW" | "STORY";
  senderName: string;
  title: string;
  body: string;
  meta: string;
  createdAt: string;
}

interface ClassPerformanceData {
  classLevel: number;
  section: string;
  totalClassStudents: number;
  totalSectionStudents: number;
  classAvgScore: number | null;
  sectionAvgScore: number | null;
  totalClassAttempts: number;
  studentRankInClass: number;
  studentRankInSection: number;
  topicAverages: Array<{
    topicType: TopicType;
    classAvg: number | null;
    myAvg: number | null;
    classCount: number;
  }>;
  peers: Array<{
    rank: number;
    name: string;
    avatarEmoji: string;
    section: string;
    xp: number;
    stars: number;
    avgScore: number | null;
    isCurrentStudent: boolean;
  }>;
}

interface Props {
  student: {
    name: string;
    avatarEmoji: string;
    classLevel: number;
    section: string;
    classCode: string;
    pinCode: string;
    academicYearName: string;
    xp: number;
    stars: number;
    streakDays: number;
    dailyGoalMinutes: number;
  };
  lessons: LevelLessonRef[];
  units: UnitItem[];
  assignments: Array<{
    id: string;
    lessonId: string;
    lessonTitle: string;
    topicType: TopicType;
    dueDate: string;
    note: string | null;
  }>;
  trickyWords: Array<{
    id: string;
    word: string;
    mistakeCount: number;
    mastered: boolean;
    exampleSentence: string | null;
  }>;
  stories: Array<{
    id: string;
    title: string;
    content: string;
    aiScore: number;
    teacherNote: string | null;
    createdAt: string;
  }>;
  badges: Array<{
    id: string;
    name: string;
    description: string;
    icon: string;
    earned: boolean;
  }>;
  announcements?: Array<{
    id: string;
    title: string;
    message: string;
    priority: string;
    targetScope: string;
    targetSection?: string | null;
    teacherName: string;
    createdAt: string;
  }>;
  teacherMessages?: TeacherMessageItem[];
  classPerformance?: ClassPerformanceData;
  yearArchives?: Array<{
    id: string;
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
  }>;
}

// Winding Candy-Crush / Duolingo horizontal offsets (in px)
const CURVE_OFFSETS = [0, 64, 92, 52, -16, -78, -90, -44];

const UNIT_COLORS = [
  "from-emerald-500 to-teal-500",
  "from-sky-500 to-indigo-500",
  "from-violet-500 to-purple-500",
  "from-amber-500 to-orange-500",
];

export function StudentDashboardClient({
  student,
  lessons,
  units,
  assignments,
  trickyWords,
  stories,
  badges,
  announcements = [],
  teacherMessages = [],
  classPerformance,
  yearArchives = [],
}: Props) {
  const [activeTab, setActiveTab] = useState<
    | "PATH"
    | "TOPICS"
    | "CLASS_PERF"
    | "MESSAGES"
    | "ANNOUNCEMENTS"
    | "HISTORY"
    | "TRICKY"
    | "STORYBOOK"
  >("PATH");
  const [selectedTopic, setSelectedTopic] = useState<TopicType | "ALL">("ALL");
  const [selectedMonth, setSelectedMonth] = useState<number>(0); // 0 = All 12 Months (52 Weeks)
  const [buddyMood, setBuddyMood] = useState<BuddyMood>("idle");
  const firstName = student.name.split(" ")[0];
  const [buddyBubble, setBuddyBubble] = useState<string>(
    `Hi ${firstName}! Starting your daily quest automatically!`
  );
  const [quickSay, setQuickSay] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [seenNoticeIds, setSeenNoticeIds] = useState<string[]>([]);
  const [seenLoaded, setSeenLoaded] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const adventureLevels = useMemo(
    () => buildAdventureLevels(lessons, units, false),
    [lessons, units]
  );

  const taskAccessMap = useMemo(() => {
    const map = new Map<string, { levelNumber: number; task: LevelTaskRef }>();
    for (const lv of adventureLevels) {
      for (const task of lv.tasks) {
        map.set(task.id, { levelNumber: lv.levelNumber, task });
      }
    }
    return map;
  }, [adventureLevels]);

  // Default selected level in modal = null (opens when student taps a round level node)
  const [openLevelNum, setOpenLevelNum] = useState<number | null>(null);
  const openLevel = adventureLevels.find((lv) => lv.levelNumber === openLevelNum) ?? null;

  // Find current active level (first unlocked incomplete level with tasks)
  const currentActiveLevel =
    adventureLevels.find((lv) => lv.isUnlocked && !lv.isCompleted && lv.totalTasks > 0) ??
    adventureLevels[0];

  const seenStorageKey = `wordzen_seen_${student.classCode}_${student.pinCode}`;

  const allNotices = useMemo(() => {
    const annItems = announcements.map((a) => ({
      key: `ann-${a.id}`,
      type: "ANNOUNCEMENT" as const,
      title: a.title,
      body: a.message,
      sender: a.teacherName,
      badge: a.priority === "URGENT" ? "URGENT" : a.targetScope === "STUDENT" ? "FOR YOU" : "ANNOUNCEMENT",
      createdAt: a.createdAt,
    }));
    const msgItems = teacherMessages.map((m) => ({
      key: `msg-${m.id}`,
      type: "MESSAGE" as const,
      title: m.title,
      body: m.body,
      sender: m.senderName,
      badge: m.meta || m.kind,
      createdAt: m.createdAt,
    }));
    return [...annItems, ...msgItems].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [announcements, teacherMessages]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(seenStorageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setSeenNoticeIds(parsed.filter((item): item is string => typeof item === "string"));
          }
        }
      } catch {
        // ignore storage errors
      }
      setSeenLoaded(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [seenStorageKey]);

  const seenSet = useMemo(() => new Set(seenNoticeIds), [seenNoticeIds]);
  const unreadNotices = useMemo(
    () => (seenLoaded ? allNotices.filter((n) => !seenSet.has(n.key)) : []),
    [allNotices, seenLoaded, seenSet]
  );
  const unreadAnnouncementCount = unreadNotices.filter((n) => n.type === "ANNOUNCEMENT").length;
  const unreadMessageCount = unreadNotices.filter((n) => n.type === "MESSAGE").length;
  const totalUnreadCount = unreadNotices.length;

  function persistSeenIds(nextIds: string[]) {
    const unique = Array.from(new Set(nextIds));
    setSeenNoticeIds(unique);
    try {
      window.localStorage.setItem(seenStorageKey, JSON.stringify(unique));
    } catch {
      // ignore storage errors
    }
  }

  function markScopeRead(scope: "ALL" | "MESSAGE" | "ANNOUNCEMENT") {
    const keysToMark = allNotices
      .filter((n) => scope === "ALL" || n.type === scope)
      .map((n) => n.key);
    if (keysToMark.length === 0) return;
    persistSeenIds([...seenNoticeIds, ...keysToMark]);
  }

  function handleSelectTab(tab: typeof activeTab) {
    setActiveTab(tab);
    setNotifOpen(false);
    setMobileSidebarOpen(false);
    if (tab === "MESSAGES") {
      markScopeRead("MESSAGE");
    } else if (tab === "ANNOUNCEMENTS") {
      markScopeRead("ANNOUNCEMENT");
    }
  }

  const autoSpokeRef = useRef(false);
  const speakWithBuddy = useCallback((text: string, onBlocked?: () => void) => {
    setBuddyMood("speaking");
    setBuddyBubble(text);
    speakText(text, {
      rate: 0.92,
      onEnd: () => setBuddyMood("happy"),
      onBlocked,
    });
  }, []);

  const welcomeSpeech = useMemo(() => {
    const lvNum = currentActiveLevel?.levelNumber ?? 1;
    const noticePart =
      announcements.length + teacherMessages.length > 0
        ? ` You have ${announcements.length} announcement${announcements.length === 1 ? "" : "s"} and ${teacherMessages.length} teacher message${teacherMessages.length === 1 ? "" : "s"}!`
        : "";
    return `Hi ${firstName}! Welcome to Class ${student.classLevel} Section ${student.section}! You are on Level ${lvNum}.${noticePart} Let's learn together!`;
  }, [
    firstName,
    student.classLevel,
    student.section,
    currentActiveLevel?.levelNumber,
    announcements.length,
    teacherMessages.length,
  ]);

  useEffect(() => {
    autoSpokeRef.current = false;
    let cleanupFallback: (() => void) | null = null;

    const attachFallbackUnlock = () => {
      if (cleanupFallback) return;
      const unlock = () => {
        if (!autoSpokeRef.current) {
          autoSpokeRef.current = true;
          speakWithBuddy(welcomeSpeech);
        }
        cleanup();
      };
      const cleanup = () => {
        window.removeEventListener("pointerdown", unlock);
        window.removeEventListener("touchstart", unlock);
        window.removeEventListener("keydown", unlock);
        cleanupFallback = null;
      };
      window.addEventListener("pointerdown", unlock, { passive: true });
      window.addEventListener("touchstart", unlock, { passive: true });
      window.addEventListener("keydown", unlock, { passive: true });
      cleanupFallback = cleanup;
    };

    const tryAutoSpeak = () => {
      if (autoSpokeRef.current) return;
      autoSpokeRef.current = true;
      speakWithBuddy(welcomeSpeech, () => {
        autoSpokeRef.current = false;
        attachFallbackUnlock();
      });
    };

    const timer = window.setTimeout(tryAutoSpeak, 220);

    const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    const handleVoices = () => {
      if (!autoSpokeRef.current) {
        tryAutoSpeak();
      }
    };
    if (synth?.addEventListener) {
      synth.addEventListener("voiceschanged", handleVoices);
    }

    return () => {
      window.clearTimeout(timer);
      if (synth?.removeEventListener) {
        synth.removeEventListener("voiceschanged", handleVoices);
      }
      if (cleanupFallback) cleanupFallback();
      stopSpeaking();
    };
  }, [welcomeSpeech, speakWithBuddy]);

  const classMeta = CLASS_LEVELS[student.classLevel];
  const filteredLessons =
    selectedTopic === "ALL"
      ? lessons
      : lessons.filter((l) => l.topicType === selectedTopic);

  const completedTotal = lessons.filter((l) => l.bestScore !== null).length;
  const completedLevelsCount = adventureLevels.filter((lv) => lv.isCompleted).length;

  function renderLevelCard(lv: AdventureLevel, idx: number) {
    const offsetX = CURVE_OFFSETS[idx % CURVE_OFFSETS.length];
    const isCurrent = currentActiveLevel?.levelNumber === lv.levelNumber;
    const hasTasks = lv.totalTasks > 0;
    const pct = lv.totalTasks > 0 ? (lv.completedTasks / lv.totalTasks) * 100 : 0;

    // SVG circular progress ring geometry
    const radius = 46;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (pct / 100) * circumference;

    // Group banner at the start of every Month (Month 1..12, each containing 4-5 weeks)
    const showUnitHeader = idx === 0 || lv.weekInMonth === 1;
    const bannerGradient = UNIT_COLORS[(lv.monthNumber - 1) % UNIT_COLORS.length];
    const monthRange = getMonthInfoForWeek(lv.weekNumber);

    return (
      <div key={lv.levelNumber} className="w-full flex flex-col items-center">
        {showUnitHeader && (
          <div
            className={`my-5 w-full max-w-xl rounded-3xl bg-gradient-to-r ${bannerGradient} px-6 py-4 text-white shadow-md`}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-white/90">
                  Month {lv.monthNumber} of 12 · {lv.totalWeeksInMonth} Weeks (Weeks {monthRange.startWeek}–{monthRange.endWeek} of 52)
                </p>
                <h3 className="font-display text-lg font-extrabold">
                  Month {lv.monthNumber}: {lv.title}
                </h3>
              </div>
              <span className="shrink-0 rounded-2xl bg-white/20 px-3 py-1 text-xs font-extrabold backdrop-blur">
                Class {student.classLevel} · {lv.difficultyLabel.split("·")[0].trim()}
              </span>
            </div>
          </div>
        )}

        {/* Dashed trail connector above node */}
        {idx > 0 && !showUnitHeader && (
          <div className="h-7 w-1 border-l-4 border-dashed border-slate-300/80" />
        )}

        {/* Winding S-Curve Round Node */}
        <div
          className="relative my-2 flex flex-col items-center transition-transform"
          style={{ transform: `translateX(${offsetX}px)` }}
        >
          {/* Floating START! / CONTINUE! bubble on active level */}
          {isCurrent && lv.isUnlocked && (
            <button
              type="button"
              onClick={() => setOpenLevelNum(lv.levelNumber)}
              className="mb-2 animate-bounce rounded-2xl border-2 border-emerald-600 bg-white px-4 py-1.5 font-display text-xs font-extrabold uppercase tracking-wider text-emerald-700 shadow-md"
            >
              {lv.completedTasks > 0 ? `CONTINUE (${lv.completedTasks}/${lv.totalTasks})` : "START LEVEL!"}
            </button>
          )}

          {/* Round Node + Progress Ring */}
          <div className="relative flex items-center justify-center">
            {lv.isUnlocked && hasTasks && !lv.isCompleted && (
              <svg className="pointer-events-none absolute -inset-2.5 h-[104px] w-[104px] -rotate-90">
                <circle
                  cx="52"
                  cy="52"
                  r={radius}
                  stroke="#e2e8f0"
                  strokeWidth="7"
                  fill="none"
                />
                <circle
                  cx="52"
                  cy="52"
                  r={radius}
                  stroke={lv.completedTasks > 0 ? "#10b981" : "#38bdf8"}
                  strokeWidth="7"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
            )}

            <button
              type="button"
              onClick={() => {
                if (lv.isUnlocked) setOpenLevelNum(lv.levelNumber);
              }}
              disabled={!lv.isUnlocked}
              title={
                lv.isUnlocked
                  ? `Open Level ${lv.levelNumber}: ${lv.title}`
                  : `Complete Level ${lv.levelNumber - 1} to unlock`
              }
              className={`node-3d-sphere relative flex h-20 w-20 flex-col items-center justify-center rounded-full border-b-[6px] font-display active:translate-y-1 active:border-b-2 ${
                lv.isCompleted
                  ? "border-amber-600 bg-gradient-to-b from-amber-300 to-amber-400 text-amber-950"
                  : lv.isUnlocked && hasTasks
                  ? "border-emerald-700 bg-gradient-to-b from-emerald-400 to-emerald-500 text-white"
                  : lv.isUnlocked
                  ? "border-sky-600 bg-sky-400 text-white"
                  : "cursor-not-allowed border-slate-300 bg-slate-200 text-slate-400"
              }`}
            >
              {lv.isCompleted ? (
                <>
                  <Crown className="h-6 w-6 fill-amber-950/20" />
                  <span className="text-xs font-extrabold">LVL {lv.levelNumber}</span>
                </>
              ) : lv.isUnlocked ? (
                <>
                  <span className="text-xl font-extrabold leading-none">{lv.levelNumber}</span>
                  <span className="text-[10px] font-bold uppercase opacity-95">
                    {hasTasks ? `${lv.tasks.length} Tasks` : "Soon"}
                  </span>
                </>
              ) : (
                <>
                  <Lock className="h-5 w-5" />
                  <span className="mt-0.5 text-[10px] font-extrabold">LVL {lv.levelNumber}</span>
                </>
              )}
            </button>
          </div>

          {/* Label + Stars underneath Round Node */}
          <div className="mt-2 text-center max-w-[170px]">
            {lv.isCompleted && (
              <div className="mb-0.5 flex justify-center gap-0.5">
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    className={`h-4 w-4 ${
                      s <= lv.starsEarned ? "fill-amber-400 text-amber-500" : "text-slate-300"
                    }`}
                  />
                ))}
              </div>
            )}
            <p className="font-display text-xs font-extrabold text-slate-800">
              Month {lv.monthNumber} · Week {lv.weekNumber}: {lv.title}
            </p>
            <p className="text-[11px] text-slate-500">
              {hasTasks
                ? `${lv.completedTasks}/${lv.totalTasks} tasks`
                : `M${lv.monthNumber}-W${lv.weekInMonth} Scheduled`}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const studentInitials = getInitials(student.name);

  const learningNavItems = [
    { key: "PATH" as const, icon: Compass, label: "Level Path", pill: `${completedLevelsCount}/${adventureLevels.length}`, iconColor: "text-slate-500" },
    { key: "TOPICS" as const, icon: Layers, label: "All 9 Topics", pill: `${lessons.length}`, iconColor: "text-slate-500" },
    { key: "TRICKY" as const, icon: Type, label: "Tricky Words", pill: `${trickyWords.filter((w) => !w.mastered).length}`, iconColor: "text-slate-500" },
    { key: "STORYBOOK" as const, icon: Trophy, label: "Storybook & Badges", pill: `${stories.length}`, iconColor: "text-slate-500" },
  ];

  const classNavItems = [
    {
      key: "CLASS_PERF" as const,
      icon: BarChart3,
      label: `Class ${student.classLevel}-${student.section} Performance`,
      pill:
        classPerformance?.classAvgScore !== null && classPerformance?.classAvgScore !== undefined
          ? `${classPerformance.classAvgScore}%`
          : null,
      pillStyle: "bg-sky-100 text-sky-800",
      unread: 0,
      iconColor: "text-sky-600",
    },
    {
      key: "MESSAGES" as const,
      icon: MessageSquareHeart,
      label: "Teacher Messages",
      pill: unreadMessageCount > 0 ? `${unreadMessageCount} new` : `${teacherMessages.length}`,
      pillStyle: unreadMessageCount > 0 ? "bg-rose-600 text-white" : "bg-violet-100 text-violet-800",
      unread: unreadMessageCount,
      iconColor: "text-violet-600",
    },
    {
      key: "ANNOUNCEMENTS" as const,
      icon: Megaphone,
      label: "Announcements",
      pill: unreadAnnouncementCount > 0 ? `${unreadAnnouncementCount} new` : `${announcements.length}`,
      pillStyle: unreadAnnouncementCount > 0 ? "bg-rose-600 text-white" : "bg-amber-100 text-amber-800",
      unread: unreadAnnouncementCount,
      iconColor: "text-amber-600",
    },
    ...(yearArchives.length > 0
      ? [
          {
            key: "HISTORY" as const,
            icon: Award,
            label: "Past Class History",
            pill: `${yearArchives.length}`,
            pillStyle: "bg-amber-100 text-amber-800",
            unread: 0,
            iconColor: "text-amber-600",
          },
        ]
      : []),
  ];

  const sidebarBody = (
    <div className="flex h-full flex-col justify-between gap-5">
      <div className="space-y-5">
        {/* Sidebar Header + Collapse + Alerts Bell */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Student Menu
            </p>
            <p className="font-display text-sm font-bold text-slate-900">
              Class {student.classLevel} · Section {student.section}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="relative">
              <button
                type="button"
                aria-label="Open notifications"
                onClick={() => setNotifOpen((prev) => !prev)}
                className={`relative flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition ${
                  totalUnreadCount > 0
                    ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <Bell className={`h-3.5 w-3.5 ${totalUnreadCount > 0 ? "text-rose-600" : ""}`} />
                <span>Alerts</span>
                {totalUnreadCount > 0 && (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                    {totalUnreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute left-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl z-50 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-display text-sm font-bold text-slate-900">
                        Notifications ({totalUnreadCount} unread)
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Teacher announcements and messages
                      </p>
                    </div>
                    {totalUnreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => markScopeRead("ALL")}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-200"
                      >
                        <CheckCheck className="h-3.5 w-3.5" /> Mark read
                      </button>
                    )}
                  </div>

                  {allNotices.length === 0 ? (
                    <p className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500">
                      No announcements or teacher messages yet.
                    </p>
                  ) : (
                    <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                      {allNotices.slice(0, 8).map((notice) => {
                        const isUnread = seenLoaded && !seenSet.has(notice.key);
                        return (
                          <button
                            key={notice.key}
                            type="button"
                            onClick={() =>
                              handleSelectTab(notice.type === "ANNOUNCEMENT" ? "ANNOUNCEMENTS" : "MESSAGES")
                            }
                            className={`w-full rounded-xl border p-3 text-left transition ${
                              isUnread
                                ? "border-rose-200 bg-rose-50/70 hover:bg-rose-50"
                                : "border-slate-200 bg-slate-50/60 hover:bg-slate-100"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  notice.type === "ANNOUNCEMENT"
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-violet-100 text-violet-800"
                                }`}
                              >
                                {notice.type === "ANNOUNCEMENT" ? (
                                  <>
                                    <Megaphone className="h-3 w-3" /> Announcement
                                  </>
                                ) : (
                                  <>
                                    <MessageSquareHeart className="h-3 w-3" /> Teacher Message
                                  </>
                                )}
                              </span>
                              {isUnread && (
                                <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                  NEW
                                </span>
                              )}
                            </div>
                            <p className="mt-1.5 font-display text-xs font-bold text-slate-900">
                              {notice.title}
                            </p>
                            <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-600">{notice.body}</p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              className="hidden lg:flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Current Level Spotlight Card */}
        <button
          type="button"
          onClick={() => {
            handleSelectTab("PATH");
            if (currentActiveLevel) {
              setOpenLevelNum(currentActiveLevel.levelNumber);
            }
          }}
          className="w-full flex items-center gap-3 rounded-2xl border border-emerald-200/90 bg-emerald-50/70 p-3 text-left transition hover:border-emerald-300 hover:bg-emerald-50"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-xs font-bold text-white shadow-xs">
            L{currentActiveLevel?.levelNumber ?? 1}
          </span>
          <div className="min-w-0 leading-tight">
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              Current Level
            </p>
            <p className="truncate font-display text-xs font-bold text-slate-900">
              Level {currentActiveLevel?.levelNumber ?? 1} · M{currentActiveLevel?.monthNumber ?? 1}-W
              {currentActiveLevel?.weekInMonth ?? 1}
            </p>
            <p className="text-[11px] font-medium text-emerald-700">
              {currentActiveLevel?.completedTasks ?? 0}/{currentActiveLevel?.totalTasks ?? 0} Tasks Done
            </p>
          </div>
        </button>

        {/* Group 1: Learning Journey */}
        <div className="space-y-1">
          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            My Learning
          </p>
          {learningNavItems.map((item) => {
            const isActive = activeTab === item.key;
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleSelectTab(item.key)}
                className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                  isActive
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 ${isActive ? "text-white" : item.iconColor}`} />
                  <span>{item.label}</span>
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {item.pill}
                </span>
              </button>
            );
          })}
        </div>

        {/* Group 2: Class & Teacher Updates */}
        <div className="space-y-1 border-t border-slate-100 pt-3.5">
          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Class &amp; Teacher
          </p>
          {classNavItems.map((item) => {
            const isActive = activeTab === item.key;
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleSelectTab(item.key)}
                className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                  isActive
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 ${isActive ? "text-white" : item.iconColor}`} />
                  <span>{item.label}</span>
                </span>
                {item.pill !== null && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isActive && item.unread === 0 ? "bg-white/20 text-white" : item.pillStyle
                    }`}
                  >
                    {item.pill}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Zeni Voice Trigger */}
      <div className="border-t border-slate-100 pt-3.5">
        <button
          type="button"
          onClick={() => speakWithBuddy(welcomeSpeech)}
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2.5 text-xs font-bold text-sky-800 transition hover:bg-sky-100"
        >
          <Volume2 className="h-4 w-4" /> Hear Zeni Greeting
        </button>
      </div>
    </div>
  );

  return (
    <div className="w-full min-h-[calc(100vh-65px)]">
      {/* Mobile Sidebar Header Bar */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800"
        >
          <Menu className="h-4 w-4" /> Menu
        </button>
        <span className="rounded-xl bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
          Level {currentActiveLevel?.levelNumber ?? 1} · Class {student.classLevel}-{student.section}
        </span>
        <button
          type="button"
          onClick={() =>
            handleSelectTab(unreadMessageCount > 0 ? "MESSAGES" : "ANNOUNCEMENTS")
          }
          className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold ${
            totalUnreadCount > 0 ? "bg-rose-50 text-rose-700" : "bg-slate-50 text-slate-600"
          }`}
        >
          <Bell className="h-3.5 w-3.5" />
          {totalUnreadCount > 0 ? totalUnreadCount : "0"}
        </button>
      </div>

      {/* Mobile Slide-Over Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-80 max-w-[85vw] overflow-y-auto bg-white p-5 shadow-2xl">
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {sidebarBody}
          </aside>
        </div>
      )}

      <div className="flex flex-col lg:flex-row lg:items-stretch">
        {/* Flush Edge-to-Edge Desktop Left Sidebar / Collapsed Icon Rail */}
        {!sidebarCollapsed ? (
          <aside
            aria-label="Student Portal Sidebar"
            className="hidden lg:flex lg:flex-col w-72 shrink-0 border-r border-slate-200 bg-white p-5 sticky top-[65px] h-[calc(100vh-65px)] z-30"
          >
            {sidebarBody}
          </aside>
        ) : (
          <aside
            aria-label="Student Portal Sidebar"
            className="hidden lg:flex w-16 shrink-0 border-r border-slate-200 bg-white py-4 sticky top-[65px] h-[calc(100vh-65px)] flex-col items-center justify-between z-30"
          >
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => setSidebarCollapsed(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                title="Expand sidebar"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setSidebarCollapsed(false);
                  setNotifOpen(true);
                }}
                className={`relative flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                  totalUnreadCount > 0
                    ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
                title={`Notifications (${totalUnreadCount} unread)`}
              >
                <Bell className="h-4 w-4" />
                {totalUnreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[9px] font-bold text-white">
                    {totalUnreadCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  handleSelectTab("PATH");
                  if (currentActiveLevel) {
                    setOpenLevelNum(currentActiveLevel.levelNumber);
                  }
                }}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
                title={`Current Level: Level ${currentActiveLevel?.levelNumber ?? 1}`}
              >
                L{currentActiveLevel?.levelNumber ?? 1}
              </button>

              <div className="my-1 h-px w-8 bg-slate-200" />

              {learningNavItems.map((item) => {
                const isActive = activeTab === item.key;
                const Icon = item.icon;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleSelectTab(item.key)}
                    title={item.label}
                    aria-label={item.label}
                    className={`flex h-10 w-10 items-center justify-center rounded-xl transition ${
                      isActive
                        ? "bg-slate-900 text-white shadow-xs"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                );
              })}

              <div className="my-1 h-px w-8 bg-slate-200" />

              {classNavItems.map((item) => {
                const isActive = activeTab === item.key;
                const Icon = item.icon;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleSelectTab(item.key)}
                    title={item.label}
                    aria-label={item.label}
                    className={`relative flex h-10 w-10 items-center justify-center rounded-xl transition ${
                      isActive
                        ? "bg-slate-900 text-white shadow-xs"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.unread > 0 && (
                      <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-600" />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => speakWithBuddy(welcomeSpeech)}
              title="Hear Zeni Greeting"
              aria-label="Hear Zeni Greeting"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100"
            >
              <Volume2 className="h-4 w-4" />
            </button>
          </aside>
        )}

        {/* Right Main Content Workspace */}
        <main className="min-w-0 flex-1 bg-slate-50/70 p-4 sm:p-6 lg:p-7 space-y-6">

      {/* Live Unread Notification Banner */}
      {totalUnreadCount > 0 && !bannerDismissed && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-white px-5 py-3.5 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white shadow-xs">
              <Bell className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-sm font-bold text-slate-900">
                {totalUnreadCount} New Update{totalUnreadCount === 1 ? "" : "s"} from Your Teacher
              </p>
              <p className="text-xs text-slate-600">
                Latest: <span className="font-semibold text-slate-800">{unreadNotices[0]?.title}</span> —{" "}
                {unreadNotices[0]?.body.slice(0, 90)}
                {(unreadNotices[0]?.body.length ?? 0) > 90 ? "..." : ""}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {unreadMessageCount > 0 && (
              <button
                type="button"
                onClick={() => handleSelectTab("MESSAGES")}
                className="rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-violet-700"
              >
                Read Teacher Messages ({unreadMessageCount})
              </button>
            )}
            {unreadAnnouncementCount > 0 && (
              <button
                type="button"
                onClick={() => handleSelectTab("ANNOUNCEMENTS")}
                className="rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-700"
              >
                View Announcements ({unreadAnnouncementCount})
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                markScopeRead("ALL");
                setBannerDismissed(true);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Hero Banner */}
      <div
        className={`rounded-2xl bg-gradient-to-r ${classMeta.accentGradient} p-6 text-white shadow-sm sm:p-7`}
      >
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/30 bg-white/15 font-display text-xl font-bold text-white backdrop-blur">
              {studentInitials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/20 px-3 py-0.5 text-xs font-bold">
                  {classMeta.name} · Section {student.section} · {classMeta.badgeTitle}
                </span>
                <span className="rounded-full bg-black/15 px-3 py-0.5 text-xs font-semibold">
                  Level {currentActiveLevel?.levelNumber ?? 1} · {student.academicYearName}
                </span>
                {classPerformance && (
                  <span className="rounded-full bg-white/20 px-3 py-0.5 text-xs font-bold">
                    Rank {classPerformance.studentRankInClass}/{classPerformance.totalClassStudents} in Class
                  </span>
                )}
              </div>
              <h1 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Hi {firstName}, Ready for Level {currentActiveLevel?.levelNumber ?? 1}
              </h1>
              <p className="mt-1 text-xs text-white/90 sm:text-sm">
                Complete every task inside a level to unlock the next milestone · {completedLevelsCount}/
                {adventureLevels.length} Levels Completed
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-xl bg-white/15 px-4 py-2.5 text-center backdrop-blur">
              <div className="flex items-center justify-center gap-1.5 font-display text-xl font-bold">
                <Flame className="h-5 w-5 text-amber-200" /> {student.streakDays} {student.streakDays === 1 ? "Day" : "Days"}
              </div>
              <p className="text-[11px] font-semibold text-white/90">Days in a Row</p>
            </div>
            <div className="rounded-xl bg-white/15 px-4 py-2.5 text-center backdrop-blur">
              <div className="flex items-center justify-center gap-1.5 font-display text-xl font-bold">
                <Star className="h-5 w-5 fill-amber-300 text-amber-300" /> {student.stars}
              </div>
              <p className="text-[11px] font-semibold text-white/90">Gold Stars</p>
            </div>
            <div className="rounded-xl bg-white/15 px-4 py-2.5 text-center backdrop-blur">
              <div className="flex items-center justify-center gap-1.5 font-display text-xl font-bold">
                <Sparkles className="h-5 w-5 text-sky-100" /> {student.xp}
              </div>
              <p className="text-[11px] font-semibold text-white/90">Total Points</p>
            </div>
          </div>
        </div>
      </div>

      {/* TAB 1: STRUCTURED LEVEL PATH */}
      {activeTab === "PATH" && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Winding Path Column with 12-Month / 52-Week Tracker */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-8">
            <div className="relative z-10 mb-5 space-y-3 text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-4 py-1 text-xs font-bold text-sky-900">
                <Calendar className="h-3.5 w-3.5 text-sky-700" />
                1-Year Academic Track: 12 Months · 52 Weeks (4–5 Weeks per Month)
              </div>
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedMonth(0)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    selectedMonth === 0
                      ? "bg-slate-900 text-white shadow-xs"
                      : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  All 12 Months (52 Weeks)
                </button>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setSelectedMonth(m)}
                    className={`rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
                      selectedMonth === m
                        ? "bg-slate-900 text-white shadow-xs"
                        : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    M{m}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative z-10 flex flex-col items-center rounded-2xl bg-gradient-to-b from-slate-50/70 via-white to-sky-50/40 py-4 pb-8">
              {adventureLevels
                .filter((lv) => selectedMonth === 0 || lv.monthNumber === selectedMonth)
                .map((lv, idx) => renderLevelCard(lv, idx))}
            </div>
          </div>

          {/* Right Sidebar: 3D Zeni Speaking Buddy + Current Level Tasks + Teacher Assignments */}
          <div className="space-y-5 lg:col-span-4">
            {/* 3D Interactive AI Mascot Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="mb-2 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-200 px-3 py-0.5 text-[11px] font-bold text-sky-800">
                  <Bot className="h-3.5 w-3.5" /> WordZen AI · Auto-Voice
                </span>
                <button
                  type="button"
                  onClick={() => speakWithBuddy(welcomeSpeech)}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <Volume2 className="h-3 w-3" /> Replay Voice
                </button>
              </div>
              <div className="flex justify-center py-2">
                <Buddy3D
                  mood={buddyMood}
                  size="md"
                  personaName="Zeni AI"
                  speechBubble={buddyBubble}
                  onTapSpeak={() => speakWithBuddy(welcomeSpeech)}
                />
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!quickSay.trim()) return;
                  const clean = quickSay.trim();
                  const isSingleWord = !clean.includes(" ") && clean.length <= 14;
                  speakWithBuddy(
                    isSingleWord
                      ? `${clean}! Spelled: ${clean.split("").join(", ")}.`
                      : clean
                  );
                  setQuickSay("");
                }}
                className="mt-3 flex gap-1.5"
              >
                <input
                  type="text"
                  value={quickSay}
                  onChange={(e) => setQuickSay(e.target.value)}
                  placeholder="Type a word for Zeni to say..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium focus:border-sky-500 focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800"
                >
                  Say
                </button>
              </form>
            </div>
            {announcements.length > 0 && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 space-y-2.5">
                <h3 className="flex items-center gap-2 font-display text-sm font-bold text-amber-950">
                  <Megaphone className="h-4 w-4 text-amber-700" />
                  Teacher Announcements
                </h3>
                {announcements.map((an) => (
                  <div
                    key={an.id}
                    className="rounded-xl border border-amber-200/80 bg-white p-3.5 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                        {getAnnouncementScopeLabel(an.targetScope, student.classLevel, an.targetSection)}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400">
                        {an.teacherName}
                      </span>
                    </div>
                    <p className="font-display text-xs font-bold text-slate-900">{an.title}</p>
                    <p className="text-xs text-slate-600">{an.message}</p>
                  </div>
                ))}
              </div>
            )}
            {currentActiveLevel && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-0.5 text-xs font-bold text-emerald-800">
                    Active: Level {currentActiveLevel.levelNumber}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {currentActiveLevel.completedTasks}/{currentActiveLevel.totalTasks} done
                  </span>
                </div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  {currentActiveLevel.title}
                </h2>
                <p className="text-xs text-slate-600">
                  Complete all {currentActiveLevel.totalTasks} tasks inside this level to unlock Level{" "}
                  {currentActiveLevel.levelNumber + 1}:
                </p>

                <div className="space-y-2">
                  {currentActiveLevel.tasks.map((task, tIdx) => {
                    const topic = TOPICS[task.topicType];
                    const done = task.bestScore !== null;
                    if (!task.isUnlocked) {
                      return (
                        <div
                          key={task.id}
                          title={task.lockReason || "Complete the previous task first"}
                          className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-100/80 p-3 opacity-75"
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-slate-400 shadow-xs">
                              <Lock className="h-3.5 w-3.5" />
                            </span>
                            <div>
                              <p className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500">
                                <TopicIcon type={task.topicType} className="h-3 w-3" /> {topic.shortLabel}
                              </p>
                              <p className="font-display text-xs font-bold text-slate-600">
                                {task.title}
                              </p>
                            </div>
                          </div>
                          <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-500">
                            Finish T{tIdx}
                          </span>
                        </div>
                      );
                    }
                    return (
                      <Link
                        key={task.id}
                        href={`/student/lesson/${task.id}?level=${currentActiveLevel.levelNumber}`}
                        className={`flex items-center justify-between rounded-xl border p-3 transition hover:shadow-xs ${
                          done
                            ? "border-emerald-200 bg-emerald-50/60"
                            : `${topic.bgSoftClass} ${topic.borderClass}`
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-xs font-bold text-slate-800 shadow-xs">
                            {done ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : tIdx + 1}
                          </span>
                          <div>
                            <p className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600">
                              <TopicIcon type={task.topicType} className="h-3 w-3" /> {topic.shortLabel}
                            </p>
                            <p className="font-display text-xs font-bold text-slate-900">
                              {task.title}
                            </p>
                          </div>
                        </div>
                        <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-xs">
                          {done ? `${task.bestScore}% · Replay` : "Start"}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Teacher Assignments */}
            {assignments.length > 0 && (
              <div className="rounded-2xl border border-violet-200 bg-violet-50/50 p-5 space-y-3">
                <h3 className="flex items-center gap-2 font-display text-sm font-bold text-violet-950">
                  <ClipboardList className="h-4 w-4 text-violet-700" />
                  Teacher Homework
                </h3>
                {assignments.map((a) => {
                  const access = taskAccessMap.get(a.lessonId);
                  const unlocked = access?.task.isUnlocked ?? false;
                  const done = access?.task.bestScore !== null && access?.task.bestScore !== undefined;
                  if (!unlocked) {
                    return (
                      <div
                        key={a.id}
                        className="block rounded-xl border border-violet-200/70 bg-white/80 p-3.5 opacity-80"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold text-violet-700">
                            <TopicIcon type={a.topicType} className="h-3 w-3" />
                            {TOPICS[a.topicType].label} · Due {formatDisplayDate(a.dueDate)}
                          </p>
                          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                            <Lock className="h-3 w-3" /> Locked
                          </span>
                        </div>
                        <p className="font-display text-sm font-bold text-slate-700">
                          {a.lessonTitle}
                        </p>
                        <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                          {access?.task.lockReason || "Complete earlier tasks first"}
                        </p>
                      </div>
                    );
                  }
                  return (
                    <Link
                      key={a.id}
                      href={`/student/lesson/${a.lessonId}?level=${access?.levelNumber ?? 1}`}
                      className="block rounded-xl border border-violet-200 bg-white p-3.5 hover:border-violet-400"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="inline-flex items-center gap-1.5 text-[11px] font-bold text-violet-700">
                          <TopicIcon type={a.topicType} className="h-3 w-3" />
                          {TOPICS[a.topicType].label} · Due {formatDisplayDate(a.dueDate)}
                        </p>
                        <span className="rounded-lg bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-800">
                          {done ? `${access?.task.bestScore}% · Replay` : "Open"}
                        </span>
                      </div>
                      <p className="font-display text-sm font-bold text-slate-900">
                        {a.lessonTitle}
                      </p>
                      {a.note && <p className="mt-0.5 text-xs text-slate-500">{a.note}</p>}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* CLASS PERFORMANCE VIEW */}
      {activeTab === "CLASS_PERF" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Class {student.classLevel} · Section {student.section} Leaderboard
              </h2>
              <p className="text-xs text-slate-500">
                Your Class {student.classLevel} standing and rankings across Sections A &amp; B
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleSelectTab("PATH")}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Back to Level {currentActiveLevel?.levelNumber ?? 1} →
            </button>
          </div>

          {!classPerformance ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Class performance analytics are loading for Class {student.classLevel}.
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                    Your Current Level
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-slate-900">
                    Level {currentActiveLevel?.levelNumber ?? 1}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-600">
                    Month {currentActiveLevel?.monthNumber ?? 1} · Week {currentActiveLevel?.weekInMonth ?? 1} (
                    {currentActiveLevel?.completedTasks ?? 0}/{currentActiveLevel?.totalTasks ?? 0} tasks)
                  </p>
                </div>

                <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
                    Class {classPerformance.classLevel} Overall Average
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-slate-900">
                    {classPerformance.classAvgScore !== null ? `${classPerformance.classAvgScore}%` : "—"}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-600">
                    {classPerformance.totalClassStudents} students · {classPerformance.totalClassAttempts} graded tasks
                  </p>
                </div>

                <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                    Section {classPerformance.section} Average
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-slate-900">
                    {classPerformance.sectionAvgScore !== null ? `${classPerformance.sectionAvgScore}%` : "—"}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-600">
                    Rank {classPerformance.studentRankInSection} of {classPerformance.totalSectionStudents} in Sec{" "}
                    {classPerformance.section}
                  </p>
                </div>

                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                    Your Class Rank
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-slate-900">
                    Rank {classPerformance.studentRankInClass} / {classPerformance.totalClassStudents}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-600">
                    {student.xp} Points · {student.stars} Gold Stars · {student.streakDays} Days in a Row
                  </p>
                </div>
              </div>

              {/* Full-Width Classmates Leaderboard */}
              <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-6 py-4">
                  <div>
                    <h3 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                      <Trophy className="h-5 w-5 text-amber-500" />
                      Class {classPerformance.classLevel} Leaderboard
                    </h3>
                    <p className="text-xs text-slate-500">
                      Sections A &amp; B ranked by Points &amp; Gold Stars
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                    {classPerformance.peers.length} Students
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-6 py-3">Rank</th>
                        <th className="px-6 py-3">Student</th>
                        <th className="px-6 py-3">Section</th>
                        <th className="px-6 py-3">Points / Stars</th>
                        <th className="px-6 py-3 text-right">Avg Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {classPerformance.peers.map((peer) => (
                        <tr
                          key={`${peer.rank}-${peer.name}`}
                          className={peer.isCurrentStudent ? "bg-emerald-50/70" : "hover:bg-slate-50/60"}
                        >
                          <td className="px-6 py-3.5">
                            <span
                              className={`inline-flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold ${
                                peer.rank === 1
                                  ? "bg-amber-400 text-amber-950"
                                  : peer.isCurrentStudent
                                  ? "bg-emerald-600 text-white"
                                  : "border border-slate-200 bg-white text-slate-700"
                              }`}
                            >
                              {peer.rank}
                            </span>
                          </td>
                          <td className="px-6 py-3.5">
                            <div className="flex items-center gap-3">
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-800 text-[11px] font-bold text-white">
                                {getInitials(peer.name)}
                              </span>
                              <span className="font-display text-sm font-bold text-slate-900">
                                {peer.name}
                              </span>
                              {peer.isCurrentStudent && (
                                <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                  You
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-3.5 text-xs font-semibold text-slate-600">
                            Class {classPerformance.classLevel}-{peer.section}
                          </td>
                          <td className="px-6 py-3.5 text-xs font-medium text-slate-600">
                            {peer.xp} Points · {peer.stars} Gold Stars
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            <span className="inline-flex rounded-xl border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-800">
                              {peer.avgScore !== null ? `${peer.avgScore}%` : "New"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* TEACHER MESSAGES VIEW */}
      {activeTab === "MESSAGES" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-slate-900">
                Teacher Messages & Feedback ({teacherMessages.length})
              </h2>
              <p className="text-xs text-slate-500">
                Personal notes, homework encouragement, and lesson review feedback from your teacher
              </p>
            </div>
            {teacherMessages.length > 0 && (
              <button
                type="button"
                onClick={() => markScopeRead("MESSAGE")}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-50"
              >
                <CheckCheck className="h-4 w-4 text-emerald-600" /> Mark Messages Read
              </button>
            )}
          </div>

          {teacherMessages.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No direct messages or teacher review notes yet. Keep completing tasks in Level{" "}
              {currentActiveLevel?.levelNumber ?? 1}!
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {teacherMessages.map((msg) => {
                const isNew = seenLoaded && !seenSet.has(`msg-${msg.id}`);
                return (
                  <div
                    key={msg.id}
                    className={`rounded-3xl border p-5 shadow-xs space-y-3 ${
                      isNew
                        ? "border-violet-300 bg-violet-50/60"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-violet-100 px-3 py-0.5 text-[11px] font-extrabold text-violet-800">
                        {msg.meta}
                      </span>
                      <div className="flex items-center gap-2">
                        {isNew && (
                          <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                            NEW
                          </span>
                        )}
                        <span className="text-[11px] font-semibold text-slate-400">
                          {formatDisplayDate(msg.createdAt)}
                        </span>
                      </div>
                    </div>
                    <div>
                      <h3 className="font-display text-base font-extrabold text-slate-900">
                        {msg.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-700">{msg.body}</p>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                      <span className="font-bold text-slate-500">From: {msg.senderName}</span>
                      <button
                        type="button"
                        onClick={() => speakWithBuddy(`${msg.senderName} says: ${msg.body}`)}
                        className="inline-flex items-center gap-1 rounded-xl bg-sky-50 px-3 py-1 font-extrabold text-sky-700 hover:bg-sky-100"
                      >
                        <Volume2 className="h-3.5 w-3.5" /> Hear Zeni Read
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ANNOUNCEMENTS VIEW */}
      {activeTab === "ANNOUNCEMENTS" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-slate-900">
                School & Class Announcements ({announcements.length})
              </h2>
              <p className="text-xs text-slate-500">
                Important updates sent to All Students, Class {student.classLevel}-{student.section}, or directly to you
              </p>
            </div>
            {announcements.length > 0 && (
              <button
                type="button"
                onClick={() => markScopeRead("ANNOUNCEMENT")}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-50"
              >
                <CheckCheck className="h-4 w-4 text-emerald-600" /> Mark Announcements Read
              </button>
            )}
          </div>

          {announcements.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No announcements right now. Check back soon!
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {announcements.map((an) => {
                const isNew = seenLoaded && !seenSet.has(`ann-${an.id}`);
                return (
                  <div
                    key={an.id}
                    className={`rounded-3xl border p-5 shadow-xs space-y-3 ${
                      an.priority === "URGENT"
                        ? "border-rose-300 bg-rose-50/70"
                        : isNew
                        ? "border-amber-300 bg-amber-50/70"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                          {getAnnouncementScopeLabel(an.targetScope, student.classLevel, an.targetSection)}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-700">
                          {an.priority}
                        </span>
                      </div>
                      {isNew && (
                        <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                          NEW
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="font-display text-base font-extrabold text-slate-900">
                        {an.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-700">{an.message}</p>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                      <span className="font-bold text-slate-500">
                        Posted by {an.teacherName} · {formatDisplayDate(an.createdAt)}
                      </span>
                      <button
                        type="button"
                        onClick={() => speakWithBuddy(`${an.title}. ${an.message}`)}
                        className="inline-flex items-center gap-1 rounded-xl bg-amber-100 px-3 py-1 font-extrabold text-amber-900 hover:bg-amber-200"
                      >
                        <Volume2 className="h-3.5 w-3.5" /> Listen
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ALL 9 TOPICS CURRICULUM LIBRARY */}
      {activeTab === "TOPICS" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              Class {student.classLevel} Curriculum Library ({completedTotal}/{lessons.length} done)
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedTopic("ALL")}
              className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                selectedTopic === "ALL"
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              All 9 Topics ({lessons.length})
            </button>
            {TOPIC_LIST.map((t) => (
              <button
                key={t.type}
                type="button"
                onClick={() => setSelectedTopic(t.type)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  selectedTopic === t.type
                    ? "bg-indigo-600 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                <TopicIcon type={t.type} className="h-3.5 w-3.5" />
                {t.shortLabel}
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredLessons.map((lesson) => {
              const t = TOPICS[lesson.topicType];
              const access = taskAccessMap.get(lesson.id);
              const unlocked = access?.task.isUnlocked ?? false;
              const lockReason = access?.task.lockReason ?? "Complete previous tasks first";
              return (
                <div
                  key={lesson.id}
                  className={`flex flex-col justify-between rounded-3xl border p-5 transition ${
                    unlocked
                      ? "border-slate-200 bg-white shadow-xs hover:shadow-md"
                      : "border-slate-200 bg-slate-50/90 opacity-85"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${t.bgSoftClass} ${t.colorClass} ${t.borderClass}`}
                      >
                        <TopicIcon type={lesson.topicType} className="h-3 w-3" /> {t.label}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400">
                        Month {getMonthInfoForWeek(lesson.weekNumber).monthNumber} · Week {lesson.weekNumber}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
                      {lesson.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">{lesson.subtitle}</p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    {lesson.bestScore !== null ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                        <CheckCircle2 className="h-4 w-4" /> Best: {lesson.bestScore}%
                      </span>
                    ) : !unlocked ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                        <Lock className="h-3.5 w-3.5" /> {lockReason}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                        <Clock className="h-3.5 w-3.5" /> {lesson.estimatedMinutes}m · +{lesson.xpReward} Points
                      </span>
                    )}
                    {unlocked ? (
                      <Link
                        href={`/student/lesson/${lesson.id}?level=${lesson.weekNumber}`}
                        className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-indigo-700 transition"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        {lesson.bestScore !== null ? "Replay" : "Start"}
                      </Link>
                    ) : (
                      <span className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-slate-200 px-3 py-2 text-xs font-extrabold text-slate-500">
                        <Lock className="h-3.5 w-3.5" /> Locked
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: TRICKY WORDS */}
      {activeTab === "TRICKY" && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
          <div>
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              My Tricky Words Practice Bank
            </h2>
            <p className="text-xs text-slate-500">
              Words missed during Spellings or Text Reading appear here so you can listen and master them!
            </p>
          </div>
          {trickyWords.length === 0 ? (
            <p className="text-sm text-slate-500">
              No tricky words yet! Complete Spelling or Reading tasks to track words.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {trickyWords.map((tw) => (
                <div
                  key={tw.id}
                  className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50/60 p-4"
                >
                  <div>
                    <p className="font-display text-lg font-extrabold text-slate-900">{tw.word}</p>
                    <p className="text-xs text-slate-600">
                      {tw.exampleSentence || `Class ${student.classLevel} practice word`}
                    </p>
                    <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-amber-800">
                      {tw.mastered ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Mastered
                        </>
                      ) : (
                        `Practicing (${tw.mistakeCount}x)`
                      )}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        `${tw.word}. ${tw.word.split("").join(" ")}. ${tw.exampleSentence || ""}`,
                        { rate: 0.8 }
                      )
                    }
                    className="rounded-xl bg-white p-2.5 text-amber-700 shadow-xs hover:bg-amber-100"
                    title="Hear word and spelling"
                  >
                    <Volume2 className="h-5 w-5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: PAST CLASS HISTORY (Soft-Archived Promoted Terms) */}
      {activeTab === "HISTORY" && (
        <div className="space-y-5">
          <div className="rounded-3xl border border-amber-200 bg-amber-50/70 p-5">
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              <Award className="mr-1.5 inline h-5 w-5 text-amber-600" />
              Past Class History
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Your previous academic years remain saved here safely after promotion. New lessons and
              rankings focus only on Class {student.classLevel}.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {yearArchives.map((ar) => (
              <div
                key={ar.id}
                className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {ar.academicYearName}
                    </p>
                    <h3 className="font-display text-lg font-extrabold text-slate-900">
                      Class {ar.classLevel} · Section {ar.section} ({ar.classCode})
                    </h3>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                    {ar.promotedToClass ? `Promoted → Class ${ar.promotedToClass}` : "Graduated"}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-2xl bg-slate-50 p-2.5">
                    <p className="text-[10px] font-bold uppercase text-slate-500">Lessons Done</p>
                    <p className="mt-0.5 text-base font-extrabold text-slate-900">
                      {ar.lessonsCompleted}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-2.5">
                    <p className="text-[10px] font-bold uppercase text-slate-500">Avg Score</p>
                    <p className="mt-0.5 text-base font-extrabold text-slate-900">
                      {ar.avgScore !== null ? `${ar.avgScore}%` : "—"}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-2.5">
                    <p className="text-[10px] font-bold uppercase text-slate-500">XP / Stars</p>
                    <p className="mt-0.5 text-base font-extrabold text-slate-900">
                      {ar.xp} / {ar.stars}★
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                  <span>
                    Stories: {ar.storiesCount} · Badges: {ar.badgesCount}
                  </span>
                  <span>Archived {formatDisplayDate(ar.promotedAt)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: STORYBOOK & BADGES */}
      {activeTab === "STORYBOOK" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              <BookOpen className="mr-1.5 inline h-5 w-5 text-rose-600" />
              My Published Storybook
            </h2>
            {stories.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
                No stories published yet — complete the Story Writing task in Level 2!
              </div>
            ) : (
              stories.map((st) => (
                <div
                  key={st.id}
                  className="rounded-3xl border border-rose-200 bg-white p-5 space-y-2 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-extrabold text-slate-900">{st.title}</h3>
                    <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-extrabold text-emerald-800">
                      AI Score: {st.aiScore}%
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-700">{st.content}</p>
                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => speakText(`${st.title}. ${st.content}`, { rate: 0.9 })}
                      className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 hover:underline"
                    >
                      <Volume2 className="h-4 w-4" /> Listen to My Story
                    </button>
                    {st.teacherNote && (
                      <span className="rounded-xl bg-violet-50 px-3 py-1 text-xs font-bold text-violet-800">
                        Teacher: {st.teacherNote}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="space-y-4 lg:col-span-5">
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              <Award className="mr-1.5 inline h-5 w-5 text-amber-500" />
              Trophy Room
            </h2>
            <div className="grid gap-3">
              {badges.map((b) => (
                <div
                  key={b.id}
                  className={`flex items-center gap-3 rounded-2xl border p-4 ${
                    b.earned
                      ? "border-amber-200 bg-amber-50/70"
                      : "border-slate-200 bg-slate-100/70 opacity-60"
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      b.earned ? "bg-amber-100 text-amber-700" : "bg-slate-200 text-slate-500"
                    }`}
                  >
                    <Award className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-display text-sm font-extrabold text-slate-900">{b.name}</p>
                    <p className="text-xs text-slate-600">{b.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
        </main>
      </div>

      {/* LEVEL MODAL: Shows all different Tasks inside the clicked Round Level */}
      {openLevel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-extrabold text-emerald-800">
                  <Crown className="h-3.5 w-3.5" /> Level {openLevel.levelNumber} · Month {openLevel.monthNumber} · Week {openLevel.weekNumber} · Class {student.classLevel}
                </span>
                <h2 className="mt-1.5 font-display text-2xl font-extrabold text-slate-900">
                  {openLevel.title}
                </h2>
                <p className="text-xs text-slate-500">{openLevel.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpenLevelNum(null)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {openLevel.tasks.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center text-sm text-slate-600">
                Month {openLevel.monthNumber} · Week {openLevel.weekNumber} milestone is ready for your teacher or admin to add custom tasks!
              </div>
            ) : (
              <>
                <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                  {openLevel.tasks.map((task, idx) => {
                    const topic = TOPICS[task.topicType];
                    const done = task.bestScore !== null;
                    if (!task.isUnlocked) {
                      return (
                        <div
                          key={task.id}
                          className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-100/80 p-3.5 opacity-80"
                        >
                          <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-400 shadow-xs">
                              <Lock className="h-4 w-4" />
                            </span>
                            <div>
                              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500">
                                <TopicIcon type={task.topicType} className="h-3.5 w-3.5" />
                                Task {idx + 1} · {topic.label}
                              </p>
                              <p className="font-display text-sm font-bold text-slate-600">
                                {task.title}
                              </p>
                              <p className="text-[11px] font-medium text-slate-500">
                                Finish Task {idx} first to unlock
                              </p>
                            </div>
                          </div>
                          <span className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-slate-500 shadow-xs">
                            Locked
                          </span>
                        </div>
                      );
                    }
                    return (
                      <Link
                        key={task.id}
                        href={`/student/lesson/${task.id}?level=${openLevel.levelNumber}`}
                        className={`flex items-center justify-between rounded-2xl border p-3.5 transition hover:shadow-sm ${
                          done
                            ? "border-emerald-200 bg-emerald-50/70"
                            : `${topic.bgSoftClass} ${topic.borderClass}`
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-sm font-bold shadow-xs">
                            {done ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : `T${idx + 1}`}
                          </span>
                          <div>
                            <p className={`inline-flex items-center gap-1.5 text-xs font-bold ${topic.colorClass}`}>
                              <TopicIcon type={task.topicType} className="h-3.5 w-3.5" />
                              Task {idx + 1} · {topic.label}
                            </p>
                            <p className="font-display text-sm font-extrabold text-slate-900">
                              {task.title}
                            </p>
                          </div>
                        </div>
                        <span className="rounded-xl bg-white px-3 py-1.5 text-xs font-extrabold text-slate-900 shadow-xs">
                          {done ? `${task.bestScore}% · Replay` : "Start →"}
                        </span>
                      </Link>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-xs font-bold text-slate-500">
                    {openLevel.completedTasks} of {openLevel.totalTasks} tasks completed
                  </span>
                  <Link
                    href={`/student/lesson/${
                      (openLevel.tasks.find((t) => t.isUnlocked && t.bestScore === null) ?? openLevel.tasks[0]).id
                    }?level=${openLevel.levelNumber}`}
                    className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-md hover:bg-emerald-700"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    {openLevel.completedTasks > 0 && !openLevel.isCompleted
                      ? "Continue Next Task"
                      : openLevel.isCompleted
                      ? "Replay Level 1st Task"
                      : `Start Task 1`}
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
