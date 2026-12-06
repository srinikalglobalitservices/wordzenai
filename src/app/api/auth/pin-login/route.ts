import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { setSessionCookie } from "@/lib/auth";
import { UserRole } from "@/lib/constants";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const classCode = String(body.classCode || "").trim().toUpperCase();
    const pinCode = String(body.pinCode || "").trim();

    if (!classCode || !pinCode) {
      return NextResponse.json(
        { error: "Class code and 4-digit PIN are required." },
        { status: 400 }
      );
    }

    const profile = await prisma.studentProfile.findFirst({
      where: {
        classCode,
        pinCode,
        graduatedAt: null,
        user: {
          isActive: true,
          deletedAt: null,
        },
      },
      include: { user: true },
    });

    if (!profile || !profile.user.isActive || profile.user.deletedAt) {
      return NextResponse.json(
        { error: "No student matched that Class Code and PIN." },
        { status: 401 }
      );
    }

    await setSessionCookie({
      userId: profile.user.id,
      role: profile.user.role as UserRole,
      name: profile.user.name,
      email: profile.user.email,
    });

    return NextResponse.json({
      user: {
        id: profile.user.id,
        name: profile.user.name,
        role: profile.user.role,
        classLevel: profile.classLevel,
      },
      redirectTo: "/student",
    });
  } catch (err) {
    console.error("PIN login error:", err);
    return NextResponse.json({ error: "PIN sign-in failed." }, { status: 500 });
  }
}
