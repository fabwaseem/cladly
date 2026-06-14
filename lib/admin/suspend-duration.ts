export type SuspendDurationUnit = "hours" | "days" | "weeks";

const UNIT_SECONDS: Record<SuspendDurationUnit, number> = {
  hours: 60 * 60,
  days: 60 * 60 * 24,
  weeks: 60 * 60 * 24 * 7,
};

export function suspendDurationToSeconds(
  amount: number,
  unit: SuspendDurationUnit,
): number {
  return Math.round(amount * UNIT_SECONDS[unit]);
}

export function formatSuspendDuration(
  amount: number,
  unit: SuspendDurationUnit,
): string {
  const label = amount === 1 ? unit.slice(0, -1) : unit;
  return `${amount} ${label}`;
}
