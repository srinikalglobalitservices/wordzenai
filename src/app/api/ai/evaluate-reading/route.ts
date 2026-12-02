import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { evaluateReading } from "@/lib/ai/tutor";

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const targetText = String(body.targetText || "");
    const spokenText = String(body.spokenText || "");
    const durationSeconds = Number(body.durationSeconds || 30);
    const classLevel = Number(body.classLevel || user.studentProfile?.classLevel || 1);

    if (!targetText) {
      return NextResponse.json({ error: "targetText is required." }, { status: 400 });
    }

    const evaluation = evaluateReading(targetText, spokenText, durationSeconds, classLevel);
    return NextResponse.json(evaluation);
  } catch (err) {
    console.error("Reading eval error:", err);
    return NextResponse.json({ error: "Unable to evaluate reading." }, { status: 500 });
  }
}
