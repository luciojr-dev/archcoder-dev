import { RESOURCE_BY_ID } from "@/data/resources";
import { DEFAULT_LOCALE } from "@/i18n";
import { Locale, NavTab, isLocale, isNavTab } from "@/types/roadmap";

export type ParsedRoadmapUrlState = Readonly<{
  tab?: NavTab;
  itemId?: string;
  locale?: Locale;
}>;

export type RoadmapUrlBuildInput = Readonly<{
  tab: NavTab;
  itemId: string | null;
  locale: Locale;
  defaultLocale?: Locale;
}>;

/**
 * Safely parses roadmap URL query parameters (?tab=, ?item=, ?lang=),
 * validating against canonical tabs, curated resource IDs, and locales.
 */
export function parseRoadmapUrlParams(search: string): ParsedRoadmapUrlState {
  const normalized = search.startsWith("?") ? search.slice(1) : search;
  const params = new URLSearchParams(normalized);

  const rawTab = params.get("tab");
  const rawItem = params.get("item");
  const rawLang = params.get("lang");

  const parsed: {
    tab?: NavTab;
    itemId?: string;
    locale?: Locale;
  } = {};

  if (rawTab !== null && isNavTab(rawTab)) {
    parsed.tab = rawTab;
  }

  if (rawItem !== null && RESOURCE_BY_ID.has(rawItem)) {
    parsed.itemId = rawItem;
  }

  if (rawLang !== null && isLocale(rawLang)) {
    parsed.locale = rawLang;
  }

  return parsed;
}

/**
 * Builds a clean, canonical query string for history.pushState / replaceState syncing,
 * omitting default values ("trail", null item, default locale).
 */
export function buildRoadmapUrlSearch(state: RoadmapUrlBuildInput): string {
  const defaultLocale = state.defaultLocale ?? DEFAULT_LOCALE;
  const params = new URLSearchParams();

  if (state.tab !== "trail") {
    params.set("tab", state.tab);
  }

  if (state.itemId !== null && RESOURCE_BY_ID.has(state.itemId)) {
    params.set("item", state.itemId);
  }

  if (state.locale !== defaultLocale) {
    params.set("lang", state.locale);
  }

  const serialized = params.toString();
  return serialized.length > 0 ? `?${serialized}` : "";
}
