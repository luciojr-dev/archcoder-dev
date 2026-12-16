import { CURATED_RESOURCES } from "@/data/resources";
import { getDictionary } from "@/i18n";
import {
  CuratedResource,
  Locale,
  OverallProgressSummary,
  ProgressMap,
  RoadmapFilters,
  STAGE_IDS,
  StageId,
  StageProgressSummary,
  StudyStatus,
  StudyTrack,
  setResourceStatus,
} from "@/types/roadmap";

export const DEFAULT_FILTERS: RoadmapFilters = {
  stage: "all",
  format: "all",
  status: "all",
  track: "all",
  query: "",
};

/**
 * Reads a resource's status safely, defaulting unknown or missing entries to "todo".
 */
export function getResourceStatus(
  progress: ProgressMap,
  resourceId: string,
): StudyStatus {
  return progress[resourceId] ?? "todo";
}

function toPercentage(done: number, total: number): number {
  if (total <= 0) {
    return 0;
  }
  return Math.round((done / total) * 100);
}

/**
 * Calculates counts and completion percentage for a single Kanban stage.
 */
export function calculateStageProgress(
  stage: StageId,
  progress: ProgressMap,
  resources: readonly CuratedResource[] = CURATED_RESOURCES,
): StageProgressSummary {
  const stageResources = resources.filter((item) => item.stage === stage);
  let todo = 0;
  let studying = 0;
  let done = 0;

  for (const item of stageResources) {
    const status = getResourceStatus(progress, item.id);
    if (status === "todo") {
      todo += 1;
    } else if (status === "studying") {
      studying += 1;
    } else {
      done += 1;
    }
  }

  const total = stageResources.length;
  return {
    stage,
    total,
    todo,
    studying,
    done,
    percentage: toPercentage(done, total),
  };
}

/**
 * Calculates overall roadmap completion metrics along with per-stage breakdowns.
 */
export function calculateOverallProgress(
  progress: ProgressMap,
  resources: readonly CuratedResource[] = CURATED_RESOURCES,
): OverallProgressSummary {
  const byStage: Record<StageId, StageProgressSummary> = {
    foundations: calculateStageProgress("foundations", progress, resources),
    architectures: calculateStageProgress("architectures", progress, resources),
    agents: calculateStageProgress("agents", progress, resources),
    production: calculateStageProgress("production", progress, resources),
  };

  let total = 0;
  let todo = 0;
  let studying = 0;
  let done = 0;

  for (const stageId of STAGE_IDS) {
    const summary = byStage[stageId];
    total += summary.total;
    todo += summary.todo;
    studying += summary.studying;
    done += summary.done;
  }

  return {
    total,
    todo,
    studying,
    done,
    percentage: toPercentage(done, total),
    byStage,
  };
}

/**
 * Normalizes text for accent- and case-insensitive search matching.
 */
export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/**
 * Matches a resource against whitespace-delimited search tokens in the active locale.
 */
export function matchesSearchQuery(
  resource: CuratedResource,
  query: string,
  locale: Locale,
): boolean {
  const normalizedQuery = normalizeSearchText(query);
  if (normalizedQuery.length === 0) {
    return true;
  }

  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) {
    return true;
  }

  const dict = getDictionary(locale);
  const stageCopy = dict.stages[resource.stage];
  const formatLabel = dict.formats[resource.format];

  const haystack = normalizeSearchText(
    [
      resource.title,
      resource.source,
      resource.format,
      formatLabel,
      resource.stage,
      stageCopy.title,
      resource.whyItMatters[locale],
      ...resource.keyTakeaways[locale],
      resource.level[locale],
      resource.estimatedTime[locale],
    ].join(" "),
  );

  return tokens.every((token) => haystack.includes(token));
}

/**
 * Applies stage, format, status, and text query filters to the resource list.
 */
