"use client";

import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  CURATED_RESOURCES,
  RESOURCE_BY_ID,
  RESOURCE_ID_SET,
} from "@/data/resources";
import { Dictionary, getDictionary } from "@/i18n";
import {
  AdjacentResources,
  DEFAULT_FILTERS,
  calculateOverallProgress,
  filterResources,
  getAdjacentResources,
  getRecommendedNextResource,
  groupResourcesByStage,
  hasActiveFilters as checkActiveFilters,
  searchResources,
  toggleResourceDone,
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
  NavTab,
  OverallProgressSummary,
  PersistedState,
  ProgressMap,
  ResolvedTheme,
  RoadmapFilters,
  STAGE_METADATA,
  StageId,
  StageMeta,
  StudyStatus,
  StudyTrack,
  ThemeMode,
  cycleResourceStatus,
  resolveThemeMode,
  setResourceStatus,
} from "@/types/roadmap";

export type RoadmapStore = Readonly<{
  resources: readonly CuratedResource[];
  stages: readonly StageMeta[];
  hydrated: boolean;
  locale: Locale;
  theme: ThemeMode;
  resolvedTheme: ResolvedTheme;
  activeTab: NavTab;
  selectedResourceId: string | null;
  selectedResource: CuratedResource | null;
  recommendedNextResource: CuratedResource | null;
  dictionary: Dictionary;
  progress: ProgressMap;
  overallProgress: OverallProgressSummary;
  filters: RoadmapFilters;
  filteredResources: readonly CuratedResource[];
  groupedFilteredResources: Readonly<Record<StageId, readonly CuratedResource[]>>;
  hasActiveFilters: boolean;
  getAdjacent: (
    resourceId: string,
    list?: readonly CuratedResource[],
  ) => AdjacentResources;
  setStatus: (resourceId: string, status: StudyStatus) => void;
  cycleStatus: (resourceId: string) => void;
  toggleResourceCompleted: (resourceId: string) => void;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setActiveTab: (tab: NavTab) => void;
  setSelectedResourceId: (resourceId: string | null) => void;
  setStageFilter: (stage: StageId | "all") => void;
  setFormatFilter: (format: ContentFormat | "all") => void;
  setStatusFilter: (status: StudyStatus | "all") => void;
  setTrackFilter: (track: StudyTrack | "all") => void;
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
 * PT/EN i18n, triple theme (light/system/dark), tab navigation, card detail selection,
 * Kanban progress, filters, search, and JSON import/export.
 */
export function useRoadmapStore(): RoadmapStore {
  const [persistedState, setPersistedState] = useState<PersistedState>(() =>
    createDefaultPersistedState(CURATED_RESOURCES),
  );
  const stateRef = useRef<PersistedState>(persistedState);
  const [hydrated, setHydrated] = useState(false);
  const [systemPrefersDark, setSystemPrefersDark] = useState(false);
  const [activeTab, setActiveTabState] = useState<NavTab>("trail");
  const [selectedResourceId, setSelectedResourceIdState] = useState<string | null>(
    null,
  );
  const [filters, setFilters] = useState<RoadmapFilters>(DEFAULT_FILTERS);

  useEffect(() => {
    const loaded = loadPersistedState(undefined, RESOURCE_ID_SET);
    stateRef.current = loaded;
    setPersistedState(loaded);
    setHydrated(true);

    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemPrefersDark(Boolean(mediaQuery.matches));

    const handleMediaChange = (event: MediaQueryListEvent) => {
      setSystemPrefersDark(event.matches);
    };

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleMediaChange);
      return () => {
        mediaQuery.removeEventListener("change", handleMediaChange);
      };
    }

    if (typeof mediaQuery.addListener === "function") {
      mediaQuery.addListener(handleMediaChange);
      return () => {
        mediaQuery.removeListener(handleMediaChange);
      };
    }
  }, []);

  const commitState = useCallback(
    (updater: (prev: PersistedState) => PersistedState) => {
      const prev = stateRef.current;
      const next = updater(prev);
      if (next === prev) {
        return;
      }
      stateRef.current = next;
      savePersistedState(next);
      setPersistedState(next);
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

  const toggleResourceCompleted = useCallback(
    (resourceId: string) => {
      commitState((prev) => {
        const nextProgress = toggleResourceDone(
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
    commitState((prev) => {
      const currentResolved = resolveThemeMode(prev.theme, systemPrefersDark);
      return {
        ...prev,
        theme: currentResolved === "dark" ? "light" : "dark",
      };
    });
  }, [commitState, systemPrefersDark]);

  const setActiveTab = useCallback((tab: NavTab) => {
    setActiveTabState(tab);
  }, []);

  const setSelectedResourceId = useCallback((resourceId: string | null) => {
    if (resourceId === null) {
      setSelectedResourceIdState(null);
      return;
    }
    setSelectedResourceIdState(RESOURCE_ID_SET.has(resourceId) ? resourceId : null);
  }, []);

  const setStageFilter = useCallback((stage: StageId | "all") => {
    setFilters((prev) => (prev.stage === stage ? prev : { ...prev, stage }));
  }, []);

  const setFormatFilter = useCallback((format: ContentFormat | "all") => {
    setFilters((prev) => (prev.format === format ? prev : { ...prev, format }));
  }, []);

  const setStatusFilter = useCallback((status: StudyStatus | "all") => {
    setFilters((prev) => (prev.status === status ? prev : { ...prev, status }));
  }, []);

  const setTrackFilter = useCallback((track: StudyTrack | "all") => {
    setFilters((prev) => (prev.track === track ? prev : { ...prev, track }));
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

  const resolvedTheme = useMemo(
    () => resolveThemeMode(persistedState.theme, systemPrefersDark),
    [persistedState.theme, systemPrefersDark],
  );

  const selectedResource = useMemo(
    () =>
      selectedResourceId
        ? (RESOURCE_BY_ID.get(selectedResourceId) ?? null)
        : null,
    [selectedResourceId],
  );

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

  const recommendedNextResource = useMemo(
    () =>
      getRecommendedNextResource(
        CURATED_RESOURCES,
        persistedState.progress,
        filters.track,
      ),
    [persistedState.progress, filters.track],
  );

  const getAdjacent = useCallback(
    (
      resourceId: string,
      list: readonly CuratedResource[] = CURATED_RESOURCES,
    ): AdjacentResources => getAdjacentResources(list, resourceId),
    [],
  );

  return useMemo(
    () => ({
      resources: CURATED_RESOURCES,
      stages: STAGE_METADATA,
      hydrated,
      locale: persistedState.locale,
      theme: persistedState.theme,
      resolvedTheme,
      activeTab,
      selectedResourceId,
      selectedResource,
      recommendedNextResource,
      dictionary,
      progress: persistedState.progress,
      overallProgress,
      filters,
      filteredResources,
      groupedFilteredResources,
      hasActiveFilters: hasFilters,
      getAdjacent,
      setStatus,
      cycleStatus,
      toggleResourceCompleted,
      setLocale,
      toggleLocale,
      setTheme,
      toggleTheme,
      setActiveTab,
      setSelectedResourceId,
      setStageFilter,
      setFormatFilter,
      setStatusFilter,
      setTrackFilter,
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
      resolvedTheme,
      activeTab,
      selectedResourceId,
      selectedResource,
      recommendedNextResource,
      dictionary,
      persistedState.progress,
      overallProgress,
      filters,
      filteredResources,
      groupedFilteredResources,
      hasFilters,
      getAdjacent,
      setStatus,
      cycleStatus,
      toggleResourceCompleted,
      setLocale,
      toggleLocale,
      setTheme,
      toggleTheme,
      setActiveTab,
      setSelectedResourceId,
      setStageFilter,
      setFormatFilter,
      setStatusFilter,
      setTrackFilter,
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
