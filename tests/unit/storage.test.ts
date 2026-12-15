import { describe, expect, it } from "vitest";
import { CURATED_RESOURCES, RESOURCE_ID_SET } from "@/data/resources";
import {
  SCHEMA_VERSION,
  STORAGE_KEY,
  clearPersistedState,
  createDefaultPersistedState,
  getExportFilename,
  isStorageAvailable,
  loadPersistedState,
  parseAndValidateImport,
  savePersistedState,
  serializeProgressExport,
} from "@/lib/storage";

describe("localStorage persistence and JSON export/import validation", () => {
  it("handles SSR null storage safely without throwing", () => {
    expect(isStorageAvailable(null)).toBe(false);
    expect(savePersistedState(createDefaultPersistedState(), null)).toBe(false);
    expect(clearPersistedState(null)).toBe(false);

    const loaded = loadPersistedState(null);
    expect(loaded).toEqual(createDefaultPersistedState());
  });

  it("loads defaults on empty or corrupted storage and sanitizes invalid fields", () => {
    window.localStorage.setItem(STORAGE_KEY, "{not valid json");
    expect(loadPersistedState()).toEqual(createDefaultPersistedState());

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        locale: "fr",
        theme: "sepia",
        progress: {
          "3blue1brown-neural-networks": "done",
          "google-ml-crash-course": "invalid-status",
          "unknown-card": "done",
        },
      }),
    );

    const sanitized = loadPersistedState();
    expect(sanitized.locale).toBe("pt");
    expect(sanitized.theme).toBe("light");
    expect(sanitized.progress["3blue1brown-neural-networks"]).toBe("done");
    expect(sanitized.progress["google-ml-crash-course"]).toBe("todo");
    expect("unknown-card" in sanitized.progress).toBe(false);
    expect(Object.keys(sanitized.progress)).toHaveLength(18);
  });

  it("saves, loads, and clears valid state in localStorage", () => {
    const base = createDefaultPersistedState();
    const state = {
      ...base,
      locale: "en" as const,
      theme: "dark" as const,
      progress: {
        ...base.progress,
        "attention-is-all-you-need": "studying" as const,
        "hamel-husain-ai-evals": "done" as const,
      },
    };

    expect(isStorageAvailable()).toBe(true);
    expect(savePersistedState(state)).toBe(true);
    expect(loadPersistedState()).toEqual(state);

    expect(clearPersistedState()).toBe(true);
    expect(loadPersistedState()).toEqual(createDefaultPersistedState());
  });

  it("serializes versioned JSON exports with deterministic ISO timestamp and filename", () => {
    const state = createDefaultPersistedState();
    const serialized = serializeProgressExport(state, "2026-12-15T03:00:00.000Z");
    const parsed = JSON.parse(serialized) as Record<string, unknown>;

    expect(parsed.version).toBe(SCHEMA_VERSION);
    expect(parsed.exportedAt).toBe("2026-12-15T03:00:00.000Z");
    expect(parsed.locale).toBe("pt");
    expect(parsed.theme).toBe("light");
    expect(Object.keys(parsed.progress as Record<string, unknown>)).toHaveLength(18);
    expect(getExportFilename(new Date("2026-12-15T03:00:00.000Z"))).toBe(
      "archcoder-roadmap-progress-2026-12-15.json",
    );
  });

  it("accepts valid full and partial imports and tracks ignored unknown IDs", () => {
    const partialPayload = JSON.stringify({
      version: 1,
      locale: "en",
      theme: "dark",
      progress: {
        "3blue1brown-neural-networks": "done",
        "anthropic-building-effective-agents": "studying",
        "legacy-removed-id": "done",
      },
    });

    const result = parseAndValidateImport(partialPayload, RESOURCE_ID_SET);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.importedCount).toBe(2);
      expect(result.ignoredUnknownIds).toEqual(["legacy-removed-id"]);
      expect(result.state.locale).toBe("en");
      expect(result.state.theme).toBe("dark");
      expect(result.state.progress["3blue1brown-neural-networks"]).toBe("done");
      expect(result.state.progress["anthropic-building-effective-agents"]).toBe("studying");
      expect(result.state.progress[CURATED_RESOURCES[1]!.id]).toBe("todo");
      expect(Object.keys(result.state.progress)).toHaveLength(18);
    }
  });

  it("rejects malformed or invalid import payloads with specific error codes", () => {
    const cases: Array<{ input: string; expectedCode: string }> = [
      { input: "", expectedCode: "INVALID_JSON" },
      { input: "{invalid", expectedCode: "INVALID_JSON" },
      { input: "[]", expectedCode: "INVALID_STRUCTURE" },
      { input: JSON.stringify({ locale: "pt" }), expectedCode: "INVALID_STRUCTURE" },
      {
        input: JSON.stringify({ version: 2, progress: {} }),
        expectedCode: "UNSUPPORTED_VERSION",
      },
      {
        input: JSON.stringify({
          version: 1,
          locale: "es",
          theme: "light",
          progress: { "3blue1brown-neural-networks": "done" },
        }),
        expectedCode: "INVALID_LOCALE",
      },
      {
        input: JSON.stringify({
          version: 1,
          locale: "pt",
          theme: "contrast",
          progress: { "3blue1brown-neural-networks": "done" },
        }),
        expectedCode: "INVALID_THEME",
      },
      {
        input: JSON.stringify({
          version: 1,
          locale: "pt",
          theme: "light",
          progress: ["done"],
        }),
        expectedCode: "INVALID_PROGRESS",
      },
      {
        input: JSON.stringify({
          version: 1,
          locale: "pt",
          theme: "light",
          progress: { "3blue1brown-neural-networks": "archived" },
        }),
        expectedCode: "INVALID_PROGRESS",
      },
      {
        input: JSON.stringify({
          version: 1,
          locale: "pt",
          theme: "light",
          progress: { "completely-unknown-id": "done" },
        }),
        expectedCode: "NO_VALID_ITEMS",
      },
    ];

    for (const testCase of cases) {
      const result = parseAndValidateImport(testCase.input, RESOURCE_ID_SET);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errorCode).toBe(testCase.expectedCode);
      }
    }
  });
});
