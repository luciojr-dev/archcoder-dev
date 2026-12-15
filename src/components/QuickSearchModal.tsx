"use client";

import { useRef, useState } from "react";
import { formatMessage, type Dictionary } from "@/i18n";
import { getResourceStatus } from "@/lib/roadmap";
import {
  getLocalizedText,
  type CuratedResource,
  type Locale,
  type ProgressMap,
} from "@/types/roadmap";
import { CloseIcon, ExternalLinkIcon, SearchIcon } from "@/components/Icons";
import { StatusMark } from "@/components/StatusMark";
import { useDialog } from "@/components/useDialog";

type QuickSearchModalProps = Readonly<{
  isOpen: boolean;
  onClose: () => void;
  locale: Locale;
  dictionary: Dictionary;
  progress: ProgressMap;
  quickSearch: (query: string) => readonly CuratedResource[];
  onCycleStatus: (resourceId: string) => void;
  onOpenResource: (resourceId: string) => void;
}>;

export function QuickSearchModal(props: QuickSearchModalProps) {
  if (!props.isOpen) {
    return null;
  }
  return <QuickSearchDialog {...props} />;
}

function QuickSearchDialog({
  onClose,
  locale,
  dictionary,
  progress,
  quickSearch,
  onCycleStatus,
  onOpenResource,
}: QuickSearchModalProps) {
  const [query, setQuery] = useState("");
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useDialog(true, onClose, dialogRef, inputRef);

  const results = quickSearch(query);
  const trimmed = query.trim();

  return (
    <div
      className="overlay overlay--top"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      data-testid="quick-search-backdrop"
    >
      <div
        ref={dialogRef}
        className="search-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={dictionary.search.modalTitle}
        data-testid="quick-search-modal"
      >
        <div className="search-field">
          <SearchIcon />
          <input
            ref={inputRef}
            type="search"
            className="search-input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={dictionary.search.placeholder}
            aria-label={dictionary.search.modalTitle}
            autoComplete="off"
            enterKeyHint="search"
            data-testid="quick-search-input"
          />
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label={dictionary.search.close}
            data-testid="quick-search-close"
          >
            <CloseIcon />
          </button>
        </div>

        <p className="search-count" aria-live="polite" data-testid="quick-search-results-count">
          {formatMessage(dictionary.search.resultsLabel, { count: results.length })}
        </p>

        <ul className="search-results" data-testid="quick-search-results">
          {results.length === 0 ? (
            <li className="search-empty" data-testid="quick-search-empty">
              {trimmed.length > 0
                ? formatMessage(dictionary.emptyStates.noSearchResults, { query: trimmed })
                : dictionary.search.noResults}
            </li>
          ) : (
            results.map((resource) => {
              const status = getResourceStatus(progress, resource.id);
              return (
                <li
                  key={resource.id}
                  className="search-row"
                  data-testid={`search-result-${resource.id}`}
                >
                  <button
                    type="button"
                    className="search-row-main"
                    onClick={() => onOpenResource(resource.id)}
                    aria-label={`${dictionary.ui.viewDetails}: ${resource.title}`}
                    data-testid={`search-open-${resource.id}`}
                  >
                    <span className="search-row-title">
                      <span className="mono search-row-index">
                        #{String(resource.order).padStart(2, "0")}
                      </span>
                      {resource.title}
                    </span>
                    <span className="search-row-meta">
                      {resource.source} · {dictionary.formats[resource.format]} ·{" "}
                      {dictionary.stages[resource.stage].title}
                    </span>
                    <span className="search-row-why">
                      {getLocalizedText(resource.whyItMatters, locale)}
                    </span>
                  </button>

                  <div className="search-row-actions">
                    <button
                      type="button"
                      className="chip-btn"
                      onClick={() => onCycleStatus(resource.id)}
                      aria-label={`${dictionary.card.changeStatus}: ${resource.title} (${dictionary.status[status]})`}
                      data-testid={`search-status-${resource.id}`}
                      data-status={status}
                    >
                      <StatusMark status={status} label="" />
                      <span aria-hidden="true">{dictionary.status[status]}</span>
                    </button>
                    <a
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="icon-btn"
                      aria-label={`${dictionary.detail.openOriginalSource}: ${resource.title}`}
                      data-testid={`search-link-${resource.id}`}
                    >
                      <ExternalLinkIcon />
                    </a>
                  </div>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}
