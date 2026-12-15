import { CURATED_RESOURCES, RESOURCE_ID_SET } from "@/data/resources";
import { DEFAULT_LOCALE } from "@/i18n";
import { ImportErrorCode } from "@/i18n/types";
import {
  CuratedResource,
  Locale,
  PersistedState,
  ProgressExportPayload,
  ProgressMap,
  ThemeMode,
  isLocale,
  isStudyStatus,
  isThemeMode,
} from "@/types/roadmap";

export type { ImportErrorCode } from "@/i18n/types";

export const STORAGE_KEY = "archcoder.roadmap.state.v1";
export const SCHEMA_VERSION = 1 as const;
export const DEFAULT_THEME: ThemeMode = "light";

export type ImportSuccessResult = Readonly<{
  ok: true;
  state: PersistedState;
  importedCount: number;
  ignoredUnknownIds: readonly string[];
}>;

export type ImportFailureResult = Readonly<{
  ok: false;
  errorCode: ImportErrorCode;
  details: string;
}>;

export type ImportResult = ImportSuccessResult | ImportFailureResult;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function resolveStorage(storage?: Storage | null): Storage | null {
  if (storage !== undefined) {
    return storage;
  }
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * Creates a clean ProgressMap with every curated resource set to "todo".
 */
export function createDefaultProgress(
  resources: readonly CuratedResource[] = CURATED_RESOURCES,
): ProgressMap {
  const progress: ProgressMap = {};
  for (const resource of resources) {
    progress[resource.id] = "todo";
  }
  return progress;
}

/**
 * Creates the initial persisted roadmap state using default locale, theme, and progress.
 */
export function createDefaultPersistedState(
  resources: readonly CuratedResource[] = CURATED_RESOURCES,
): PersistedState {
  return {
    version: SCHEMA_VERSION,
    locale: DEFAULT_LOCALE,
    theme: DEFAULT_THEME,
    progress: createDefaultProgress(resources),
  };
}

function buildNormalizedProgress(
  rawProgress: unknown,
  validIds: ReadonlySet<string>,
): ProgressMap {
  const normalized: ProgressMap = {};
  for (const id of validIds) {
    normalized[id] = "todo";
  }

  if (!isPlainObject(rawProgress)) {
    return normalized;
  }

  for (const [id, status] of Object.entries(rawProgress)) {
    if (validIds.has(id) && isStudyStatus(status)) {
      normalized[id] = status;
    }
  }

  return normalized;
}

/**
 * Safely detects whether a Web Storage backend is accessible for reads and writes.
 */
export function isStorageAvailable(storage?: Storage | null): boolean {
  const target = resolveStorage(storage);
  if (!target) {
    return false;
  }

  const probeKey = "__archcoder_storage_probe__";
  try {
    target.setItem(probeKey, "1");
    target.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * Loads and sanitizes the persisted state from localStorage, returning defaults on SSR or corruption.
 */
export function loadPersistedState(
  storage?: Storage | null,
  validIds: ReadonlySet<string> = RESOURCE_ID_SET,
): PersistedState {
  const target = resolveStorage(storage);
  const fallback: PersistedState = {
    version: SCHEMA_VERSION,
    locale: DEFAULT_LOCALE,
    theme: DEFAULT_THEME,
    progress: buildNormalizedProgress(undefined, validIds),
  };

  if (!target) {
    return fallback;
  }

  try {
    const raw = target.getItem(STORAGE_KEY);
    if (!raw) {
      return fallback;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isPlainObject(parsed)) {
      return fallback;
    }

    const locale: Locale = isLocale(parsed.locale) ? parsed.locale : DEFAULT_LOCALE;
    const theme: ThemeMode = isThemeMode(parsed.theme) ? parsed.theme : DEFAULT_THEME;
    const progress = buildNormalizedProgress(parsed.progress, validIds);

    return {
      version: SCHEMA_VERSION,
      locale,
      theme,
      progress,
    };
  } catch {
    return fallback;
  }
}

/**
 * Persists the current state to localStorage without throwing on SSR or quota errors.
 */
export function savePersistedState(
  state: PersistedState,
  storage?: Storage | null,
): boolean {
  const target = resolveStorage(storage);
  if (!target) {
    return false;
  }

  try {
    target.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

/**
 * Removes persisted roadmap state from localStorage.
 */
export function clearPersistedState(storage?: Storage | null): boolean {
  const target = resolveStorage(storage);
  if (!target) {
    return false;
  }

  try {
    target.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

/**
 * Wraps the persisted state with schema metadata and an ISO export timestamp.
 */
export function createExportPayload(
  state: PersistedState,
  exportedAt: string = new Date().toISOString(),
): ProgressExportPayload {
  return {
    version: SCHEMA_VERSION,
    exportedAt,
    locale: state.locale,
    theme: state.theme,
    progress: { ...state.progress },
  };
}

/**
 * Serializes roadmap state into a formatted JSON backup string.
 */
export function serializeProgressExport(
  state: PersistedState,
  exportedAt?: string,
): string {
  return JSON.stringify(createExportPayload(state, exportedAt), null, 2);
}

/**
 * Builds a deterministic filename for downloaded progress backups.
 */
export function getExportFilename(date: Date = new Date()): string {
  const isoDate = date.toISOString().slice(0, 10);
  return `archcoder-roadmap-progress-${isoDate}.json`;
}

/**
 * Triggers a client-side JSON file download in browser environments.
 */
export function downloadProgressExport(state: PersistedState): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }

  if (typeof URL.createObjectURL !== "function") {
    return false;
  }

  const json = serializeProgressExport(state);
  const blob = new Blob([json], { type: "application/json;charset=utf-8" });
  const objectUrl = URL.createObjectURL(blob);

  try {
    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = getExportFilename();
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    return true;
  } finally {
    if (typeof window !== "undefined" && typeof window.setTimeout === "function") {
      window.setTimeout(() => {
        URL.revokeObjectURL(objectUrl);
      }, 1000);
    } else {
      URL.revokeObjectURL(objectUrl);
    }
  }
}

/**
 * Parses and strictly validates an imported JSON backup without mutating existing state.
 */
export function parseAndValidateImport(
  rawJson: string,
  validIds: ReadonlySet<string> = RESOURCE_ID_SET,
): ImportResult {
  if (typeof rawJson !== "string" || rawJson.trim().length === 0) {
    return {
      ok: false,
      errorCode: "INVALID_JSON",
      details: "Input is empty or not a JSON string.",
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch (error) {
    return {
      ok: false,
      errorCode: "INVALID_JSON",
      details: error instanceof Error ? error.message : "Malformed JSON.",
    };
  }

  if (!isPlainObject(parsed)) {
    return {
      ok: false,
      errorCode: "INVALID_STRUCTURE",
      details: "Root payload must be a JSON object.",
    };
  }

  if (!("version" in parsed) || !("progress" in parsed)) {
    return {
      ok: false,
      errorCode: "INVALID_STRUCTURE",
      details: "Missing required fields: version and progress.",
    };
  }

  if (parsed.version !== SCHEMA_VERSION) {
    return {
      ok: false,
      errorCode: "UNSUPPORTED_VERSION",
      details: `Expected schema version ${SCHEMA_VERSION}, received ${String(parsed.version)}.`,
    };
  }

  let locale: Locale = DEFAULT_LOCALE;
  if ("locale" in parsed && parsed.locale !== undefined) {
    if (!isLocale(parsed.locale)) {
      return {
        ok: false,
        errorCode: "INVALID_LOCALE",
        details: `Invalid locale value "${String(parsed.locale)}".`,
      };
    }
    locale = parsed.locale;
  }

  let theme: ThemeMode = DEFAULT_THEME;
  if ("theme" in parsed && parsed.theme !== undefined) {
    if (!isThemeMode(parsed.theme)) {
      return {
        ok: false,
        errorCode: "INVALID_THEME",
        details: `Invalid theme value "${String(parsed.theme)}".`,
      };
    }
    theme = parsed.theme;
  }

  if (!isPlainObject(parsed.progress)) {
    return {
      ok: false,
      errorCode: "INVALID_PROGRESS",
      details: "Field 'progress' must be an object mapping resource IDs to statuses.",
    };
  }

  const normalizedProgress: ProgressMap = {};
  for (const id of validIds) {
    normalizedProgress[id] = "todo";
  }

  let importedCount = 0;
  const ignoredUnknownIds: string[] = [];

  for (const [id, status] of Object.entries(parsed.progress)) {
    if (!validIds.has(id)) {
      ignoredUnknownIds.push(id);
      continue;
    }

    if (!isStudyStatus(status)) {
      return {
        ok: false,
        errorCode: "INVALID_PROGRESS",
        details: `Invalid status "${String(status)}" for resource "${id}".`,
      };
    }

    normalizedProgress[id] = status;
    importedCount += 1;
  }

  if (importedCount === 0) {
    return {
      ok: false,
      errorCode: "NO_VALID_ITEMS",
      details: "Imported progress map contained zero recognized roadmap resource IDs.",
    };
  }

  return {
    ok: true,
    state: {
      version: SCHEMA_VERSION,
      locale,
      theme,
      progress: normalizedProgress,
    },
    importedCount,
    ignoredUnknownIds,
  };
}
