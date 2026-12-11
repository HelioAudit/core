import { dayjs } from "../../../../common/utils/dayjs-instance";

export function nowMs(): number {
  return dayjs().valueOf();
}

export function addMs(fromMs: number, deltaMs: number): number {
  return fromMs + deltaMs;
}

export function addMinutes(fromMs: number | undefined, minutes: number): number {
  const base = fromMs ?? nowMs();
  return dayjs(base).add(minutes, "minute").valueOf();
}

export function addDays(fromMs: number | undefined, days: number): number {
  const base = fromMs ?? nowMs();
  return dayjs(base).add(days, "day").valueOf();
}

export function isBeforeNow(atMs: number): boolean {
  return atMs < nowMs();
}

export function isSameOrAfterNow(atMs: number): boolean {
  return atMs >= nowMs();
}

export function toIsoString(atMs: number): string {
  return dayjs(atMs).toISOString();
}