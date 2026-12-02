import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "PARENT") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const studentProfileId = String(body.studentProfileId || "");
    const dailyGoalMinutes = Number(body.dailyGoalMinutes);
    const micEnabled = typeof body.micEnabled === "boolean" ? body.micEnabled : undefined;

    // Verify parent owns link to this child
    const link = await prisma.parentChildLink.findUnique({
      where: {
        parentId_studentProfileId: {
          parentId: user.id,
          studentProfileId,
        },
      },
    });

    if (!link) {
      return NextResponse.json({ error: "Child not linked to your account." }, { status: 403 });
    }

    const updated = await prisma.studentProfile.update({
      where: { id: studentProfileId },
      data: {
        dailyGoalMinutes:
          !Number.isNaN(dailyGoalMinutes) && dailyGoalMinutes >= 5 && dailyGoalMinutes <= 60
            ? dailyGoalMinutes
            : undefined,
        micEnabled,
      },
    });

    return NextResponse.json({ studentProfile: updated });
  } catch {
    return NextResponse.json({ error: "Unable to update goals." }, { status: 500 });
  }
}
