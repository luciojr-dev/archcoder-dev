"use client";

import { useState } from "react";
import { formatMessage, type Dictionary } from "@/i18n";
import { getResourceStatus, getResourcesByStage } from "@/lib/roadmap";
import {
  CONTENT_FORMATS,
  STAGE_BY_ID,
  getLocalizedText,
  type ContentFormat,
  type CuratedResource,
  type Locale,
  type ProgressMap,
  type StageId,
  type StageProgressSummary,
  type StudyTrack,
} from "@/types/roadmap";
import { TrackFilter } from "@/components/TrackFilter";

type StageViewProps = Readonly<{
  stageId: StageId;
  dictionary: Dictionary;
  locale: Locale;
  resources: readonly CuratedResource[];
  progress: ProgressMap;
  stageProgress: StageProgressSummary;
  trackFilter: StudyTrack | "all";
  onSelectTrack: (track: StudyTrack | "all") => void;
  onToggleCompleted: (resourceId: string) => void;
  onSelectResource: (resourceId: string) => void;
}>;

export function StageView({
  stageId,
  dictionary,
  locale,
  resources,
  progress,
  stageProgress,
  trackFilter,
  onSelectTrack,
  onToggleCompleted,
  onSelectResource,
}: StageViewProps) {
  const [format, setFormat] = useState<ContentFormat | "all">("all");

  const copy = dictionary.stages[stageId];
  const stageResources = getResourcesByStage(resources, stageId);
  const trackFiltered =
    trackFilter === "all"
      ? stageResources
      : stageResources.filter((resource) => resource.track === trackFilter);
  const availableFormats = CONTENT_FORMATS.filter((candidate) =>
    stageResources.some((resource) => resource.format === candidate),
  );
  const visibleResources =
    format === "all"
      ? trackFiltered
      : trackFiltered.filter((resource) => resource.format === format);

  const donePercent =
    stageProgress.total > 0 ? (stageProgress.done / stageProgress.total) * 100 : 0;
  const studyingPercent =
    stageProgress.total > 0 ? (stageProgress.studying / stageProgress.total) * 100 : 0;

  return (
    <section
      className="page"
      aria-labelledby="stage-title"
      data-testid={`stage-view-${stageId}`}
    >
      <p className="eyebrow eyebrow--center">
        {dictionary.detail.stageStepPrefix} {STAGE_BY_ID[stageId].order}
      </p>
      <h1 id="stage-title" className="page-title">
        {copy.title}
      </h1>
      <p className="page-sub">{copy.subtitle}</p>

      <div className="stage-progress">
        <span className="stage-progress-text" data-testid="stage-view-progress-text">
          {formatMessage(dictionary.progress.completedOf, {
            done: stageProgress.done,
            total: stageProgress.total,
          })}
          {" · "}
          <span data-testid="stage-view-studying-text">
            {formatMessage(dictionary.pedagogy.studyingInline, {
              count: stageProgress.studying,
            })}
          </span>
        </span>
        <div
          className="thin-bar"
          role="progressbar"
          aria-label={`${dictionary.progress.stageTitle}: ${copy.title}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={stageProgress.percentage}
        >
          <span className="thin-bar-done" style={{ width: `${donePercent}%` }} />
          <span className="thin-bar-studying" style={{ width: `${studyingPercent}%` }} />
        </div>
      </div>

      <div className="stage-filters">
        <TrackFilter
          dictionary={dictionary}
          value={trackFilter}
          onChange={onSelectTrack}
        />

        <div
          className="pill-row"
          role="group"
          aria-label={dictionary.filters.formatLabel}
          data-testid="format-filter"
        >
          <button
            type="button"
            className="pill"
            aria-pressed={format === "all"}
            onClick={() => setFormat("all")}
            data-testid="format-filter-all"
          >
            {dictionary.ui.filterAll}
          </button>
          {availableFormats.map((candidate) => (
            <button
              key={candidate}
              type="button"
              className="pill"
              aria-pressed={format === candidate}
              onClick={() => setFormat(candidate)}
              data-testid={`format-filter-${candidate}`}
            >
              {dictionary.formats[candidate]}
            </button>
          ))}
        </div>
      </div>

      <div className="cream-box">
        <h2 className="cream-title">{dictionary.detail.curatedChoicesTitle}</h2>
        <ul className="resource-list" data-testid="resource-list">
          {visibleResources.map((resource) => {
            const status = getResourceStatus(progress, resource.id);
            const isDone = status === "done";
            return (
              <li
                key={resource.id}
                className="resource-item"
                data-testid={`resource-item-${resource.id}`}
                data-resource-id={resource.id}
                data-status={status}
                data-track={resource.track}
              >
                <label className="check-hit">
                  <input
                    type="checkbox"
                    checked={isDone}
                    onChange={() => onToggleCompleted(resource.id)}
                    aria-label={`${dictionary.detail.markCompleted}: ${resource.title}`}
                    data-testid={`stage-check-${resource.id}`}
                  />
                </label>
                <div className="resource-body">
                  <p className="resource-line">
                    <a
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="resource-link"
                      data-testid={`resource-link-${resource.id}`}
                    >
                      {resource.title}
                    </a>
                    {resource.sourceLanguage === "en" && (
                      <span
                        className="lang-badge mono"
                        title={dictionary.pedagogy.sourceLangTooltip}
                        data-testid={`stage-source-lang-${resource.id}`}
                      >
                        {dictionary.pedagogy.sourceLangBadge}
                      </span>
                    )}
                    <span className="resource-meta">
                      {" "}
                      · {resource.source} · {dictionary.formats[resource.format]} ·{" "}
                      {dictionary.tracks[resource.track]} ·{" "}
                      {getLocalizedText(resource.estimatedTime, locale)}
                    </span>
                    {status === "studying" && (
                      <span className="studying-tag">{dictionary.status.studying}</span>
                    )}
                  </p>
                  <p className="resource-why">{getLocalizedText(resource.whyItMatters, locale)}</p>
                  <button
                    type="button"
                    className="inline-detail-btn"
                    onClick={() => onSelectResource(resource.id)}
                    aria-haspopup="dialog"
                    aria-label={`${dictionary.pedagogy.openDetails}: ${resource.title}`}
                    data-testid={`stage-details-${resource.id}`}
                  >
                    {dictionary.pedagogy.openDetails} →
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
        {visibleResources.length === 0 && (
          <p className="empty-note">{dictionary.emptyStates.noFilterMatches}</p>
        )}
      </div>
    </section>
  );
}
