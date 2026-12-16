"use client";

import { useEffect, useRef } from "react";
import type { Dictionary } from "@/i18n";
import { getResourceStatus, type AdjacentResources } from "@/lib/roadmap";
import {
  STAGE_BY_ID,
  STUDY_STATUSES,
  getLocalizedText,
  type CuratedResource,
  type Locale,
  type ProgressMap,
  type StudyStatus,
} from "@/types/roadmap";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CloseIcon,
  ExternalLinkIcon,
} from "@/components/Icons";
import { useDialog } from "@/components/useDialog";

type DetailPanelProps = Readonly<{
  resource: CuratedResource | null;
  adjacent: AdjacentResources | null;
  dictionary: Dictionary;
  locale: Locale;
  progress: ProgressMap;
  onClose: () => void;
  onBackToTrail: () => void;
  onSetStatus: (resourceId: string, status: StudyStatus) => void;
  onToggleCompleted: (resourceId: string) => void;
  onNavigateResource: (resourceId: string) => void;
}>;

function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function DetailPanel({
  resource,
  adjacent,
  dictionary,
  locale,
  progress,
  onClose,
  onBackToTrail,
  onSetStatus,
  onToggleCompleted,
  onNavigateResource,
}: DetailPanelProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useDialog(resource !== null, onClose, dialogRef, closeRef);

  const resourceId = resource?.id ?? null;

  useEffect(() => {
    if (resourceId && dialogRef.current) {
      dialogRef.current.scrollTop = 0;
    }
  }, [resourceId]);

  if (!resource) {
    return null;
  }

  const status = getResourceStatus(progress, resource.id);
  const stage = STAGE_BY_ID[resource.stage];
  const index = `#${String(resource.order).padStart(2, "0")}`;
  const takeaways = resource.keyTakeaways[locale];
  const prevResource = adjacent?.previous ?? null;
  const nextResource = adjacent?.next ?? null;

  return (
    <div
      className="overlay"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      data-testid="detail-backdrop"
    >
      <div
        ref={dialogRef}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-title"
        data-testid="detail-panel"
        data-resource-id={resource.id}
      >
        <div className="sheet-grip" aria-hidden="true" />

        <div className="sheet-bar">
          <button
            type="button"
            className="link-btn"
            onClick={onBackToTrail}
            data-testid="detail-back"
          >
            <ArrowLeftIcon />
            <span>{dictionary.detail.backToTrail}</span>
          </button>
          <button
            ref={closeRef}
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label={dictionary.detail.closePanel}
            data-testid="detail-close"
          >
            <CloseIcon />
          </button>
        </div>

        <p className="detail-meta">
          <span>
            {dictionary.detail.stageStepPrefix} {stage.order}
          </span>
          <span className="mono">{index}</span>
          <span>{dictionary.formats[resource.format]}</span>
          <span data-testid="detail-track">{dictionary.tracks[resource.track]}</span>
          <span>{getLocalizedText(resource.level, locale)}</span>
          <span>{getLocalizedText(resource.estimatedTime, locale)}</span>
        </p>

        <h2 id="detail-title" className="detail-title">
          {resource.title}
        </h2>
        <p className="detail-source">{resource.source}</p>

        <p className="detail-why">{getLocalizedText(resource.whyItMatters, locale)}</p>

        {takeaways.length > 0 && (
          <section className="takeaways" aria-labelledby="detail-takeaways-title" data-testid="detail-takeaways">
            <h3 id="detail-takeaways-title" className="takeaways-title">
              {dictionary.pedagogy.keyTakeawaysTitle}
            </h3>
            <ul className="takeaways-list">
              {takeaways.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </section>
        )}

        <label className="check-card">
          <input
            type="checkbox"
            checked={status === "done"}
            onChange={() => onToggleCompleted(resource.id)}
            data-testid="detail-complete-checkbox"
          />
          <span>{dictionary.detail.markCompleted}</span>
        </label>

        <div
          className="status-group"
          role="group"
          aria-label={dictionary.card.changeStatus}
          data-testid="detail-status-group"
        >
          {STUDY_STATUSES.map((option) => (
            <button
              key={option}
              type="button"
              className="status-btn"
              aria-pressed={status === option}
              onClick={() => onSetStatus(resource.id, option)}
              data-testid={`detail-status-${option}`}
            >
              <span className="status-mark" data-status={option} aria-hidden="true" />
              <span>{dictionary.status[option]}</span>
            </button>
          ))}
        </div>

        <div className="cream-box cream-box--tight">
          <div className="source-row">
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="source-link"
              data-testid="detail-source-link"
            >
              <span>{dictionary.detail.openOriginalSource}</span>
              <ExternalLinkIcon />
            </a>
            {resource.sourceLanguage === "en" && (
              <span
                className="lang-badge mono"
                title={dictionary.pedagogy.sourceLangTooltip}
                data-testid="detail-source-lang"
              >
                {dictionary.pedagogy.sourceLangBadge}
              </span>
            )}
          </div>
          <p className="source-host mono">{hostnameOf(resource.url)}</p>
        </div>

        <nav className="detail-nav" aria-label="Resource navigation" data-testid="detail-nav">
          <button
            type="button"
            className="detail-nav-btn"
            disabled={!prevResource}
            onClick={() => prevResource && onNavigateResource(prevResource.id)}
            data-testid="detail-prev"
          >
            <ArrowLeftIcon />
            <span className="detail-nav-copy">
              <span className="detail-nav-label">{dictionary.pedagogy.previousResource}</span>
              {prevResource && (
                <span className="detail-nav-title">{prevResource.title}</span>
              )}
            </span>
          </button>

          <button
            type="button"
            className="detail-nav-btn detail-nav-btn--next"
            disabled={!nextResource}
            onClick={() => nextResource && onNavigateResource(nextResource.id)}
            data-testid="detail-next"
          >
            <span className="detail-nav-copy">
              <span className="detail-nav-label">{dictionary.pedagogy.nextResource}</span>
              {nextResource && (
                <span className="detail-nav-title">{nextResource.title}</span>
              )}
            </span>
            <ArrowRightIcon />
          </button>
        </nav>
      </div>
    </div>
  );
}
