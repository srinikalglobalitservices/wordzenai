import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PortalNav } from "@/components/PortalNav";
import { ChildOverview, ParentDashboardClient } from "@/components/parent/ParentDashboardClient";
import { TOPIC_LIST, TopicType } from "@/lib/constants";

export default async function ParentPortalPage() {
  const user = await requireRole(["PARENT", "ADMIN"]);

  const links = await prisma.parentChildLink.findMany({
    where: user.role === "PARENT" ? { parentId: user.id } : undefined,
    include: {
      student: {
        include: {
          user: true,
          academicYear: true,
          attempts: {
            include: { lesson: true },
            orderBy: { createdAt: "desc" },
          },
          stories: { orderBy: { createdAt: "desc" } },
          trickyWords: { orderBy: { updatedAt: "desc" } },
          parentMessages: {
            include: { teacher: true },
            orderBy: { createdAt: "desc" },
          },
        },
      },
    },
  });

  const lessonCountsByClass = new Map<number, number>();
  for (let c = 1; c <= 5; c++) {
    const count = await prisma.lesson.count({ where: { classLevel: c, isPublished: true } });
    lessonCountsByClass.set(c, count);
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
