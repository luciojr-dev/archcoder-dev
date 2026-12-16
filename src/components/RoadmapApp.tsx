"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RoadmapProvider, useRoadmap } from "@/hooks/useRoadmapStore";
import { buildRoadmapUrlSearch, parseRoadmapUrlParams } from "@/lib/urlState";
import { Header } from "@/components/Header";
import { TrailView } from "@/components/TrailView";
import { StageView } from "@/components/StageView";
import { ProgressView } from "@/components/ProgressView";
import { DetailPanel } from "@/components/DetailPanel";
import { QuickSearchModal } from "@/components/QuickSearchModal";
import { navTabToStageId, type Locale, type NavTab } from "@/types/roadmap";

const GITHUB_REPO_URL = "https://github.com/luciojr-dev/archcoder-dev";

function writeBrowserUrl(
  next: { tab: NavTab; itemId: string | null; locale: Locale },
  mode: "push" | "replace",
): void {
  if (typeof window === "undefined") {
    return;
  }
  const search = buildRoadmapUrlSearch(next);
  const target = `${window.location.pathname}${search}${window.location.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (target === current) {
    return;
  }
  if (mode === "push") {
    window.history.pushState(null, "", target);
  } else {
    window.history.replaceState(null, "", target);
  }
}

function RoadmapWorkbench() {
  const store = useRoadmap();
  const [searchOpen, setSearchOpen] = useState(false);
  const urlInitializedRef = useRef(false);

  const {
    hydrated,
    resolvedTheme,
    locale,
    dictionary,
    activeTab,
    selectedResourceId,
    setActiveTab,
    setSelectedResourceId,
    setLocale,
    importJson,
  } = store;
  const siteTitle = dictionary.meta.siteTitle;

  // Apply URL deep-link parameters once after localStorage hydration
  useEffect(() => {
    if (!hydrated || urlInitializedRef.current) {
      return;
    }
    urlInitializedRef.current = true;

    const parsed = parseRoadmapUrlParams(window.location.search);
    if (parsed.tab) {
      setActiveTab(parsed.tab);
    }
    if (parsed.itemId) {
      setSelectedResourceId(parsed.itemId);
    }
    if (parsed.locale) {
      setLocale(parsed.locale);
    }
  }, [hydrated, setActiveTab, setSelectedResourceId, setLocale]);

  // Listen to browser Back / Forward navigation (popstate)
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseRoadmapUrlParams(window.location.search);
      setActiveTab(parsed.tab ?? "trail");
      setSelectedResourceId(parsed.itemId ?? null);
      if (parsed.locale) {
        setLocale(parsed.locale);
      }
      setSearchOpen(false);
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [setActiveTab, setSelectedResourceId, setLocale]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    document.documentElement.dataset.theme = resolvedTheme;
    document.documentElement.lang = locale;
    document.title = siteTitle;
  }, [hydrated, resolvedTheme, locale, siteTitle]);

  const handleSelectTab = useCallback(
    (tab: NavTab) => {
      setActiveTab(tab);
      setSelectedResourceId(null);
      writeBrowserUrl({ tab, itemId: null, locale }, "push");
      document.documentElement.scrollTop = 0;
    },
    [setActiveTab, setSelectedResourceId, locale],
  );

  const handleSelectResource = useCallback(
    (resourceId: string) => {
      setSelectedResourceId(resourceId);
      writeBrowserUrl({ tab: activeTab, itemId: resourceId, locale }, "push");
    },
    [setSelectedResourceId, activeTab, locale],
  );

  const handleNavigateDetail = useCallback(
    (resourceId: string) => {
      setSelectedResourceId(resourceId);
      writeBrowserUrl({ tab: activeTab, itemId: resourceId, locale }, "replace");
    },
    [setSelectedResourceId, activeTab, locale],
  );

  const handleCloseDetail = useCallback(() => {
    setSelectedResourceId(null);
    writeBrowserUrl({ tab: activeTab, itemId: null, locale }, "push");
  }, [setSelectedResourceId, activeTab, locale]);

  const handleSelectLocale = useCallback(
    (nextLocale: Locale) => {
      setLocale(nextLocale);
      writeBrowserUrl(
        { tab: activeTab, itemId: selectedResourceId, locale: nextLocale },
        "replace",
      );
    },
    [setLocale, activeTab, selectedResourceId],
  );

  const handleImportJson = useCallback(
    (rawJson: string) => {
      const result = importJson(rawJson);
      if (result.ok) {
        writeBrowserUrl(
          { tab: activeTab, itemId: selectedResourceId, locale: result.state.locale },
          "replace",
        );
      }
      return result;
    },
    [importJson, activeTab, selectedResourceId],
  );

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (selectedResourceId !== null) {
          setSelectedResourceId(null);
          writeBrowserUrl({ tab: activeTab, itemId: null, locale }, "replace");
        }
        setSearchOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => {
      window.removeEventListener("keydown", handleGlobalKeyDown);
    };
  }, [selectedResourceId, setSelectedResourceId, activeTab, locale]);

  const handleGoHome = useCallback(() => {
    setSearchOpen(false);
    handleSelectTab("trail");
  }, [handleSelectTab]);

  const handleOpenSearch = useCallback(() => {
    if (selectedResourceId !== null) {
      setSelectedResourceId(null);
      writeBrowserUrl({ tab: activeTab, itemId: null, locale }, "replace");
    }
    setSearchOpen(true);
  }, [selectedResourceId, setSelectedResourceId, activeTab, locale]);

  const handleOpenFromSearch = useCallback(
    (resourceId: string) => {
      setSearchOpen(false);
      handleSelectResource(resourceId);
    },
    [handleSelectResource],
  );

  const activeStage = navTabToStageId(activeTab);
  const adjacent = store.selectedResource
    ? store.getAdjacent(store.selectedResource.id)
    : null;

  return (
    <>
      <Header
        dictionary={dictionary}
        locale={locale}
        theme={store.theme}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onGoHome={handleGoHome}
        onSelectLocale={handleSelectLocale}
        onSelectTheme={store.setTheme}
        onOpenSearch={handleOpenSearch}
      />

      <main>
        {activeTab === "trail" && (
          <TrailView
            dictionary={dictionary}
            resources={store.resources}
            progress={store.progress}
            overallProgress={store.overallProgress}
            trackFilter={store.filters.track}
            recommendedNextResource={store.recommendedNextResource}
            onSelectTrack={store.setTrackFilter}
            onSelectResource={handleSelectResource}
            onSelectTab={handleSelectTab}
          />
        )}

        {activeStage && (
          <StageView
            key={activeStage}
            stageId={activeStage}
            dictionary={dictionary}
            locale={locale}
            resources={store.resources}
            progress={store.progress}
            stageProgress={store.overallProgress.byStage[activeStage]}
            trackFilter={store.filters.track}
            onSelectTrack={store.setTrackFilter}
            onToggleCompleted={store.toggleResourceCompleted}
            onSelectResource={handleSelectResource}
          />
        )}

        {activeTab === "progress" && (
          <ProgressView
            dictionary={dictionary}
            overallProgress={store.overallProgress}
            onSelectTab={handleSelectTab}
            onExport={store.downloadExport}
            onImport={handleImportJson}
            onReset={store.resetProgress}
          />
        )}
      </main>

      <footer className="site-footer" data-testid="site-footer">
        <p>{dictionary.footer.curatedNote}</p>
        <p className="footer-meta">
          <span data-testid="footer-privacy-note">{dictionary.footer.privacyNote}</span>
          <span aria-hidden="true"> · </span>
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link"
            aria-label={dictionary.footer.githubAriaLabel}
            data-testid="footer-github-link"
          >
            {dictionary.footer.githubLabel}
          </a>
        </p>
      </footer>

      <DetailPanel
        resource={store.selectedResource}
        adjacent={adjacent}
        dictionary={dictionary}
        locale={locale}
        progress={store.progress}
        onClose={handleCloseDetail}
        onBackToTrail={() => handleSelectTab("trail")}
        onSetStatus={store.setStatus}
        onToggleCompleted={store.toggleResourceCompleted}
        onNavigateResource={handleNavigateDetail}
      />

      <QuickSearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        locale={locale}
        dictionary={dictionary}
        progress={store.progress}
        quickSearch={store.quickSearch}
        onCycleStatus={store.cycleStatus}
        onOpenResource={handleOpenFromSearch}
      />
    </>
  );
}

export function RoadmapApp() {
  return (
    <RoadmapProvider>
      <RoadmapWorkbench />
    </RoadmapProvider>
  );
}
