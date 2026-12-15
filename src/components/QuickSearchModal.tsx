"use client";

import { useEffect, useRef, useState } from "react";
import { formatMessage, type Dictionary } from "@/i18n";
import { getResourceStatus } from "@/lib/roadmap";
import {
  getLocalizedText,
  type CuratedResource,
  type Locale,
  type ProgressMap,
  type StudyStatus,
} from "@/types/roadmap";
import {
  BookOpenIcon,
  CheckCircleIcon,
  CircleDashedIcon,
  CloseIcon,
  ExternalLinkIcon,
  SearchIcon,
} from "@/components/Icons";

type QuickSearchModalProps = Readonly<{
  isOpen: boolean;
  onClose: () => void;
  locale: Locale;
  dictionary: Dictionary;
  progress: ProgressMap;
  quickSearch: (query: string) => readonly CuratedResource[];
  onCycleStatus: (resourceId: string) => void;
}>;

function StatusGlyph({ status }: Readonly<{ status: StudyStatus }>) {
  switch (status) {
    case "todo":
      return <CircleDashedIcon />;
    case "studying":
      return <BookOpenIcon />;
    case "done":
      return <CheckCircleIcon />;
  }
}

export function QuickSearchModal({
  isOpen,
  onClose,
  locale,
  dictionary,
  progress,
  quickSearch,
  onCycleStatus,
}: QuickSearchModalProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setQuery("");
      return;
    }

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 0);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const results = quickSearch(query);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      data-testid="quick-search-backdrop"
    >
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-search-title"
        data-testid="quick-search-modal"
      >
        <div className="modal-header">
          <h2 id="quick-search-title" className="modal-title">
            <SearchIcon />
            <span>{dictionary.search.modalTitle}</span>
          </h2>
          <button
            type="button"
            className="sketch-btn sketch-btn--ghost"
            onClick={onClose}
            aria-label={dictionary.search.close}
            data-testid="quick-search-close"
          >
            <CloseIcon />
            <span>{dictionary.search.close}</span>
          </button>
        </div>

        <div className="modal-search-box">
          <SearchIcon />
          <input
            ref={inputRef}
            type="search"
            className="modal-search-input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={dictionary.search.placeholder}
            aria-label={dictionary.search.modalTitle}
            data-testid="quick-search-input"
          />
          {query.trim().length > 0 && (
            <button
              type="button"
              className="sketch-btn sketch-btn--ghost"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              data-testid="quick-search-clear"
            >
              {dictionary.filters.clearFilters}
            </button>
          )}
        </div>

        <div className="modal-meta-row">
          <span data-testid="quick-search-results-count">
            {formatMessage(dictionary.search.resultsLabel, {
              count: results.length,
            })}
          </span>
          <span>{dictionary.search.shortcutHint}</span>
        </div>

        <div className="modal-results" data-testid="quick-search-results">
          {results.length === 0 ? (
            <p className="modal-empty" data-testid="quick-search-empty">
              {query.trim().length > 0
                ? formatMessage(dictionary.emptyStates.noSearchResults, {
                    query: query.trim(),
                  })
                : dictionary.search.noResults}
            </p>
          ) : (
            results.map((resource) => {
              const status = getResourceStatus(progress, resource.id);
              const stageCopy = dictionary.stages[resource.stage];
              return (
                <div
                  key={resource.id}
                  className="search-result-item"
                  data-testid={`search-result-${resource.id}`}
                >
                  <div className="search-result-info">
                    <div className="search-result-top">
                      <span className="card-order">#{resource.order}</span>
                      <span className="search-result-title">{resource.title}</span>
                      <span className={`format-badge format-badge--${resource.format}`}>
                        {dictionary.formats[resource.format]}
                      </span>
                      <span className={`stage-badge stage-badge--${resource.stage}`}>
                        {stageCopy.title}
                      </span>
                    </div>
                    <span className="search-result-source">{resource.source}</span>
                    <p className="search-result-why">
                      {getLocalizedText(resource.whyItMatters, locale)}
                    </p>
                  </div>

                  <div className="search-result-actions">
                    <button
                      type="button"
                      className={`status-cycle-btn status-cycle-btn--${status}`}
                      onClick={() => onCycleStatus(resource.id)}
                      aria-label={`${dictionary.card.changeStatus}: ${resource.title} (${dictionary.status[status]})`}
                      data-testid={`search-status-${resource.id}`}
                    >
                      <StatusGlyph status={status} />
                      <span>{dictionary.status[status]}</span>
                    </button>

                    <a
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sketch-btn"
                      data-testid={`search-link-${resource.id}`}
                    >
                      <span>{dictionary.card.openResource}</span>
                      <ExternalLinkIcon />
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
