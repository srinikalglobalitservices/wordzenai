import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TopicType } from "@/lib/constants";
import { suggestNextAcademicYearName } from "@/lib/promotion";

export type AdminSection =
  | "OVERVIEW"
  | "CURRICULUM"
  | "USERS"
  | "IMPORT"
  | "PROMOTION"
  | "TRASH"
  | "SAFETY";

const ADMIN_MAIN_SECTIONS = new Set<AdminSection>([
  "OVERVIEW",
  "CURRICULUM",
  "USERS",
  "IMPORT",
  "PROMOTION",
  "SAFETY",
]);

/** Resolves a valid main `/admin` section query param, defaulting to `OVERVIEW`. */
export function parseAdminSection(raw?: string | string[]): AdminSection {
  const val = Array.isArray(raw) ? raw[0] : raw;
  if (val && ADMIN_MAIN_SECTIONS.has(val as AdminSection)) {
    return val as AdminSection;
  }
  return "OVERVIEW";
}

export async function getAdminConsoleData() {
  const user = await requireRole(["ADMIN"]);

  const [allUsers, lessons, attemptsCount, activeYear, safetySetting, yearArchives] =
    await Promise.all([
      prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          avatarEmoji: true,
          isActive: true,
          deletedAt: true,
          studentProfile: {
            select: {
              id: true,
              classLevel: true,
              section: true,
              classCode: true,
              pinCode: true,
              graduatedAt: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.lesson.findMany({
        select: {
          id: true,
          classLevel: true,
          topicType: true,
          title: true,
          isPublished: true,
          isCustom: true,
          unit: { select: { weekNumber: true } },
        },
        orderBy: [{ classLevel: "asc" }, { unit: { weekNumber: "asc" } }, { orderIndex: "asc" }],
      }),
      prisma.lessonAttempt.count({
        where: { archivedAt: null, student: { graduatedAt: null, user: { deletedAt: null } } },
      }),
      prisma.academicYear.findFirst({ where: { isActive: true }, select: { name: true } }),
      prisma.platformSetting.findUnique({ where: { key: "ai_safety" }, select: { valueJson: true } }),
      prisma.studentYearArchive.findMany({
        where: { student: { user: { deletedAt: null } } },
        orderBy: { promotedAt: "desc" },
        include: {
          student: {
            select: {
              user: { select: { name: true, email: true } },
            },
          },
        },
        take: 250,
      }),
    ]);

  const safetyConfig = safetySetting
    ? JSON.parse(safetySetting.valueJson)
    : {
        childSafeFilterEnabled: true,
        maxConversationTurns: 8,
        encouragingToneOnly: true,
        allowAudioRecordingPlayback: true,
      };

  const activeUsers = allUsers.filter(
    (u) => u.deletedAt === null && !u.studentProfile?.graduatedAt
  );
  const graduatedUsers = allUsers
    .filter((u) => u.deletedAt === null && Boolean(u.studentProfile?.graduatedAt))
    .sort(
      (a, b) =>
        (b.studentProfile?.graduatedAt?.getTime() ?? 0) -
        (a.studentProfile?.graduatedAt?.getTime() ?? 0)
    );
  const trashedUsers = allUsers
    .filter((u) => u.deletedAt !== null)
    .sort((a, b) => (b.deletedAt?.getTime() ?? 0) - (a.deletedAt?.getTime() ?? 0));

  const academicYearName = activeYear?.name ?? "2026–2027 Academic Year";

  const mappedArchives = yearArchives.map((ar) => ({
    id: ar.id,
    studentName: ar.student.user.name,
    studentEmail: ar.student.user.email,
    academicYearName: ar.academicYearName,
    classLevel: ar.classLevel,
    section: ar.section,
    classCode: ar.classCode,
    xp: ar.xp,
    stars: ar.stars,
    lessonsCompleted: ar.lessonsCompleted,
    attemptsCount: ar.attemptsCount,
    avgScore: ar.avgScore,
    storiesCount: ar.storiesCount,
    badgesCount: ar.badgesCount,
    promotedToClass: ar.promotedToClass,
    promotedAt: ar.promotedAt.toISOString(),
  }));

  const archiveByEmail = new Map<string, (typeof mappedArchives)[number]>();
  for (const ar of mappedArchives) {
    if (!archiveByEmail.has(ar.studentEmail)) {
      archiveByEmail.set(ar.studentEmail, ar);
    }
  }

  return {
    currentAdminId: user.id,
    userName: user.name,
    userAvatarEmoji: user.avatarEmoji,
    suggestedNextYearName: suggestNextAcademicYearName(academicYearName),
    stats: {
      students: activeUsers.filter((u) => u.role === "STUDENT").length,
      teachers: activeUsers.filter((u) => u.role === "TEACHER").length,
      lessons: lessons.filter((l) => l.isPublished).length,
      attempts: attemptsCount,
      academicYearName,
    },
    users: activeUsers.map((u) => ({
      id: u.id,
      studentProfileId: u.studentProfile?.id ?? null,
      name: u.name,
      email: u.email,
      role: u.role,
      avatarEmoji: u.avatarEmoji,
      isActive: u.isActive,
      classLevel: u.studentProfile?.classLevel ?? null,
      section: u.studentProfile?.section ?? null,
      classCode: u.studentProfile?.classCode ?? null,
      pinCode: u.studentProfile?.pinCode ?? null,
    })),
    trashedUsers: trashedUsers.map((u) => ({
      id: u.id,
      studentProfileId: u.studentProfile?.id ?? null,
      name: u.name,
      email: u.email,
      role: u.role,
      avatarEmoji: u.avatarEmoji,
      isActive: u.isActive,
      classLevel: u.studentProfile?.classLevel ?? null,
      section: u.studentProfile?.section ?? null,
      classCode: u.studentProfile?.classCode ?? null,
      pinCode: u.studentProfile?.pinCode ?? null,
      deletedAt: (u.deletedAt ?? new Date()).toISOString(),
    })),
    yearArchives: mappedArchives,
    graduatedAlumni: graduatedUsers.map((u) => {
      const latest = archiveByEmail.get(u.email) ?? null;
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        classLevel: u.studentProfile?.classLevel ?? 5,
        classCode: u.studentProfile?.classCode ?? "C5-A",
        graduatedAt: (u.studentProfile?.graduatedAt ?? new Date()).toISOString(),
        academicYearName: latest?.academicYearName ?? academicYearName,
        xp: latest?.xp ?? 0,
        stars: latest?.stars ?? 0,
        lessonsCompleted: latest?.lessonsCompleted ?? 0,
        avgScore: latest?.avgScore ?? null,
      };
    }),
    lessons: lessons.map((l) => ({
      id: l.id,
      classLevel: l.classLevel,
      weekNumber: l.unit.weekNumber,
      topicType: l.topicType as TopicType,
      title: l.title,
      isPublished: l.isPublished,
      isCustom: l.isCustom,
    })),
    safetyConfig,
  };
}
