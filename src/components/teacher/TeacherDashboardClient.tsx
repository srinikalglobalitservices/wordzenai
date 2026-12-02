"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Megaphone,
  Menu,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  Search,
  Send,
  Trash2,
  Trophy,
  Users,
  Volume2,
  X,
} from "lucide-react";
import { CLASS_LEVELS, formatDisplayDate, TOPICS, TOPIC_LIST, TopicType } from "@/lib/constants";
import { getMonthInfoForWeek } from "@/lib/levels";
import { speakText } from "@/lib/speech/browserSpeech";

interface RosterStudent {
  profileId: string;
  name: string;
  avatarEmoji: string;
  classLevel: number;
  section: string;
  classCode: string;
  pinCode: string;
  xp: number;
  stars: number;
  streakDays: number;
  attemptsCount: number;
  avgScore: number | null;
  parentName: string | null;
  parentEmail: string | null;
  topicScores: Record<string, number[]>;
}

interface ReviewItem {
  kind: "ATTEMPT" | "STORY";
  id: string;
  studentName: string;
  classLevel: number;
  studentSection: string;
  topicType: TopicType;
  title: string;
  contentOrTranscript: string;
  aiScore: number;
  aiFeedback: string;
  teacherNote: string | null;
  reviewed: boolean;
}

interface LessonOption {
  id: string;
  classLevel: number;
  topicType: TopicType;
  title: string;
  weekNumber: number;
}

interface AnnouncementItem {
  id: string;
  title: string;
  message: string;
  priority: string;
  targetScope: string;
  targetClassLevel: number | null;
  targetSection: string | null;
  targetStudentName: string | null;
  targetStudentClassLevel: number | null;
  targetStudentSection: string | null;
  createdAt: string;
}

interface ParentMessageItem {
  id: string;
  studentName: string;
  classLevel: number;
  studentSection: string;
  parentName: string;
  subject: string;
  message: string;
  createdAt: string;
}

interface Props {
  roster: RosterStudent[];
  reviews: ReviewItem[];
  lessons: LessonOption[];
  assignments: Array<{
    id: string;
    classLevel: number;
    section: string;
    lessonTitle: string;
    topicType: TopicType;
    dueDate: string;
    note: string | null;
  }>;
  announcements: AnnouncementItem[];
  parentMessages: ParentMessageItem[];
}

