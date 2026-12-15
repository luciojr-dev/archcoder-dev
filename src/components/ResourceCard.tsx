"use client";

import type { Dictionary } from "@/i18n";
import {
  STUDY_STATUSES,
  getLocalizedText,
  type CuratedResource,
  type Locale,
  type StudyStatus,
} from "@/types/roadmap";
import {
  BookOpenIcon,
  CheckCircleIcon,
  CircleDashedIcon,
  ExternalLinkIcon,
} from "@/components/Icons";

type ResourceCardProps = Readonly<{
  resource: CuratedResource;
  status: StudyStatus;
  locale: Locale;
  dictionary: Dictionary;
  onSetStatus: (resourceId: string, status: StudyStatus) => void;
}>;

function StatusIcon({ status }: Readonly<{ status: StudyStatus }>) {
  switch (status) {
    case "todo":
      return <CircleDashedIcon />;
    case "studying":
      return <BookOpenIcon />;
    case "done":
      return <CheckCircleIcon />;
  }
}

export function ResourceCard({
  resource,
  status,
  locale,
  dictionary,
  onSetStatus,
}: ResourceCardProps) {
  const levelText = getLocalizedText(resource.level, locale);
  const estimatedTimeText = getLocalizedText(resource.estimatedTime, locale);
  const whyText = getLocalizedText(resource.whyItMatters, locale);

  return (
    <article
      className={`resource-card resource-card--${status}`}
      data-testid={`resource-card-${resource.id}`}
      data-resource-id={resource.id}
      data-status={status}
    >
      <div className="card-meta-top">
        <div className="card-order-format">
          <span className="card-order">#{resource.order}</span>
          <span className={`format-badge format-badge--${resource.format}`}>
            {dictionary.formats[resource.format]}
          </span>
        </div>
        <div className="card-time-level">
          <span>{levelText}</span>
          <span aria-hidden="true">·</span>
          <span>{estimatedTimeText}</span>
        </div>
      </div>

      <h3 className="card-title">{resource.title}</h3>
      <p className="card-source">
        <span className="sr-only">{dictionary.card.sourceLabel}: </span>
        {resource.source}
      </p>

      <p className="card-why">{whyText}</p>

      <div className="card-link-row">
        <a
          href={resource.url}
          target="_blank"
          rel="noopener noreferrer"
          className="card-external-link"
          data-testid={`resource-link-${resource.id}`}
        >
          <span>{dictionary.card.openResource}</span>
          <ExternalLinkIcon />
        </a>
      </div>

      <div
        className="status-segment"
        role="group"
        aria-label={`${dictionary.card.changeStatus}: ${resource.title}`}
      >
        {STUDY_STATUSES.map((option) => (
          <button
            key={option}
            type="button"
            className={`status-option status-option--${option}`}
            aria-pressed={status === option}
            onClick={() => onSetStatus(resource.id, option)}
            data-testid={`status-${resource.id}-${option}`}
          >
            <StatusIcon status={option} />
            <span>{dictionary.status[option]}</span>
          </button>
        ))}
      </div>
    </article>
  );
}
