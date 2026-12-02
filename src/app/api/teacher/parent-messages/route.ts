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
    const targetScope = String(body.targetScope || "STUDENT"); // STUDENT | CLASS
    const studentProfileId = String(body.studentProfileId || "");
    const classLevel = Math.min(5, Math.max(1, Number(body.classLevel || 1)));
    const rawSection = body.section ? String(body.section).toUpperCase() : "ALL";
    const section = rawSection === "A" || rawSection === "B" ? rawSection : "ALL";
    const subject = String(body.subject || "").trim();
    const message = String(body.message || "").trim();

    if (!subject || !message) {
      return NextResponse.json(
        { error: "Subject and message are required." },
        { status: 400 }
      );
    }

    if (targetScope === "CLASS") {
      const students = await prisma.studentProfile.findMany({
        where: {
          classLevel,
          ...(section !== "ALL" ? { section } : {}),
        },
        include: { parentLinks: true },
      });
      const pairs: Array<{ parentId: string; studentProfileId: string }> = [];
      for (const st of students) {
        for (const link of st.parentLinks) {
          pairs.push({ parentId: link.parentId, studentProfileId: st.id });
        }
      }
      if (pairs.length === 0) {
        return NextResponse.json(
          { error: `No linked parents found in Class ${classLevel}.` },
          { status: 404 }
        );
      }
      const created = await Promise.all(
        pairs.map((p) =>
          prisma.parentMessage.create({
            data: {
              teacherId: user.id,
              parentId: p.parentId,
              studentProfileId: p.studentProfileId,
              subject,
              message,
            },
          })
        )
      );
      return NextResponse.json({ messages: created, count: created.length }, { status: 201 });
    }

    if (!studentProfileId) {
      return NextResponse.json({ error: "Please select a student." }, { status: 400 });
    }

    const links = await prisma.parentChildLink.findMany({
      where: { studentProfileId },
      include: { parent: true },
    });

    if (links.length === 0) {
      return NextResponse.json(
        { error: "This student does not have a linked parent account yet." },
        { status: 404 }
      );
    }

    const created = await Promise.all(
      links.map((link) =>
        prisma.parentMessage.create({
          data: {
            teacherId: user.id,
            parentId: link.parentId,
            studentProfileId,
            subject,
            message,
          },
          include: {
            parent: true,
            student: { include: { user: true } },
          },
        })
      )
    );

    return NextResponse.json({ messages: created, count: created.length }, { status: 201 });
  } catch (err) {
    console.error("Parent message error:", err);
    return NextResponse.json({ error: "Unable to send parent message." }, { status: 500 });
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
  await prisma.parentMessage.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
