import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export interface StudentCredentialRow {
  name: string;
  classLevel: number;
  section: string;
  email: string;
  password: string;
  classCode?: string;
  pinCode?: string;
}

/** Builds a printable PDF document containing newly created student login credentials. */
export function buildStudentCredentialsPdf(
  rows: StudentCredentialRow[],
  options?: { academicYearName?: string; loginUrl?: string }
): jsPDF {
  const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 36;
  const generatedLabel = new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  // Top deep-crimson header band
  doc.setFillColor(127, 29, 29); // #7f1d1d
  doc.rect(0, 0, pageWidth, 74, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("WordZen.ai — Student Account Credentials", marginX, 34);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(
    `Academic Track: ${options?.academicYearName || "2026–2027 Academic Year"}   |   Total Accounts: ${rows.length}   |   Generated: ${generatedLabel}`,
    marginX,
    54
  );

  // Sub-banner with login URL & confidentiality reminder
  doc.setFillColor(250, 250, 250);
  doc.setDrawColor(228, 228, 231);
  doc.roundedRect(marginX, 90, pageWidth - marginX * 2, 34, 4, 4, "FD");
  doc.setTextColor(24, 24, 27);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text("Student Login Portal:", marginX + 10, 110);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(127, 29, 29);
  doc.text(options?.loginUrl || "http://localhost:3000/login", marginX + 115, 110);

  autoTable(doc, {
    startY: 138,
    margin: { left: marginX, right: marginX, bottom: 44 },
    head: [["#", "Student Name", "Class", "Section", "Email", "Password", "Class PIN"]],
    body: rows.map((row, idx) => [
      String(idx + 1),
      row.name,
      `Class ${row.classLevel}`,
      row.section,
      row.email,
      row.password,
      row.classCode && row.pinCode ? `${row.classCode} / ${row.pinCode}` : row.pinCode || "—",
    ]),
    styles: {
      font: "helvetica",
      fontSize: 9,
      cellPadding: 6,
      textColor: [24, 24, 27],
      lineColor: [228, 228, 231],
      lineWidth: 0.5,
      overflow: "linebreak",
    },
    headStyles: {
      fillColor: [9, 9, 11],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 9,
    },
    alternateRowStyles: {
      fillColor: [250, 250, 250],
    },
    columnStyles: {
      0: { cellWidth: 24, halign: "center" },
      1: { cellWidth: 112, fontStyle: "bold" },
      2: { cellWidth: 52, halign: "center" },
      3: { cellWidth: 46, halign: "center" },
      4: { cellWidth: 136 },
      5: { cellWidth: 78, font: "courier", fontStyle: "bold", textColor: [127, 29, 29] },
      6: { cellWidth: 75, font: "courier", halign: "center" },
    },
    didDrawPage: (data) => {
      const pageCount = doc.getNumberOfPages();
      const pageHeight = doc.internal.pageSize.getHeight();
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(113, 113, 122);
      doc.text(
        "WordZen.ai Admin Console · Confidential student login credentials",
        marginX,
        pageHeight - 20
      );
      doc.text(
        `Page ${data.pageNumber} of ${pageCount}`,
        pageWidth - marginX,
        pageHeight - 20,
        { align: "right" }
      );
    },
  });

  return doc;
}
