import { describe, expect, it } from "vitest";
import {
  CURATED_RESOURCES,
  EXPECTED_RESOURCE_TOTAL,
  RESOURCE_ID_SET,
} from "@/data/resources";
import {
  DEFAULT_FILTERS,
  calculateOverallProgress,
  calculateStageProgress,
  filterResources,
  getAdjacentResources,
  getRecommendedNextResource,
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
  SOURCE_LANGUAGES,
  STAGE_IDS,
  STUDY_TRACKS,
  THEME_MODES,
  cycleResourceStatus,
  getNextStudyStatus,
  isNavTab,
  isSourceLanguage,
  isStudyTrack,
  isThemeMode,
  navTabToStageId,
  resolveThemeMode,
  setResourceStatus,
  stageIdToNavTab,
} from "@/types/roadmap";

describe("roadmap business rules, progress, filters, pedagogy, and search", () => {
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
    expect(zeroSummary.total).toBe(EXPECTED_RESOURCE_TOTAL);
    expect(zeroSummary.todo).toBe(EXPECTED_RESOURCE_TOTAL);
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
      total: 5,
      todo: 2,
      studying: 1,
      done: 2,
      percentage: 40,
    });

    const production = calculateStageProgress("production", partial);
    expect(production).toEqual({
      stage: "production",
      total: 4,
      todo: 3,
      studying: 0,
      done: 1,
      percentage: 25,
    });

    const partialOverall = calculateOverallProgress(partial);
    expect(partialOverall.total).toBe(21);
    expect(partialOverall.done).toBe(3);
    expect(partialOverall.studying).toBe(1);
    expect(partialOverall.todo).toBe(17);
    expect(partialOverall.percentage).toBe(14);

    const fullProgress: ProgressMap = {};
    for (const item of CURATED_RESOURCES) {
      fullProgress[item.id] = "done";
    }
    const fullOverall = calculateOverallProgress(fullProgress);
    expect(fullOverall.done).toBe(21);
    expect(fullOverall.percentage).toBe(100);
    for (const stage of STAGE_IDS) {
      expect(fullOverall.byStage[stage].percentage).toBe(100);
    }
  });

  it("filters resources by stage, format, status, track, and combined criteria", () => {
    let progress = createDefaultProgress();
    progress = setResourceStatus(progress, "karpathy-intro-to-llms", "studying");
    progress = setResourceStatus(progress, "attention-is-all-you-need", "done");
    progress = setResourceStatus(progress, "rag-paper-arxiv", "done");

    expect(
      filterResources(CURATED_RESOURCES, progress, DEFAULT_FILTERS, "pt"),
    ).toHaveLength(21);
    expect(hasActiveFilters(DEFAULT_FILTERS)).toBe(false);

    const byStage = filterResources(
      CURATED_RESOURCES,
      progress,
      { ...DEFAULT_FILTERS, stage: "agents" },
      "pt",
    );
    expect(byStage).toHaveLength(6);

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

    const coreOnly = filterResources(
      CURATED_RESOURCES,
      progress,
      { ...DEFAULT_FILTERS, track: "core" },
      "pt",
    );
    const deepOnly = filterResources(
      CURATED_RESOURCES,
      progress,
      { ...DEFAULT_FILTERS, track: "deep" },
      "pt",
    );
    expect(coreOnly).toHaveLength(13);
    expect(deepOnly).toHaveLength(8);
    expect(coreOnly.every((r) => r.track === "core")).toBe(true);
    expect(deepOnly.every((r) => r.track === "deep")).toBe(true);
    expect(hasActiveFilters({ ...DEFAULT_FILTERS, track: "core" })).toBe(true);

    const combined = filterResources(
      CURATED_RESOURCES,
      progress,
      {
        stage: "agents",
        format: "paper",
        status: "done",
        track: "deep",
        query: "rag",
      },
      "en",
    );
    expect(combined.map((r) => r.id)).toEqual(["rag-paper-arxiv"]);
    expect(hasActiveFilters({ ...DEFAULT_FILTERS, format: "paper" })).toBe(true);
  });

  it("supports accent-insensitive, multi-token, localized Ctrl+K search including keyTakeaways", () => {
    const ptMatches = searchResources("producao avaliacoes", "pt");
    expect(ptMatches.map((item) => item.id)).toEqual(["hamel-husain-ai-evals"]);

    const ptVideo = searchResources("vídeo karpathy", "pt");
    expect(ptVideo.map((item) => item.id)).toEqual(["karpathy-intro-to-llms"]);

    const enVideo = searchResources("video karpathy", "en");
    expect(enVideo.map((item) => item.id)).toEqual(["karpathy-intro-to-llms"]);

    const bm25Results = searchResources("bm25", "pt");
    expect(bm25Results.map((item) => item.id)).toEqual([
      "anthropic-contextual-retrieval",
    ]);

    const excessiveAgency = searchResources("excessive agency", "en");
    expect(excessiveAgency.map((item) => item.id)).toEqual(["owasp-top-10-llm"]);

    const mcp = CURATED_RESOURCES.find((r) => r.id === "model-context-protocol-intro")!;
    expect(matchesSearchQuery(mcp, "interoperabilidade protocolo", "pt")).toBe(false);
    expect(matchesSearchQuery(mcp, "protocolo aberto", "pt")).toBe(true);
    expect(matchesSearchQuery(mcp, "open protocol", "en")).toBe(true);
    expect(matchesSearchQuery(mcp, "json-rpc", "pt")).toBe(true);
  });

  it("groups resources into all four Kanban columns in canonical order", () => {
    const subset = CURATED_RESOURCES.filter((r) => r.format === "docs");
    const grouped = groupResourcesByStage(subset);

    expect(Object.keys(grouped)).toEqual([...STAGE_IDS]);
    expect(grouped.foundations).toHaveLength(0);
    expect(grouped.architectures).toHaveLength(0);
    expect(grouped.agents).toHaveLength(2);
    expect(grouped.production).toHaveLength(1);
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

  it("validates NAV_TABS, STUDY_TRACKS, SOURCE_LANGUAGES, and symmetric tab/stage mapping", () => {
    expect(NAV_TABS).toEqual([
      "trail",
      "foundations",
      "architectures",
      "agents",
      "production",
      "progress",
    ]);
    expect(STUDY_TRACKS).toEqual(["core", "deep"]);
    expect(SOURCE_LANGUAGES).toEqual(["en", "pt"]);

    expect(isStudyTrack("core")).toBe(true);
    expect(isStudyTrack("deep")).toBe(true);
    expect(isStudyTrack("fast")).toBe(false);

    expect(isSourceLanguage("en")).toBe(true);
    expect(isSourceLanguage("pt")).toBe(true);
    expect(isSourceLanguage("es")).toBe(false);

    for (const tab of NAV_TABS) {
      expect(isNavTab(tab)).toBe(true);
    }
    expect(isNavTab("unknown")).toBe(false);
    expect(isNavTab(null)).toBe(false);

    expect(navTabToStageId("trail")).toBeNull();
    expect(navTabToStageId("progress")).toBeNull();
    for (const stage of STAGE_IDS) {
      expect(navTabToStageId(stage)).toBe(stage);
      expect(stageIdToNavTab(stage)).toBe(stage);
    }
  });

  it("toggles done <-> todo via toggleResourceDone and returns sorted stage resources", () => {
    let progress = createDefaultProgress();
    const id = CURATED_RESOURCES[0]!.id;

    progress = toggleResourceDone(progress, id, RESOURCE_ID_SET);
    expect(progress[id]).toBe("done");
    progress = toggleResourceDone(progress, id, RESOURCE_ID_SET);
    expect(progress[id]).toBe("todo");

    progress = setResourceStatus(progress, id, "studying", RESOURCE_ID_SET);
    const completed = toggleResourceDone(progress, id, RESOURCE_ID_SET);
    expect(completed[id]).toBe("done");
    expect(progress[id]).toBe("studying");

    expect(toggleResourceDone(completed, "unknown-id", RESOURCE_ID_SET)).toBe(completed);

    const reversed = [...CURATED_RESOURCES].reverse();
    expect(getResourcesByStage(reversed, "foundations").map((r) => r.order)).toEqual([
      1, 2, 3, 4, 5,
    ]);
    expect(getResourcesByStage(reversed, "architectures").map((r) => r.order)).toEqual([
      6, 7, 8, 9, 10, 11,
    ]);
    expect(getResourcesByStage(reversed, "agents").map((r) => r.order)).toEqual([
      12, 13, 14, 15, 16, 17,
    ]);
    expect(getResourcesByStage(reversed, "production").map((r) => r.order)).toEqual([
      18, 19, 20, 21,
    ]);
  });

  it("computes getRecommendedNextResource prioritizing studying over todo and respecting track filter", () => {
    const emptyProgress = createDefaultProgress();
    expect(getRecommendedNextResource(CURATED_RESOURCES, emptyProgress)?.id).toBe(
      "3blue1brown-neural-networks",
    );
    expect(getRecommendedNextResource(CURATED_RESOURCES, emptyProgress, "deep")?.id).toBe(
      "fastai-practical-deep-learning",
    );

    let progress = setResourceStatus(emptyProgress, "3blue1brown-neural-networks", "done");
    progress = setResourceStatus(progress, "karpathy-intro-to-llms", "studying");
    expect(getRecommendedNextResource(CURATED_RESOURCES, progress)?.id).toBe(
      "karpathy-intro-to-llms",
    );
    // Track deep ignores core studying item and picks first deep todo
    expect(getRecommendedNextResource(CURATED_RESOURCES, progress, "deep")?.id).toBe(
      "fastai-practical-deep-learning",
    );

    const allDone: ProgressMap = {};
    for (const item of CURATED_RESOURCES) {
      allDone[item.id] = "done";
    }
    expect(getRecommendedNextResource(CURATED_RESOURCES, allDone)).toBeNull();
  });

  it("computes getAdjacentResources across first, middle, last, and missing IDs", () => {
    const shuffled = [...CURATED_RESOURCES].reverse();

    const first = getAdjacentResources(shuffled, CURATED_RESOURCES[0]!.id);
    expect(first.index).toBe(0);
    expect(first.total).toBe(21);
    expect(first.previous).toBeNull();
    expect(first.next?.id).toBe(CURATED_RESOURCES[1]!.id);

    const middle = getAdjacentResources(shuffled, CURATED_RESOURCES[9]!.id);
    expect(middle.index).toBe(9);
    expect(middle.total).toBe(21);
    expect(middle.previous?.id).toBe(CURATED_RESOURCES[8]!.id);
    expect(middle.next?.id).toBe(CURATED_RESOURCES[10]!.id);

    const last = getAdjacentResources(shuffled, CURATED_RESOURCES[20]!.id);
    expect(last.index).toBe(20);
    expect(last.total).toBe(21);
    expect(last.previous?.id).toBe(CURATED_RESOURCES[19]!.id);
    expect(last.next).toBeNull();

    const missing = getAdjacentResources(shuffled, "non-existent");
    expect(missing).toEqual({
      previous: null,
      next: null,
      index: -1,
      total: 21,
    });
  });
});
