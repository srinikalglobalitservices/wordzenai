import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { evaluateStoryWithAI } from "@/lib/ai/tutor";
import { StoryWritingContent } from "@/lib/lesson-types";
import { computeFairAttemptReward, getStudentProgression } from "@/lib/progression";

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user || !user.studentProfile || user.studentProfile.graduatedAt) {
      return NextResponse.json({ error: "Student sign-in required." }, { status: 401 });
    }

    const body = await req.json();
    const lessonId = String(body.lessonId || "");
    const title = String(body.title || "My Story").trim();
    const content = String(body.content || "").trim();
    const durationSeconds = Number(body.durationSeconds || 120);

    if (!lessonId || content.length < 5) {
      return NextResponse.json(
        { error: "Please write at least a sentence before submitting your story!" },
        { status: 400 }
      );
    }

    const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
    if (!lesson || !lesson.isPublished || lesson.topicType !== "STORY_WRITING") {
      return NextResponse.json({ error: "Story writing lesson not found." }, { status: 404 });
    }

    const progression = await getStudentProgression(
      user.studentProfile.id,
      user.studentProfile.classLevel,
      user.studentProfile.academicYearId
    );
    const access = progression.taskById.get(lesson.id);
    if (!access || !access.task.isUnlocked) {
      return NextResponse.json(
        { error: access?.task.lockReason || "Complete the previous task first to unlock this story studio." },
        { status: 403 }
      );
    }

    const config = JSON.parse(lesson.contentJson) as StoryWritingContent;
    const evaluation = await evaluateStoryWithAI(title, content, config, lesson.classLevel);
    const reward = await computeFairAttemptReward(
      user.studentProfile.id,
      lesson.id,
      evaluation.aiScore,
      evaluation.starsEarned,
      evaluation.xpEarned
    );

    const story = await prisma.storySubmission.create({
      data: {
        studentProfileId: user.studentProfile.id,
        lessonId: lesson.id,
        classLevel: lesson.classLevel,
        title,
        content,
        wordCount: evaluation.wordCount,
        aiScore: evaluation.aiScore,
        aiFeedback: evaluation.feedback,
        powerWordsJson: JSON.stringify(evaluation.suggestedPowerWords),
      },
    });

    await prisma.lessonAttempt.create({
      data: {
        studentProfileId: user.studentProfile.id,
        lessonId: lesson.id,
        topicType: "STORY_WRITING",
        classLevel: lesson.classLevel,
        score: evaluation.aiScore,
        starsEarned: evaluation.starsEarned,
        xpEarned: reward.xpToAdd,
        durationSeconds,
        transcript: content,
        responseJson: JSON.stringify(evaluation),
        aiFeedback: evaluation.feedback,
      },
    });

    await prisma.studentProfile.update({
      where: { id: user.studentProfile.id },
      data: {
        xp: { increment: reward.xpToAdd },
        stars: { increment: reward.starsToAdd },
        lastPracticeDate: new Date(),
      },
    });

    // Award Young Author badge if not yet earned
    const storyBadge = await prisma.badge.findUnique({ where: { code: "STORY_MAGIC" } });
    if (storyBadge) {
      await prisma.studentBadge.upsert({
        where: {
          studentProfileId_classLevel_badgeId: {
            studentProfileId: user.studentProfile.id,
            classLevel: lesson.classLevel,
            badgeId: storyBadge.id,
          },
        },
        update: { archivedAt: null },
        create: {
          studentProfileId: user.studentProfile.id,
          classLevel: lesson.classLevel,
          badgeId: storyBadge.id,
        },
      });
    }

    revalidatePath("/student");
    revalidatePath(`/student/lesson/${lesson.id}`);
    revalidatePath("/teacher");
    revalidatePath("/admin");

    return NextResponse.json({
      evaluation: {
        ...evaluation,
        starsEarned: reward.starsToAdd,
        xpEarned: reward.xpToAdd,
      },
      story,
      isReplay: reward.isReplay,
    });
  } catch (err) {
    console.error("Story eval error:", err);
    return NextResponse.json({ error: "Unable to evaluate story." }, { status: 500 });
  }
}