type SidebarSection =
  | "PERFORMANCE"
  | "TOP_PERFORMERS"
  | "ROSTER"
  | "REVIEWS"
  | "ASSIGN"
  | "CREATE"
  | "PARENTS"
  | "ANNOUNCEMENTS";

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function TeacherDashboardClient({
  roster,
  reviews,
  lessons,
  assignments,
  announcements,
  parentMessages,
}: Props) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState<number>(0);
  const [selectedSection, setSelectedSection] = useState<"ALL" | "A" | "B">("ALL");
  const [section, setSection] = useState<SidebarSection>("PERFORMANCE");
  const [searchQuery, setSearchQuery] = useState("");

  // Review note state
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savingReviewId, setSavingReviewId] = useState<string | null>(null);
  const [reviewNoticeId, setReviewNoticeId] = useState<string | null>(null);

  // Assignment form state
  const [assignClass, setAssignClass] = useState<number>(1);
  const [assignSection, setAssignSection] = useState<"ALL" | "A" | "B">("ALL");
  const [assignLessonId, setAssignLessonId] = useState<string>(
    lessons.find((l) => l.classLevel === 1)?.id || lessons[0]?.id || ""
  );
  const [assignDueDays, setAssignDueDays] = useState(5);
  const [assignNote, setAssignNote] = useState("");
  const [assignMsg, setAssignMsg] = useState("");

  // Custom Lesson Builder state
  const [newClass, setNewClass] = useState(1);
  const [newWeek, setNewWeek] = useState(1);
  const [newTopic, setNewTopic] = useState<
    "SPELLING" | "REPEAT_SPEAK" | "READING" | "FILL_BLANKS" | "STORY_WRITING"
  >("SPELLING");
  const [newTitle, setNewTitle] = useState("");
  const [newSubtitle, setNewSubtitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [creating, setCreating] = useState(false);
  const [createMsg, setCreateMsg] = useState("");

  // Message Parents state
  const firstWithParent = roster.find((s) => s.parentName) || roster[0];
  const [msgScope, setMsgScope] = useState<"STUDENT" | "CLASS">("STUDENT");
  const [msgClass, setMsgClass] = useState<number>(1);
  const [msgSection, setMsgSection] = useState<"ALL" | "A" | "B">("ALL");
  const [msgStudentId, setMsgStudentId] = useState(firstWithParent?.profileId || "");
  const [msgSubject, setMsgSubject] = useState("");
  const [msgBody, setMsgBody] = useState("");
  const [sendingParentMsg, setSendingParentMsg] = useState(false);
  const [parentMsgNotice, setParentMsgNotice] = useState("");

  // Announcements state
  const [annScope, setAnnScope] = useState<"ALL" | "CLASS" | "STUDENT">("ALL");
  const [annClass, setAnnClass] = useState(1);
  const [annSection, setAnnSection] = useState<"ALL" | "A" | "B">("ALL");
  const [annStudentId, setAnnStudentId] = useState(roster[0]?.profileId || "");
  const [annPriority, setAnnPriority] = useState<"INFO" | "REMINDER" | "CELEBRATION">("INFO");
  const [annTitle, setAnnTitle] = useState("");
  const [annMessage, setAnnMessage] = useState("");
  const [postingAnn, setPostingAnn] = useState(false);
  const [annNotice, setAnnNotice] = useState("");

  function applyFilter(cls: number, sec: "ALL" | "A" | "B") {
    setSelectedClass(cls);
    setSelectedSection(sec);
    if (cls > 0) {
      setAssignClass(cls);
      const firstLesson = lessons.find((l) => l.classLevel === cls);
      if (firstLesson) setAssignLessonId(firstLesson.id);
      setNewClass(cls);
      setAnnClass(cls);
      setMsgClass(cls);
    }
    setAssignSection(sec);
    setAnnSection(sec);
    setMsgSection(sec);

    const matchingStudents = roster.filter(
      (s) => (cls === 0 || s.classLevel === cls) && (sec === "ALL" || s.section === sec)
    );
    if (matchingStudents.length > 0) {
      setMsgStudentId(matchingStudents[0].profileId);
      setAnnStudentId(matchingStudents[0].profileId);
    } else {
      setMsgStudentId("");
      setAnnStudentId("");
    }
  }

  function handleSelectClass(cls: number) {
    applyFilter(cls, selectedSection);
  }

  function handleSelectSection(sec: "ALL" | "A" | "B") {
    applyFilter(selectedClass, sec);
  }

  const scopedStudents = useMemo(() => {
    return roster.filter(
      (r) =>
        (selectedClass === 0 || r.classLevel === selectedClass) &&
        (selectedSection === "ALL" || r.section === selectedSection)
    );
  }, [roster, selectedClass, selectedSection]);

  const visibleRoster = useMemo(() => {
    if (!searchQuery.trim()) return scopedStudents;
    const q = searchQuery.toLowerCase();
    return scopedStudents.filter(
      (s) => s.name.toLowerCase().includes(q) || s.classCode.toLowerCase().includes(q)
    );
  }, [scopedStudents, searchQuery]);

  const visibleReviews = reviews.filter(
    (r) =>
      (selectedClass === 0 || r.classLevel === selectedClass) &&
      (selectedSection === "ALL" || r.studentSection === selectedSection)
  );
  const visibleAssignments = assignments.filter(
    (a) =>
      (selectedClass === 0 || a.classLevel === selectedClass) &&
      (selectedSection === "ALL" || a.section === selectedSection || a.section === "ALL")
  );
  const visibleParentMessages = parentMessages.filter(
    (pm) =>
      (selectedClass === 0 || pm.classLevel === selectedClass) &&
      (selectedSection === "ALL" || pm.studentSection === selectedSection)
  );
  const visibleAnnouncements =
    selectedClass === 0 && selectedSection === "ALL"
      ? announcements
      : announcements.filter(
          (an) =>
            (an.targetScope === "CLASS" &&
              (selectedClass === 0 || an.targetClassLevel === selectedClass) &&
              (selectedSection === "ALL" ||
                an.targetSection === null ||
                an.targetSection === selectedSection)) ||
            (an.targetScope === "STUDENT" &&
              (selectedClass === 0 || an.targetStudentClassLevel === selectedClass) &&
              (selectedSection === "ALL" || an.targetStudentSection === selectedSection))
        );
  const lessonsForAssignClass = lessons.filter((l) => l.classLevel === assignClass);

  const classSummaries = useMemo(() => {
    return [1, 2, 3, 4, 5].map((cls) => {
      const students = roster.filter(
        (s) => s.classLevel === cls && (selectedSection === "ALL" || s.section === selectedSection)
      );
      const scored = students.filter((s) => s.avgScore !== null);
      const avgScore =
        scored.length > 0
          ? Math.round(scored.reduce((sum, s) => sum + (s.avgScore ?? 0), 0) / scored.length)
          : null;
      const avgStreak =
        students.length > 0
          ? Math.round(students.reduce((sum, s) => sum + s.streakDays, 0) / students.length)
          : 0;
      const totalXp = students.reduce((sum, s) => sum + s.xp, 0);
      const totalAttempts = students.reduce((sum, s) => sum + s.attemptsCount, 0);
      const topStudent = [...students].sort((a, b) => b.xp - a.xp)[0] ?? null;

      return {
        classLevel: cls,
        studentCount: students.length,
        secACount: students.filter((s) => s.section === "A").length,
        secBCount: students.filter((s) => s.section === "B").length,
        avgScore,
        avgStreak,
        totalXp,
        totalAttempts,
        topStudent,
      };
    });
  }, [roster, selectedSection]);

  const topicPerformance = useMemo(() => {
    return TOPIC_LIST.map((topic) => {
      const scores: number[] = [];
      for (const s of visibleRoster) {
        const arr = s.topicScores[topic.type];
        if (arr) scores.push(...arr);
      }
      const avg =
        scores.length > 0
          ? Math.round(scores.reduce((sum, v) => sum + v, 0) / scores.length)
          : null;
      return { topic, avg, count: scores.length };
    });
  }, [visibleRoster]);

  const leaderboard = useMemo(() => {
    return [...visibleRoster].sort((a, b) => {
      const scoreA = a.avgScore ?? 0;
      const scoreB = b.avgScore ?? 0;
      if (b.xp !== a.xp) return b.xp - a.xp;
      return scoreB - scoreA;
    });
  }, [visibleRoster]);

  const needsSupport = useMemo(
    () =>
      visibleRoster.filter(
        (s) => (s.avgScore !== null && s.avgScore < 75) || s.attemptsCount === 0
      ),
    [visibleRoster]
  );

  async function submitReview(item: ReviewItem) {
    const note = (noteDrafts[item.id] ?? item.teacherNote ?? "").trim();
    if (!note) return;
    setSavingReviewId(item.id);
    const res = await fetch("/api/teacher/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: item.kind, id: item.id, teacherNote: note }),
    });
    setSavingReviewId(null);
    if (res.ok) {
      setReviewNoticeId(item.id);
      router.refresh();
    }
  }

  async function handleDeleteAssignment(id: string) {
    await fetch(`/api/teacher/assignments?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  async function handleAssign(e: React.FormEvent) {
    e.preventDefault();
    setAssignMsg("");
    const res = await fetch("/api/teacher/assignments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lessonId: assignLessonId,
        classLevel: assignClass,
        section: assignSection,
        dueDays: assignDueDays,
        note: assignNote,
      }),
    });
    if (res.ok) {
      setAssignMsg(
        assignSection === "ALL"
          ? `Assigned to Class ${assignClass} (Sections A & B).`
          : `Assigned to Class ${assignClass}-${assignSection}.`
      );
      setAssignNote("");
      router.refresh();
    }
  }

  async function handleCreateLesson(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setCreateMsg("");

    let content: unknown;
    if (newTopic === "SPELLING") {
      const words = newBody
        .split(/[\n,]+/)
        .map((w) => w.trim())
        .filter(Boolean)
        .map((word) => ({
          word,
          phoneticHint: word.split("").join(" - "),
          exampleSentence: `Practice spelling the word ${word}.`,
          missingPattern: word.length > 2 ? `${word[0]} _ ${word.slice(2)}` : word,
          difficultyNote: `Custom Class ${newClass} Spelling`,
        }));
      content = {
        modeLabel: `Teacher Custom Class ${newClass} Spellings`,
        allowTileUnscramble: newClass <= 3,
        requireFullTyping: newClass >= 4,
        words:
          words.length > 0
            ? words
            : [
                {
                  word: "bright",
                  phoneticHint: "br-ight",
                  exampleSentence: "The sun is bright.",
                  missingPattern: "b r _ g h t",
                  difficultyNote: "Custom word",
                },
              ],
      };
    } else if (newTopic === "REPEAT_SPEAK") {
      const lines = newBody
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      content = {
        modeLabel: `Teacher Custom Class ${newClass} Repeat & Speak`,
        items: lines.map((line) => ({
          kind: line.includes(" ") ? "sentence" : "word",
          promptText: line,
          phoneticTip: line,
          focusTip: "Listen clearly and repeat aloud.",
        })),
      };
    } else if (newTopic === "READING") {
      content = {
        passageTitle: newTitle,
        passageText: newBody || "Reading aloud builds strong confidence every day.",
        targetWpm: 35 + newClass * 18,
        focusWords: (newBody || "reading confidence").split(/\s+/).slice(0, 4),
        expressionTips: "Read clearly and pause at every full stop.",
      };
    } else if (newTopic === "FILL_BLANKS") {
      const lines = newBody
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      const items = lines.map((line) => {
        const [sentencePart, answerPart, optsPart] = line.split("|").map((s) => (s || "").trim());
        const [before, after] = (sentencePart || "We ___ English.").split("___");
        return {
          sentenceBefore: (before || "") + " ",
          sentenceAfter: " " + (after || ""),
          answer: answerPart || "learn",
          options: optsPart ? optsPart.split(",").map((o) => o.trim()) : undefined,
          hint: "Check the sentence meaning carefully.",
          grammarTip: `Class ${newClass} custom grammar practice.`,
        };
      });
      content = {
        instructions: "Complete the custom teacher sentences.",
        typedOnly: newClass >= 4,
        items,
      };
    } else {
      content = {
        promptTitle: newTitle,
        sceneEmoji: "",
        storyPrompt: newBody || "Write a creative story based on today's class theme.",
        minWords: newClass * 18,
        maxWords: newClass * 35,
        wordBank: ["adventure", "kindness", "discovered", "bright", "together"],
        sentenceStarters: ["One exciting morning...", "Suddenly, we noticed..."],
        rubricTips: ["Use capital letters and punctuation.", "Include describing words."],
        powerWordSuggestions: ["sparkled", "courageous", "whispered"],
      };
    }

    const res = await fetch("/api/lessons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        classLevel: newClass,
        weekNumber: newWeek,
        topicType: newTopic,
        title: newTitle,
        subtitle: newSubtitle || `Custom Class ${newClass} ${TOPICS[newTopic].shortLabel} lesson`,
        content,
      }),
    });

    setCreating(false);
    if (res.ok) {
      const mInfo = getMonthInfoForWeek(newWeek);
      setCreateMsg(
        `Published "${newTitle}" to Class ${newClass} (Month ${mInfo.monthNumber}, Week ${newWeek}).`
      );
      setNewTitle("");
      setNewSubtitle("");
      setNewBody("");
      router.refresh();
    } else {
      setCreateMsg("Failed to create lesson. Check fields.");
    }
  }

  async function handleSendParentMessage(e: React.FormEvent) {
    e.preventDefault();
    setSendingParentMsg(true);
    setParentMsgNotice("");
    const res = await fetch("/api/teacher/parent-messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetScope: msgScope,
        studentProfileId: msgStudentId,
        classLevel: msgClass,
        section: msgSection,
        subject: msgSubject,
        message: msgBody,
      }),
    });
    const data = await res.json();
    setSendingParentMsg(false);
    if (res.ok) {
      setParentMsgNotice(
        msgScope === "CLASS"
          ? `Delivered to ${data.count} parent(s) in Class ${msgClass}${
              msgSection === "ALL" ? " (Sections A & B)" : `-${msgSection}`
            }.`
          : "Message delivered to Parent Portal."
      );
      setMsgSubject("");
      setMsgBody("");
      router.refresh();
    } else {
      setParentMsgNotice(data.error || "Unable to send message.");
    }
  }

  async function handleDeleteParentMessage(id: string) {
    await fetch(`/api/teacher/parent-messages?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  async function handlePostAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    setPostingAnn(true);
    setAnnNotice("");
    const res = await fetch("/api/teacher/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: annTitle,
        message: annMessage,
        priority: annPriority,
        targetScope: annScope,
        targetClassLevel: annScope === "CLASS" ? annClass : null,
        targetSection: annScope === "CLASS" && annSection !== "ALL" ? annSection : null,
        targetStudentProfileId: annScope === "STUDENT" ? annStudentId : null,
      }),
    });
    const data = await res.json();
    setPostingAnn(false);
    if (res.ok) {
      setAnnNotice("Announcement published to Student Portal.");
      setAnnTitle("");
      setAnnMessage("");
      router.refresh();
    } else {
      setAnnNotice(data.error || "Unable to post announcement.");
    }
  }

  async function handleDeleteAnnouncement(id: string) {
    await fetch(`/api/teacher/announcements?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  const NAV_GROUPS: Array<{
    group: string;
    items: Array<{
      key: SidebarSection;
      label: string;
      icon: typeof BarChart3;
      badge?: number;
    }>;
  }> = [
    {
      group: "Insights",
      items: [
        { key: "PERFORMANCE", label: "Class Performance", icon: BarChart3 },
        { key: "TOP_PERFORMERS", label: "Top Performers", icon: Trophy },
        { key: "ROSTER", label: "Student Roster", icon: Users, badge: visibleRoster.length },
      ],
    },
    {
      group: "Teaching",
      items: [
        {
          key: "REVIEWS",
          label: "AI Review Queue",
          icon: BookOpen,
          badge: visibleReviews.filter((r) => !r.reviewed).length || undefined,
        },
        { key: "ASSIGN", label: "Homework & Tasks", icon: ClipboardList, badge: visibleAssignments.length },
        { key: "CREATE", label: "Create Lesson", icon: PlusCircle },
      ],
    },
    {
      group: "Communication",
      items: [
        { key: "PARENTS", label: "Message Parents", icon: MessageSquare, badge: visibleParentMessages.length },
        { key: "ANNOUNCEMENTS", label: "Announcements", icon: Megaphone, badge: visibleAnnouncements.length },
      ],
    },
  ];

  const allNavItems = NAV_GROUPS.flatMap((g) => g.items);
  const selectedStudentForParent = roster.find((r) => r.profileId === msgStudentId);

  function renderSidebarBody(isExpanded: boolean) {
    return (
      <div className="flex h-full flex-col justify-between p-3">
        <div className="space-y-4">
          {/* Sidebar Header + Collapse Toggle */}
          <div
            className={`flex items-center ${
              isExpanded ? "justify-between px-2" : "justify-center"
            } pt-1`}
          >
            {isExpanded && (
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                Navigation
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                if (mobileDrawerOpen) setMobileDrawerOpen(false);
                else setSidebarOpen((v) => !v);
              }}
              className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 transition"
              title={isExpanded ? "Close sidebar" : "Open sidebar"}
            >
              {isExpanded ? (
                <PanelLeftClose className="h-4 w-4" />
              ) : (
                <PanelLeftOpen className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Class & Section Filter */}
          {isExpanded ? (
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-2.5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                  Class Filter
                </p>
                <div className="mt-1.5 grid grid-cols-3 gap-1">
                  <button
                    type="button"
                    onClick={() => handleSelectClass(0)}
                    className={`rounded-md py-1.5 text-[11px] font-semibold transition ${
                      selectedClass === 0
                        ? "bg-zinc-950 text-white"
                        : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
                    }`}
                  >
                    All
                  </button>
                  {[1, 2, 3, 4, 5].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => handleSelectClass(c)}
                      className={`rounded-md py-1.5 text-[11px] font-semibold transition ${
                        selectedClass === c
                          ? "bg-zinc-950 text-white"
                          : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
                      }`}
                    >
                      C{c}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                  Section Filter
                </p>
                <div className="mt-1.5 grid grid-cols-3 gap-1">
                  {(
                    [
                      { k: "ALL", label: "All" },
                      { k: "A", label: "Sec A" },
                      { k: "B", label: "Sec B" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.k}
                      type="button"
                      onClick={() => handleSelectSection(opt.k)}
                      className={`rounded-md py-1.5 text-[11px] font-semibold transition ${
                        selectedSection === opt.k
                          ? "bg-zinc-950 text-white"
                          : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              title="Open sidebar to filter class and section"
              className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-[11px] font-bold text-zinc-900 hover:bg-zinc-100"
            >
              {selectedClass === 0
                ? selectedSection === "ALL"
                  ? "All"
                  : `S-${selectedSection}`
                : `C${selectedClass}${selectedSection === "ALL" ? "" : selectedSection}`}
            </button>
          )}

          {/* Grouped Navigation Items */}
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
                      onClick={() => {
                        setSection(item.key);
                        setMobileDrawerOpen(false);
                      }}
                      className={`relative flex w-full items-center rounded-lg transition ${
                        isExpanded
                          ? "justify-between px-3 py-2 text-xs font-semibold"
                          : "justify-center p-2.5"
                      } ${
                        active
                          ? "bg-zinc-950 text-white"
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
                            active ? "bg-white/20 text-white" : "bg-zinc-200 text-zinc-800"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                      {!isExpanded && item.badge !== undefined && item.badge > 0 && (
                        <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-zinc-950" />
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {isExpanded && (
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-[11px] text-zinc-600">
            <p className="font-bold text-zinc-900">WordZenAI Educator</p>
            <p className="mt-0.5">12 Months · 52 Weeks · Classes 1–5</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex w-full min-h-[calc(100vh-61px)] bg-zinc-50 text-zinc-950">
      {/* Flush Left Desktop Collapsible Sidebar (zero left margin gap) */}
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
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 overflow-y-auto border-r border-zinc-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
              <span className="text-sm font-bold text-zinc-950">Teacher Studio</span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}

      {/* MAIN MONOCHROME WORKSPACE */}
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 space-y-6">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white px-5 py-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-100 lg:hidden"
              title="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className="hidden lg:inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-100 transition"
              title={sidebarOpen ? "Close sidebar" : "Open sidebar"}
            >
              {sidebarOpen ? (
                <PanelLeftClose className="h-4 w-4" />
              ) : (
                <PanelLeftOpen className="h-4 w-4" />
              )}
            </button>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
                {allNavItems.find((i) => i.key === section)?.label}
              </h1>
              <p className="text-xs text-zinc-500">
                Scope:{" "}
                <strong className="text-zinc-900">
                  {selectedClass === 0 ? "All Classes (1–5)" : `Class ${selectedClass}`} ·{" "}
                  {selectedSection === "ALL" ? "Sections A & B" : `Section ${selectedSection}`}
                </strong>{" "}
                · {visibleRoster.length} {visibleRoster.length === 1 ? "student" : "students"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSection("PARENTS")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-900 hover:bg-zinc-100 transition"
            >
              <MessageSquare className="h-3.5 w-3.5" /> Message Parent
            </button>
            <button
              type="button"
              onClick={() => setSection("ANNOUNCEMENTS")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 transition"
            >
              <Megaphone className="h-3.5 w-3.5" /> New Announcement
            </button>
          </div>
        </div>

        {/* 1. CLASS-WISE PERFORMANCE */}
        {section === "PERFORMANCE" && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              {classSummaries.map((cs) => (
                <button
                  key={cs.classLevel}
                  type="button"
                  onClick={() => handleSelectClass(selectedClass === cs.classLevel ? 0 : cs.classLevel)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    selectedClass === cs.classLevel
                      ? "border-zinc-950 bg-zinc-950 text-white"
                      : "border-zinc-200 bg-white text-zinc-950 hover:border-zinc-400"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                        selectedClass === cs.classLevel
                          ? "bg-white text-zinc-950"
                          : "bg-zinc-900 text-white"
                      }`}
                    >
                      Class {cs.classLevel}
                    </span>
                    <span
                      className={`text-xs font-medium ${
                        selectedClass === cs.classLevel ? "text-zinc-300" : "text-zinc-500"
                      }`}
                    >
                      {cs.studentCount} {cs.studentCount === 1 ? "student" : "students"}
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-bold tracking-tight">
                    {cs.avgScore !== null ? `${cs.avgScore}%` : "—"}
                  </p>
                  <p
                    className={`text-[11px] ${
                      selectedClass === cs.classLevel ? "text-zinc-300" : "text-zinc-500"
                    }`}
                  >
                    Class Avg · {cs.totalAttempts} attempts
                  </p>
                  <div
                    className={`mt-3 border-t pt-2 text-[11px] ${
                      selectedClass === cs.classLevel
                        ? "border-zinc-800 text-zinc-300"
                        : "border-zinc-100 text-zinc-600"
                    }`}
                  >
                    <p>
                      Avg Streak: {cs.avgStreak}d · A:{cs.secACount} / B:{cs.secBCount}
                    </p>
                    {cs.topStudent && (
                      <p className="truncate">Top: {cs.topStudent.name}</p>
                    )}
                  </div>
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4">
              <h2 className="text-base font-bold text-zinc-950">
                9-Skill Performance Breakdown (
                {selectedClass === 0 ? "All Classes" : `Class ${selectedClass}`} ·{" "}
                {selectedSection === "ALL" ? "A & B" : `Sec ${selectedSection}`})
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {topicPerformance.map(({ topic, avg, count }) => (
                  <div
                    key={topic.type}
                    className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-900">
                        {topic.shortLabel}
                      </span>
                      <span className="text-sm font-bold text-zinc-950">
                        {avg !== null ? `${avg}%` : "—"}
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-200">
                      <div
                        className="h-full rounded-full bg-zinc-900"
                        style={{ width: `${avg ?? 0}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] text-zinc-500">{count} graded tasks</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-zinc-950">
                <AlertTriangle className="h-4 w-4 text-zinc-900" />
                Students Needing Extra Practice ({needsSupport.length})
              </h2>
              {needsSupport.length === 0 ? (
                <p className="text-xs text-zinc-600">
                  All students in this view are scoring 75% or above.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {needsSupport.map((s) => (
                    <div
                      key={s.profileId}
                      className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-4"
                    >
                      <div>
                        <p className="text-sm font-bold text-zinc-950">
                          {s.name} · Class {s.classLevel}-{s.section}
                        </p>
                        <p className="text-xs text-zinc-600">
                          {s.avgScore !== null
                            ? `Average: ${s.avgScore}% (${s.attemptsCount} attempts)`
                            : "No completed lessons yet"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setMsgStudentId(s.profileId);
                          setMsgSubject(`Extra English Practice Tip for ${s.name.split(" ")[0]}`);
                          setSection("PARENTS");
                        }}
                        className="rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800"
                      >
                        Notify Parent
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. TOP PERFORMERS */}
        {section === "TOP_PERFORMERS" && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              {leaderboard.slice(0, 3).map((s, idx) => {
                const rankLabels = ["Rank 1 · Top Performer", "Rank 2 · Runner-Up", "Rank 3 · Rising Star"];
                return (
                  <div
                    key={s.profileId}
                    className={`rounded-2xl border p-5 ${
                      idx === 0
                        ? "border-zinc-950 bg-zinc-950 text-white"
                        : "border-zinc-200 bg-white text-zinc-950"
                    }`}
                  >
                    <span
                      className={`inline-block rounded-md px-2.5 py-1 text-[11px] font-bold ${
                        idx === 0 ? "bg-white text-zinc-950" : "bg-zinc-100 text-zinc-800"
                      }`}
                    >
                      {rankLabels[idx]}
                    </span>
                    <div className="mt-4 flex items-center gap-3">
                      <span
                        className={`flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold ${
                          idx === 0 ? "bg-white text-zinc-950" : "bg-zinc-900 text-white"
                        }`}
                      >
                        {getInitials(s.name)}
                      </span>
                      <div>
                        <p className="text-base font-bold">{s.name}</p>
                        <p className={`text-xs ${idx === 0 ? "text-zinc-300" : "text-zinc-500"}`}>
                          Class {s.classLevel}-{s.section} · {CLASS_LEVELS[s.classLevel].badgeTitle}
                        </p>
                      </div>
                    </div>
                    <div
                      className={`mt-4 grid grid-cols-3 gap-2 rounded-xl p-3 text-center text-xs ${
                        idx === 0 ? "bg-zinc-900" : "bg-zinc-50 border border-zinc-200"
                      }`}
                    >
                      <div>
                        <p className="text-base font-bold">{s.xp}</p>
                        <p className={`text-[10px] ${idx === 0 ? "text-zinc-400" : "text-zinc-500"}`}>XP</p>
                      </div>
                      <div>
                        <p className="text-base font-bold">{s.stars}</p>
                        <p className={`text-[10px] ${idx === 0 ? "text-zinc-400" : "text-zinc-500"}`}>Stars</p>
                      </div>
                      <div>
                        <p className="text-base font-bold">
                          {s.avgScore !== null ? `${s.avgScore}%` : "—"}
                        </p>
                        <p className={`text-[10px] ${idx === 0 ? "text-zinc-400" : "text-zinc-500"}`}>Avg</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAnnScope("STUDENT");
                        setAnnStudentId(s.profileId);
                        setAnnPriority("CELEBRATION");
                        setAnnTitle(`Congratulations, ${s.name.split(" ")[0]}`);
                        setAnnMessage(
                          `Outstanding work leading Class ${s.classLevel} with ${s.xp} XP and a ${s.streakDays}-day streak.`
                        );
                        setSection("ANNOUNCEMENTS");
                      }}
                      className={`mt-3 w-full rounded-lg py-2 text-xs font-semibold transition ${
                        idx === 0
                          ? "bg-white text-zinc-950 hover:bg-zinc-200"
                          : "bg-zinc-950 text-white hover:bg-zinc-800"
                      }`}
                    >
                      Send Recognition
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-6 overflow-x-auto">
              <h2 className="flex items-center gap-2 text-base font-bold text-zinc-950 mb-3">
                <Award className="h-4 w-4 text-zinc-900" />
                Complete Leaderboard ({selectedClass === 0 ? "All Classes 1–5" : `Class ${selectedClass}`} ·{" "}
                {selectedSection === "ALL" ? "Sections A & B" : `Section ${selectedSection}`})
              </h2>
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 text-zinc-500 uppercase">
                    <th className="py-2.5 pr-3">Rank</th>
                    <th className="py-2.5 pr-3">Student</th>
                    <th className="py-2.5 pr-3">Class</th>
                    <th className="py-2.5 pr-3">XP / Stars</th>
                    <th className="py-2.5 pr-3">Streak</th>
                    <th className="py-2.5">Avg Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {leaderboard.map((s, idx) => (
                    <tr key={s.profileId} className="hover:bg-zinc-50">
                      <td className="py-3 pr-3 font-bold text-zinc-900">{idx + 1}</td>
                      <td className="py-3 pr-3 font-semibold text-zinc-950">{s.name}</td>
                      <td className="py-3 pr-3 text-zinc-700">Class {s.classLevel}-{s.section}</td>
                      <td className="py-3 pr-3 text-zinc-700">
                        {s.xp} XP · {s.stars} Stars
                      </td>
                      <td className="py-3 pr-3 text-zinc-700">{s.streakDays} days</td>
                      <td className="py-3 font-bold text-zinc-950">
                        {s.avgScore !== null ? `${s.avgScore}%` : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. STUDENT ROSTER */}
        {section === "ROSTER" && (
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search student name or class code..."
                  className="w-full rounded-lg border border-zinc-200 py-2 pl-10 pr-3 text-xs font-medium focus:border-zinc-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 uppercase text-zinc-500">
                    <th className="py-3 pr-3">Student &amp; PIN</th>
                    <th className="py-3 pr-3">Class</th>
                    <th className="py-3 pr-3">Parent Linked</th>
                    <th className="py-3 pr-3">XP / Streak</th>
                    <th className="py-3 pr-3">Avg Score</th>
                    <th className="py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {visibleRoster.map((s) => (
                    <tr key={s.profileId} className="hover:bg-zinc-50">
                      <td className="py-3.5 pr-3 font-semibold text-zinc-950">
                        {s.name}
                        <span className="block text-[11px] font-normal text-zinc-500">
                          Code: {s.classCode} · PIN: {s.pinCode}
                        </span>
                      </td>
                      <td className="py-3.5 pr-3 font-medium text-zinc-800">Class {s.classLevel}-{s.section}</td>
                      <td className="py-3.5 pr-3 text-zinc-600">
                        {s.parentName ? (
                          <span className="font-medium text-zinc-900">{s.parentName}</span>
                        ) : (
                          <span className="text-zinc-400">Not linked</span>
                        )}
                      </td>
                      <td className="py-3.5 pr-3 text-zinc-700">
                        {s.xp} XP · {s.streakDays}d
                      </td>
                      <td className="py-3.5 pr-3">
                        {s.avgScore !== null ? (
                          <span className="rounded-md border border-zinc-200 bg-zinc-100 px-2 py-0.5 font-bold text-zinc-900">
                            {s.avgScore}%
                          </span>
                        ) : (
                          <span className="text-zinc-400">No data</span>
                        )}
                      </td>
                      <td className="py-3.5">
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setAnnScope("STUDENT");
                              setAnnStudentId(s.profileId);
                              setSection("ANNOUNCEMENTS");
                            }}
                            className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 font-semibold text-zinc-800 hover:bg-zinc-100"
                          >
                            Announce
                          </button>
                          {s.parentName && (
                            <button
                              type="button"
                              onClick={() => {
                                setMsgStudentId(s.profileId);
                                setSection("PARENTS");
                              }}
                              className="rounded-md bg-zinc-950 px-2.5 py-1 font-semibold text-white hover:bg-zinc-800"
                            >
                              Message Parent
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. AI-ASSISTED REVIEW QUEUE */}
        {section === "REVIEWS" && (
          <div className="space-y-4">
            {visibleReviews.map((item) => (
              <div
                key={`${item.kind}-${item.id}`}
                className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-zinc-950 px-2.5 py-0.5 text-xs font-semibold text-white">
                      Class {item.classLevel}-{item.studentSection} · {item.studentName}
                    </span>
                    <span className="text-xs font-semibold text-zinc-700">
                      {TOPICS[item.topicType].label} — {item.title}
                    </span>
                  </div>
                  <span className="rounded-md border border-zinc-200 bg-zinc-100 px-2.5 py-0.5 text-xs font-bold text-zinc-900">
                    AI Score: {item.aiScore}%
                  </span>
                </div>

                {item.contentOrTranscript && (
                  <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-700">
                    <span>{item.contentOrTranscript}</span>
                    <button
                      type="button"
                      onClick={() => speakText(item.contentOrTranscript, { rate: 0.9 })}
                      className="ml-3 shrink-0 rounded-md border border-zinc-200 bg-white p-2 text-zinc-800 hover:bg-zinc-100"
                      title="Listen"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                )}

                <p className="text-xs text-zinc-600">
                  <strong className="text-zinc-900">AI Feedback:</strong> {item.aiFeedback}
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={noteDrafts[item.id] ?? item.teacherNote ?? ""}
                    onChange={(e) =>
                      setNoteDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                    }
                    placeholder="Write teacher review note..."
                    className="flex-1 rounded-lg border border-zinc-200 px-3 py-2 text-xs focus:border-zinc-900 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => submitReview(item)}
                    disabled={savingReviewId === item.id}
                    className="inline-flex items-center gap-1 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {savingReviewId === item.id
                      ? "Saving..."
                      : item.reviewed
                      ? "Update Note"
                      : "Approve & Send"}
                  </button>
                  {reviewNoticeId === item.id && (
                    <span className="text-xs font-semibold text-zinc-700">Saved!</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 5. HOMEWORK & ASSIGNMENTS */}
        {section === "ASSIGN" && (
          <div className="grid gap-6 xl:grid-cols-12">
            <form
              onSubmit={handleAssign}
              className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4 xl:col-span-5"
            >
              <h2 className="text-base font-bold text-zinc-950">Assign a Lesson to a Class</h2>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">Target Class</label>
                  <select
                    value={assignClass}
                    onChange={(e) => {
                      const c = Number(e.target.value);
                      setAssignClass(c);
                      const first = lessons.find((l) => l.classLevel === c);
                      if (first) setAssignLessonId(first.id);
                    }}
                    className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium"
                  >
                    {[1, 2, 3, 4, 5].map((c) => (
                      <option key={c} value={c}>
                        Class {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">Section</label>
                  <select
                    value={assignSection}
                    onChange={(e) => setAssignSection(e.target.value as "ALL" | "A" | "B")}
                    className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium"
                  >
                    <option value="ALL">All (Sec A &amp; B)</option>
                    <option value="A">Section A</option>
                    <option value="B">Section B</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Lesson (All 9 Topics)</label>
                <select
                  value={assignLessonId}
                  onChange={(e) => setAssignLessonId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium"
                >
                  {lessonsForAssignClass.map((l) => (
                    <option key={l.id} value={l.id}>
                      [{TOPICS[l.topicType].shortLabel}] {l.title} (M{getMonthInfoForWeek(l.weekNumber).monthNumber}, W{l.weekNumber})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Due in (days)</label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={assignDueDays}
                  onChange={(e) => setAssignDueDays(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Instructions</label>
                <input
                  type="text"
                  value={assignNote}
                  onChange={(e) => setAssignNote(e.target.value)}
                  placeholder="e.g., Practice repeating twice before recording."
                  className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-zinc-950 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800"
              >
                Assign to Class {assignClass}
                {assignSection === "ALL" ? " (Sections A & B)" : `-${assignSection}`}
              </button>
              {assignMsg && <p className="text-xs font-semibold text-zinc-900">{assignMsg}</p>}
            </form>

            <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-3 xl:col-span-7">
              <h2 className="text-base font-bold text-zinc-950">
                Active Class Assignments ({visibleAssignments.length})
              </h2>
              {visibleAssignments.length === 0 ? (
                <p className="text-xs text-zinc-500">
                  No active assignments for {selectedClass === 0 ? "any class" : `Class ${selectedClass}`}.
                </p>
              ) : (
                visibleAssignments.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 p-4"
                  >
                    <div>
                      <span className="text-xs font-semibold text-zinc-500">
                        Class {a.classLevel}
                        {a.section === "ALL" ? " (Sec A & B)" : `-${a.section}`} · {TOPICS[a.topicType].label}
                      </span>
                      <p className="text-sm font-bold text-zinc-950">{a.lessonTitle}</p>
                      {a.note && <p className="text-xs text-zinc-600">{a.note}</p>}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-medium text-zinc-500">
                        Due {formatDisplayDate(a.dueDate)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteAssignment(a.id)}
                        className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
                        title="Remove assignment"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 6. CREATE CUSTOM LESSON */}
        {section === "CREATE" && (
          <form
            onSubmit={handleCreateLesson}
            className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-zinc-950">
              Create Custom Class Lesson
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Class Level</label>
                <select
                  value={newClass}
                  onChange={(e) => setNewClass(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium"
                >
                  {[1, 2, 3, 4, 5].map((c) => (
                    <option key={c} value={c}>
                      Class {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Month &amp; Week (1–52)</label>
                <select
                  value={newWeek}
                  onChange={(e) => setNewWeek(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium"
                >
                  {Array.from({ length: 52 }, (_, i) => i + 1).map((w) => {
                    const info = getMonthInfoForWeek(w);
                    return (
                      <option key={w} value={w}>
                        Month {info.monthNumber} · Week {w} (M{info.monthNumber}-W{info.weekInMonth})
                      </option>
                    );
                  })}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Lesson Type</label>
                <select
                  value={newTopic}
                  onChange={(e) => setNewTopic(e.target.value as typeof newTopic)}
                  className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium"
                >
                  <option value="SPELLING">Spellings &amp; Dictation</option>
                  <option value="REPEAT_SPEAK">Listen &amp; Repeat (Words/Sentences)</option>
                  <option value="READING">Text Reading</option>
                  <option value="FILL_BLANKS">Fill in the Blanks</option>
                  <option value="STORY_WRITING">Story Writing Prompt</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Lesson Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Friday Animal Spellings"
                  className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Subtitle</label>
                <input
                  type="text"
                  value={newSubtitle}
                  onChange={(e) => setNewSubtitle(e.target.value)}
                  placeholder="Short description for students"
                  className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                {newTopic === "SPELLING"
                  ? "Spelling Words (comma or newline separated, e.g.: planet, orbit, galaxy)"
                  : newTopic === "REPEAT_SPEAK"
                  ? "Words or Sentences to Repeat (one per line)"
                  : newTopic === "READING"
                  ? "Reading Passage Text"
                  : newTopic === "FILL_BLANKS"
                  ? "One per line: Sentence with ___ blank | answer | opt1,opt2,opt3"
                  : "Story Writing Prompt"}
              </label>
              <textarea
                rows={4}
                required
                value={newBody}
                onChange={(e) => setNewBody(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-200 p-3 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="rounded-lg bg-zinc-950 px-6 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800"
            >
              {creating ? "Publishing..." : "Publish Lesson"}
            </button>
            {createMsg && <p className="text-xs font-semibold text-zinc-900">{createMsg}</p>}
          </form>
        )}

        {/* 7. MESSAGE PARENTS */}
        {section === "PARENTS" && (
          <div className="grid gap-6 xl:grid-cols-12">
            <form
              onSubmit={handleSendParentMessage}
              className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4 xl:col-span-5"
            >
              <h2 className="text-base font-bold text-zinc-950">
                Send Message to Parents
              </h2>

              <div>
                <label className="block text-xs font-semibold text-zinc-700">Send To</label>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMsgScope("STUDENT")}
                    className={`rounded-lg py-2 text-xs font-semibold transition ${
                      msgScope === "STUDENT"
                        ? "bg-zinc-950 text-white"
                        : "border border-zinc-200 bg-zinc-50 text-zinc-700"
                    }`}
                  >
                    One Student&apos;s Parent
                  </button>
                  <button
                    type="button"
                    onClick={() => setMsgScope("CLASS")}
                    className={`rounded-lg py-2 text-xs font-semibold transition ${
                      msgScope === "CLASS"
                        ? "bg-zinc-950 text-white"
                        : "border border-zinc-200 bg-zinc-50 text-zinc-700"
                    }`}
                  >
                    All Parents in Class
                  </button>
                </div>
              </div>

              {msgScope === "CLASS" ? (
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">Target Class</label>
                    <select
                      value={msgClass}
                      onChange={(e) => setMsgClass(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium"
                    >
                      {[1, 2, 3, 4, 5].map((c) => (
                        <option key={c} value={c}>
                          Class {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">Section</label>
                    <select
                      value={msgSection}
                      onChange={(e) => setMsgSection(e.target.value as "ALL" | "A" | "B")}
                      className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium"
                    >
                      <option value="ALL">All (Sec A &amp; B)</option>
                      <option value="A">Section A</option>
                      <option value="B">Section B</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">
                    Select Student{" "}
                    {selectedClass > 0 && (
                      <span className="font-normal text-zinc-500">
                        (Filtered to Class {selectedClass}
                        {selectedSection === "ALL" ? "" : `-${selectedSection}`})
                      </span>
                    )}
                  </label>
                  <select
                    value={msgStudentId}
                    onChange={(e) => setMsgStudentId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium"
                  >
                    {scopedStudents.map((s) => (
                      <option key={s.profileId} value={s.profileId}>
                        {s.name} (Class {s.classLevel}-{s.section}){" "}
                        {s.parentName ? `— Parent: ${s.parentName}` : "(No parent linked)"}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {msgScope === "STUDENT" && selectedStudentForParent && !selectedStudentForParent.parentName && (
                <p className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-700">
                  Note: This student has no linked parent yet.
                </p>
              )}

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setMsgSubject("Great Speaking & Spelling Progress");
                    setMsgBody(
                      `Hello! ${selectedStudentForParent?.name.split(" ")[0] || "Your child"} had a strong English practice week in Class ${selectedStudentForParent?.classLevel || 1}. Keep up the daily 10-minute streak.`
                    );
                  }}
                  className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-semibold text-zinc-800 hover:bg-zinc-100"
                >
                  Praise Template
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMsgSubject("Weekend Spelling & Pronunciation Reminder");
                    setMsgBody(
                      `Hello! Please encourage ${selectedStudentForParent?.name.split(" ")[0] || "your child"} to practice their Tricky Words and Listen & Repeat task this weekend.`
                    );
                  }}
                  className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-semibold text-zinc-800 hover:bg-zinc-100"
                >
                  Practice Tip Template
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700">Subject</label>
                <input
                  type="text"
                  required
                  value={msgSubject}
                  onChange={(e) => setMsgSubject(e.target.value)}
                  placeholder="e.g., Weekly Spoken English Update"
                  className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Message</label>
                <textarea
                  rows={4}
                  required
                  value={msgBody}
                  onChange={(e) => setMsgBody(e.target.value)}
                  placeholder="Write your feedback or update for the parent..."
                  className="mt-1 w-full rounded-lg border border-zinc-200 p-3 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={sendingParentMsg}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {sendingParentMsg ? "Sending..." : "Send to Parent Portal"}
              </button>
              {parentMsgNotice && (
                <p className="text-xs font-semibold text-zinc-900">{parentMsgNotice}</p>
              )}
            </form>

            <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-3 xl:col-span-7">
              <h2 className="text-base font-bold text-zinc-950">
                Sent Parent Messages ({visibleParentMessages.length})
              </h2>
              {visibleParentMessages.length === 0 ? (
                <p className="text-xs text-zinc-500">No messages sent for this view yet.</p>
              ) : (
                visibleParentMessages.map((pm) => (
                  <div key={pm.id} className="flex items-start justify-between gap-3 rounded-xl border border-zinc-200 p-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3 text-xs">
                        <span className="font-bold text-zinc-900">
                          To: {pm.parentName} (Re: {pm.studentName} · Class {pm.classLevel}-{pm.studentSection})
                        </span>
                        <span className="text-zinc-500">
                          {formatDisplayDate(pm.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-zinc-950">{pm.subject}</p>
                      <p className="text-xs text-zinc-600">{pm.message}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteParentMessage(pm.id)}
                      className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
                      title="Delete message"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 8. ANNOUNCEMENTS */}
        {section === "ANNOUNCEMENTS" && (
          <div className="grid gap-6 xl:grid-cols-12">
            <form
              onSubmit={handlePostAnnouncement}
              className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4 xl:col-span-5"
            >
              <h2 className="text-base font-bold text-zinc-950">
                Post Student Announcement
              </h2>
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Send To</label>
                <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                  {[
                    { k: "ALL", label: "All Students" },
                    { k: "CLASS", label: "One Class" },
                    { k: "STUDENT", label: "One Student" },
                  ].map((opt) => (
                    <button
                      key={opt.k}
                      type="button"
                      onClick={() => setAnnScope(opt.k as typeof annScope)}
                      className={`rounded-lg py-2 text-xs font-semibold transition ${
                        annScope === opt.k
                          ? "bg-zinc-950 text-white"
                          : "border border-zinc-200 bg-zinc-50 text-zinc-700"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {annScope === "CLASS" && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">Target Class</label>
                    <select
                      value={annClass}
                      onChange={(e) => setAnnClass(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium"
                    >
                      {[1, 2, 3, 4, 5].map((c) => (
                        <option key={c} value={c}>
                          Class {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">Section</label>
                    <select
                      value={annSection}
                      onChange={(e) => setAnnSection(e.target.value as "ALL" | "A" | "B")}
                      className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium"
                    >
                      <option value="ALL">All (Sec A &amp; B)</option>
                      <option value="A">Section A</option>
                      <option value="B">Section B</option>
                    </select>
                  </div>
                </div>
              )}

              {annScope === "STUDENT" && (
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">
                    Particular Student Portal{" "}
                    {(selectedClass > 0 || selectedSection !== "ALL") && (
                      <span className="font-normal text-zinc-500">
                        (Only {selectedClass === 0 ? "All Classes" : `Class ${selectedClass}`}
                        {selectedSection === "ALL" ? "" : `-${selectedSection}`})
                      </span>
                    )}
                  </label>
                  <select
                    value={annStudentId}
                    onChange={(e) => setAnnStudentId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium"
                  >
                    {scopedStudents.map((s) => (
                      <option key={s.profileId} value={s.profileId}>
                        {s.name} (Class {s.classLevel}-{s.section})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-zinc-700">Priority</label>
                <select
                  value={annPriority}
                  onChange={(e) => setAnnPriority(e.target.value as typeof annPriority)}
                  className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium"
                >
                  <option value="INFO">General Notice</option>
                  <option value="REMINDER">Homework / Quiz Reminder</option>
                  <option value="CELEBRATION">Recognition / Shoutout</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700">Headline</label>
                <input
                  type="text"
                  required
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="e.g., Friday Spelling Assessment"
                  className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Announcement Text</label>
                <textarea
                  rows={3}
                  required
                  value={annMessage}
                  onChange={(e) => setAnnMessage(e.target.value)}
                  placeholder="Message shown directly inside the Student Portal..."
                  className="mt-1 w-full rounded-lg border border-zinc-200 p-3 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={postingAnn}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800"
              >
                <Megaphone className="h-4 w-4" />
                {postingAnn ? "Posting..." : "Publish Announcement"}
              </button>
              {annNotice && <p className="text-xs font-semibold text-zinc-900">{annNotice}</p>}
            </form>

            <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-3 xl:col-span-7">
              <h2 className="text-base font-bold text-zinc-950">
                Live Student Announcements ({visibleAnnouncements.length})
              </h2>
              {visibleAnnouncements.length === 0 ? (
                <p className="text-xs text-zinc-500">No announcements for this view yet.</p>
              ) : (
                visibleAnnouncements.map((an) => (
                  <div
                    key={an.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-zinc-200 p-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                        <span className="rounded-md bg-zinc-950 px-2.5 py-0.5 text-white">
                          {an.targetScope === "ALL"
                            ? "All Students (C1–C5)"
                            : an.targetScope === "CLASS"
                            ? `Class ${an.targetClassLevel}${
                                an.targetSection ? `-${an.targetSection}` : " (Sec A & B)"
                              }`
                            : `Student: ${an.targetStudentName} (C${an.targetStudentClassLevel}-${
                                an.targetStudentSection || "A"
                              })`}
                        </span>
                        <span className="rounded-md border border-zinc-200 bg-zinc-100 px-2.5 py-0.5 text-zinc-800">
                          {an.priority}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-zinc-950">{an.title}</p>
                      <p className="text-xs text-zinc-600">{an.message}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAnnouncement(an.id)}
                      className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
                      title="Delete announcement"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
