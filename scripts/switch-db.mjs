import fs from "node:fs";
import path from "node:path";

const target = process.argv[2];
if (target !== "postgresql" && target !== "sqlite") {
  console.error("Usage: node scripts/switch-db.mjs <postgresql|sqlite>");
  process.exit(1);
}

const schemaPath = path.join(process.cwd(), "prisma", "schema.prisma");
const current = fs.readFileSync(schemaPath, "utf8");
const updated = current.replace(
  /provider\s*=\s*"(?:sqlite|postgresql)"/,
  `provider = "${target}"`
);

if (updated === current && !current.includes(`provider = "${target}"`)) {
  console.error("Could not find datasource provider in prisma/schema.prisma");
  process.exit(1);
}

fs.writeFileSync(schemaPath, updated, "utf8");
console.log(`Switched prisma/schema.prisma datasource provider to "${target}".`);
console.log(
  target === "postgresql"
    ? "Next: set a PostgreSQL DATABASE_URL in .env, then run: npx prisma generate && npm run db:push && npm run db:seed"
    : "Next: set DATABASE_URL=\"file:./dev.db\" in .env, then run: npx prisma generate && npm run db:push && npm run db:seed"
);
