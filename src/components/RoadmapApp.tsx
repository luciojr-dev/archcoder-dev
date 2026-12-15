"use client";

import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { RoadmapProvider, useRoadmap } from "@/hooks/useRoadmapStore";
import { formatMessage, getDictionary } from "@/i18n";
import { Header } from "@/components/Header";
import { ProgressDashboard } from "@/components/ProgressDashboard";
import { FilterBar } from "@/components/FilterBar";
import { KanbanBoard } from "@/components/KanbanBoard";
import { QuickSearchModal } from "@/components/QuickSearchModal";
import { Footer } from "@/components/Footer";
import { CloseIcon } from "@/components/Icons";

type NoticeState =
  | Readonly<{
      kind: "success" | "error";
      message: string;
    }>
  | null;

function readFileAsText(file: File): Promise<string> {
  if (typeof file.text === "function") {
    return file.text();
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read file."));
    reader.readAsText(file);
  });
}

function RoadmapWorkbench() {
  const store = useRoadmap();
  const [searchOpen, setSearchOpen] = useState(false);
  const [notice, setNotice] = useState<NoticeState>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!store.hydrated) {
      return;
    }
    document.documentElement.dataset.theme = store.theme;
    document.documentElement.lang = store.locale;
    document.title = store.dictionary.meta.siteTitle;
  }, [store.hydrated, store.theme, store.locale, store.dictionary.meta.siteTitle]);

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => {
      window.removeEventListener("keydown", handleGlobalKeyDown);
    };
  }, []);

  const handleExport = useCallback(() => {
    const ok = store.downloadExport();
    if (ok) {
      setNotice({
        kind: "success",
        message: store.dictionary.dataTransfer.exportSuccess,
      });
    }
  }, [store]);

  const handleTriggerImport = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleImportFileChange = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) {
        return;
      }

      try {
        const rawJson = await readFileAsText(file);
        const result = store.importJson(rawJson);
        if (result.ok) {
          const targetDict = getDictionary(result.state.locale);
          setNotice({
            kind: "success",
            message: formatMessage(targetDict.dataTransfer.importSuccess, {
              count: result.importedCount,
            }),
          });
        } else {
          setNotice({
            kind: "error",
            message: store.dictionary.dataTransfer.importErrors[result.errorCode],
          });
        }
      } catch {
        setNotice({
          kind: "error",
          message: store.dictionary.dataTransfer.importErrors.INVALID_JSON,
        });
      }
    },
    [store],
  );

  const handleResetProgress = useCallback(() => {
    store.resetProgress();
    setNotice({
      kind: "success",
      message: store.dictionary.dataTransfer.resetSuccess,
    });
  }, [store]);

  return (
    <div className="app-shell">
      <Header
        dictionary={store.dictionary}
        locale={store.locale}
        theme={store.theme}
        onSelectLocale={store.setLocale}
        onToggleTheme={store.toggleTheme}
        onOpenSearch={() => setSearchOpen(true)}
        onExport={handleExport}
        onTriggerImport={handleTriggerImport}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        aria-label={store.dictionary.dataTransfer.importButton}
        onChange={handleImportFileChange}
        data-testid="import-file-input"
      />

      {notice && (
        <div
          className={`notice-banner notice-banner--${notice.kind}`}
          role={notice.kind === "error" ? "alert" : "status"}
          aria-live={notice.kind === "error" ? "assertive" : "polite"}
          data-testid="transfer-notice"
          data-notice-kind={notice.kind}
        >
          <span>{notice.message}</span>
          <button
            type="button"
            className="notice-dismiss"
            onClick={() => setNotice(null)}
            aria-label={store.dictionary.dataTransfer.dismissNotice}
            data-testid="dismiss-notice-button"
          >
            <CloseIcon />
          </button>
        </div>
      )}

      <main className="controls-stack">
        <ProgressDashboard
          dictionary={store.dictionary}
          overallProgress={store.overallProgress}
        />

        <FilterBar
          dictionary={store.dictionary}
          filters={store.filters}
          hasActiveFilters={store.hasActiveFilters}
          visibleCount={store.filteredResources.length}
          totalCount={store.resources.length}
          onSelectFormat={store.setFormatFilter}
          onSelectStatus={store.setStatusFilter}
          onClearFilters={store.resetFilters}
        />

        <KanbanBoard
          stages={store.stages}
          groupedResources={store.groupedFilteredResources}
          overallProgress={store.overallProgress}
          progress={store.progress}
          locale={store.locale}
          dictionary={store.dictionary}
          visibleCount={store.filteredResources.length}
          hasActiveFilters={store.hasActiveFilters}
          onSetStatus={store.setStatus}
          onResetFilters={store.resetFilters}
        />
      </main>

      <Footer
        dictionary={store.dictionary}
        onResetProgress={handleResetProgress}
      />

      <QuickSearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        locale={store.locale}
        dictionary={store.dictionary}
        progress={store.progress}
        quickSearch={store.quickSearch}
        onCycleStatus={store.cycleStatus}
      />
    </div>
  );
}

export function RoadmapApp() {
  return (
    <RoadmapProvider>
      <RoadmapWorkbench />
    </RoadmapProvider>
  );
}
