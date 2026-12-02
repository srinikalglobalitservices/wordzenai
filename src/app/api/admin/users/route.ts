import { NextResponse } from "next/server";
import { getSessionUser, hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const users = await prisma.user.findMany({
    include: { studentProfile: true, teacherClasses: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    users: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      avatarEmoji: u.avatarEmoji,
      isActive: u.isActive,
      classLevel: u.studentProfile?.classLevel ?? null,
      classCode: u.studentProfile?.classCode ?? null,
      pinCode: u.studentProfile?.pinCode ?? null,
    })),
  });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const role = String(body.role || "STUDENT");
    const password = String(body.password || "demo123");
    const classLevel = Math.min(5, Math.max(1, Number(body.classLevel || 1)));
    const rawSection = String(body.section || "A").toUpperCase();
    const section = rawSection === "B" ? "B" : "A";
    const pinCode = String(body.pinCode || "1234").slice(0, 4);

    if (!name || !email) {
      return NextResponse.json({ error: "Name and email are required." }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "A user with this email already exists." }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const created = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
        avatarEmoji: role === "STUDENT" ? "🌟" : role === "TEACHER" ? "👩‍🏫" : role === "PARENT" ? "👪" : "🛡️",
      },
    });

    if (role === "STUDENT") {
      const activeYear = await prisma.academicYear.findFirst({ where: { isActive: true } });
      if (activeYear) {
        await prisma.studentProfile.create({
          data: {
            userId: created.id,
            classLevel,
            section,
            classCode: `C${classLevel}-${section}`,
            pinCode,
            academicYearId: activeYear.id,
          },
        });
      }
    }

    if (role === "TEACHER") {
      await prisma.teacherClassAssignment.create({
        data: {
          teacherId: created.id,
          classLevel,
          section,
        },
      });
    }

    return NextResponse.json({ user: created }, { status: 201 });
  } catch (err) {
    console.error("Create user error:", err);
    return NextResponse.json({ error: "Unable to create user." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const id = String(body.id || "");
    const isActive = Boolean(body.isActive);

    const updated = await prisma.user.update({
      where: { id },
      data: { isActive },
    });

    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json({ error: "Unable to update user." }, { status: 500 });
  }
}
