import { TopicType } from "./constants";
import { AdventureLevel, buildAdventureLevels, LevelTaskRef } from "./levels";
import { prisma } from "./prisma";

export interface StudentProgressionResult {
  levels: AdventureLevel[];
  taskById: Map<string, { level: AdventureLevel; task: LevelTaskRef; nextTask: LevelTaskRef | null }>;
  currentActiveTask: { level: AdventureLevel; task: LevelTaskRef } | null;
}

/**
 * Computes sequential level & task progression directly from persisted student attempts.
 */
export async function getStudentProgression(
  studentProfileId: string,
  classLevel: number,
  _academicYearId?: string
): Promise<StudentProgressionResult> {
  void _academicYearId;
  const [classLessons, classUnits, attempts] = await Promise.all([
    prisma.lesson.findMany({
      where: { classLevel, isPublished: true },
      select: {
        id: true,
        title: true,
        subtitle: true,
        topicType: true,
        classLevel: true,
        estimatedMinutes: true,
        xpReward: true,
        orderIndex: true,
        unit: { select: { weekNumber: true, title: true } },
      },
      orderBy: [{ unit: { weekNumber: "asc" } }, { orderIndex: "asc" }],
    }),
    prisma.curriculumUnit.findMany({
      where: { academicYear: { isActive: true }, classLevel },
      orderBy: { weekNumber: "asc" },
    }),
    prisma.lessonAttempt.findMany({
      where: { studentProfileId, archivedAt: null },
      select: { lessonId: true, score: true },
    }),
  ]);

  const bestScoreMap = new Map<string, number>();
  for (const a of attempts) {
    const prev = bestScoreMap.get(a.lessonId);
    if (prev === undefined || a.score > prev) {
      bestScoreMap.set(a.lessonId, a.score);
    }
  }

  const levels = buildAdventureLevels(
    classLessons.map((l) => ({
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
    })),
    classUnits,
    false
  );

  const taskById = new Map<
    string,
    { level: AdventureLevel; task: LevelTaskRef; nextTask: LevelTaskRef | null }
  >();
  let currentActiveTask: { level: AdventureLevel; task: LevelTaskRef } | null = null;

  for (const lv of levels) {
    for (let i = 0; i < lv.tasks.length; i++) {
      const task = lv.tasks[i];
      const nextTask = lv.tasks[i + 1] ?? null;
      taskById.set(task.id, { level: lv, task, nextTask });
      if (!currentActiveTask && task.isUnlocked && task.bestScore === null) {
        currentActiveTask = { level: lv, task };
      }
    }
  }

  return { levels, taskById, currentActiveTask };
}

/**
 * Awards stars/XP on first completion or net improvement during replay (never farms duplicate XP).
 */
export async function computeFairAttemptReward(
  studentProfileId: string,
  lessonId: string,
  newScore: number,
  rawStars: number,
  rawXp: number
): Promise<{ starsToAdd: number; xpToAdd: number; isReplay: boolean; previousBestScore: number | null }> {
  const prevAttempts = await prisma.lessonAttempt.findMany({
    where: { studentProfileId, lessonId, archivedAt: null },
    select: { score: true, starsEarned: true, xpEarned: true },
  });

  if (prevAttempts.length === 0) {
    return { starsToAdd: rawStars, xpToAdd: rawXp, isReplay: false, previousBestScore: null };
  }

  const previousBestScore = Math.max(...prevAttempts.map((a) => a.score));
  const bestPrevStars = Math.max(...prevAttempts.map((a) => a.starsEarned));
  const bestPrevXp = Math.max(...prevAttempts.map((a) => a.xpEarned));

  return {
    starsToAdd: Math.max(0, rawStars - bestPrevStars),
    xpToAdd: newScore > previousBestScore ? Math.max(0, rawXp - bestPrevXp) : 0,
    isReplay: true,
    previousBestScore,
  };
}
