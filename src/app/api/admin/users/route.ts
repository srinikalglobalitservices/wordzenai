import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSessionUser, hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function revalidateUserPaths() {
  revalidatePath("/admin");
  revalidatePath("/admin/trash");
  revalidatePath("/teacher");
  revalidatePath("/student");
  revalidatePath("/");
}

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const trashed = searchParams.get("trashed") === "true";

  const users = await prisma.user.findMany({
    where: trashed
      ? { deletedAt: { not: null } }
      : {
          deletedAt: null,
          OR: [{ studentProfile: null }, { studentProfile: { graduatedAt: null } }],
        },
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
      deletedAt: u.deletedAt ? u.deletedAt.toISOString() : null,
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
    if (!["STUDENT", "TEACHER", "ADMIN"].includes(role)) {
      return NextResponse.json(
        { error: "Invalid role. Use STUDENT, TEACHER, or ADMIN." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        {
          error: existing.deletedAt
            ? "An account with this email is currently in Trash. Restore or permanently delete it first."
            : "A user with this email already exists.",
        },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const created = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
        avatarEmoji:
          name
            .split(/\s+/)
            .filter(Boolean)
            .map((p) => p[0])
            .join("")
            .slice(0, 2)
            .toUpperCase() || "U",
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

    revalidateUserPaths();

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
    const action = body.action ? String(body.action).toUpperCase() : "";

    if (!id) {
      return NextResponse.json({ error: "User id is required." }, { status: 400 });
    }

    const target = await prisma.user.findUnique({
      where: { id },
      include: { studentProfile: { select: { id: true, graduatedAt: true } } },
    });
    if (!target) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    if (action === "RESTORE") {
      const restored = await prisma.$transaction(async (tx) => {
        const activeYear = await tx.academicYear.findFirst({ where: { isActive: true } });
        if (target.studentProfile && activeYear) {
          await tx.studentProfile.update({
            where: { id: target.studentProfile.id },
            data: { academicYearId: activeYear.id },
          });
        }
        return tx.user.update({
          where: { id },
          data: {
            deletedAt: null,
            isActive: target.studentProfile?.graduatedAt ? false : true,
          },
        });
      });
      revalidateUserPaths();
      return NextResponse.json({ user: restored });
    }

    if (target.deletedAt) {
      return NextResponse.json(
        { error: "Restore this account from Trash before changing active status." },
        { status: 400 }
      );
    }

    if (target.studentProfile?.graduatedAt) {
      return NextResponse.json(
        { error: "Graduated Class 5 alumni accounts are read-only archive records." },
        { status: 400 }
      );
    }

    const isActive = Boolean(body.isActive);
    if (target.id === user.id && !isActive) {
      return NextResponse.json(
        { error: "You cannot disable your own active Admin account." },
        { status: 400 }
      );
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { isActive },
    });

    revalidateUserPaths();

    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json({ error: "Unable to update user." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = String(searchParams.get("id") || "");
    const permanent = searchParams.get("permanent") === "true";

    if (!id) {
      return NextResponse.json({ error: "User id is required." }, { status: 400 });
    }

    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    if (target.id === user.id) {
      return NextResponse.json(
        { error: "You cannot delete your own signed-in Admin account." },
        { status: 400 }
      );
    }

    if (!permanent) {
      const trashed = await prisma.user.update({
        where: { id },
        data: { deletedAt: new Date(), isActive: false },
      });
      revalidateUserPaths();
      return NextResponse.json({ ok: true, mode: "TRASHED", user: trashed });
    }

    if (!target.deletedAt) {
      return NextResponse.json(
        { error: "Move the account to Trash before deleting permanently." },
        { status: 400 }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.lesson.updateMany({
        where: { createdById: id },
        data: { createdById: null },
      });
      await tx.user.delete({ where: { id } });
    });

    revalidateUserPaths();
    return NextResponse.json({ ok: true, mode: "PERMANENT" });
  } catch (err) {
    console.error("Delete user error:", err);
    return NextResponse.json({ error: "Unable to delete user account." }, { status: 500 });
  }
}
