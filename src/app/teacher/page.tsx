import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PortalNav } from "@/components/PortalNav";
import { TeacherDashboardClient } from "@/components/teacher/TeacherDashboardClient";
import { TopicType } from "@/lib/constants";

export default async function TeacherPortalPage() {
  const user = await requireRole(["TEACHER", "ADMIN"]);

  const [students, attempts, stories, lessons, assignments, announcements, parentMessages] =
    await Promise.all([
      prisma.studentProfile.findMany({
        include: {
          user: true,
          attempts: true,
          parentLinks: { include: { parent: true } },
        },
        orderBy: [{ classLevel: "asc" }, { xp: "desc" }],
      }),
      prisma.lessonAttempt.findMany({
        include: { student: { include: { user: true } }, lesson: true },
        orderBy: { createdAt: "desc" },
        take: 25,
      }),
      prisma.storySubmission.findMany({
        include: { student: { include: { user: true } }, lesson: true },
        orderBy: { createdAt: "desc" },
        take: 15,
      }),
      prisma.lesson.findMany({
        include: { unit: true },
        orderBy: [{ classLevel: "asc" }, { unit: { weekNumber: "asc" } }, { orderIndex: "asc" }],
      }),
      prisma.assignment.findMany({
        include: { lesson: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.announcement.findMany({
        include: { targetStudent: { include: { user: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.parentMessage.findMany({
        include: { parent: true, student: { include: { user: true } } },
        orderBy: { createdAt: "desc" },
      }),
    ]);

  const roster = students.map((s) => ({
    profileId: s.id,
    name: s.user.name,
    avatarEmoji: s.user.avatarEmoji,
    classLevel: s.classLevel,
    section: s.section,
    classCode: s.classCode,
    pinCode: s.pinCode,
    xp: s.xp,
    stars: s.stars,
    streakDays: s.streakDays,
    attemptsCount: s.attempts.length,
    avgScore:
      s.attempts.length > 0
        ? Math.round(s.attempts.reduce((sum, a) => sum + a.score, 0) / s.attempts.length)
        : null,
    parentName: s.parentLinks[0]?.parent.name ?? null,
    parentEmail: s.parentLinks[0]?.parent.email ?? null,
    topicScores: s.attempts.reduce<Record<string, number[]>>((acc, a) => {
      if (!acc[a.topicType]) acc[a.topicType] = [];
      acc[a.topicType].push(a.score);
      return acc;
    }, {}),
  }));

  const reviews = [
    ...stories.map((st) => ({
      kind: "STORY" as const,
      id: st.id,
      studentName: st.student.user.name,
      classLevel: st.classLevel,
      studentSection: st.student.section,
      topicType: "STORY_WRITING" as TopicType,
      title: st.title,
      contentOrTranscript: st.content,
      aiScore: st.aiScore,
      aiFeedback: st.aiFeedback,
      teacherNote: st.teacherNote,
      reviewed: Boolean(st.teacherNote),
    })),
    ...attempts.map((a) => ({
      kind: "ATTEMPT" as const,
      id: a.id,
      studentName: a.student.user.name,
      classLevel: a.classLevel,
      studentSection: a.student.section,
      topicType: a.topicType as TopicType,
      title: a.lesson.title,
      contentOrTranscript: a.transcript || "",
      aiScore: a.score,
      aiFeedback: a.aiFeedback,
      teacherNote: a.teacherNote,
      reviewed: a.teacherReviewed,
    })),
  ];

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950">
      <PortalNav
        userName={user.name}
        role={user.role as "TEACHER" | "ADMIN"}
        avatarEmoji={user.avatarEmoji}
        subtitle="Classes 1–5 · Sections A & B"
      />
      <TeacherDashboardClient
        roster={roster}
        reviews={reviews}
        lessons={lessons.map((l) => ({
          id: l.id,
          classLevel: l.classLevel,
          topicType: l.topicType as TopicType,
          title: l.title,
          weekNumber: l.unit.weekNumber,
        }))}
        assignments={assignments.map((a) => ({
          id: a.id,
          classLevel: a.classLevel,
          section: a.section,
          lessonTitle: a.lesson.title,
          topicType: a.lesson.topicType as TopicType,
          dueDate: a.dueDate.toISOString(),
          note: a.note,
        }))}
        announcements={announcements.map((an) => ({
          id: an.id,
          title: an.title,
          message: an.message,
          priority: an.priority,
          targetScope: an.targetScope,
          targetClassLevel: an.targetClassLevel,
          targetSection: an.targetSection,
          targetStudentName: an.targetStudent?.user.name ?? null,
          targetStudentClassLevel: an.targetStudent?.classLevel ?? null,
          targetStudentSection: an.targetStudent?.section ?? null,
          createdAt: an.createdAt.toISOString(),
        }))}
        parentMessages={parentMessages.map((pm) => ({
          id: pm.id,
          studentName: pm.student.user.name,
          classLevel: pm.student.classLevel,
          studentSection: pm.student.section,
          parentName: pm.parent.name,
          subject: pm.subject,
          message: pm.message,
          createdAt: pm.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