export function filterResources(
  resources: readonly CuratedResource[],
  progress: ProgressMap,
  filters: RoadmapFilters,
  locale: Locale,
): readonly CuratedResource[] {
  return resources.filter((resource) => {
    if (filters.stage !== "all" && resource.stage !== filters.stage) {
      return false;
    }

    if (filters.format !== "all" && resource.format !== filters.format) {
      return false;
    }

    if (
      filters.status !== "all" &&
      getResourceStatus(progress, resource.id) !== filters.status
    ) {
      return false;
    }

    if (filters.track !== "all" && resource.track !== filters.track) {
      return false;
    }

    return matchesSearchQuery(resource, filters.query, locale);
  });
}

/**
 * Performs a standalone quick search (e.g. for the Ctrl+K command palette).
 */
export function searchResources(
  query: string,
  locale: Locale,
  resources: readonly CuratedResource[] = CURATED_RESOURCES,
): readonly CuratedResource[] {
  return resources.filter((resource) => matchesSearchQuery(resource, query, locale));
}

/**
 * Groups resources into an ordered map keyed by all four Kanban stages.
 */
export function groupResourcesByStage(
  resources: readonly CuratedResource[],
): Readonly<Record<StageId, readonly CuratedResource[]>> {
  const grouped: Record<StageId, CuratedResource[]> = {
    foundations: [],
    architectures: [],
    agents: [],
    production: [],
  };

  for (const resource of resources) {
    grouped[resource.stage].push(resource);
  }

  return grouped;
}

/**
 * Returns true when any filter criterion or search query differs from defaults.
 */
export function hasActiveFilters(filters: RoadmapFilters): boolean {
  return (
    filters.stage !== "all" ||
    filters.format !== "all" ||
    filters.status !== "all" ||
    filters.track !== "all" ||
    filters.query.trim().length > 0
  );
}

/**
 * Toggles a resource directly between "done" and "todo" for quick completion controls.
 */
export function toggleResourceDone(
  progress: ProgressMap,
  resourceId: string,
  validIds?: ReadonlySet<string>,
): ProgressMap {
  if (validIds && !validIds.has(resourceId)) {
    return progress;
  }

  const nextStatus: StudyStatus =
    getResourceStatus(progress, resourceId) === "done" ? "todo" : "done";
  return setResourceStatus(progress, resourceId, nextStatus, validIds);
}

/**
 * Returns all resources for a stage sorted ascending by canonical roadmap order.
 */
export function getResourcesByStage(
  resources: readonly CuratedResource[],
  stage: StageId,
): CuratedResource[] {
  return resources
    .filter((item) => item.stage === stage)
    .sort((a, b) => a.order - b.order);
}

/**
 * Selects the recommended next resource in canonical order:
 * prioritizes the first resource currently in "studying", else the first "todo".
 */
export function getRecommendedNextResource(
  resources: readonly CuratedResource[],
  progress: ProgressMap,
  trackFilter: StudyTrack | "all" = "all",
): CuratedResource | null {
  const candidates = resources
    .filter((item) => trackFilter === "all" || item.track === trackFilter)
    .sort((a, b) => a.order - b.order);

  const studying = candidates.find(
    (item) => getResourceStatus(progress, item.id) === "studying",
  );
  if (studying) {
    return studying;
  }

  return (
    candidates.find((item) => getResourceStatus(progress, item.id) === "todo") ??
    null
  );
}

export type AdjacentResources = Readonly<{
  previous: CuratedResource | null;
  next: CuratedResource | null;
  index: number;
  total: number;
}>;

/**
 * Returns previous and next neighbor resources in canonical order for DetailPanel navigation.
 */
export function getAdjacentResources(
  resources: readonly CuratedResource[],
  resourceId: string,
): AdjacentResources {
  const ordered = [...resources].sort((a, b) => a.order - b.order);
  const total = ordered.length;
  const index = ordered.findIndex((item) => item.id === resourceId);

  if (index === -1) {
    return {
      previous: null,
      next: null,
      index: -1,
      total,
    };
  }

  return {
    previous: index > 0 ? (ordered[index - 1] ?? null) : null,
    next: index < total - 1 ? (ordered[index + 1] ?? null) : null,
    index,
    total,
  };
}
