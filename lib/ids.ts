import { randomBytes } from "crypto";

export function createPublicId() {
  return randomBytes(4).toString("hex");
}
