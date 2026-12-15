"use client";

import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { CURATED_RESOURCES, RESOURCE_ID_SET } from "@/data/resources";
import { Dictionary, getDictionary } from "@/i18n";
import {
  DEFAULT_FILTERS,
  calculateOverallProgress,
  filterResources,
  groupResourcesByStage,
  hasActiveFilters as checkActiveFilters,
  searchResources,
} from "@/lib/roadmap";
import {
  ImportResult,
  createDefaultPersistedState,
  createDefaultProgress,
  downloadProgressExport,
  loadPersistedState,
  parseAndValidateImport,
  savePersistedState,
  serializeProgressExport,
} from "@/lib/storage";
import {
  ContentFormat,
  CuratedResource,
  Locale,
  OverallProgressSummary,
  PersistedState,
  ProgressMap,
  RoadmapFilters,
  STAGE_METADATA,
  StageId,
  StageMeta,
  StudyStatus,
  ThemeMode,
  cycleResourceStatus,
  setResourceStatus,
} from "@/types/roadmap";

export type RoadmapStore = Readonly<{
  resources: readonly CuratedResource[];
  stages: readonly StageMeta[];
  hydrated: boolean;
  locale: Locale;
  theme: ThemeMode;
  dictionary: Dictionary;
  progress: ProgressMap;
  overallProgress: OverallProgressSummary;
  filters: RoadmapFilters;
  filteredResources: readonly CuratedResource[];
  groupedFilteredResources: Readonly<Record<StageId, readonly CuratedResource[]>>;
  hasActiveFilters: boolean;
  setStatus: (resourceId: string, status: StudyStatus) => void;
  cycleStatus: (resourceId: string) => void;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setStageFilter: (stage: StageId | "all") => void;
  setFormatFilter: (format: ContentFormat | "all") => void;
  setStatusFilter: (status: StudyStatus | "all") => void;
  setSearchQuery: (query: string) => void;
  resetFilters: () => void;
  quickSearch: (query: string) => readonly CuratedResource[];
  exportJson: () => string;
  downloadExport: () => boolean;
  importJson: (rawJson: string) => ImportResult;
  resetProgress: () => void;
}>;

const RoadmapContext = createContext<RoadmapStore | null>(null);

/**
 * Client-side roadmap store managing SSR-safe localStorage hydration,
 * PT/EN i18n, theme, Kanban progress, filters, search, and JSON import/export.
 */
