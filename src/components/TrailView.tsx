"use client";

import { formatMessage, type Dictionary } from "@/i18n";
import { getResourceStatus, getResourcesByStage } from "@/lib/roadmap";
import {
  STAGE_METADATA,
  type CuratedResource,
  type OverallProgressSummary,
  type ProgressMap,
  type StudyStatus,
} from "@/types/roadmap";
import { StatusMark } from "@/components/StatusMark";

type TrailViewProps = Readonly<{
  dictionary: Dictionary;
  resources: readonly CuratedResource[];
  progress: ProgressMap;
  overallProgress: OverallProgressSummary;
  onSelectResource: (resourceId: string) => void;
}>;

const LEGEND_ORDER: readonly StudyStatus[] = ["todo", "studying", "done"];

function formatIndex(order: number): string {
  return `#${String(order).padStart(2, "0")}`;
}

export function TrailView({
  dictionary,
  resources,
  progress,
  overallProgress,
  onSelectResource,
}: TrailViewProps) {
  return (
    <section className="page" aria-labelledby="trail-title" data-testid="trail-view">
      <h1 id="trail-title" className="page-title">
        {dictionary.tabs.trail}
      </h1>
      <p className="page-sub">{dictionary.ui.trailSubtitle}</p>

      <ul className="legend" aria-label={dictionary.ui.legendAria}>
        {LEGEND_ORDER.map((status) => (
          <li key={status} className="legend-item">
            <span className="status-mark" data-status={status} aria-hidden="true" />
            <span>{dictionary.status[status]}</span>
          </li>
        ))}
      </ul>

      <div className="trail-board" data-testid="kanban-board">
        {STAGE_METADATA.map((stage) => {
          const copy = dictionary.stages[stage.id];
          const summary = overallProgress.byStage[stage.id];
          const stageResources = getResourcesByStage(resources, stage.id);
          const donePercent =
            summary.total > 0 ? (summary.done / summary.total) * 100 : 0;
          const studyingPercent =
            summary.total > 0 ? (summary.studying / summary.total) * 100 : 0;

          return (
            <section
              key={stage.id}
              className="trail-col"
              aria-labelledby={`trail-col-${stage.id}`}
              data-testid={`kanban-column-${stage.id}`}
            >
              <div
                className="col-progress"
                role="progressbar"
                aria-label={`${dictionary.progress.stageTitle}: ${copy.title}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={summary.percentage}
                data-testid={`stage-progress-bar-${stage.id}`}
              >
                <span className="col-progress-done" style={{ width: `${donePercent}%` }} />
                <span
                  className="col-progress-studying"
                  style={{ width: `${studyingPercent}%` }}
                />
              </div>

              <div className="col-head">
                <span className="eyebrow">
                  {dictionary.detail.stageStepPrefix} {stage.order}
                </span>
                <span
                  className="mono count"
                  data-testid={`stage-count-${stage.id}`}
                  aria-label={formatMessage(dictionary.progress.completedOf, {
                    done: summary.done,
                    total: summary.total,
                  })}
                >
                  {summary.done}/{summary.total}
                </span>
              </div>
              <h2 id={`trail-col-${stage.id}`} className="col-title">
                {copy.title}
              </h2>

              <ul className="card-list">
                {stageResources.map((resource) => {
                  const status = getResourceStatus(progress, resource.id);
                  return (
                    <li key={resource.id}>
                      <button
                        type="button"
                        className="trail-card"
                        onClick={() => onSelectResource(resource.id)}
                        aria-haspopup="dialog"
                        data-testid={`trail-card-${resource.id}`}
                        data-resource-id={resource.id}
                        data-status={status}
                      >
                        <span className="mono trail-card-index">{formatIndex(resource.order)}</span>
                        <span className="trail-card-title">{resource.title}</span>
                        <StatusMark status={status} label={dictionary.status[status]} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </section>
  );
}
