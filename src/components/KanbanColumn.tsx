"use client";

import { formatMessage, type Dictionary } from "@/i18n";
import type {
  CuratedResource,
  Locale,
  ProgressMap,
  StageMeta,
  StageProgressSummary,
  StudyStatus,
} from "@/types/roadmap";
import { getResourceStatus } from "@/lib/roadmap";
import { ResourceCard } from "@/components/ResourceCard";

type KanbanColumnProps = Readonly<{
  stage: StageMeta;
  resources: readonly CuratedResource[];
  stageProgress: StageProgressSummary;
  progress: ProgressMap;
  locale: Locale;
  dictionary: Dictionary;
  onSetStatus: (resourceId: string, status: StudyStatus) => void;
}>;

export function KanbanColumn({
  stage,
  resources,
  stageProgress,
  progress,
  locale,
  dictionary,
  onSetStatus,
}: KanbanColumnProps) {
  const stageCopy = dictionary.stages[stage.id];
  const donePercent =
    stageProgress.total > 0 ? (stageProgress.done / stageProgress.total) * 100 : 0;
  const studyingPercent =
    stageProgress.total > 0
      ? (stageProgress.studying / stageProgress.total) * 100
      : 0;

  return (
    <section
      className="kanban-column"
      aria-labelledby={`stage-heading-${stage.id}`}
      data-testid={`kanban-column-${stage.id}`}
    >
      <div className="column-header">
        <div className="column-top-row">
          <span className={`stage-badge stage-badge--${stage.id}`}>
            {stageCopy.shortLabel}
          </span>
          <span className="column-count-pill" data-testid={`stage-count-${stage.id}`}>
            {stageProgress.done}/{stageProgress.total}
          </span>
        </div>

        <h2 id={`stage-heading-${stage.id}`} className="column-title">
          {stageCopy.title}
        </h2>
        <p className="column-subtitle">{stageCopy.subtitle}</p>

        <div className="column-progress-row">
          <div className="column-progress-meta">
            <span>{dictionary.progress.stageTitle}</span>
            <span data-testid={`stage-progress-percent-${stage.id}`}>
              {formatMessage(dictionary.progress.percentComplete, {
                percentage: stageProgress.percentage,
              })}
            </span>
          </div>
          <div
            className="progress-track progress-track--sm"
            role="progressbar"
            aria-label={`${dictionary.progress.stageTitle}: ${stageCopy.title}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={stageProgress.percentage}
            data-testid={`stage-progress-bar-${stage.id}`}
          >
            <div
              className="progress-fill-done"
              style={{ width: `${donePercent}%` }}
            />
            <div
              className="progress-fill-studying"
              style={{ width: `${studyingPercent}%` }}
            />
          </div>
        </div>
      </div>

      <div className="column-cards">
        {resources.length === 0 ? (
          <p className="column-empty" data-testid={`stage-empty-${stage.id}`}>
            {dictionary.emptyStates.noResourcesInStage}
          </p>
        ) : (
          resources.map((resource) => (
            <ResourceCard
              key={resource.id}
              resource={resource}
              status={getResourceStatus(progress, resource.id)}
              locale={locale}
              dictionary={dictionary}
              onSetStatus={onSetStatus}
            />
          ))
        )}
      </div>
    </section>
  );
}
