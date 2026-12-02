import { TopicType } from "./constants";

export interface LevelLessonRef {
  id: string;
  title: string;
  subtitle: string;
  topicType: TopicType;
  classLevel: number;
  estimatedMinutes: number;
  xpReward: number;
  weekNumber: number;
  unitTitle: string;
  orderIndex: number;
  bestScore: number | null;
}

export interface LevelTaskRef extends LevelLessonRef {
  taskNumber: number;
  isUnlocked: boolean;
  lockReason: string | null;
}

export interface AdventureLevel {
  levelNumber: number;
  weekNumber: number;
  monthNumber: number;
  weekInMonth: number;
  totalWeeksInMonth: number;
  title: string;
  subtitle: string;
  quarter: number;
  difficultyLabel: string;
  tasks: LevelTaskRef[];
  completedTasks: number;
  totalTasks: number;
  isCompleted: boolean;
  isUnlocked: boolean;
  starsEarned: number; // 0..3
}

// 12 Months totaling 52 Weeks (4,4,5 pattern per quarter = 13 weeks/quarter = 52 weeks/year)
const MONTH_WEEK_RANGES: Array<{ month: number; startWeek: number; endWeek: number }> = [
  { month: 1, startWeek: 1, endWeek: 4 },
  { month: 2, startWeek: 5, endWeek: 8 },
  { month: 3, startWeek: 9, endWeek: 13 },
  { month: 4, startWeek: 14, endWeek: 17 },
  { month: 5, startWeek: 18, endWeek: 21 },
  { month: 6, startWeek: 22, endWeek: 26 },
  { month: 7, startWeek: 27, endWeek: 30 },
  { month: 8, startWeek: 31, endWeek: 34 },
  { month: 9, startWeek: 35, endWeek: 39 },
  { month: 10, startWeek: 40, endWeek: 43 },
  { month: 11, startWeek: 44, endWeek: 47 },
  { month: 12, startWeek: 48, endWeek: 52 },
];

export function getMonthInfoForWeek(weekNumber: number): {
  monthNumber: number;
  weekInMonth: number;
  totalWeeksInMonth: number;
  startWeek: number;
  endWeek: number;
} {
  const match =
    MONTH_WEEK_RANGES.find((r) => weekNumber >= r.startWeek && weekNumber <= r.endWeek) ??
    MONTH_WEEK_RANGES[0];
  return {
    monthNumber: match.month,
    weekInMonth: weekNumber - match.startWeek + 1,
    totalWeeksInMonth: match.endWeek - match.startWeek + 1,
    startWeek: match.startWeek,
    endWeek: match.endWeek,
  };
}

export const TOPIC_PRIORITY: Record<TopicType, number> = {
  SPELLING: 1,
  REPEAT_SPEAK: 2,
  VOCABULARY: 3,
  READING: 4,
  CONVERSATION: 5,
  GRAMMAR: 6,
  FILL_BLANKS: 7,
  COMPREHENSION: 8,
  STORY_WRITING: 9,
};

export function buildAdventureLevels(
  lessons: LevelLessonRef[],
  units: Array<{
    weekNumber: number;
    quarter: number;
    title: string;
    theme: string;
    difficultyLabel: string;
  }>,
  unlockAllForPreview = false
): AdventureLevel[] {
  const sortedUnits = [...units].sort((a, b) => a.weekNumber - b.weekNumber);

  let previousLevelCompleted = true;

  return sortedUnits.map((unit, idx) => {
    const rawTasks = lessons
      .filter((l) => l.weekNumber === unit.weekNumber)
      .sort((a, b) => {
        const topicDiff = (TOPIC_PRIORITY[a.topicType] ?? 9) - (TOPIC_PRIORITY[b.topicType] ?? 9);
        if (topicDiff !== 0) return topicDiff;
        if (a.orderIndex !== b.orderIndex) return a.orderIndex - b.orderIndex;
        return a.title.localeCompare(b.title);
      });

    const totalTasks = rawTasks.length;
    const completedTasks = rawTasks.filter((t) => t.bestScore !== null).length;
    const isCompleted = totalTasks > 0 && completedTasks === totalTasks;
    const levelUnlocked = idx === 0 || unlockAllForPreview || previousLevelCompleted;

    if (!isCompleted) {
      previousLevelCompleted = false;
    }

    // Strict Task 1 -> Task 2 -> Task 3 sequential unlock inside each level
    let previousTaskDone = true;
    const weekTasks: LevelTaskRef[] = rawTasks.map((task, tIdx) => {
      const done = task.bestScore !== null;
      const taskUnlocked = unlockAllForPreview || (levelUnlocked && (tIdx === 0 || previousTaskDone || done));

      let lockReason: string | null = null;
      if (!taskUnlocked) {
        if (!levelUnlocked) {
          lockReason = `Complete Level ${Math.max(1, unit.weekNumber - 1)} first`;
        } else {
          const prevTask = rawTasks[tIdx - 1];
          lockReason = prevTask
            ? `Complete Task ${tIdx} (${prevTask.title}) first`
            : `Complete previous task first`;
        }
      }

      if (!done) {
        previousTaskDone = false;
      }

      return {
        ...task,
        taskNumber: tIdx + 1,
        isUnlocked: taskUnlocked,
        lockReason,
      };
    });

    const avgScore =
      completedTasks > 0
        ? rawTasks
            .filter((t) => t.bestScore !== null)
            .reduce((s, t) => s + (t.bestScore ?? 0), 0) / completedTasks
        : 0;
    const starsEarned = isCompleted ? (avgScore >= 85 ? 3 : avgScore >= 65 ? 2 : 1) : 0;

    const monthInfo = getMonthInfoForWeek(unit.weekNumber);

    return {
      levelNumber: unit.weekNumber,
      weekNumber: unit.weekNumber,
      monthNumber: monthInfo.monthNumber,
      weekInMonth: monthInfo.weekInMonth,
      totalWeeksInMonth: monthInfo.totalWeeksInMonth,
      title: unit.title,
      subtitle: unit.theme,
      quarter: unit.quarter,
      difficultyLabel: unit.difficultyLabel,
      tasks: weekTasks,
      completedTasks,
      totalTasks,
      isCompleted,
      isUnlocked: levelUnlocked,
      starsEarned,
    };
  });
}
