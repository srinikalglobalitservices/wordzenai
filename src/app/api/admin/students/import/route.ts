import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import * as XLSX from "xlsx";
import { getSessionUser, hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildPinRegistry, generateUniquePin } from "@/lib/student-pins";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_ROWS_PER_BATCH = 300;
const ALLOWED_EXT = /\.(xlsx|xls|csv)$/i;
const PW_UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const PW_LOWER = "abcdefghjkmnpqrstuvwxyz";
const PW_DIGIT = "23456789";
const PW_ALL = `${PW_UPPER}${PW_LOWER}${PW_DIGIT}`;

interface ParsedRow {
  rowNumber: number;
  name: string;
  classLevel: number;
  section: "A" | "B";
  email?: string;
  password?: string;
}

function normalizeHeader(raw: string): string {
  return raw.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

function findColumnKey(keys: string[], aliases: string[]): string | undefined {
  return keys.find((k) => aliases.includes(normalizeHeader(k)));
}

function parseClassAndSection(
  rawClass: unknown,
  rawSection: unknown
): { classLevel: number | null; section: "A" | "B" | null } {
  const classText = String(rawClass ?? "").trim();
  const classMatch = classText.match(/([1-5])/);
  const parsedClass = classMatch ? Number(classMatch[1]) : null;
  const classLevel = parsedClass && parsedClass >= 1 && parsedClass <= 5 ? parsedClass : null;

  let sectionText = String(rawSection ?? "").trim().toUpperCase();
  if (!sectionText && classText) {
    // Support combined formats like "1-B" or "C2A" when Section column was left empty
    const combinedMatch = classText.toUpperCase().match(/[1-5][-\s]?([AB])\b/);
    if (combinedMatch) {
      sectionText = combinedMatch[1];
    }
  }

  let section: "A" | "B" | null = null;
  if (sectionText) {
    const secClean = sectionText.replace(/SECTION|SEC|[-\s]/g, "");
    if (secClean === "A" || secClean === "B") {
      section = secClean;
    }
  }

  return { classLevel, section };
}

function generateReadablePassword(length = 8): string {
  const chars = [
    PW_UPPER[crypto.randomInt(PW_UPPER.length)],
    PW_LOWER[crypto.randomInt(PW_LOWER.length)],
    PW_DIGIT[crypto.randomInt(PW_DIGIT.length)],
  ];
  while (chars.length < length) {
    chars.push(PW_ALL[crypto.randomInt(PW_ALL.length)]);
  }
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

function buildUniqueEmail(name: string, usedEmails: Set<string>): string {
  const parts = name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const baseSlug = parts.length > 0 ? parts.join(".") : "student";
  let candidate = `${baseSlug}@wordzen.ai`;
  let counter = 2;
  while (usedEmails.has(candidate)) {
    candidate = `${baseSlug}${counter}@wordzen.ai`;
    counter++;
  }
  usedEmails.add(candidate);
  return candidate;
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please attach an Excel (.xlsx/.xls) or CSV file." }, { status: 400 });
    }
    if (!ALLOWED_EXT.test(file.name)) {
      return NextResponse.json(
        { error: "Unsupported file format. Please upload .xlsx, .xls, or .csv." },
        { status: 400 }
      );
    }
    if (file.size === 0 || file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "File must be between 1 byte and 5 MB." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(Buffer.from(arrayBuffer), {
      type: "buffer",
      cellFormula: false,
      cellHTML: false,
      cellDates: false,
    });

    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      return NextResponse.json({ error: "The uploaded workbook has no sheets." }, { status: 400 });
    }

    const sheet = workbook.Sheets[firstSheetName];
    const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });

    if (rawRows.length === 0) {
      return NextResponse.json({ error: "The uploaded sheet is empty." }, { status: 400 });
    }
    if (rawRows.length > MAX_ROWS_PER_BATCH) {
      return NextResponse.json(
        { error: `Maximum ${MAX_ROWS_PER_BATCH} students can be imported at once.` },
        { status: 400 }
      );
    }

    const headerKeys = Object.keys(rawRows[0] ?? {});
    const nameKey = findColumnKey(headerKeys, ["studentname", "name", "fullname", "student"]);
    const classKey = findColumnKey(headerKeys, ["class", "classlevel", "grade", "std", "standard"]);
    const sectionKey = findColumnKey(headerKeys, ["section", "sec", "division", "div"]);
    const emailKey = findColumnKey(headerKeys, ["email", "emailaddress", "mail"]);
    const passwordKey = findColumnKey(headerKeys, ["password", "pwd", "pass"]);

    if (!nameKey || !classKey) {
      return NextResponse.json(
        {
          error:
            "Missing required columns. Expected columns: Student Name, Class, Section.",
        },
        { status: 400 }
      );
    }

    const activeYear = await prisma.academicYear.findFirst({ where: { isActive: true } });
    if (!activeYear) {
      return NextResponse.json(
        { error: "No active academic year found. Seed or configure an active year first." },
        { status: 400 }
      );
    }

    const [existingUsers, existingStudents] = await Promise.all([
      prisma.user.findMany({ select: { email: true } }),
      prisma.studentProfile.findMany({
        where: { graduatedAt: null, user: { deletedAt: null } },
        select: { classCode: true, pinCode: true },
      }),
    ]);

    const usedEmails = new Set(existingUsers.map((u) => u.email.toLowerCase()));
    const usedPinsByClass = buildPinRegistry(existingStudents);

    const parsedRows: ParsedRow[] = [];
    const errors: string[] = [];

    for (let i = 0; i < rawRows.length; i++) {
      const rowNum = i + 2; // 1-based sheet row including header
      const raw = rawRows[i];
      const name = String(raw[nameKey] ?? "").trim();
      const rawClassVal = raw[classKey];
      const rawSectionVal = sectionKey ? raw[sectionKey] : "";
      const explicitEmail = emailKey ? String(raw[emailKey] ?? "").trim().toLowerCase() : "";
      const explicitPwd = passwordKey ? String(raw[passwordKey] ?? "").trim() : "";

      // Skip completely blank trailing rows
      if (!name && !String(rawClassVal ?? "").trim() && !String(rawSectionVal ?? "").trim()) {
        continue;
      }

      if (!name) {
        errors.push(`Row ${rowNum}: Student Name is required.`);
        continue;
      }

      const { classLevel, section } = parseClassAndSection(rawClassVal, rawSectionVal);
      if (!classLevel) {
        errors.push(`Row ${rowNum} (${name}): Class must be between 1 and 5.`);
        continue;
      }
      if (!section) {
        errors.push(`Row ${rowNum} (${name}): Section must be A or B.`);
        continue;
      }

      if (explicitEmail) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(explicitEmail)) {
          errors.push(`Row ${rowNum} (${name}): Invalid email "${explicitEmail}".`);
          continue;
        }
        if (usedEmails.has(explicitEmail)) {
          errors.push(`Row ${rowNum} (${name}): Email "${explicitEmail}" already exists.`);
          continue;
        }
        usedEmails.add(explicitEmail);
      }

      parsedRows.push({
        rowNumber: rowNum,
        name,
        classLevel,
        section,
        email: explicitEmail || undefined,
        password: explicitPwd || undefined,
      });
    }

    if (errors.length > 0) {
      return NextResponse.json(
        {
          error: errors.slice(0, 5).join(" "),
          errors,
        },
        { status: 400 }
      );
    }

    if (parsedRows.length === 0) {
      return NextResponse.json(
        { error: "No valid student rows found in the uploaded file." },
        { status: 400 }
      );
    }

    // Prepare credentials and bcrypt hashes before entering transaction
    const prepared = await Promise.all(
      parsedRows.map(async (row) => {
        const email = row.email ?? buildUniqueEmail(row.name, usedEmails);
        const password = row.password ?? generateReadablePassword(8);
        const classCode = `C${row.classLevel}-${row.section}`;
        const pinCode = generateUniquePin(classCode, usedPinsByClass);
        const passwordHash = await hashPassword(password);
        return {
          name: row.name,
          classLevel: row.classLevel,
          section: row.section,
          classCode,
          pinCode,
          email,
          password,
          passwordHash,
        };
      })
    );

    await prisma.$transaction(
      async (tx) => {
        for (const item of prepared) {
          await tx.user.create({
            data: {
              name: item.name,
              email: item.email,
              passwordHash: item.passwordHash,
              role: "STUDENT",
              avatarEmoji:
                item.name
                  .split(/\s+/)
                  .filter(Boolean)
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase() || "ST",
              studentProfile: {
                create: {
                  classLevel: item.classLevel,
                  section: item.section,
                  classCode: item.classCode,
                  pinCode: item.pinCode,
                  academicYearId: activeYear.id,
                },
              },
            },
          });
        }
      },
      { timeout: 20000 }
    );

    revalidatePath("/admin");
    revalidatePath("/teacher");

    return NextResponse.json(
      {
        createdCount: prepared.length,
        accounts: prepared.map((item) => ({
          name: item.name,
          classLevel: item.classLevel,
          section: item.section,
          classCode: item.classCode,
          email: item.email,
          password: item.password,
          pinCode: item.pinCode,
        })),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Bulk student import error:", err);
    return NextResponse.json(
      { error: "Unable to process Excel upload. Check file format and try again." },
      { status: 500 }
    );
  }
}
