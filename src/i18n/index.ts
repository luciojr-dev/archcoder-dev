import { en } from "@/i18n/en";
import { pt } from "@/i18n/pt";
import { Dictionary } from "@/i18n/types";
import { Locale } from "@/types/roadmap";

export const DEFAULT_LOCALE: Locale = "pt";

export const DICTIONARIES: Readonly<Record<Locale, Dictionary>> = {
  pt,
  en,
};

/**
 * Returns the strongly typed dictionary for the given locale.
 */
export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}

/**
 * Replaces `{placeholder}` tokens inside a dictionary string.
 */
export function formatMessage(
  template: string,
  params?: Readonly<Record<string, string | number>>,
): string {
  if (!params) {
    return template;
  }

  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key: string) => {
    const value = params[key];
    return value === undefined ? match : String(value);
  });
}

function resolvePath(root: unknown, dotPath: string): unknown {
  return dotPath.split(".").reduce<unknown>((current, segment) => {
    if (current !== null && typeof current === "object" && segment in current) {
      return (current as Record<string, unknown>)[segment];
    }
    return undefined;
  }, root);
}

/**
 * Resolves a dot-separated translation path for a locale and applies optional interpolation.
 */
export function translate(
  locale: Locale,
  dotPath: string,
  params?: Readonly<Record<string, string | number>>,
): string {
  const dict = getDictionary(locale);
  const resolved = resolvePath(dict, dotPath);
  if (typeof resolved !== "string") {
    return dotPath;
  }
  return formatMessage(resolved, params);
}

/**
 * Flattens all leaf keys in a dictionary for parity verification tests.
 */
export function getFlatKeys(
  node: unknown,
  prefix = "",
): string[] {
  if (typeof node !== "object" || node === null) {
    return prefix ? [prefix] : [];
  }

  const keys: string[] = [];
  for (const [key, value] of Object.entries(node)) {
    const nextPath = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "object" && value !== null) {
      keys.push(...getFlatKeys(value, nextPath));
    } else {
      keys.push(nextPath);
    }
  }
  return keys.sort();
}

export type { Dictionary, ImportErrorCode, StageCopy } from "@/i18n/types";
export { IMPORT_ERROR_CODES } from "@/i18n/types";
export { pt, en };
