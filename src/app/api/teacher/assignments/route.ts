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
    const lessonId = String(body.lessonId || "");
    const classLevel = Math.min(5, Math.max(1, Number(body.classLevel || 1)));
    const rawSec = String(body.section || "A").toUpperCase();
    const section = rawSec === "B" || rawSec === "ALL" ? rawSec : "A";
    const dueDays = Math.max(1, Number(body.dueDays || 5));
    const note = body.note ? String(body.note).trim() : null;

    if (!lessonId) {
      return NextResponse.json({ error: "lessonId is required." }, { status: 400 });
    }

    const assignment = await prisma.assignment.create({
      data: {
        teacherId: user.id,
        lessonId,
        classLevel,
        section,
        dueDate: new Date(Date.now() + dueDays * 24 * 60 * 60 * 1000),
        note,
      },
      include: { lesson: true },
    });

    return NextResponse.json({ assignment }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create assignment." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user || !["TEACHER", "ADMIN"].includes(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await prisma.assignment.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
