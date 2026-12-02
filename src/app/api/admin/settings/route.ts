import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const key = String(body.key || "ai_safety");
    const value = body.value ?? {};

    const updated = await prisma.platformSetting.upsert({
      where: { key },
      update: { valueJson: JSON.stringify(value) },
      create: { key, valueJson: JSON.stringify(value) },
    });

    return NextResponse.json({ setting: updated });
  } catch {
    return NextResponse.json({ error: "Unable to save settings." }, { status: 500 });
  }
}
