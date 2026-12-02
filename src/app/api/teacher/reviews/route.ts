import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || !["TEACHER", "ADMIN"].includes(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const kind = String(body.kind || "ATTEMPT"); // ATTEMPT | STORY
    const id = String(body.id || "");
    const teacherNote = String(body.teacherNote || "").trim();
    const teacherScore = body.teacherScore ? Number(body.teacherScore) : undefined;

    if (!id || !teacherNote) {
      return NextResponse.json({ error: "id and teacherNote are required." }, { status: 400 });
    }

    if (kind === "STORY") {
      const updated = await prisma.storySubmission.update({
        where: { id },
        data: {
          teacherNote,
          teacherScore: teacherScore !== undefined ? Math.min(100, Math.max(0, teacherScore)) : undefined,
        },
      });
      return NextResponse.json({ updated });
    }

    const updated = await prisma.lessonAttempt.update({
      where: { id },
      data: {
        teacherNote,
        teacherReviewed: true,
      },
    });

    return NextResponse.json({ updated });
  } catch {
    return NextResponse.json({ error: "Unable to save review." }, { status: 500 });
  }
}
