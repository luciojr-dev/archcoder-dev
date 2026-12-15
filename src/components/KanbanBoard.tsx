"use client";

import type { Dictionary } from "@/i18n";
import type {
  CuratedResource,
  Locale,
  OverallProgressSummary,
  ProgressMap,
  StageId,
  StageMeta,
  StudyStatus,
} from "@/types/roadmap";
import { KanbanColumn } from "@/components/KanbanColumn";

type KanbanBoardProps = Readonly<{
  stages: readonly StageMeta[];
  groupedResources: Readonly<Record<StageId, readonly CuratedResource[]>>;
  overallProgress: OverallProgressSummary;
  progress: ProgressMap;
  locale: Locale;
  dictionary: Dictionary;
  visibleCount: number;
  hasActiveFilters: boolean;
  onSetStatus: (resourceId: string, status: StudyStatus) => void;
  onResetFilters: () => void;
}>;

export function KanbanBoard({
  stages,
  groupedResources,
  overallProgress,
  progress,
  locale,
  dictionary,
  visibleCount,
  hasActiveFilters,
  onSetStatus,
  onResetFilters,
}: KanbanBoardProps) {
  if (visibleCount === 0 && hasActiveFilters) {
    return (
      <section
        className="sketch-panel global-empty-state"
        aria-live="polite"
        data-testid="global-empty-state"
      >
        <p className="global-empty-title">
          {dictionary.emptyStates.noFilterMatches}
        </p>
        <button
          type="button"
          className="sketch-btn sketch-btn--primary"
          onClick={onResetFilters}
          data-testid="empty-state-reset-button"
        >
          {dictionary.emptyStates.resetFiltersCta}
        </button>
      </section>
    );
  }

  return (
    <section
      className="kanban-board"
      aria-label={dictionary.header.boardLabel}
      data-testid="kanban-board"
    >
      {stages.map((stage) => (
        <KanbanColumn
          key={stage.id}
          stage={stage}
          resources={groupedResources[stage.id]}
          stageProgress={overallProgress.byStage[stage.id]}
          progress={progress}
          locale={locale}
          dictionary={dictionary}
          onSetStatus={onSetStatus}
        />
      ))}
    </section>
  );
}
