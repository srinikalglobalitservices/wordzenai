import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { setSessionCookie, verifyPassword } from "@/lib/auth";
import { UserRole, getPortalHome } from "@/lib/constants";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { studentProfile: { select: { graduatedAt: true } } },
    });
    if (!user || user.deletedAt) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (user.studentProfile?.graduatedAt) {
      return NextResponse.json(
        {
          error:
            "This Class 5 student has completed graduation. Their academic archive is preserved with the school administrator.",
        },
        { status: 403 }
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const role = user.role as UserRole;
    await setSessionCookie({
      userId: user.id,
      role,
      name: user.name,
      email: user.email,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role,
        avatarEmoji: user.avatarEmoji,
      },
      redirectTo: getPortalHome(role),
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Unable to sign in." }, { status: 500 });
  }
}
