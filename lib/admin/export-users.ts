import type { AdminUserListItem } from "@/lib/admin/user-types";

function escapeCsv(value: string | number | boolean | null | undefined): string {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

const CSV_HEADERS = [
  "ID",
  "Name",
  "Email",
  "Verified",
  "Role",
  "Plan",
  "Status",
  "Ban Reason",
  "Banned At",
  "Deleted At",
  "Pages",
  "Providers",
  "Last Login IP",
  "Created At",
] as const;

function rowFromUser(user: AdminUserListItem): string[] {
  return [
    user.id,
    user.name,
    user.email,
    user.emailVerified ? "Yes" : "No",
    user.role,
    user.plan,
    user.status,
    user.banReason ?? "",
    user.bannedAt ?? "",
    user.deletedAt ?? "",
    String(user.profileCount),
    user.providers.join("; "),
    user.lastLoginIp ?? "",
    user.createdAt,
  ];
}

export function usersToCsv(users: AdminUserListItem[]): string {
  const lines = [
    CSV_HEADERS.join(","),
    ...users.map((user) => rowFromUser(user).map(escapeCsv).join(",")),
  ];
  return `\uFEFF${lines.join("\r\n")}`;
}

/** Tab-separated values open cleanly in Excel. */
export function usersToExcelTsv(users: AdminUserListItem[]): string {
  const lines = [
    CSV_HEADERS.join("\t"),
    ...users.map((user) => rowFromUser(user).join("\t")),
  ];
  return `\uFEFF${lines.join("\r\n")}`;
}
