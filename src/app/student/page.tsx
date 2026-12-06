import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PortalNav } from "@/components/PortalNav";
import { StudentDashboardClient } from "@/components/student/StudentDashboardClient";
import { TOPIC_LIST, TopicType } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function StudentPortalPage() {
  const user = await requireRole(["STUDENT"]);
  if (!user.studentProfile || user.studentProfile.graduatedAt) {
    redirect("/login");
  }

  const profile = user.studentProfile;

  const [
    lessons,
    units,
    attempts,
    assignments,
    trickyWords,
    stories,
    allBadges,
    earnedBadges,
    announcements,
    classmates,
    yearArchives,
  ] = await Promise.all([
    prisma.lesson.findMany({
      where: { classLevel: profile.classLevel, isPublished: true },
      select: {
        id: true,
        title: true,
        subtitle: true,
        topicType: true,
        classLevel: true,
        estimatedMinutes: true,
        xpReward: true,
        orderIndex: true,
        unitId: true,
        unit: { select: { weekNumber: true, title: true } },
      },
      orderBy: [{ unit: { weekNumber: "asc" } }, { orderIndex: "asc" }],
    }),
    prisma.curriculumUnit.findMany({
      where: {
        academicYear: { isActive: true },
        classLevel: profile.classLevel,
      },
      select: {
        id: true,
        weekNumber: true,
        quarter: true,
        title: true,
        theme: true,
        difficultyLabel: true,
      },
      orderBy: { weekNumber: "asc" },
    }),
    prisma.lessonAttempt.findMany({
      where: { studentProfileId: profile.id, archivedAt: null },
      select: {
        id: true,
        lessonId: true,
        topicType: true,
        score: true,
        teacherNote: true,
        createdAt: true,
        lesson: { select: { title: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.assignment.findMany({
      where: {
        archivedAt: null,
        classLevel: profile.classLevel,
        section: { in: [profile.section, "ALL"] },
      },
      select: {
        id: true,
        lessonId: true,
        dueDate: true,
        note: true,
        lesson: { select: { title: true, topicType: true } },
      },
      orderBy: { dueDate: "asc" },
    }),
    prisma.trickyWord.findMany({
      where: { studentProfileId: profile.id, archivedAt: null },
      select: {
        id: true,
        word: true,
        mistakeCount: true,
        mastered: true,
        exampleSentence: true,
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.storySubmission.findMany({
      where: { studentProfileId: profile.id, archivedAt: null },
      select: {
        id: true,
        title: true,
        content: true,
        aiScore: true,
        teacherNote: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.badge.findMany(),
    prisma.studentBadge.findMany({
      where: { studentProfileId: profile.id, archivedAt: null },
      select: { badgeId: true },
    }),
    prisma.announcement.findMany({
      where: {
        archivedAt: null,
        OR: [
          { targetScope: "ALL" },
          {
            targetScope: "CLASS",
            targetClassLevel: profile.classLevel,
            OR: [{ targetSection: null }, { targetSection: profile.section }],
          },
          { targetScope: "STUDENT", targetStudentProfileId: profile.id },
        ],
      },
      select: {
        id: true,
        title: true,
        message: true,
        priority: true,
        targetScope: true,
        targetSection: true,
        createdAt: true,
        teacher: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.studentProfile.findMany({
      where: { classLevel: profile.classLevel, graduatedAt: null, user: { deletedAt: null } },
      select: {
        id: true,
        section: true,
        xp: true,
        stars: true,
        user: { select: { name: true, avatarEmoji: true } },
        attempts: { where: { archivedAt: null }, select: { score: true, topicType: true } },
      },
      orderBy: { xp: "desc" },
    }),
    prisma.studentYearArchive.findMany({
      where: { studentProfileId: profile.id },
      orderBy: { promotedAt: "desc" },
    }),
  ]);

  const unitLessonIdsMap = new Map<string, string[]>();
  for (const l of lessons) {
    const arr = unitLessonIdsMap.get(l.unitId);
    if (arr) arr.push(l.id);
    else unitLessonIdsMap.set(l.unitId, [l.id]);
  }

  const bestScoreMap = new Map<string, number>();
  for (const a of attempts) {
    const prev = bestScoreMap.get(a.lessonId);
    if (prev === undefined || a.score > prev) {
      bestScoreMap.set(a.lessonId, a.score);
    }
  }

  const earnedSet = new Set(earnedBadges.map((b) => b.badgeId));

  // Build unified Teacher Messages & Feedback items for this student
  const teacherMessages = [
    ...attempts
      .filter((a) => Boolean(a.teacherNote))
      .map((a) => ({
        id: `rev-${a.id}`,
        kind: "REVIEW" as const,
        senderName: "Teacher Review",
        title: `${a.lesson.title} (${a.score}%)`,
        body: a.teacherNote!,
        meta: TOPIC_LIST.find((t) => t.type === a.topicType)?.label ?? a.topicType,
        createdAt: a.createdAt.toISOString(),
      })),
    ...stories
      .filter((st) => Boolean(st.teacherNote))
      .map((st) => ({
        id: `story-${st.id}`,
        kind: "STORY" as const,
        senderName: "Teacher Story Feedback",
        title: `${st.title} (${st.aiScore}%)`,
        body: st.teacherNote!,
        meta: "Story Writing",
        createdAt: st.createdAt.toISOString(),
      })),
  ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  // Compute authentic Class & Section performance stats
  const allClassAttempts = classmates.flatMap((c) => c.attempts);
  const classAvgScore =
    allClassAttempts.length > 0
      ? Math.round(allClassAttempts.reduce((s, a) => s + a.score, 0) / allClassAttempts.length)
      : null;

  const sectionMates = classmates.filter((c) => c.section === profile.section);
  const sectionAttempts = sectionMates.flatMap((c) => c.attempts);
  const sectionAvgScore =
    sectionAttempts.length > 0
      ? Math.round(sectionAttempts.reduce((s, a) => s + a.score, 0) / sectionAttempts.length)
      : null;

  const rankedClassmates = [...classmates].sort((a, b) => b.xp - a.xp);
  const studentRankInClass = Math.max(
    1,
    rankedClassmates.findIndex((c) => c.id === profile.id) + 1
  );
  const rankedSectionMates = rankedClassmates.filter((c) => c.section === profile.section);
  const studentRankInSection = Math.max(
    1,
    rankedSectionMates.findIndex((c) => c.id === profile.id) + 1
  );

  const topicClassAverages = TOPIC_LIST.map((t) => {
    const classTopicAttempts = allClassAttempts.filter((a) => a.topicType === t.type);
    const myTopicAttempts = attempts.filter((a) => a.topicType === t.type);
    return {
      topicType: t.type,
      classAvg:
        classTopicAttempts.length > 0
          ? Math.round(
              classTopicAttempts.reduce((s, a) => s + a.score, 0) / classTopicAttempts.length
            )
          : null,
      myAvg:
        myTopicAttempts.length > 0
          ? Math.round(myTopicAttempts.reduce((s, a) => s + a.score, 0) / myTopicAttempts.length)
          : null,
      classCount: classTopicAttempts.length,
    };
  });

  const classPerformance = {
    classLevel: profile.classLevel,
    section: profile.section,
    totalClassStudents: classmates.length,
    totalSectionStudents: sectionMates.length,
    classAvgScore,
    sectionAvgScore,
    totalClassAttempts: allClassAttempts.length,
    studentRankInClass,
    studentRankInSection,
    topicAverages: topicClassAverages,
    peers: rankedClassmates.map((c, idx) => {
      const avg =
        c.attempts.length > 0
          ? Math.round(c.attempts.reduce((s, a) => s + a.score, 0) / c.attempts.length)
          : null;
      return {
        rank: idx + 1,
        name: c.user.name,
        avatarEmoji: c.user.avatarEmoji,
        section: c.section,
        xp: c.xp,
        stars: c.stars,
        avgScore: avg,
        isCurrentStudent: c.id === profile.id,
      };
    }),
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50/70 via-slate-50 to-white">
      <PortalNav
        userName={user.name}
        role="STUDENT"
        avatarEmoji={user.avatarEmoji}
        subtitle={`Class ${profile.classLevel}-${profile.section} · ${profile.academicYear.name}`}
      />
      <StudentDashboardClient
        student={{
          name: user.name,
          avatarEmoji: user.avatarEmoji,
          classLevel: profile.classLevel,
          section: profile.section,
          classCode: profile.classCode,
          pinCode: profile.pinCode,
          academicYearName: profile.academicYear.name,
          xp: profile.xp,
          stars: profile.stars,
          streakDays: profile.streakDays,
          dailyGoalMinutes: profile.dailyGoalMinutes,
        }}
        lessons={lessons.map((l) => ({
          id: l.id,
          title: l.title,
          subtitle: l.subtitle,
          topicType: l.topicType as TopicType,
          classLevel: l.classLevel,
          estimatedMinutes: l.estimatedMinutes,
          xpReward: l.xpReward,
          weekNumber: l.unit.weekNumber,
          unitTitle: l.unit.title,
          orderIndex: l.orderIndex,
          bestScore: bestScoreMap.get(l.id) ?? null,
        }))}
        units={units.map((u) => {
          const unitLessonIds = unitLessonIdsMap.get(u.id) ?? [];
          return {
            id: u.id,
            weekNumber: u.weekNumber,
            quarter: u.quarter,
            title: u.title,
            theme: u.theme,
            difficultyLabel: u.difficultyLabel,
            lessonCount: unitLessonIds.length,
            completedCount: unitLessonIds.filter((id) => bestScoreMap.has(id)).length,
          };
        })}
        assignments={assignments.map((a) => ({
          id: a.id,
          lessonId: a.lessonId,
          lessonTitle: a.lesson.title,
          topicType: a.lesson.topicType as TopicType,
          dueDate: a.dueDate.toISOString(),
          note: a.note,
        }))}
        trickyWords={trickyWords.map((tw) => ({
          id: tw.id,
          word: tw.word,
          mistakeCount: tw.mistakeCount,
          mastered: tw.mastered,
          exampleSentence: tw.exampleSentence,
        }))}
        stories={stories.map((s) => ({
          id: s.id,
          title: s.title,
          content: s.content,
          aiScore: s.aiScore,
          teacherNote: s.teacherNote,
          createdAt: s.createdAt.toISOString(),
        }))}
        badges={allBadges.map((b) => ({
          id: b.id,
          name: b.name,
          description: b.description,
          icon: b.icon,
          earned: earnedSet.has(b.id),
        }))}
        announcements={announcements.map((a) => ({
          id: a.id,
          title: a.title,
          message: a.message,
          priority: a.priority,
          targetScope: a.targetScope,
          targetSection: a.targetSection,
          teacherName: a.teacher.name,
          createdAt: a.createdAt.toISOString(),
        }))}
        teacherMessages={teacherMessages}
        classPerformance={classPerformance}
        yearArchives={yearArchives.map((ya) => ({
          id: ya.id,
          academicYearName: ya.academicYearName,
          classLevel: ya.classLevel,
          section: ya.section,
          classCode: ya.classCode,
          xp: ya.xp,
          stars: ya.stars,
          lessonsCompleted: ya.lessonsCompleted,
          attemptsCount: ya.attemptsCount,
          avgScore: ya.avgScore,
          storiesCount: ya.storiesCount,
          badgesCount: ya.badgesCount,
          promotedToClass: ya.promotedToClass,
          promotedAt: ya.promotedAt.toISOString(),
        }))}
      />
    </div>
  );
}
