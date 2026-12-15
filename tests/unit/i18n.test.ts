import { describe, expect, it } from "vitest";
import {
  DEFAULT_LOCALE,
  DICTIONARIES,
  IMPORT_ERROR_CODES,
  en,
  formatMessage,
  getDictionary,
  getFlatKeys,
  pt,
  translate,
} from "@/i18n";
import { CONTENT_FORMATS, STAGE_IDS, STUDY_STATUSES } from "@/types/roadmap";

describe("Native PT | EN i18n dictionaries", () => {
  it("uses pt as default locale and returns matching dictionaries", () => {
    expect(DEFAULT_LOCALE).toBe("pt");
    expect(getDictionary("pt")).toBe(pt);
    expect(getDictionary("en")).toBe(en);
    expect(Object.keys(DICTIONARIES).sort()).toEqual(["en", "pt"]);
  });

  it("maintains 100% key parity between pt and en", () => {
    const ptKeys = getFlatKeys(pt);
    const enKeys = getFlatKeys(en);
    expect(ptKeys).toEqual(enKeys);
    expect(ptKeys.length).toBeGreaterThan(40);
  });

  it("has non-empty trimmed strings for every key in both locales", () => {
    const ptKeys = getFlatKeys(pt);
    for (const key of ptKeys) {
      const ptValue = translate("pt", key);
      const enValue = translate("en", key);
      expect(ptValue).not.toBe(key);
      expect(enValue).not.toBe(key);
      expect(ptValue.trim().length).toBeGreaterThan(0);
      expect(enValue.trim().length).toBeGreaterThan(0);
    }
  });

  it("covers all 4 stage titles, 3 status labels, 5 formats, and all import error codes", () => {
    expect(pt.stages.foundations.title).toBe("Base & Intuição");
    expect(en.stages.foundations.title).toBe("Foundations & Intuition");
    expect(pt.stages.architectures.title).toBe("Arquiteturas & LLMs");
    expect(en.stages.architectures.title).toBe("Architectures & LLMs");
    expect(pt.stages.agents.title).toBe("Bots, RAG & Agentes");
    expect(en.stages.agents.title).toBe("Bots, RAG & Agents");
    expect(pt.stages.production.title).toBe("Qualidade & Produção");
    expect(en.stages.production.title).toBe("Quality & Production");

    expect(pt.status.todo).toBe("A estudar");
    expect(pt.status.studying).toBe("Estudando");
    expect(pt.status.done).toBe("Concluído");
    expect(en.status.todo).toBe("To Study");
    expect(en.status.studying).toBe("Studying");
    expect(en.status.done).toBe("Completed");

    for (const stageId of STAGE_IDS) {
      expect(pt.stages[stageId].title).toBeTruthy();
      expect(en.stages[stageId].title).toBeTruthy();
    }
    for (const status of STUDY_STATUSES) {
      expect(pt.status[status]).toBeTruthy();
      expect(en.status[status]).toBeTruthy();
    }
    for (const format of CONTENT_FORMATS) {
      expect(pt.formats[format]).toBeTruthy();
      expect(en.formats[format]).toBeTruthy();
    }
    for (const code of IMPORT_ERROR_CODES) {
      expect(pt.dataTransfer.importErrors[code].trim().length).toBeGreaterThan(0);
      expect(en.dataTransfer.importErrors[code].trim().length).toBeGreaterThan(0);
    }
  });

  it("interpolates placeholders and preserves missing placeholders gracefully", () => {
    expect(
      translate("pt", "progress.completedOf", { done: 5, total: 18 }),
    ).toBe("5 de 18 concluídos");
    expect(
      translate("en", "progress.completedOf", { done: 5, total: 18 }),
    ).toBe("5 of 18 completed");
    expect(formatMessage("Hello {name} ({missing})", { name: "Dev" })).toBe(
      "Hello Dev ({missing})",
    );
    expect(translate("pt", "unknown.path.key")).toBe("unknown.path.key");
  });
});
