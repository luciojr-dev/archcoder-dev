import { describe, expect, it } from "vitest";
import { CURATED_RESOURCES, RESOURCE_ID_SET } from "@/data/resources";
import {
  DEFAULT_FILTERS,
  calculateOverallProgress,
  calculateStageProgress,
  filterResources,
  getResourcesByStage,
  groupResourcesByStage,
  hasActiveFilters,
  matchesSearchQuery,
  searchResources,
  toggleResourceDone,
} from "@/lib/roadmap";
import { createDefaultProgress } from "@/lib/storage";
import {
  NAV_TABS,
  ProgressMap,
  STAGE_IDS,
  THEME_MODES,
  cycleResourceStatus,
  getNextStudyStatus,
  isNavTab,
  isThemeMode,
  navTabToStageId,
  resolveThemeMode,
  setResourceStatus,
} from "@/types/roadmap";

describe("roadmap business rules, progress, filters, and search", () => {
  it("cycles status transitions in order todo -> studying -> done -> todo", () => {
    expect(getNextStudyStatus("todo")).toBe("studying");
    expect(getNextStudyStatus("studying")).toBe("done");
    expect(getNextStudyStatus("done")).toBe("todo");

    const initial = createDefaultProgress();
    const firstId = CURATED_RESOURCES[0]!.id;

    const s1 = cycleResourceStatus(initial, firstId, RESOURCE_ID_SET);
    expect(s1[firstId]).toBe("studying");
    expect(initial[firstId]).toBe("todo");

    const s2 = cycleResourceStatus(s1, firstId, RESOURCE_ID_SET);
    expect(s2[firstId]).toBe("done");

    const s3 = cycleResourceStatus(s2, firstId, RESOURCE_ID_SET);
    expect(s3[firstId]).toBe("todo");

    const unchanged = setResourceStatus(s3, "unknown-id", "done", RESOURCE_ID_SET);
    expect(unchanged).toBe(s3);
  });

  it("calculates overall and per-stage progress accurately at 0%, partial, and 100%", () => {
    const emptyProgress = createDefaultProgress();
    const zeroSummary = calculateOverallProgress(emptyProgress);
    expect(zeroSummary.total).toBe(18);
    expect(zeroSummary.todo).toBe(18);
    expect(zeroSummary.studying).toBe(0);
    expect(zeroSummary.done).toBe(0);
    expect(zeroSummary.percentage).toBe(0);

    let partial: ProgressMap = { ...emptyProgress };
    partial = setResourceStatus(partial, "3blue1brown-neural-networks", "done");
    partial = setResourceStatus(partial, "google-ml-crash-course", "done");
    partial = setResourceStatus(partial, "fastai-practical-deep-learning", "studying");
    partial = setResourceStatus(partial, "huggingface-ai-agents-course", "done");

    const foundations = calculateStageProgress("foundations", partial);
    expect(foundations).toEqual({
      stage: "foundations",
      total: 4,
      todo: 1,
      studying: 1,
      done: 2,
      percentage: 50,
    });

    const production = calculateStageProgress("production", partial);
    expect(production).toEqual({
      stage: "production",
      total: 3,
      todo: 2,
      studying: 0,
      done: 1,
      percentage: 33,
    });

    const partialOverall = calculateOverallProgress(partial);
    expect(partialOverall.total).toBe(18);
    expect(partialOverall.done).toBe(3);
    expect(partialOverall.studying).toBe(1);
    expect(partialOverall.todo).toBe(14);
    expect(partialOverall.percentage).toBe(17);

    const fullProgress: ProgressMap = {};
    for (const item of CURATED_RESOURCES) {
      fullProgress[item.id] = "done";
    }
    const fullOverall = calculateOverallProgress(fullProgress);
    expect(fullOverall.done).toBe(18);
    expect(fullOverall.percentage).toBe(100);
    for (const stage of STAGE_IDS) {
      expect(fullOverall.byStage[stage].percentage).toBe(100);
    }
  });

  it("filters resources by stage, format, status, and combined criteria", () => {
    let progress = createDefaultProgress();
    progress = setResourceStatus(progress, "karpathy-intro-to-llms", "studying");
    progress = setResourceStatus(progress, "attention-is-all-you-need", "done");
    progress = setResourceStatus(progress, "rag-paper-arxiv", "done");

    expect(
      filterResources(CURATED_RESOURCES, progress, DEFAULT_FILTERS, "pt"),
    ).toHaveLength(18);
    expect(hasActiveFilters(DEFAULT_FILTERS)).toBe(false);

    const byStage = filterResources(
      CURATED_RESOURCES,
      progress,
      { ...DEFAULT_FILTERS, stage: "agents" },
      "pt",
    );
    expect(byStage).toHaveLength(5);

    const byFormat = filterResources(
      CURATED_RESOURCES,
      progress,
      { ...DEFAULT_FILTERS, format: "paper" },
      "pt",
    );
    expect(byFormat.map((r) => r.id)).toEqual([
      "attention-is-all-you-need",
      "rag-paper-arxiv",
    ]);

    const combined = filterResources(
      CURATED_RESOURCES,
      progress,
      { stage: "agents", format: "paper", status: "done", query: "rag" },
      "en",
    );
    expect(combined.map((r) => r.id)).toEqual(["rag-paper-arxiv"]);
    expect(hasActiveFilters({ ...DEFAULT_FILTERS, format: "paper" })).toBe(true);
  });

  it("supports accent-insensitive, multi-token, localized Ctrl+K search", () => {
    // Accent-insensitive Portuguese search matching localized stage & whyItMatters
    const ptMatches = searchResources("producao avaliacoes", "pt");
    expect(ptMatches.map((item) => item.id)).toContain("hamel-husain-ai-evals");

    // Localized format word in PT ("vídeo") vs EN ("video")
    const ptVideo = searchResources("vídeo karpathy", "pt");
    expect(ptVideo.map((item) => item.id)).toEqual(["karpathy-intro-to-llms"]);

    const enVideo = searchResources("video karpathy", "en");
    expect(enVideo.map((item) => item.id)).toEqual(["karpathy-intro-to-llms"]);

    // Localized whyItMatters wording
    const mcp = CURATED_RESOURCES.find((r) => r.id === "model-context-protocol-intro")!;
    expect(matchesSearchQuery(mcp, "interoperabilidade protocolo", "pt")).toBe(false);
    expect(matchesSearchQuery(mcp, "protocolo aberto", "pt")).toBe(true);
    expect(matchesSearchQuery(mcp, "open protocol", "en")).toBe(true);
  });

  it("groups resources into all four Kanban columns in canonical order", () => {
    const subset = CURATED_RESOURCES.filter((r) => r.format === "docs");
    const grouped = groupResourcesByStage(subset);

    expect(Object.keys(grouped)).toEqual([...STAGE_IDS]);
    expect(grouped.foundations).toHaveLength(0);
    expect(grouped.architectures).toHaveLength(0);
    expect(grouped.agents).toHaveLength(2);
    expect(grouped.production).toHaveLength(0);
  });

  it("supports triple theme mode (light | system | dark) and resolveThemeMode", () => {
    expect(THEME_MODES).toEqual(["light", "system", "dark"]);
    expect(isThemeMode("light")).toBe(true);
    expect(isThemeMode("system")).toBe(true);
    expect(isThemeMode("dark")).toBe(true);
    expect(isThemeMode("sepia")).toBe(false);

    expect(resolveThemeMode("light", true)).toBe("light");
    expect(resolveThemeMode("dark", false)).toBe("dark");
    expect(resolveThemeMode("system", false)).toBe("light");
    expect(resolveThemeMode("system", true)).toBe("dark");
  });

  it("validates NAV_TABS and maps subject tabs to StageId", () => {
    expect(NAV_TABS).toEqual([
      "trail",
      "foundations",
      "architectures",
      "agents",
      "production",
      "progress",
    ]);

    for (const tab of NAV_TABS) {
      expect(isNavTab(tab)).toBe(true);
    }
    expect(isNavTab("unknown")).toBe(false);
    expect(isNavTab(null)).toBe(false);

    expect(navTabToStageId("trail")).toBeNull();
    expect(navTabToStageId("progress")).toBeNull();
    expect(navTabToStageId("foundations")).toBe("foundations");
    expect(navTabToStageId("architectures")).toBe("architectures");
    expect(navTabToStageId("agents")).toBe("agents");
    expect(navTabToStageId("production")).toBe("production");
  });

  it("toggles done <-> todo via toggleResourceDone and returns sorted stage resources", () => {
    let progress = createDefaultProgress();
    const id = CURATED_RESOURCES[0]!.id;

    // todo -> done -> todo
    progress = toggleResourceDone(progress, id, RESOURCE_ID_SET);
    expect(progress[id]).toBe("done");
    progress = toggleResourceDone(progress, id, RESOURCE_ID_SET);
    expect(progress[id]).toBe("todo");

    // studying -> done
    progress = setResourceStatus(progress, id, "studying", RESOURCE_ID_SET);
    const completed = toggleResourceDone(progress, id, RESOURCE_ID_SET);
    expect(completed[id]).toBe("done");
    expect(progress[id]).toBe("studying");

    // Unknown ID is ignored when validIds is supplied
    expect(toggleResourceDone(completed, "unknown-id", RESOURCE_ID_SET)).toBe(completed);

    // getResourcesByStage sorts ascending by order even on reversed input
    const reversed = [...CURATED_RESOURCES].reverse();
    const foundations = getResourcesByStage(reversed, "foundations");
    const architectures = getResourcesByStage(reversed, "architectures");
    const agents = getResourcesByStage(reversed, "agents");
    const production = getResourcesByStage(reversed, "production");

    expect(foundations.map((r) => r.order)).toEqual([1, 2, 3, 4]);
    expect(architectures.map((r) => r.order)).toEqual([5, 6, 7, 8, 9, 10]);
    expect(agents.map((r) => r.order)).toEqual([11, 12, 13, 14, 15]);
    expect(production.map((r) => r.order)).toEqual([16, 17, 18]);
  });
});
