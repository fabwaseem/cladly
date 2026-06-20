import readingTime from "reading-time";

export function calculateReadingTime(content: string): number {
  const stats = readingTime(content);
  return Math.max(1, Math.ceil(stats.minutes));
}
