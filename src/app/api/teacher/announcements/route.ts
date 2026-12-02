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
    const title = String(body.title || "").trim();
    const message = String(body.message || "").trim();
    const priority = String(body.priority || "INFO"); // INFO | REMINDER | CELEBRATION
    const targetScope = String(body.targetScope || "ALL"); // ALL | CLASS | STUDENT
    const rawClass = Number(body.targetClassLevel);
    const targetClassLevel =
      targetScope === "CLASS" && !Number.isNaN(rawClass)
        ? Math.min(5, Math.max(1, rawClass))
        : null;
    const rawSection = body.targetSection ? String(body.targetSection).toUpperCase() : null;
    const targetSection =
      targetScope === "CLASS" && (rawSection === "A" || rawSection === "B")
        ? rawSection
        : null;
    const targetStudentProfileId = body.targetStudentProfileId
      ? String(body.targetStudentProfileId)
      : null;

    if (!title || !message) {
      return NextResponse.json({ error: "Title and message are required." }, { status: 400 });
    }

    if (targetScope === "CLASS" && !targetClassLevel) {
      return NextResponse.json(
        { error: "Please select a valid class (1–5)." },
        { status: 400 }
      );
    }

    if (targetScope === "STUDENT" && !targetStudentProfileId) {
      return NextResponse.json(
        { error: "Please select a student for targeted announcements." },
        { status: 400 }
      );
    }

    const announcement = await prisma.announcement.create({
      data: {
        teacherId: user.id,
        title,
        message,
        priority,
        targetScope,
        targetClassLevel,
        targetSection,
        targetStudentProfileId: targetScope === "STUDENT" ? targetStudentProfileId : null,
      },
      include: {
        targetStudent: { include: { user: true } },
      },
    });

    return NextResponse.json({ announcement }, { status: 201 });
  } catch (err) {
    console.error("Announcement create error:", err);
    return NextResponse.json({ error: "Unable to post announcement." }, { status: 500 });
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
  await prisma.announcement.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
