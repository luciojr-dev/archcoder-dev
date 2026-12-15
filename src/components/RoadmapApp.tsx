"use client";

import { useCallback, useEffect, useState } from "react";
import { RoadmapProvider, useRoadmap } from "@/hooks/useRoadmapStore";
import { Header } from "@/components/Header";
import { TrailView } from "@/components/TrailView";
import { StageView } from "@/components/StageView";
import { ProgressView } from "@/components/ProgressView";
import { DetailPanel } from "@/components/DetailPanel";
import { QuickSearchModal } from "@/components/QuickSearchModal";
import { navTabToStageId, type NavTab } from "@/types/roadmap";

function RoadmapWorkbench() {
  const store = useRoadmap();
  const [searchOpen, setSearchOpen] = useState(false);

  const { hydrated, resolvedTheme, locale, dictionary } = store;
  const siteTitle = dictionary.meta.siteTitle;

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    document.documentElement.dataset.theme = resolvedTheme;
    document.documentElement.lang = locale;
    document.title = siteTitle;
  }, [hydrated, resolvedTheme, locale, siteTitle]);

  const { setSelectedResourceId } = store;

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSelectedResourceId(null);
        setSearchOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => {
      window.removeEventListener("keydown", handleGlobalKeyDown);
    };
  }, [setSelectedResourceId]);

  const { setActiveTab } = store;

  const handleSelectTab = useCallback(
    (tab: NavTab) => {
      setActiveTab(tab);
      setSelectedResourceId(null);
      document.documentElement.scrollTop = 0;
    },
    [setActiveTab, setSelectedResourceId],
  );

  const handleGoHome = useCallback(() => {
    setSearchOpen(false);
    handleSelectTab("trail");
  }, [handleSelectTab]);

  const handleOpenSearch = useCallback(() => {
    setSelectedResourceId(null);
    setSearchOpen(true);
  }, [setSelectedResourceId]);

  const handleOpenFromSearch = useCallback(
    (resourceId: string) => {
      setSearchOpen(false);
      setSelectedResourceId(resourceId);
    },
    [setSelectedResourceId],
  );

  const activeStage = navTabToStageId(store.activeTab);

  return (
    <>
      <Header
        dictionary={dictionary}
        locale={locale}
        theme={store.theme}
        activeTab={store.activeTab}
        onSelectTab={handleSelectTab}
        onGoHome={handleGoHome}
        onSelectLocale={store.setLocale}
        onSelectTheme={store.setTheme}
        onOpenSearch={handleOpenSearch}
      />

      <main>
        {store.activeTab === "trail" && (
          <TrailView
            dictionary={dictionary}
            resources={store.resources}
            progress={store.progress}
            overallProgress={store.overallProgress}
            onSelectResource={setSelectedResourceId}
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
            onToggleCompleted={store.toggleResourceCompleted}
          />
        )}

        {store.activeTab === "progress" && (
          <ProgressView
            dictionary={dictionary}
            overallProgress={store.overallProgress}
            onSelectTab={handleSelectTab}
            onExport={store.downloadExport}
            onImport={store.importJson}
            onReset={store.resetProgress}
          />
        )}
      </main>

      <footer className="site-footer">
        <p>{dictionary.footer.curatedNote}</p>
      </footer>

      <DetailPanel
        resource={store.selectedResource}
        dictionary={dictionary}
        locale={locale}
        progress={store.progress}
        onClose={() => setSelectedResourceId(null)}
        onBackToTrail={() => handleSelectTab("trail")}
        onSetStatus={store.setStatus}
        onToggleCompleted={store.toggleResourceCompleted}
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
