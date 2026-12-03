import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PortalNav } from "@/components/PortalNav";
import { ChildOverview, ParentDashboardClient } from "@/components/parent/ParentDashboardClient";
import { TOPIC_LIST, TopicType } from "@/lib/constants";

export default async function ParentPortalPage() {
  const user = await requireRole(["PARENT", "ADMIN"]);

  const [links, classLessonCounts] = await Promise.all([
    prisma.parentChildLink.findMany({
      where: user.role === "PARENT" ? { parentId: user.id } : undefined,
      select: {
        student: {
          select: {
            id: true,
            classLevel: true,
            classCode: true,
            pinCode: true,
            xp: true,
            stars: true,
            streakDays: true,
            dailyGoalMinutes: true,
            micEnabled: true,
            user: { select: { name: true, avatarEmoji: true } },
            academicYear: { select: { name: true } },
            attempts: {
              select: {
                id: true,
                lessonId: true,
                topicType: true,
                score: true,
                aiFeedback: true,
                teacherNote: true,
                transcript: true,
                createdAt: true,
                lesson: { select: { title: true } },
              },
              orderBy: { createdAt: "desc" },
            },
            stories: {
              select: {
                id: true,
                title: true,
                content: true,
                aiScore: true,
                aiFeedback: true,
                teacherNote: true,
                createdAt: true,
              },
              orderBy: { createdAt: "desc" },
            },
            trickyWords: {
              select: {
                word: true,
                mistakeCount: true,
                mastered: true,
              },
              orderBy: { updatedAt: "desc" },
            },
            parentMessages: {
              select: {
                id: true,
                subject: true,
                message: true,
                createdAt: true,
                teacher: { select: { name: true } },
              },
              orderBy: { createdAt: "desc" },
            },
          },
        },
      },
    }),
    prisma.lesson.groupBy({
      by: ["classLevel"],
      where: { isPublished: true },
      _count: { _all: true },
    }),
  ]);

  const lessonCountsByClass = new Map<number, number>();
  for (const row of classLessonCounts) {
    lessonCountsByClass.set(row.classLevel, row._count._all);
  }

  const childrenData: ChildOverview[] = links.map((link) => {
    const sp = link.student;
    const skillScores = {} as Record<TopicType, number | null>;
    for (const t of TOPIC_LIST) {
      const matching = sp.attempts.filter((a) => a.topicType === t.type);
      skillScores[t.type] =
        matching.length > 0
          ? Math.round(matching.reduce((sum, a) => sum + a.score, 0) / matching.length)
          : null;
    }

    const uniqueCompleted = new Set(sp.attempts.map((a) => a.lessonId)).size;

    return {
      profileId: sp.id,
      name: sp.user.name,
      avatarEmoji: sp.user.avatarEmoji,
      classLevel: sp.classLevel,
      classCode: sp.classCode,
      pinCode: sp.pinCode,
      academicYearName: sp.academicYear.name,
      xp: sp.xp,
      stars: sp.stars,
      streakDays: sp.streakDays,
      dailyGoalMinutes: sp.dailyGoalMinutes,
      micEnabled: sp.micEnabled,
      totalLessonsInClass: lessonCountsByClass.get(sp.classLevel) ?? 8,
      completedLessonsCount: uniqueCompleted,
      skillScores,
      recentAttempts: sp.attempts.slice(0, 8).map((a) => ({
        id: a.id,
        lessonTitle: a.lesson.title,
        topicType: a.topicType as TopicType,
        score: a.score,
        aiFeedback: a.aiFeedback,
        teacherNote: a.teacherNote,
        transcript: a.transcript,
        createdAt: a.createdAt.toISOString(),
      })),
      stories: sp.stories.map((s) => ({
        id: s.id,
        title: s.title,
        content: s.content,
        aiScore: s.aiScore,
        aiFeedback: s.aiFeedback,
        teacherNote: s.teacherNote,
        createdAt: s.createdAt.toISOString(),
      })),
      trickyWords: sp.trickyWords.map((tw) => ({
        word: tw.word,
        mistakeCount: tw.mistakeCount,
        mastered: tw.mastered,
      })),
      teacherMessages: sp.parentMessages.map((pm) => ({
        id: pm.id,
        teacherName: pm.teacher.name,
        subject: pm.subject,
        message: pm.message,
        createdAt: pm.createdAt.toISOString(),
      })),
    };
  });

  return (
    <div className="min-h-screen bg-[#f7fdf9]">
      <PortalNav
        userName={user.name}
        role={user.role as "PARENT" | "ADMIN"}
        avatarEmoji={user.avatarEmoji}
        subtitle="Parent Insights & 1-Year Progress"
      />
      <ParentDashboardClient childrenData={childrenData} />
    </div>
  );
}
