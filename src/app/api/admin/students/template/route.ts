import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const sampleRows = [
    { "Student Name": "Ananya Sharma", Class: 1, Section: "A" },
    { "Student Name": "Rohan Patel", Class: 2, Section: "B" },
    { "Student Name": "Meera Nair", Class: 3, Section: "A" },
    { "Student Name": "Kabir Verma", Class: 4, Section: "B" },
    { "Student Name": "Ira Joshi", Class: 5, Section: "A" },
  ];

  const sheet = XLSX.utils.json_to_sheet(sampleRows);
  sheet["!cols"] = [{ wch: 24 }, { wch: 10 }, { wch: 10 }];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Students");

  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="wordzenai-students-template.xlsx"',
      "Cache-Control": "no-store",
    },
  });
}
