import fs from "node:fs";
import path from "node:path";
import { getYearlyWeeklyThemes, LESSONS_BY_CLASS } from "../prisma/curriculum-data";
import { CLASS_LEVELS } from "../src/lib/constants";
import { getMonthInfoForWeek, TOPIC_PRIORITY } from "../src/lib/levels";

const outDir = path.join(process.cwd(), "curriculum");
fs.mkdirSync(outDir, { recursive: true });

interface ExportedTask {
  taskNumber: number;
  topicType: string;
  title: string;
  subtitle: string;
  difficultyTier: number;
  estimatedMinutes: number;
  xpReward: number;
  orderIndex: number;
  content: unknown;
}

interface ExportedWeek {
  weekNumber: number;
  quarter: number;
  title: string;
  theme: string;
  difficultyLabel: string;
  tasks: ExportedTask[];
}

interface ExportedMonth {
  monthNumber: number;
  monthLabel: string;
  quarter: number;
  weekRange: { start: number; end: number };
  weeks: ExportedWeek[];
}

interface ExportedClass {
  classLevel: number;
  className: string;
  ageRange: string;
  badgeTitle: string;
  focusSummary: string;
  totalWeeks: number;
  totalTasks: number;
  months: ExportedMonth[];
}

const exportedClasses: ExportedClass[] = [];
let totalLessons = 0;

for (let classLevel = 1; classLevel <= 5; classLevel++) {
  const meta = CLASS_LEVELS[classLevel];
  const weekDefs = getYearlyWeeklyThemes(classLevel);
  const rawLessons = LESSONS_BY_CLASS[classLevel] ?? [];

  const weeksByMonth = new Map<number, ExportedWeek[]>();
  let classTaskCount = 0;

  for (const weekDef of weekDefs) {
    const monthInfo = getMonthInfoForWeek(weekDef.weekNumber);
    const weekTasks = rawLessons
      .filter((l) => l.weekNumber === weekDef.weekNumber)
      .sort((a, b) => {
        const tDiff = (TOPIC_PRIORITY[a.topicType] ?? 9) - (TOPIC_PRIORITY[b.topicType] ?? 9);
        if (tDiff !== 0) return tDiff;
        if (a.orderIndex !== b.orderIndex) return a.orderIndex - b.orderIndex;
        return a.title.localeCompare(b.title);
      })
      .map((l, idx) => ({
        taskNumber: idx + 1,
        topicType: l.topicType,
        title: l.title,
        subtitle: l.subtitle,
        difficultyTier: l.difficultyTier,
        estimatedMinutes: l.estimatedMinutes,
        xpReward: l.xpReward,
        orderIndex: l.orderIndex,
        content: l.content,
      }));

    classTaskCount += weekTasks.length;
    totalLessons += weekTasks.length;

    const weekEntry: ExportedWeek = {
      weekNumber: weekDef.weekNumber,
      quarter: weekDef.quarter,
      title: weekDef.title,
      theme: weekDef.theme,
      difficultyLabel: weekDef.difficultyLabel,
      tasks: weekTasks,
    };

    const existingMonthWeeks = weeksByMonth.get(monthInfo.monthNumber) ?? [];
    existingMonthWeeks.push(weekEntry);
    weeksByMonth.set(monthInfo.monthNumber, existingMonthWeeks);
  }

  const months: ExportedMonth[] = Array.from({ length: 12 }, (_, idx) => {
    const monthNumber = idx + 1;
    const mWeeks = weeksByMonth.get(monthNumber) ?? [];
    const firstWeek = mWeeks[0]?.weekNumber ?? 1;
    const lastWeek = mWeeks[mWeeks.length - 1]?.weekNumber ?? firstWeek;
    return {
      monthNumber,
      monthLabel: `Month ${monthNumber}`,
      quarter: Math.ceil(monthNumber / 3),
      weekRange: { start: firstWeek, end: lastWeek },
      weeks: mWeeks,
    };
  });

  const classPayload: ExportedClass = {
    classLevel,
    className: meta.name,
    ageRange: meta.ageRange,
    badgeTitle: meta.badgeTitle,
    focusSummary: meta.focusSummary,
    totalWeeks: weekDefs.length,
    totalTasks: classTaskCount,
    months,
  };

  exportedClasses.push(classPayload);

  const classFile = path.join(outDir, `class-${classLevel}.json`);
  fs.writeFileSync(classFile, JSON.stringify(classPayload, null, 2), "utf8");
}

const masterPayload = {
  schemaVersion: "1.0.0",
  title: "WordZenAI Complete 1-Year English Curriculum (Classes 1–5)",
  totalClasses: exportedClasses.length,
  monthsPerClass: 12,
  weeksPerClass: 52,
  totalLessons,
  classes: exportedClasses,
};

const masterFile = path.join(outDir, "wordzenai-master-curriculum.json");
fs.writeFileSync(masterFile, JSON.stringify(masterPayload, null, 2), "utf8");

console.log(`Exported ${totalLessons} lessons across ${exportedClasses.length} classes (12 months / 52 weeks each):`);
console.log(`- ${masterFile}`);
for (const c of exportedClasses) {
  console.log(`- curriculum/class-${c.classLevel}.json (${c.totalWeeks} weeks, ${c.totalTasks} tasks)`);
}
