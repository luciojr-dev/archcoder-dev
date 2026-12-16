"use client";

import { formatMessage, type Dictionary } from "@/i18n";
import { getResourceStatus, getResourcesByStage } from "@/lib/roadmap";
import {
  STAGE_METADATA,
  stageIdToNavTab,
  type CuratedResource,
  type NavTab,
  type OverallProgressSummary,
  type ProgressMap,
  type StudyStatus,
  type StudyTrack,
} from "@/types/roadmap";
import { ArrowRightIcon } from "@/components/Icons";
import { StatusMark } from "@/components/StatusMark";
import { TrackFilter } from "@/components/TrackFilter";

type TrailViewProps = Readonly<{
  dictionary: Dictionary;
  resources: readonly CuratedResource[];
  progress: ProgressMap;
  overallProgress: OverallProgressSummary;
  trackFilter: StudyTrack | "all";
  recommendedNextResource: CuratedResource | null;
  onSelectTrack: (track: StudyTrack | "all") => void;
  onSelectResource: (resourceId: string) => void;
  onSelectTab: (tab: NavTab) => void;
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
  trackFilter,
  recommendedNextResource,
  onSelectTrack,
  onSelectResource,
  onSelectTab,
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

      <div className="trail-toolbar">
        {recommendedNextResource ? (
          <button
            type="button"
            className="up-next-cta"
            onClick={() => onSelectResource(recommendedNextResource.id)}
            aria-haspopup="dialog"
            data-testid="up-next-cta"
          >
            <span className="mono up-next-index">
              {formatIndex(recommendedNextResource.order)}
            </span>
            <span className="up-next-label">
              {formatMessage(dictionary.pedagogy.upNextCta, {
                title: recommendedNextResource.title,
              })}
            </span>
            <ArrowRightIcon />
          </button>
        ) : (
          <p className="all-done-pill" data-testid="all-completed-banner">
            <span className="status-mark" data-status="done" aria-hidden="true" />
            <span>{dictionary.pedagogy.allCompleted}</span>
          </p>
        )}

        <TrackFilter
          dictionary={dictionary}
          value={trackFilter}
          onChange={onSelectTrack}
        />
      </div>

      <div className="trail-board" data-testid="kanban-board">
        {STAGE_METADATA.map((stage) => {
          const copy = dictionary.stages[stage.id];
          const summary = overallProgress.byStage[stage.id];
          const allStageResources = getResourcesByStage(resources, stage.id);
          const stageResources =
            trackFilter === "all"
              ? allStageResources
              : allStageResources.filter((item) => item.track === trackFilter);

          const visibleTotal = stageResources.length;
          const visibleDone =
            trackFilter === "all"
              ? summary.done
              : stageResources.filter(
                  (item) => getResourceStatus(progress, item.id) === "done",
                ).length;
          const visibleStudying =
            trackFilter === "all"
              ? summary.studying
              : stageResources.filter(
                  (item) => getResourceStatus(progress, item.id) === "studying",
                ).length;
          const visiblePct =
            visibleTotal > 0 ? Math.round((visibleDone / visibleTotal) * 100) : 0;
          const donePercent = visibleTotal > 0 ? (visibleDone / visibleTotal) * 100 : 0;
          const studyingPercent =
            visibleTotal > 0 ? (visibleStudying / visibleTotal) * 100 : 0;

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
                aria-valuenow={visiblePct}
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
                    done: visibleDone,
                    total: visibleTotal,
                  })}
                >
                  {visibleDone}/{visibleTotal}
                </span>
              </div>
              <h2 id={`trail-col-${stage.id}`} className="col-title">
                <button
                  type="button"
                  className="col-title-btn"
                  onClick={() => onSelectTab(stageIdToNavTab(stage.id))}
                  aria-label={formatMessage(dictionary.pedagogy.openStageTab, {
                    stage: copy.title,
                  })}
                  data-testid={`stage-header-link-${stage.id}`}
                >
                  <span>{copy.title}</span>
                  <span className="col-title-arrow" aria-hidden="true">
                    →
                  </span>
                </button>
              </h2>

              <ul className="card-list">
                {stageResources.map((resource) => {
                  const status = getResourceStatus(progress, resource.id);
                  const isRecommended = recommendedNextResource?.id === resource.id;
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
                        data-track={resource.track}
                        data-recommended={isRecommended ? "true" : undefined}
                      >
                        <span className="mono trail-card-index">{formatIndex(resource.order)}</span>
                        <span className="trail-card-content">
                          <span className="trail-card-title">{resource.title}</span>
                          {isRecommended && (
                            <span className="up-next-tag" data-testid="up-next-badge">
                              {dictionary.pedagogy.upNextBadge}
                            </span>
                          )}
                        </span>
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
