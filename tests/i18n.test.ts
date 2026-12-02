import { describe, expect, it } from "vitest";
import { I18N_KEYS, SUPPORTED_LOCALES } from "@/constants/i18n";
import { getDictionary, t } from "@/lib/i18n";

function flattenKeys(obj: Record<string, unknown>, prefix = ""): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      keys.push(...flattenKeys(v as Record<string, unknown>, full));
    } else {
      keys.push(full);
    }
  }
  return keys.sort();
}

function collectConstantValues(obj: Record<string, unknown>): string[] {
  const vals: string[] = [];
  for (const v of Object.values(obj)) {
    if (typeof v === "string") vals.push(v);
    else if (v && typeof v === "object") vals.push(...collectConstantValues(v as Record<string, unknown>));
  }
  return vals;
}

describe("i18n dictionaries and constants", () => {
  it("has identical keys across uz, ru, and en JSON files", () => {
    const uzKeys = flattenKeys(getDictionary("uz") as unknown as Record<string, unknown>);
    const ruKeys = flattenKeys(getDictionary("ru") as unknown as Record<string, unknown>);
    const enKeys = flattenKeys(getDictionary("en") as unknown as Record<string, unknown>);

    expect(ruKeys).toEqual(uzKeys);
    expect(enKeys).toEqual(uzKeys);
  });

  it("resolves every constant in I18N_KEYS across all supported locales", () => {
    const allKeyConstants = collectConstantValues(I18N_KEYS as unknown as Record<string, unknown>);
    for (const locale of SUPPORTED_LOCALES) {
      const dict = getDictionary(locale);
      for (const key of allKeyConstants) {
        const translated = t(dict, key);
        expect(translated).not.toBe(key);
        expect(translated.trim().length).toBeGreaterThan(0);
      }
    }
  });
});
