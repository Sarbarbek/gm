import { DEFAULT_LOCALE, SUPPORTED_LOCALES, type Locale } from "@/constants/i18n";
import uz from "@/messages/uz.json";
import ru from "@/messages/ru.json";
import en from "@/messages/en.json";

export type Dictionary = typeof uz;

const DICTIONARIES: Record<Locale, Dictionary> = {
  uz,
  ru,
  en,
};

export function isValidLocale(value: string): value is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

export function resolveLocale(value?: string): Locale {
  if (value && isValidLocale(value)) {
    return value;
  }
  return DEFAULT_LOCALE;
}

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];
}

export function t(dict: Dictionary, key: string): string {
  const parts = key.split(".");
  let current: unknown = dict;
  for (const part of parts) {
    if (current && typeof current === "object" && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return key;
    }
  }
  return typeof current === "string" ? current : key;
}

export function getLocalizedText(
  value: unknown,
  locale: Locale,
  fallback = ""
): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    const localized = record[locale] ?? record[DEFAULT_LOCALE] ?? record["uz"];
    if (typeof localized === "string") return localized;
  }
  return fallback;
}
