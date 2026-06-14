/**
 * Static guard audit: every file under app/api/admin must call requireAdminApi.
 * Run: npx tsx scripts/verify-admin-guards.ts
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const ADMIN_API_ROOT = join(process.cwd(), "app", "api", "admin");

function collectRouteFiles(dir: string): string[] {
  const entries = readdirSync(dir);
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      files.push(...collectRouteFiles(fullPath));
      continue;
    }
    if (entry === "route.ts") {
      files.push(fullPath);
    }
  }

  return files;
}

function relative(path: string) {
  return path.replace(`${process.cwd()}\\`, "").replace(`${process.cwd()}/`, "");
}

const routeFiles = collectRouteFiles(ADMIN_API_ROOT);
const failures: string[] = [];

for (const file of routeFiles) {
  const source = readFileSync(file, "utf8");
  const hasGuard =
    source.includes("requireAdminApi(") &&
    (/if\s*\(\s*response\s*\)\s*return\s*response/.test(source) ||
      /if\s*\(\s*!session\s*\)\s*return\s*response/.test(source));

  if (!hasGuard) {
    failures.push(relative(file));
  }
}

if (failures.length > 0) {
  console.error("Admin API routes missing requireAdminApi guard:\n");
  for (const file of failures) {
    console.error(`  - ${file}`);
  }
  process.exit(1);
}

console.log(`OK: ${routeFiles.length} admin API route(s) are guarded.`);
