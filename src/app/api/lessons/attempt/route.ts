import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computeFairAttemptReward, getStudentProgression } from "@/lib/progression";

const BADGE_BY_TOPIC: Record<string, string> = {
  READING: "FIRST_WORDS",
  SPELLING: "SPELLING_BEE",
  REPEAT_SPEAK: "CHAT_CHAMP",
  CONVERSATION: "CHAT_CHAMP",
  STORY_WRITING: "STORY_MAGIC",
};

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user || !user.studentProfile || user.studentProfile.graduatedAt) {
      return NextResponse.json({ error: "Student sign-in required." }, { status: 401 });
    }

    const body = await req.json();
    const lessonId = String(body.lessonId || "");
    const score = Math.min(100, Math.max(0, Math.round(Number(body.score || 0))));
    const durationSeconds = Math.max(5, Math.round(Number(body.durationSeconds || 60)));
    const transcript = body.transcript ? String(body.transcript) : null;
    const audioDataUrl = body.audioDataUrl ? String(body.audioDataUrl) : null;
    const aiFeedback = String(body.aiFeedback || "Great effort completing this lesson!");
    const responseJson = JSON.stringify(body.details || {});
    const missedWords: Array<{ word: string; exampleSentence?: string }> = Array.isArray(
      body.missedWords
    )
      ? body.missedWords
      : [];

    const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
    if (!lesson || !lesson.isPublished) {
      return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
    }

    const progression = await getStudentProgression(
      user.studentProfile.id,
      user.studentProfile.classLevel,
      user.studentProfile.academicYearId
    );
    const access = progression.taskById.get(lesson.id);
    if (!access || !access.task.isUnlocked) {
      return NextResponse.json(
        { error: access?.task.lockReason || "Complete the previous task first to unlock this lesson." },
        { status: 403 }
      );
    }

    const starsEarned = score >= 85 ? 3 : score >= 65 ? 2 : 1;
    const xpEarned = Math.max(15, Math.round((score / 100) * lesson.xpReward));
    const reward = await computeFairAttemptReward(
      user.studentProfile.id,
      lesson.id,
      score,
      starsEarned,
      xpEarned
    );

    const attempt = await prisma.lessonAttempt.create({
      data: {
        studentProfileId: user.studentProfile.id,
        lessonId: lesson.id,
        topicType: lesson.topicType,
        classLevel: lesson.classLevel,
        score,
        starsEarned,
        xpEarned: reward.xpToAdd,
        durationSeconds,
        transcript,
        responseJson,
        aiFeedback,
        audioDataUrl,
      },
    });

    // Update student XP, stars, and streak without duplicate replay farming
    const profile = user.studentProfile;
    const today = new Date();
    const last = profile.lastPracticeDate ? new Date(profile.lastPracticeDate) : null;
    const isSameDay =
      last &&
      last.getFullYear() === today.getFullYear() &&
      last.getMonth() === today.getMonth() &&
      last.getDate() === today.getDate();

    await prisma.studentProfile.update({
      where: { id: profile.id },
      data: {
        xp: { increment: reward.xpToAdd },
        stars: { increment: reward.starsToAdd },
        streakDays: isSameDay ? profile.streakDays : profile.streakDays + 1,
        lastPracticeDate: today,
      },
    });

    // Track tricky words (from Spelling or Reading)
    for (const mw of missedWords.slice(0, 10)) {
      const cleanWord = String(mw.word || "").trim().toLowerCase();
      if (!cleanWord || cleanWord.length < 2) continue;
      await prisma.trickyWord.upsert({
        where: {
          studentProfileId_classLevel_word: {
            studentProfileId: profile.id,
            classLevel: lesson.classLevel,
            word: cleanWord,
          },
        },
        update: {
          mistakeCount: { increment: 1 },
          mastered: false,
          archivedAt: null,
          exampleSentence: mw.exampleSentence || undefined,
        },
        create: {
          studentProfileId: profile.id,
          word: cleanWord,
          classLevel: lesson.classLevel,
          mistakeCount: 1,
          exampleSentence: mw.exampleSentence || null,
        },
      });
    }

    // Mark mastered tricky words if passed
    const masteredWords: string[] = Array.isArray(body.masteredWords) ? body.masteredWords : [];
    for (const w of masteredWords) {
      const cleanWord = String(w || "").trim().toLowerCase();
      if (!cleanWord) continue;
      await prisma.trickyWord.updateMany({
        where: {
          studentProfileId: profile.id,
          classLevel: lesson.classLevel,
          word: cleanWord,
          archivedAt: null,
        },
        data: { mastered: true },
      });
    }

    // Award topic badge if eligible
    const badgeCode = BADGE_BY_TOPIC[lesson.topicType];
    if (badgeCode && score >= 60) {
      const badge = await prisma.badge.findUnique({ where: { code: badgeCode } });
      if (badge) {
        await prisma.studentBadge.upsert({
          where: {
            studentProfileId_classLevel_badgeId: {
              studentProfileId: profile.id,
              classLevel: lesson.classLevel,
              badgeId: badge.id,
            },
          },
          update: { archivedAt: null },
          create: {
            studentProfileId: profile.id,
            classLevel: lesson.classLevel,
            badgeId: badge.id,
          },
        });
      }
    }

    revalidatePath("/student");
    revalidatePath(`/student/lesson/${lesson.id}`);
    revalidatePath("/teacher");
    revalidatePath("/admin");

    return NextResponse.json({
      attempt,
      starsEarned: reward.starsToAdd,
      xpEarned: reward.xpToAdd,
      isReplay: reward.isReplay,
    });
  } catch (err) {
    console.error("Attempt save error:", err);
    return NextResponse.json({ error: "Unable to save lesson progress." }, { status: 500 });
  }
}
