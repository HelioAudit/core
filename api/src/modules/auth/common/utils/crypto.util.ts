import { createHash, randomBytes } from "crypto";

export function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function generateSecureToken(byteLength = 32): string {
  return randomBytes(byteLength).toString("hex");
}