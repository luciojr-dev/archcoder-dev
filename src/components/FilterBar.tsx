"use client";

import { formatMessage, type Dictionary } from "@/i18n";
import {
  CONTENT_FORMATS,
  STUDY_STATUSES,
  type ContentFormat,
  type RoadmapFilters,
  type StudyStatus,
} from "@/types/roadmap";
import { CloseIcon, FilterIcon } from "@/components/Icons";

type FilterBarProps = Readonly<{
  dictionary: Dictionary;
  filters: RoadmapFilters;
  hasActiveFilters: boolean;
  visibleCount: number;
  totalCount: number;
  onSelectFormat: (format: ContentFormat | "all") => void;
  onSelectStatus: (status: StudyStatus | "all") => void;
  onClearFilters: () => void;
}>;

export function FilterBar({
  dictionary,
  filters,
  hasActiveFilters,
  visibleCount,
  totalCount,
  onSelectFormat,
  onSelectStatus,
  onClearFilters,
}: FilterBarProps) {
  const activeFilterCount =
    (filters.stage !== "all" ? 1 : 0) +
    (filters.format !== "all" ? 1 : 0) +
    (filters.status !== "all" ? 1 : 0) +
    (filters.query.trim().length > 0 ? 1 : 0);

  return (
    <section
      className="sketch-panel filter-bar"
      aria-label={`${dictionary.filters.formatLabel} & ${dictionary.filters.statusLabel}`}
      data-testid="filter-bar"
    >
      <div className="filter-groups">
        <div
          className="filter-group"
          role="group"
          aria-label={dictionary.filters.formatLabel}
        >
          <span className="filter-label">
            <FilterIcon />
            {dictionary.filters.formatLabel}:
          </span>
          <button
            type="button"
            className="filter-pill"
            aria-pressed={filters.format === "all"}
            onClick={() => onSelectFormat("all")}
            data-testid="filter-format-all"
          >
            {dictionary.filters.allFormats}
          </button>
          {CONTENT_FORMATS.map((format) => (
            <button
              key={format}
              type="button"
              className="filter-pill"
              aria-pressed={filters.format === format}
              onClick={() =>
                onSelectFormat(filters.format === format ? "all" : format)
              }
              data-testid={`filter-format-${format}`}
            >
              {dictionary.formats[format]}
            </button>
          ))}
        </div>

        <div
          className="filter-group"
          role="group"
          aria-label={dictionary.filters.statusLabel}
        >
          <span className="filter-label">{dictionary.filters.statusLabel}:</span>
          <button
            type="button"
            className="filter-pill"
            aria-pressed={filters.status === "all"}
            onClick={() => onSelectStatus("all")}
            data-testid="filter-status-all"
          >
            {dictionary.filters.allStatuses}
          </button>
          {STUDY_STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              className="filter-pill"
              aria-pressed={filters.status === status}
              onClick={() =>
                onSelectStatus(filters.status === status ? "all" : status)
              }
              data-testid={`filter-status-${status}`}
            >
              {dictionary.status[status]}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-summary">
        <span className="results-counter" data-testid="filtered-results-count">
          {formatMessage(dictionary.filters.resultsCount, {
            count: visibleCount,
            total: totalCount,
          })}
        </span>

        {hasActiveFilters && (
          <>
            <span className="active-filters-badge" data-testid="active-filters-badge">
              {formatMessage(dictionary.filters.activeCount, {
                count: activeFilterCount,
              })}
            </span>
            <button
              type="button"
              className="sketch-btn sketch-btn--ghost"
              onClick={onClearFilters}
              data-testid="clear-filters-button"
            >
              <CloseIcon />
              <span>{dictionary.filters.clearFilters}</span>
            </button>
          </>
        )}
      </div>
    </section>
  );
}
