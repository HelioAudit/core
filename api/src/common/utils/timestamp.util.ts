import type { ConfigType } from "dayjs";
import { dayjs } from "./dayjs-instance";

/** Epoch ms for DB / domain fields (Postgres bigint). */
export function nowTimestamp(): number {
  return dayjs().valueOf();
}

export function toTimestamp(value: ConfigType): number {
  return dayjs(value).valueOf();
}

export const bigintTimestampTransformer = {
  to: (value?: number | null) => value,
  from: (value: string | null) => (value === null ? null : Number(value)),
};

/** @deprecated use bigintTimestampTransformer */
export const bigintColumnTransformer = bigintTimestampTransformer;