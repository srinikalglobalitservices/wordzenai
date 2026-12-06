import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  buildStudentCredentialsPdf,
  StudentCredentialRow,
} from "@/lib/credentialsPdf";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const rawAccounts = Array.isArray(body.accounts) ? body.accounts : [];
    const academicYearName =
      typeof body.academicYearName === "string" && body.academicYearName.trim()
        ? body.academicYearName.trim()
        : "2026–2027 Academic Year";
    const loginUrl =
      typeof body.loginUrl === "string" && body.loginUrl.trim()
        ? body.loginUrl.trim()
        : "http://localhost:3000/login";

    if (rawAccounts.length === 0 || rawAccounts.length > 300) {
      return NextResponse.json(
        { error: "Provide between 1 and 300 student credential rows." },
        { status: 400 }
      );
    }

    const rows: StudentCredentialRow[] = rawAccounts.map((r: Record<string, unknown>) => ({
      name: String(r.name || "").trim(),
      classLevel: Math.min(5, Math.max(1, Number(r.classLevel || 1))),
      section: String(r.section || "A").toUpperCase() === "B" ? "B" : "A",
      email: String(r.email || "").trim(),
      password: String(r.password || "").trim(),
      classCode: r.classCode ? String(r.classCode) : undefined,
      pinCode: r.pinCode ? String(r.pinCode) : undefined,
    }));

    const doc = buildStudentCredentialsPdf(rows, { academicYearName, loginUrl });
    const pdfBuffer = Buffer.from(doc.output("arraybuffer"));
    const stamp = new Date().toISOString().slice(0, 10);

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="wordzenai-student-credentials-${stamp}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("Credentials PDF error:", err);
    return NextResponse.json(
      { error: "Unable to generate credentials PDF." },
      { status: 500 }
    );
  }
}
