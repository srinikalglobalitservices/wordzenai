import { prisma } from "@/lib/prisma";
import { buildPinRegistry, generateUniquePin } from "@/lib/student-pins";

export type PromotionScope = "ALL" | "CLASS" | "STUDENT";

export interface PromotionOptions {
  scope: PromotionScope;
  fromClassLevel?: number;
  studentProfileId?: string;
  newAcademicYearName?: string;
}

export interface PromotedAccountReport {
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
}

export interface PromotionResult {
  academicYearName: string;
  promotedCount: number;
  graduatedCount: number;
  pinChangedCount: number;
  affectedAccounts: PromotedAccountReport[];
}

/** Suggests the next academic year label, e.g. `2026–2027 Academic Year` -> `2027–2028 Academic Year`. */
export function suggestNextAcademicYearName(currentName: string): string {
  const match = currentName.match(/(\d{4})\s*([–-])\s*(\d{4})/);
  if (match) {
    const startYear = Number(match[1]) + 1;
    const sep = match[2];
    const endYear = Number(match[3]) + 1;
    return currentName.replace(match[0], `${startYear}${sep}${endYear}`);
  }
  const singleYear = currentName.match(/\b(\d{4})\b/);
  if (singleYear) {
    const nextYear = Number(singleYear[1]) + 1;
    return `${nextYear}–${nextYear + 1} Academic Year`;
  }
  return "Next Academic Year";
}

/**
 * Promotes active students to the next class (or graduates Class 5) inside a single transaction.
 * Preserves all prior attempts, stories, tricky words, and badges by soft-archiving them (`archivedAt`)
 * and saving a `StudentYearArchive` summary snapshot before resetting active year metrics.
 */
