import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Lock, Play } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PortalNav } from "@/components/PortalNav";
import { LessonPlayerShell } from "@/components/players/LessonPlayerShell";
import { TopicType } from "@/lib/constants";
import { getStudentProgression } from "@/lib/progression";

export const dynamic = "force-dynamic";

export default async function StudentLessonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireRole(["STUDENT", "ADMIN", "TEACHER"]);
  const { id } = await params;

  const lesson = await prisma.lesson.findUnique({
    where: { id },
    include: { unit: true },
  });

  if (!lesson) {
    notFound();
  }

  let levelContext:
    | {
        levelNumber: number;
        levelTitle: string;
        taskIndex: number;
        totalTasks: number;
        nextTaskId: string | null;
        nextTaskTitle: string | null;
      }
    | undefined;

  if (user.role === "STUDENT" && user.studentProfile) {
    const progression = await getStudentProgression(
      user.studentProfile.id,
      user.studentProfile.classLevel,
      user.studentProfile.academicYearId
    );
    const matched = progression.taskById.get(lesson.id);

    if (!matched || !matched.task.isUnlocked) {
      const resumeTask = progression.currentActiveTask;
      return (
        <div className="min-h-screen bg-gradient-to-b from-sky-50/70 via-slate-50 to-white">
          <PortalNav
            userName={user.name}
            role="STUDENT"
            avatarEmoji={user.avatarEmoji}
            subtitle={`Class ${user.studentProfile.classLevel} Sequential Quest`}
          />
          <div className="mx-auto max-w-xl px-4 py-16 text-center">
            <div className="rounded-3xl border-2 border-slate-200 bg-white p-8 shadow-sm space-y-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                <Lock className="h-8 w-8" />
              </div>
              <h1 className="font-display text-2xl font-extrabold text-slate-900">
                Task Locked
              </h1>
              <p className="text-sm text-slate-600">
                {matched?.task.lockReason ||
                  "Please finish earlier tasks in sequence before opening this lesson."}
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                {resumeTask && (
                  <Link
                    href={`/student/lesson/${resumeTask.task.id}?level=${resumeTask.level.levelNumber}`}
                    className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-700"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Go to Level {resumeTask.level.levelNumber} · Task {resumeTask.task.taskNumber}
                  </Link>
                )}
                <Link
                  href="/student"
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-extrabold text-slate-700 hover:bg-slate-50"
                >
                  <ArrowLeft className="h-4 w-4" /> Back to Level Map
                </Link>
              </div>
            </div>
          </div>
        </div>
      );
    }

    levelContext = {
      levelNumber: matched.level.levelNumber,
      levelTitle: matched.level.title,
      taskIndex: matched.task.taskNumber,
      totalTasks: matched.level.totalTasks,
      nextTaskId: matched.nextTask?.id ?? null,
      nextTaskTitle: matched.nextTask?.title ?? null,
    };
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50/70 via-slate-50 to-white">
      <PortalNav
        userName={user.name}
        role={user.role as "STUDENT" | "TEACHER" | "ADMIN"}
        avatarEmoji={user.avatarEmoji}
        subtitle={`Class ${lesson.classLevel} Interactive Lesson`}
      />
      <LessonPlayerShell
        lesson={{
          id: lesson.id,
          title: lesson.title,
          subtitle: lesson.subtitle,
          topicType: lesson.topicType as TopicType,
          classLevel: lesson.classLevel,
          xpReward: lesson.xpReward,
          contentJson: lesson.contentJson,
          unitTitle: lesson.unit.title,
          weekNumber: lesson.unit.weekNumber,
        }}
        levelContext={levelContext}
      />
    </div>
  );
}
