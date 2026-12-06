import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/auth";
import { promoteStudents, PromotionScope } from "@/lib/promotion";

function revalidateAllPortals() {
  revalidatePath("/admin");
  revalidatePath("/admin/trash");
  revalidatePath("/teacher");
  revalidatePath("/student");
  revalidatePath("/");
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const rawScope = String(body.scope || "ALL").toUpperCase();
    const scope: PromotionScope =
      rawScope === "CLASS" || rawScope === "STUDENT" ? rawScope : "ALL";
    const fromClassLevel =
      body.fromClassLevel !== undefined ? Number(body.fromClassLevel) : undefined;
    const studentProfileId = body.studentProfileId ? String(body.studentProfileId) : undefined;
    const newAcademicYearName = body.newAcademicYearName
      ? String(body.newAcademicYearName).trim()
      : undefined;

    const result = await promoteStudents({
      scope,
      fromClassLevel,
      studentProfileId,
      newAcademicYearName,
    });

    revalidateAllPortals();

    return NextResponse.json({
      ok: true,
      ...result,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to complete student promotion.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
