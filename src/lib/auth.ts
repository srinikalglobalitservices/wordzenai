import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";
import { UserRole, getPortalHome } from "./constants";

const COOKIE_NAME = "wordzen_session";

function getSecretKey() {
  const secret = process.env.AUTH_SECRET || "wordzenai-dev-secret-change-in-production-2026";
  return new TextEncoder().encode(secret);
}

export interface SessionPayload {
  userId: string;
  role: UserRole;
  name: string;
  email: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.userId || !payload.role) return null;
    return {
      userId: String(payload.userId),
      role: String(payload.role) as UserRole,
      name: String(payload.name ?? ""),
      email: String(payload.email ?? ""),
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(payload: SessionPayload) {
  const token = await createSessionToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await verifySessionToken(token);
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      avatarEmoji: true,
      isActive: true,
      studentProfile: {
        include: { academicYear: { select: { name: true } } },
      },
      teacherClasses: true,
      parentLinks: {
        select: {
          student: {
            select: {
              id: true,
              classLevel: true,
              user: { select: { name: true, avatarEmoji: true } },
              academicYear: { select: { name: true } },
            },
          },
        },
      },
    },
  });

  if (!user || !user.isActive) return null;
  return user;
}

export async function requireRole(allowedRoles: UserRole[]) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  const role = user.role as UserRole;
  if (!allowedRoles.includes(role)) {
    redirect(getPortalHome(role));
  }
  return user;
}
