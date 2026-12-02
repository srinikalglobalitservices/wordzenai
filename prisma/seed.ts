import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

interface MasterCurriculumJson {
  classes: Array<{
    classLevel: number;
    months: Array<{
      monthNumber: number;
      weeks: Array<{
        weekNumber: number;
        quarter: number;
        title: string;
        theme: string;
        difficultyLabel: string;
        tasks: Array<{
          taskNumber: number;
          topicType: string;
          title: string;
          subtitle: string;
          difficultyTier: number;
          estimatedMinutes: number;
          xpReward: number;
          orderIndex: number;
          content: unknown;
        }>;
      }>;
    }>;
  }>;
}

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding WordZenAI database...");

  // Clear in dependency order so re-seeding is clean and idempotent
  await prisma.parentMessage.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.studentBadge.deleteMany();
  await prisma.badge.deleteMany();
  await prisma.trickyWord.deleteMany();
  await prisma.storySubmission.deleteMany();
  await prisma.lessonAttempt.deleteMany();
  await prisma.assignment.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.curriculumUnit.deleteMany();
  await prisma.parentChildLink.deleteMany();
  await prisma.teacherClassAssignment.deleteMany();
  await prisma.studentProfile.deleteMany();
  await prisma.academicYear.deleteMany();
  await prisma.user.deleteMany();
  await prisma.platformSetting.deleteMany();

  const passwordHash = await bcrypt.hash("demo123", 10);

  // 1. Active 1-Year Academic Track
  const academicYear = await prisma.academicYear.create({
    data: {
      name: "2026–2027 Academic Year",
      startDate: new Date("2026-06-01T00:00:00.000Z"),
      endDate: new Date("2027-05-31T23:59:59.000Z"),
      isActive: true,
    },
  });

  // 2. Users across all 4 Roles + 5 Students (Class 1 to Class 5)
  const adminUser = await prisma.user.create({
    data: {
      name: "Dr. Priya Nair",
      email: "admin@wordzen.ai",
      passwordHash,
      role: "ADMIN",
      avatarEmoji: "🛡️",
    },
  });

  const teacherUser = await prisma.user.create({
    data: {
      name: "Ms. Anjali Verma",
      email: "teacher@wordzen.ai",
      passwordHash,
      role: "TEACHER",
      avatarEmoji: "👩‍🏫",
    },
  });

  // Assign Teacher to BOTH Section A and Section B across Classes 1 to 5
  for (let classLevel = 1; classLevel <= 5; classLevel++) {
    for (const section of ["A", "B"]) {
      await prisma.teacherClassAssignment.create({
        data: {
          teacherId: teacherUser.id,
          classLevel,
          section,
        },
      });
    }
  }

  const parentUser = await prisma.user.create({
    data: {
      name: "Rajesh Sharma",
      email: "parent@wordzen.ai",
      passwordHash,
      role: "PARENT",
      avatarEmoji: "👨‍👧‍👦",
    },
  });

  const studentDefs = [
    // Class 1 (Section A & B)
    { name: "Aarav Sharma", email: "aarav@wordzen.ai", classLevel: 1, section: "A", pinCode: "1111", avatarEmoji: "🦁", streakDays: 5 },
    { name: "Zoya Khan", email: "zoya@wordzen.ai", classLevel: 1, section: "A", pinCode: "1112", avatarEmoji: "🐰", streakDays: 6 },
    { name: "Vivaan Nair", email: "vivaan@wordzen.ai", classLevel: 1, section: "B", pinCode: "1121", avatarEmoji: "🐣", streakDays: 4 },
    // Class 2 (Section A & B)
    { name: "Diya Patel", email: "diya@wordzen.ai", classLevel: 2, section: "A", pinCode: "2222", avatarEmoji: "🐼", streakDays: 7 },
    { name: "Ananya Verma", email: "ananya@wordzen.ai", classLevel: 2, section: "B", pinCode: "2221", avatarEmoji: "🐨", streakDays: 5 },
    // Class 3 (Section A & B)
    { name: "Kabir Singh", email: "kabir@wordzen.ai", classLevel: 3, section: "A", pinCode: "3333", avatarEmoji: "🐯", streakDays: 4 },
    { name: "Reyansh Gupta", email: "reyansh@wordzen.ai", classLevel: 3, section: "B", pinCode: "3321", avatarEmoji: "🦒", streakDays: 6 },
    // Class 4 (Section A & B)
    { name: "Meera Sharma", email: "meera@wordzen.ai", classLevel: 4, section: "A", pinCode: "4444", avatarEmoji: "🦉", streakDays: 9 },
    { name: "Ishaan Verma", email: "ishaan@wordzen.ai", classLevel: 4, section: "A", pinCode: "4445", avatarEmoji: "🦊", streakDays: 3 },
    { name: "Kavya Joshi", email: "kavya@wordzen.ai", classLevel: 4, section: "B", pinCode: "4421", avatarEmoji: "🦋", streakDays: 8 },
    // Class 5 (Section A & B)
    { name: "Rohan Iyer", email: "rohan@wordzen.ai", classLevel: 5, section: "A", pinCode: "5555", avatarEmoji: "🚀", streakDays: 12 },
    { name: "Aditya Rao", email: "aditya@wordzen.ai", classLevel: 5, section: "B", pinCode: "5521", avatarEmoji: "🦅", streakDays: 10 },
  ];

  const createdStudents: Array<{ userId: string; profileId: string; classLevel: number; section: string; name: string }> = [];

  for (const s of studentDefs) {
    const user = await prisma.user.create({
      data: {
        name: s.name,
        email: s.email,
        passwordHash,
        role: "STUDENT",
        avatarEmoji: s.avatarEmoji,
      },
    });

    const profile = await prisma.studentProfile.create({
      data: {
        userId: user.id,
        classLevel: s.classLevel,
        section: s.section,
        classCode: `C${s.classLevel}-${s.section}`,
        pinCode: s.pinCode,
        academicYearId: academicYear.id,
        xp: 0,
        stars: 0,
        streakDays: s.streakDays,
        dailyGoalMinutes: 15,
        micEnabled: true,
        lastPracticeDate: new Date(),
      },
    });

    createdStudents.push({ userId: user.id, profileId: profile.id, classLevel: s.classLevel, section: s.section, name: s.name });
  }

  // Link Parent Rajesh Sharma to Aarav (Class 1) and Meera (Class 4), and Anita Patel to remaining students
  const parent2User = await prisma.user.create({
    data: {
      name: "Anita Patel",
      email: "anita@wordzen.ai",
      passwordHash,
      role: "PARENT",
      avatarEmoji: "👩",
    },
  });

  const meeraStudent = createdStudents.find((s) => s.classLevel === 4 && s.name.startsWith("Meera"))!;
  const otherStudents = createdStudents.filter(
    (s) => s.profileId !== createdStudents[0].profileId && s.profileId !== meeraStudent.profileId
  );

  await prisma.parentChildLink.createMany({
    data: [
      { parentId: parentUser.id, studentProfileId: createdStudents[0].profileId },
      { parentId: parentUser.id, studentProfileId: meeraStudent.profileId },
      ...otherStudents.map((st) => ({
        parentId: parent2User.id,
        studentProfileId: st.profileId,
      })),
    ],
  });

  // 3. Seed 52 Weekly Units & All Tasks directly from the portable Master Curriculum JSON
  const masterPath = path.join(process.cwd(), "curriculum", "wordzenai-master-curriculum.json");
  const masterCurriculum = JSON.parse(
    fs.readFileSync(masterPath, "utf8")
  ) as MasterCurriculumJson;

  const unitRows: Array<{
    academicYearId: string;
    classLevel: number;
    weekNumber: number;
    quarter: number;
    title: string;
    theme: string;
    description: string;
    difficultyLabel: string;
  }> = [];

  for (const cls of masterCurriculum.classes) {
    for (const month of cls.months) {
      for (const w of month.weeks) {
        unitRows.push({
          academicYearId: academicYear.id,
          classLevel: cls.classLevel,
          weekNumber: w.weekNumber,
          quarter: w.quarter,
          title: w.title,
          theme: w.theme,
          description: `Month ${month.monthNumber} · Week ${w.weekNumber} of Class ${cls.classLevel}: ${w.theme}`,
          difficultyLabel: w.difficultyLabel,
        });
      }
    }
  }

  await prisma.curriculumUnit.createMany({ data: unitRows });
  const dbUnits = await prisma.curriculumUnit.findMany({
    where: { academicYearId: academicYear.id },
  });
  const unitIdMap = new Map<string, string>();
  for (const u of dbUnits) {
    unitIdMap.set(`${u.classLevel}-${u.weekNumber}`, u.id);
  }

  const lessonRows: Array<{
    unitId: string;
    classLevel: number;
    topicType: string;
    title: string;
    subtitle: string;
    difficultyTier: number;
    estimatedMinutes: number;
    xpReward: number;
    orderIndex: number;
    isCustom: boolean;
    isPublished: boolean;
    createdById: string;
    contentJson: string;
  }> = [];

  for (const cls of masterCurriculum.classes) {
    for (const month of cls.months) {
      for (const w of month.weeks) {
        const unitId = unitIdMap.get(`${cls.classLevel}-${w.weekNumber}`);
        if (!unitId) continue;
        for (const task of w.tasks) {
          lessonRows.push({
            unitId,
            classLevel: cls.classLevel,
            topicType: task.topicType,
            title: task.title,
            subtitle: task.subtitle,
            difficultyTier: task.difficultyTier,
            estimatedMinutes: task.estimatedMinutes,
            xpReward: task.xpReward,
            orderIndex: task.taskNumber,
            isCustom: false,
            isPublished: true,
            createdById: adminUser.id,
            contentJson: JSON.stringify(task.content),
          });
        }
      }
    }
  }

  // Insert all curriculum lessons across Classes 1–5 & Months 1–12 (Weeks 1–52)
  const CHUNK_SIZE = 100;
  for (let i = 0; i < lessonRows.length; i += CHUNK_SIZE) {
    await prisma.lesson.createMany({ data: lessonRows.slice(i, i + CHUNK_SIZE) });
  }

  // 4. Seed Badges
  const badges = await Promise.all([
    prisma.badge.create({ data: { code: "FIRST_WORDS", name: "First Words", description: "Completed your first Text Reading lesson", icon: "📖", category: "READING" } }),
    prisma.badge.create({ data: { code: "SPELLING_BEE", name: "Spelling Star", description: "Scored 80%+ on a Spelling & Dictation quest", icon: "🐝", category: "SPELLING" } }),
    prisma.badge.create({ data: { code: "CHAT_CHAMP", name: "Speaking Buddy", description: "Completed an AI Conversation role-play", icon: "🗣️", category: "CONVERSATION" } }),
    prisma.badge.create({ data: { code: "STORY_MAGIC", name: "Young Author", description: "Published a story in Story Writing Studio", icon: "✍️", category: "STORY_WRITING" } }),
    prisma.badge.create({ data: { code: "STREAK_5", name: "5-Day Flame", description: "Practiced English for 5 days in a row", icon: "🔥", category: "STREAK" } }),
  ]);

  // 5. Seed Sequential Attempts, Stories, Tricky Words & Assignments so Portals reflect real DB state
  const allLessons = await prisma.lesson.findMany({
    include: { unit: true },
  });
  const TOPIC_ORDER: Record<string, number> = {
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
  const lessonsByClassSorted = (cls: number) =>
    allLessons
      .filter((l) => l.classLevel === cls)
      .sort((a, b) => {
        if (a.unit.weekNumber !== b.unit.weekNumber) return a.unit.weekNumber - b.unit.weekNumber;
        const tDiff = (TOPIC_ORDER[a.topicType] ?? 9) - (TOPIC_ORDER[b.topicType] ?? 9);
        return tDiff !== 0 ? tDiff : a.orderIndex - b.orderIndex;
      });

  const aaravStudent = createdStudents.find((s) => s.name.startsWith("Aarav"))!;
  const zoyaStudent = createdStudents.find((s) => s.name.startsWith("Zoya"))!;
  const vivaanStudent = createdStudents.find((s) => s.name.startsWith("Vivaan"))!;
  const diyaStudent = createdStudents.find((s) => s.name.startsWith("Diya"))!;
  const ananyaStudent = createdStudents.find((s) => s.name.startsWith("Ananya"))!;
  const kabirStudent = createdStudents.find((s) => s.name.startsWith("Kabir"))!;
  const reyanshStudent = createdStudents.find((s) => s.name.startsWith("Reyansh"))!;
  const ishaanStudent = createdStudents.find((s) => s.name.startsWith("Ishaan"))!;
  const kavyaStudent = createdStudents.find((s) => s.name.startsWith("Kavya"))!;
  const rohanStudent = createdStudents.find((s) => s.name.startsWith("Rohan"))!;
  const adityaStudent = createdStudents.find((s) => s.name.startsWith("Aditya"))!;

  const c1Seq = lessonsByClassSorted(1);
  const c2Seq = lessonsByClassSorted(2);
  const c3Seq = lessonsByClassSorted(3);
  const c4Seq = lessonsByClassSorted(4);
  const c5Seq = lessonsByClassSorted(5);

  const attemptRows: Array<{
    studentProfileId: string;
    lessonId: string;
    topicType: string;
    classLevel: number;
    score: number;
    starsEarned: number;
    xpEarned: number;
    durationSeconds: number;
    transcript?: string;
    responseJson: string;
    aiFeedback: string;
    teacherNote?: string;
    teacherReviewed?: boolean;
  }> = [];

  const queueAttempt = (
    student: { profileId: string; classLevel: number },
    lesson: (typeof allLessons)[number] | undefined,
    score: number,
    feedback: string,
    opts?: { transcript?: string; response?: Record<string, unknown>; teacherNote?: string; reviewed?: boolean }
  ) => {
    if (!lesson) return;
    const starsEarned = score >= 85 ? 3 : score >= 65 ? 2 : 1;
    const xpEarned = Math.max(15, Math.round((score / 100) * lesson.xpReward));
    attemptRows.push({
      studentProfileId: student.profileId,
      lessonId: lesson.id,
      topicType: lesson.topicType,
      classLevel: student.classLevel,
      score,
      starsEarned,
      xpEarned,
      durationSeconds: 90,
      transcript: opts?.transcript,
      responseJson: JSON.stringify(opts?.response ?? { score }),
      aiFeedback: feedback,
      teacherNote: opts?.teacherNote,
      teacherReviewed: opts?.reviewed ?? false,
    });
  };

  // Aarav (Class 1): Completed Task 1 (Spelling) so Task 2 (Repeat & Speak) is his next step
  queueAttempt(
    aaravStudent,
    c1Seq[0],
    80,
    "Awesome spelling! You spelled 4 out of 5 words right. Review 'frog' ('fr' blend).",
    { response: { correct: 4, total: 5, missed: ["frog"] }, teacherNote: "Great start on your Week 1 phonics spellings, Aarav!", reviewed: true }
  );

  // Zoya (Class 1): Completed Task 1, Task 2 & Task 3 sequentially
  queueAttempt(zoyaStudent, c1Seq[0], 96, "Perfect 5/5 Class 1 phonics spelling!", { response: { correct: 5, total: 5 }, reviewed: true });
  queueAttempt(zoyaStudent, c1Seq[1], 91, "Warm, expressive Listen & Repeat pronunciation!", { reviewed: true });
  queueAttempt(zoyaStudent, c1Seq[2], 92, "Great pronunciation & word meanings!", { response: { correctCount: 4, total: 4 }, reviewed: true });

  // Diya (Class 2): Completed Task 1 (Spelling)
  queueAttempt(diyaStudent, c2Seq[0], 88, "Strong silent-e mastery!", { response: { correct: 4, total: 5 } });

  // Kabir (Class 3): Completed Task 1..4 sequentially
  queueAttempt(kabirStudent, c3Seq[0], 86, "Solid compound & suffix spelling accuracy!");
  queueAttempt(kabirStudent, c3Seq[1], 88, "Confident articulation on Class 3 sentences!");
  queueAttempt(kabirStudent, c3Seq[2], 82, "Strong vocabulary understanding!");
  queueAttempt(kabirStudent, c3Seq[3], 84, "Good dialogue expression!", { response: { accuracyPercent: 84, estimatedWpm: 82 } });

  // Meera (Class 4): Completed Week 1 (Tasks 1..5) + Week 2 (Tasks 1..3) + Week 3 Story
  queueAttempt(meeraStudent, c4Seq[0], 80, "Great mastery of prefixes and homophones! Remember silent 'k' in 'knowledge'.", { response: { correct: 4, total: 5, missed: ["knowledge"] } });
  queueAttempt(meeraStudent, c4Seq[1], 92, "Crisp articulation on multi-syllable words!");
  queueAttempt(meeraStudent, c4Seq[2], 90, "Excellent Class 4 explorer vocabulary!");
  queueAttempt(meeraStudent, c4Seq[3], 93, "Expressive pacing at 108 WPM! Watch pronunciation of 'twilight'.", { transcript: "High above the crashing ocean waves stood a tall whitewashed lighthouse...", response: { accuracyPercent: 93, estimatedWpm: 108, missedWords: ["twilight"] } });
  queueAttempt(meeraStudent, c4Seq[4], 88, "Accurate comparative adjectives & conjunctions!");
  queueAttempt(meeraStudent, c4Seq[5], 89, "Clear reasoning using 'because' across all 5 turns!", { transcript: "I think a water filter is exciting because it helps people get clean drinking water.", response: { turns: 5 } });
  queueAttempt(meeraStudent, c4Seq[6], 85, "Accurate typed sentence completion!");
  queueAttempt(meeraStudent, c4Seq[7], 91, "Thoughtful reading inference!");
  queueAttempt(meeraStudent, c4Seq[8], 86, "Vivid imagery in Week 3 writing!");

  // Ishaan (Class 4): Completed Task 1 (Spelling)
  queueAttempt(ishaanStudent, c4Seq[0], 64, "Keep practicing homophones and silent 'k' words!", { response: { correct: 3, total: 5 } });

  // Rohan (Class 5-A): Completed Task 1 & Task 2 sequentially
  queueAttempt(rohanStudent, c5Seq[0], 91, "Sharp mastery of Class 5 silent letters & idioms!");
  queueAttempt(rohanStudent, c5Seq[1], 95, "Outstanding articulation on Class 5 academic lines!", { response: { avg: 95 } });

  // Section B students across Classes 1–5
  queueAttempt(vivaanStudent, c1Seq[0], 84, "Clean phonics work in Class 1-B!");
  queueAttempt(ananyaStudent, c2Seq[0], 92, "Bright silent-E spelling mastery in Class 2-B!");
  queueAttempt(ananyaStudent, c2Seq[1], 87, "Expressive Week 1 listening & speaking!");
  queueAttempt(reyanshStudent, c3Seq[0], 90, "Strong compound suffixes in Class 3-B!");
  queueAttempt(kavyaStudent, c4Seq[0], 88, "Sharp homophone accuracy in Class 4-B!");
  queueAttempt(kavyaStudent, c4Seq[1], 91, "Confident Class 4-B repeat & speak!");
  queueAttempt(adityaStudent, c5Seq[0], 89, "Clear academic dictation in Class 5-B!");

  await prisma.lessonAttempt.createMany({ data: attemptRows });

  // Sync each StudentProfile's XP & stars strictly from actual LessonAttempts
  for (const st of createdStudents) {
    const myAttempts = attemptRows.filter((a) => a.studentProfileId === st.profileId);
    const totalXp = myAttempts.reduce((sum, a) => sum + a.xpEarned, 0);
    const totalStars = myAttempts.reduce((sum, a) => sum + a.starsEarned, 0);
    await prisma.studentProfile.update({
      where: { id: st.profileId },
      data: { xp: totalXp, stars: totalStars },
    });
  }

  // Tricky words, badges & story linked to actual student progress
  await prisma.trickyWord.createMany({
    data: [
      {
        studentProfileId: aaravStudent.profileId,
        word: "frog",
        classLevel: 1,
        mistakeCount: 2,
        exampleSentence: "The green frog hops by the pond.",
      },
      {
        studentProfileId: meeraStudent.profileId,
        word: "knowledge",
        classLevel: 4,
        mistakeCount: 1,
        exampleSentence: "Reading daily builds strong knowledge.",
      },
    ],
  });

  await prisma.studentBadge.createMany({
    data: [
      { studentProfileId: aaravStudent.profileId, badgeId: badges[1].id },
      { studentProfileId: aaravStudent.profileId, badgeId: badges[4].id },
      ...badges.map((b) => ({
        studentProfileId: meeraStudent.profileId,
        badgeId: b.id,
      })),
    ],
  });

  const c4StoryLesson = c4Seq.find((l) => l.topicType === "STORY_WRITING") ?? c4Seq[8];
  if (c4StoryLesson) {
    await prisma.storySubmission.create({
      data: {
        studentProfileId: meeraStudent.profileId,
        lessonId: c4StoryLesson.id,
        classLevel: 4,
        title: "The Clock That Spun Into Yesterday",
        content:
          "Tucked behind dusty trunks in the attic sat a gleaming brass clock. Its tiny silver hands were spinning backward, tick-tock, faster than a hummingbird's wings. When I gently turned the mysterious golden key, colorful sparks swirled around the room! Suddenly, the rainy afternoon outside vanished, and I saw yesterday's bright rainbow glowing right above our garden again.",
        wordCount: 58,
        aiScore: 86,
        aiFeedback: "Vivid imagery and wonderful action verbs like 'swirled' and 'gleaming'! Try expanding paragraph 2 toward 90 words.",
        powerWordsJson: JSON.stringify(["shimmered", "echoed", "astonishing"]),
      },
    });
  }

  // Teacher homework assignments pointing to next sequential tasks
  await prisma.assignment.createMany({
    data: [
      {
        teacherId: teacherUser.id,
        lessonId: c1Seq[1].id,
        classLevel: 1,
        section: "A",
        dueDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
        note: "Repeat the Week 1 morning words & sentences clearly with WordZen!",
      },
      {
        teacherId: teacherUser.id,
        lessonId: c4Seq[0].id,
        classLevel: 4,
        section: "A",
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        note: "Practice homophones and silent letters before Friday's quiz.",
      },
    ],
  });

  // Seed sample Teacher Announcements & Parent Messages
  await prisma.announcement.createMany({
    data: [
      {
        teacherId: teacherUser.id,
        title: "Welcome to Week 1 Speaking & Spelling Quest!",
        message: "Remember to try the new Listen & Repeat activity with 3D WordZen inside Level 1!",
        priority: "CELEBRATION",
        targetScope: "ALL",
      },
      {
        teacherId: teacherUser.id,
        title: "Special Shoutout to Aarav!",
        message: "Great 5-day streak, Aarav! Practice 'frog' once in Tricky Words before Friday.",
        priority: "INFO",
        targetScope: "STUDENT",
        targetClassLevel: 1,
        targetStudentProfileId: createdStudents[0].profileId,
      },
    ],
  });

  await prisma.parentMessage.create({
    data: {
      teacherId: teacherUser.id,
      parentId: parentUser.id,
      studentProfileId: createdStudents[0].profileId,
      subject: "Aarav's Week 1 Phonics Progress",
      message: "Hello Rajesh! Aarav scored 80% on Week 1 Spellings and has a 5-day streak. Encouraging him to repeat the 4 morning words with WordZen will boost his confidence even further.",
    },
  });

  // 6. Platform Settings (Admin AI Safety & Config)
  await prisma.platformSetting.createMany({
    data: [
      {
        key: "ai_safety",
        valueJson: JSON.stringify({
          childSafeFilterEnabled: true,
          maxConversationTurns: 8,
          encouragingToneOnly: true,
          allowAudioRecordingPlayback: true,
          blockedTopics: ["violence", "personal contact info", "external links"],
        }),
      },
      {
        key: "curriculum_defaults",
        valueJson: JSON.stringify({
          defaultDailyGoalMinutes: 15,
          passingScorePercent: 70,
          academicMonthsPerYear: 12,
        }),
      },
    ],
  });

  console.log(`Seeded ${allLessons.length} lessons across Classes 1–5 (52 weeks × 9 topics) and 4 role portals.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