export async function promoteStudents(options: PromotionOptions): Promise<PromotionResult> {
  const { scope, fromClassLevel, studentProfileId, newAcademicYearName } = options;

  if (scope === "CLASS") {
    if (!fromClassLevel || fromClassLevel < 1 || fromClassLevel > 5) {
      throw new Error("Select a valid class level from 1 to 5.");
    }
  }
  if (scope === "STUDENT" && !studentProfileId) {
    throw new Error("Student profile id is required for single-student promotion.");
  }

  return prisma.$transaction(async (tx) => {
    const activeYear = await tx.academicYear.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
    });
    if (!activeYear) {
      throw new Error("No active academic year found.");
    }

    const candidates = await tx.studentProfile.findMany({
      where: {
        graduatedAt: null,
        user: { deletedAt: null },
        ...(scope === "CLASS" ? { classLevel: fromClassLevel } : {}),
        ...(scope === "STUDENT" ? { id: studentProfileId } : {}),
      },
      include: {
        user: { select: { id: true, name: true, email: true, isActive: true } },
        academicYear: { select: { name: true } },
        attempts: {
          where: { archivedAt: null },
          select: { lessonId: true, score: true },
        },
        stories: {
          where: { archivedAt: null },
          select: { id: true },
        },
        badges: {
          where: { archivedAt: null },
          select: { id: true },
        },
      },
      // Process highest class first so higher class slots clear before lower classes enter.
      orderBy: [{ classLevel: "desc" }, { createdAt: "asc" }],
    });

    if (candidates.length === 0) {
      throw new Error(
        scope === "STUDENT"
          ? "Selected student is already graduated, deleted, or not found."
          : "No active students matched this promotion selection."
      );
    }

    const now = new Date();
    const trimmedYearName = newAcademicYearName?.trim() || "";
    let targetYear = activeYear;

    if (scope === "ALL" && trimmedYearName && trimmedYearName !== activeYear.name) {
      await tx.academicYear.updateMany({
        where: { isActive: true },
        data: { isActive: false },
      });

      const existingNamedYear = await tx.academicYear.findFirst({
        where: { name: trimmedYearName },
      });

      if (existingNamedYear) {
        targetYear = await tx.academicYear.update({
          where: { id: existingNamedYear.id },
          data: { isActive: true },
        });
      } else {
        targetYear = await tx.academicYear.create({
          data: {
            name: trimmedYearName,
            startDate: new Date(activeYear.startDate.getFullYear() + 1, activeYear.startDate.getMonth(), 1),
            endDate: new Date(activeYear.endDate.getFullYear() + 1, activeYear.endDate.getMonth() + 1, 0),
            isActive: true,
          },
        });
      }

      // Keep master 52-week curriculum units aligned to the new active academic year without duplicating 792 lessons.
      await tx.curriculumUnit.updateMany({
        where: { academicYearId: activeYear.id },
        data: { academicYearId: targetYear.id },
      });

      // Soft-archive old year assignments and announcements so the new year starts clean.
      await Promise.all([
        tx.assignment.updateMany({
          where: { archivedAt: null },
          data: { archivedAt: now },
        }),
        tx.announcement.updateMany({
          where: { archivedAt: null },
          data: { archivedAt: now },
        }),
      ]);
    }

    // Track PINs held by active non-deleted, non-graduated students staying in place.
    const candidateIds = new Set(candidates.map((c) => c.id));
    const stayingStudents = await tx.studentProfile.findMany({
      where: {
        graduatedAt: null,
        user: { deletedAt: null },
        id: { notIn: Array.from(candidateIds) },
      },
      select: { classCode: true, pinCode: true },
    });
    const usedPinsByClass = buildPinRegistry(stayingStudents);

    let promotedCount = 0;
    let graduatedCount = 0;
    let pinChangedCount = 0;
    const affectedAccounts: PromotedAccountReport[] = [];

    for (const student of candidates) {
      const completedLessonIds = new Set(student.attempts.map((a) => a.lessonId));
      const attemptsCount = student.attempts.length;
      const avgScore =
        attemptsCount > 0
          ? Math.round(student.attempts.reduce((sum, a) => sum + a.score, 0) / attemptsCount)
          : null;
      const isGraduating = student.classLevel >= 5;
      const nextClassLevel = isGraduating ? student.classLevel : student.classLevel + 1;
      const nextClassCode = isGraduating ? student.classCode : `C${nextClassLevel}-${student.section}`;

      // 1. Store immutable snapshot of completed academic term.
      await tx.studentYearArchive.create({
        data: {
          studentProfileId: student.id,
          academicYearName: student.academicYear.name,
          classLevel: student.classLevel,
          section: student.section,
          classCode: student.classCode,
          xp: student.xp,
          stars: student.stars,
          streakDays: student.streakDays,
          lessonsCompleted: completedLessonIds.size,
          attemptsCount,
          avgScore,
          storiesCount: student.stories.length,
          badgesCount: student.badges.length,
          promotedToClass: isGraduating ? null : nextClassLevel,
          promotedAt: now,
        },
      });

      // 2. Soft-archive active class learning history without erasing any rows.
      await Promise.all([
        tx.lessonAttempt.updateMany({
          where: { studentProfileId: student.id, archivedAt: null },
          data: { archivedAt: now },
        }),
        tx.storySubmission.updateMany({
          where: { studentProfileId: student.id, archivedAt: null },
          data: { archivedAt: now },
        }),
        tx.trickyWord.updateMany({
          where: { studentProfileId: student.id, archivedAt: null },
          data: { archivedAt: now },
        }),
        tx.studentBadge.updateMany({
          where: { studentProfileId: student.id, archivedAt: null },
          data: { archivedAt: now },
        }),
      ]);

      // 3. Graduate Class 5 or promote Classes 1-4 while preserving unique PINs.
      let finalPin = student.pinCode;
      let pinChanged = false;

      if (isGraduating) {
        await tx.studentProfile.update({
          where: { id: student.id },
          data: {
            graduatedAt: now,
            xp: 0,
            stars: 0,
            streakDays: 1,
            lastPracticeDate: null,
          },
        });
        await tx.user.update({
          where: { id: student.userId },
          data: { isActive: false },
        });
        graduatedCount++;
      } else {
        let pinSet = usedPinsByClass.get(nextClassCode);
        if (!pinSet) {
          pinSet = new Set<string>();
          usedPinsByClass.set(nextClassCode, pinSet);
        }
        if (pinSet.has(student.pinCode)) {
          finalPin = generateUniquePin(nextClassCode, usedPinsByClass);
          pinChanged = true;
          pinChangedCount++;
        } else {
          pinSet.add(student.pinCode);
        }

        await tx.studentProfile.update({
          where: { id: student.id },
          data: {
            classLevel: nextClassLevel,
            classCode: nextClassCode,
            pinCode: finalPin,
            academicYearId: targetYear.id,
            xp: 0,
            stars: 0,
            streakDays: 1,
            lastPracticeDate: null,
          },
        });
        promotedCount++;
      }

      affectedAccounts.push({
        studentName: student.user.name,
        email: student.user.email,
        previousClassLevel: student.classLevel,
        previousClassCode: student.classCode,
        classLevel: nextClassLevel,
        section: student.section,
        classCode: nextClassCode,
        pinCode: finalPin,
        pinChanged,
        graduated: isGraduating,
      });
    }

    return {
      academicYearName: targetYear.name,
      promotedCount,
      graduatedCount,
      pinChangedCount,
      affectedAccounts,
    };
  });
}
