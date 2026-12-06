import crypto from "node:crypto";

/** Indexes active PINs by classCode (`C1-A` .. `C5-B`) for fast collision checks. */
export function buildPinRegistry(
  rows: Array<{ classCode: string; pinCode: string }>
): Map<string, Set<string>> {
  const registry = new Map<string, Set<string>>();
  for (const row of rows) {
    let set = registry.get(row.classCode);
    if (!set) {
      set = new Set<string>();
      registry.set(row.classCode, set);
    }
    set.add(row.pinCode);
  }
  return registry;
}

/** Generates a 4-digit PIN guaranteed unique within `classCode` and updates the registry. */
export function generateUniquePin(
  classCode: string,
  usedByClassCode: Map<string, Set<string>>
): string {
  let set = usedByClassCode.get(classCode);
  if (!set) {
    set = new Set<string>();
    usedByClassCode.set(classCode, set);
  }
  for (let attempt = 0; attempt < 80; attempt++) {
    const candidate = String(crypto.randomInt(1000, 10000));
    if (!set.has(candidate)) {
      set.add(candidate);
      return candidate;
    }
  }
  for (let n = 1000; n <= 9999; n++) {
    const candidate = String(n);
    if (!set.has(candidate)) {
      set.add(candidate);
      return candidate;
    }
  }
  throw new Error(`No free PIN codes remaining for ${classCode}`);
}
