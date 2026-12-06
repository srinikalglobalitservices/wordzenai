import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const classLevel = searchParams.get("classLevel");
  const topicType = searchParams.get("topicType");

  const lessons = await prisma.lesson.findMany({
    where: {
      isPublished: user.role === "ADMIN" || user.role === "TEACHER" ? undefined : true,
      classLevel:
        user.role === "STUDENT"
          ? user.studentProfile?.classLevel ?? -1
          : classLevel
            ? Number(classLevel)
            : undefined,
      topicType: topicType || undefined,
    },
    include: { unit: true },
    orderBy: [{ classLevel: "asc" }, { unit: { weekNumber: "asc" } }, { orderIndex: "asc" }],
  });

  return NextResponse.json({ lessons });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || !["TEACHER", "ADMIN"].includes(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const classLevel = Math.min(5, Math.max(1, Number(body.classLevel || 1)));
    const weekNumber = Math.min(52, Math.max(1, Number(body.weekNumber || 1)));
    const topicType = String(body.topicType || "SPELLING");
    const title = String(body.title || "").trim();
    const subtitle = String(body.subtitle || `Custom Class ${classLevel} practice`).trim();
    const content = body.content;

    if (!title || !content) {
      return NextResponse.json({ error: "Title and lesson content are required." }, { status: 400 });
    }

    const activeYear = await prisma.academicYear.findFirst({ where: { isActive: true } });
    if (!activeYear) {
      return NextResponse.json({ error: "No active academic year found." }, { status: 400 });
    }

    const unit = await prisma.curriculumUnit.findUnique({
      where: {
        academicYearId_classLevel_weekNumber: {
          academicYearId: activeYear.id,
          classLevel,
          weekNumber,
        },
      },
    });

    if (!unit) {
      return NextResponse.json({ error: "Curriculum unit not found for selected week." }, { status: 404 });
    }

    const lesson = await prisma.lesson.create({
      data: {
        unitId: unit.id,
        classLevel,
        topicType,
        title,
        subtitle,
        difficultyTier: classLevel,
        estimatedMinutes: Number(body.estimatedMinutes || 8),
        xpReward: Number(body.xpReward || 30 + classLevel * 5),
        orderIndex: 99,
        isCustom: user.role === "TEACHER",
        isPublished: true,
        createdById: user.id,
        contentJson: typeof content === "string" ? content : JSON.stringify(content),
      },
    });

    return NextResponse.json({ lesson }, { status: 201 });
  } catch (err) {
    console.error("Create lesson error:", err);
    return NextResponse.json({ error: "Failed to create lesson." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user || !["TEACHER", "ADMIN"].includes(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const id = String(body.id || "");
    if (!id) return NextResponse.json({ error: "Lesson id required" }, { status: 400 });

    const lesson = await prisma.lesson.update({
      where: { id },
      data: {
        isPublished: typeof body.isPublished === "boolean" ? body.isPublished : undefined,
        title: body.title ? String(body.title) : undefined,
      },
    });

    return NextResponse.json({ lesson });
  } catch {
    return NextResponse.json({ error: "Unable to update lesson." }, { status: 500 });
  }
}
