import duration = require("dayjs/plugin/duration");
import type { DurationUnitType } from "dayjs/plugin/duration";
import { dayjs } from "../../../../common/utils/dayjs-instance";

dayjs.extend(duration);

const UNIT_MAP: Record<string, string> = {
  s: "seconds",
  m: "minutes",
  h: "hours",
  d: "days",
};

/** Parse env/JWT strings like `15m`, `50m`, `7d` to milliseconds. */
export function parseExpiresInToMs(value: string): number {
  const match = /^(\d+)([smhd])$/i.exec(value.trim());
  if (!match) {
    return dayjs.duration(15, "minutes").asMilliseconds();
  }
  const amount = Number(match[1]);
  const unit = UNIT_MAP[match[2].toLowerCase()] ?? "minutes";
  return dayjs.duration(amount, unit as DurationUnitType).asMilliseconds();
}