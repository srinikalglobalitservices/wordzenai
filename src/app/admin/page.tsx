import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PortalNav } from "@/components/PortalNav";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { TopicType } from "@/lib/constants";

export default async function AdminPortalPage() {
  const user = await requireRole(["ADMIN"]);

  const [users, lessons, attemptsCount, activeYear, safetySetting] = await Promise.all([
    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatarEmoji: true,
        isActive: true,
        studentProfile: { select: { classLevel: true, classCode: true, pinCode: true } },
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
    prisma.lessonAttempt.count(),
    prisma.academicYear.findFirst({ where: { isActive: true }, select: { name: true } }),
    prisma.platformSetting.findUnique({ where: { key: "ai_safety" }, select: { valueJson: true } }),
  ]);

  const safetyConfig = safetySetting
    ? JSON.parse(safetySetting.valueJson)
    : {
        childSafeFilterEnabled: true,
        maxConversationTurns: 8,
        encouragingToneOnly: true,
        allowAudioRecordingPlayback: true,
      };

  return (
    <div className="min-h-screen bg-[#f7fdf9]">
      <PortalNav
        userName={user.name}
        role="ADMIN"
        avatarEmoji={user.avatarEmoji}
        subtitle="Platform & Curriculum Governance"
      />
      <AdminDashboardClient
        stats={{
          students: users.filter((u) => u.role === "STUDENT").length,
          teachers: users.filter((u) => u.role === "TEACHER").length,
          parents: users.filter((u) => u.role === "PARENT").length,
          lessons: lessons.filter((l) => l.isPublished).length,
          attempts: attemptsCount,
          academicYearName: activeYear?.name ?? "2026–2027 Academic Year",
        }}
        users={users.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          avatarEmoji: u.avatarEmoji,
          isActive: u.isActive,
          classLevel: u.studentProfile?.classLevel ?? null,
          classCode: u.studentProfile?.classCode ?? null,
          pinCode: u.studentProfile?.pinCode ?? null,
        }))}
        lessons={lessons.map((l) => ({
          id: l.id,
          classLevel: l.classLevel,
          weekNumber: l.unit.weekNumber,
          topicType: l.topicType as TopicType,
          title: l.title,
          isPublished: l.isPublished,
          isCustom: l.isCustom,
        }))}
        safetyConfig={safetyConfig}
      />
    </div>
  );
}