export function useRoadmapStore(): RoadmapStore {
  const [persistedState, setPersistedState] = useState<PersistedState>(() =>
    createDefaultPersistedState(CURATED_RESOURCES),
  );
  const [hydrated, setHydrated] = useState(false);
  const [filters, setFilters] = useState<RoadmapFilters>(DEFAULT_FILTERS);

  useEffect(() => {
    const loaded = loadPersistedState(undefined, RESOURCE_ID_SET);
    setPersistedState(loaded);
    setHydrated(true);
  }, []);

  const commitState = useCallback(
    (updater: (prev: PersistedState) => PersistedState) => {
      setPersistedState((prev) => {
        const next = updater(prev);
        if (next !== prev) {
          savePersistedState(next);
        }
        return next;
      });
    },
    [],
  );

  const setStatus = useCallback(
    (resourceId: string, status: StudyStatus) => {
      commitState((prev) => {
        const nextProgress = setResourceStatus(
          prev.progress,
          resourceId,
          status,
          RESOURCE_ID_SET,
        );
        if (nextProgress === prev.progress) {
          return prev;
        }
        return { ...prev, progress: nextProgress };
      });
    },
    [commitState],
  );

  const cycleStatus = useCallback(
    (resourceId: string) => {
      commitState((prev) => {
        const nextProgress = cycleResourceStatus(
          prev.progress,
          resourceId,
          RESOURCE_ID_SET,
        );
        if (nextProgress === prev.progress) {
          return prev;
        }
        return { ...prev, progress: nextProgress };
      });
    },
    [commitState],
  );

  const setLocale = useCallback(
    (locale: Locale) => {
      commitState((prev) => (prev.locale === locale ? prev : { ...prev, locale }));
    },
    [commitState],
  );

  const toggleLocale = useCallback(() => {
    commitState((prev) => ({
      ...prev,
      locale: prev.locale === "pt" ? "en" : "pt",
    }));
  }, [commitState]);

  const setTheme = useCallback(
    (theme: ThemeMode) => {
      commitState((prev) => (prev.theme === theme ? prev : { ...prev, theme }));
    },
    [commitState],
  );

  const toggleTheme = useCallback(() => {
    commitState((prev) => ({
      ...prev,
      theme: prev.theme === "light" ? "dark" : "light",
    }));
  }, [commitState]);

  const setStageFilter = useCallback((stage: StageId | "all") => {
    setFilters((prev) => (prev.stage === stage ? prev : { ...prev, stage }));
  }, []);

  const setFormatFilter = useCallback((format: ContentFormat | "all") => {
    setFilters((prev) => (prev.format === format ? prev : { ...prev, format }));
  }, []);

  const setStatusFilter = useCallback((status: StudyStatus | "all") => {
    setFilters((prev) => (prev.status === status ? prev : { ...prev, status }));
  }, []);

  const setSearchQuery = useCallback((query: string) => {
    setFilters((prev) => (prev.query === query ? prev : { ...prev, query }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const quickSearch = useCallback(
    (query: string) => searchResources(query, persistedState.locale, CURATED_RESOURCES),
    [persistedState.locale],
  );

  const exportJson = useCallback(
    () => serializeProgressExport(persistedState),
    [persistedState],
  );

  const downloadExport = useCallback(
    () => downloadProgressExport(persistedState),
    [persistedState],
  );

  const importJson = useCallback(
    (rawJson: string): ImportResult => {
      const result = parseAndValidateImport(rawJson, RESOURCE_ID_SET);
      if (!result.ok) {
        return result;
      }

      commitState(() => result.state);
      return result;
    },
    [commitState],
  );

  const resetProgress = useCallback(() => {
    commitState((prev) => ({
      ...prev,
      progress: createDefaultProgress(CURATED_RESOURCES),
    }));
  }, [commitState]);

  const dictionary = useMemo(
    () => getDictionary(persistedState.locale),
    [persistedState.locale],
  );

  const overallProgress = useMemo(
    () => calculateOverallProgress(persistedState.progress, CURATED_RESOURCES),
    [persistedState.progress],
  );

  const filteredResources = useMemo(
    () =>
      filterResources(
        CURATED_RESOURCES,
        persistedState.progress,
        filters,
        persistedState.locale,
      ),
    [persistedState.progress, filters, persistedState.locale],
  );

  const groupedFilteredResources = useMemo(
    () => groupResourcesByStage(filteredResources),
    [filteredResources],
  );

  const hasFilters = useMemo(() => checkActiveFilters(filters), [filters]);

  return useMemo(
    () => ({
      resources: CURATED_RESOURCES,
      stages: STAGE_METADATA,
      hydrated,
      locale: persistedState.locale,
      theme: persistedState.theme,
      dictionary,
      progress: persistedState.progress,
      overallProgress,
      filters,
      filteredResources,
      groupedFilteredResources,
      hasActiveFilters: hasFilters,
      setStatus,
      cycleStatus,
      setLocale,
      toggleLocale,
      setTheme,
      toggleTheme,
      setStageFilter,
      setFormatFilter,
      setStatusFilter,
      setSearchQuery,
      resetFilters,
      quickSearch,
      exportJson,
      downloadExport,
      importJson,
      resetProgress,
    }),
    [
      hydrated,
      persistedState.locale,
      persistedState.theme,
      dictionary,
      persistedState.progress,
      overallProgress,
      filters,
      filteredResources,
      groupedFilteredResources,
      hasFilters,
      setStatus,
      cycleStatus,
      setLocale,
      toggleLocale,
      setTheme,
      toggleTheme,
      setStageFilter,
      setFormatFilter,
      setStatusFilter,
      setSearchQuery,
      resetFilters,
      quickSearch,
      exportJson,
      downloadExport,
      importJson,
      resetProgress,
    ],
  );
}

/**
 * Shared React Context provider exposing a single synchronized roadmap store across components.
 */
export function RoadmapProvider({ children }: Readonly<{ children: ReactNode }>) {
  const store = useRoadmapStore();
  return createElement(RoadmapContext.Provider, { value: store }, children);
}

/**
 * Consumes the nearest RoadmapProvider store instance.
 */
export function useRoadmap(): RoadmapStore {
  const context = useContext(RoadmapContext);
  if (!context) {
    throw new Error("useRoadmap must be used within a RoadmapProvider.");
  }
  return context;
}
