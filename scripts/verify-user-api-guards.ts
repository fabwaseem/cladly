/**
 * Static audit: user-scoped API routes must require a session and profile ownership checks.
 * Run: npx tsx scripts/verify-user-api-guards.ts
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const API_ROOT = join(process.cwd(), "app", "api");

const PUBLIC_ROUTES = new Set([
  "auth/[...all]",
  "auth/account-restriction",
  "auth/check-signup-email",
  "auth/check-signup-username",
  "auth/reactivate-account",
  "webhooks/paddle",
  "track/view",
  "track/click",
  "subscribe",
  "contact",
  "og/[username]",
]);

const PROFILE_SCOPED_ROUTE_PREFIXES = [
  "profiles/[id]",
  "profile/",
  "blocks/",
  "analytics",
  "audience",
  "skins/customize",
];

const PROFILE_SCOPED_EXCEPTIONS = new Set(["profiles/username"]);

function collectRouteFiles(dir: string, prefix = ""): { path: string; rel: string }[] {
  const entries = readdirSync(dir);
  const files: { path: string; rel: string }[] = [];

  for (const entry of entries) {
    const fullPath = join(dir, entry);
    const rel = prefix ? `${prefix}/${entry}` : entry;
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      files.push(...collectRouteFiles(fullPath, rel));
      continue;
    }
    if (entry === "route.ts") {
      files.push({ path: fullPath, rel: prefix });
    }
  }

  return files;
}

function isPublicRoute(rel: string) {
  if (PUBLIC_ROUTES.has(rel)) return true;
  return rel.startsWith("auth/");
}

function isAdminRoute(rel: string) {
  return rel.startsWith("admin/");
}

function isProfileScoped(rel: string) {
  if (PROFILE_SCOPED_EXCEPTIONS.has(rel)) return false;
  return PROFILE_SCOPED_ROUTE_PREFIXES.some((prefix) => rel.startsWith(prefix));
}

const routes = collectRouteFiles(API_ROOT);
const failures: string[] = [];

for (const { path, rel } of routes) {
  if (isAdminRoute(rel) || isPublicRoute(rel)) continue;

  const source = readFileSync(path, "utf8");
  const hasSession = source.includes("requireApiSession(");

  if (!hasSession) {
    failures.push(`${rel}: missing requireApiSession`);
    continue;
  }

  if (isProfileScoped(rel)) {
    const hasProfileGuard =
      source.includes("requireOwnedProfile") ||
      source.includes("requireOwnedProfileId") ||
      source.includes("getAccessibleProfile") ||
      source.includes("findAccessibleBlock") ||
      source.includes("getProfileByIdForUser") ||
      source.includes("where: { userId: session.user.id }");

    if (!hasProfileGuard) {
      failures.push(`${rel}: missing profile ownership guard`);
    }
  }
}

if (failures.length > 0) {
  console.error("User API guard audit failed:\n");
  for (const line of failures) {
    console.error(`  - ${line}`);
  }
  process.exit(1);
}

console.log(
  `OK: ${routes.length} API route file(s) audited; user/profile routes guarded.`,
);
