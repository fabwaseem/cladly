const DAY_MS = 86_400_000;

export function formatShortDate(isoDate: string): string {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(new Date(isoDate));
}

export function formatDateTime(isoDate: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(isoDate));
}

export function formatDayOfMonth(isoDate: string): string {
  return new Intl.DateTimeFormat(undefined, { day: "numeric" }).format(
    new Date(isoDate),
  );
}

export function formatMonthYear(monthKey: string): string {
  const [year, month] = monthKey.split("-").map(Number);
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    year: "numeric",
  }).format(new Date(year, month - 1, 1));
}

export function formatMonthShort(monthKey: string): string {
  const [year, month] = monthKey.split("-").map(Number);
  return new Intl.DateTimeFormat(undefined, { month: "short" }).format(
    new Date(year, month - 1, 1),
  );
}

export function formatRelativeTime(isoDate: string): string {
  const diffMs = new Date(isoDate).getTime() - Date.now();
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });

  const diffDays = Math.round(diffMs / DAY_MS);
  if (Math.abs(diffDays) >= 1) return rtf.format(diffDays, "day");

  const diffHours = Math.round(diffMs / 3_600_000);
  if (Math.abs(diffHours) >= 1) return rtf.format(diffHours, "hour");

  const diffMinutes = Math.round(diffMs / 60_000);
  if (Math.abs(diffMinutes) >= 1) return rtf.format(diffMinutes, "minute");

  return rtf.format(Math.round(diffMs / 1000), "second");
}
