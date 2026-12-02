import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateConversationReply } from "@/lib/ai/tutor";
import { ConversationContent } from "@/lib/lesson-types";

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const lessonId = String(body.lessonId || "");
    const studentUtterance = String(body.studentUtterance || "").trim();
    const history = Array.isArray(body.history) ? body.history : [];

    if (!lessonId || !studentUtterance) {
      return NextResponse.json(
        { error: "lessonId and studentUtterance are required." },
        { status: 400 }
      );
    }

    const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
    if (!lesson || lesson.topicType !== "CONVERSATION") {
      return NextResponse.json({ error: "Conversation lesson not found." }, { status: 404 });
    }

    const scenario = JSON.parse(lesson.contentJson) as ConversationContent;
    const reply = await generateConversationReply(
      scenario,
      history,
      studentUtterance,
      lesson.classLevel
    );

    return NextResponse.json(reply);
  } catch (err) {
    console.error("Conversation AI error:", err);
    return NextResponse.json({ error: "Unable to generate buddy reply." }, { status: 500 });
  }
}
