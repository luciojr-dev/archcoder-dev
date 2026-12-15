"use client";

import { formatMessage, type Dictionary } from "@/i18n";
import type { OverallProgressSummary } from "@/types/roadmap";

type ProgressDashboardProps = Readonly<{
  dictionary: Dictionary;
  overallProgress: OverallProgressSummary;
}>;

export function ProgressDashboard({
  dictionary,
  overallProgress,
}: ProgressDashboardProps) {
  const { done, studying, todo, total, percentage } = overallProgress;
  const donePercent = total > 0 ? (done / total) * 100 : 0;
  const studyingPercent = total > 0 ? (studying / total) * 100 : 0;

  return (
    <section
      className="sketch-panel progress-panel"
      aria-label={dictionary.progress.overallTitle}
      data-testid="overall-progress-section"
    >
      <div className="progress-header">
        <div className="progress-title-group">
          <h2 className="progress-title">{dictionary.progress.overallTitle}</h2>
          <span className="progress-percent-badge" data-testid="overall-progress-percentage">
            {formatMessage(dictionary.progress.percentComplete, { percentage })}
          </span>
        </div>

        <div className="progress-metrics">
          <span className="metric-chip" data-testid="overall-done-count">
            <span className="metric-dot metric-dot--done" aria-hidden="true" />
            {formatMessage(dictionary.progress.completedOf, { done, total })}
          </span>
          <span className="metric-chip" data-testid="overall-studying-count">
            <span className="metric-dot metric-dot--studying" aria-hidden="true" />
            {formatMessage(dictionary.progress.studyingCount, { count: studying })}
          </span>
          <span className="metric-chip" data-testid="overall-todo-count">
            <span className="metric-dot metric-dot--todo" aria-hidden="true" />
            {formatMessage(dictionary.progress.todoCount, { count: todo })}
          </span>
        </div>
      </div>

      <div
        className="progress-track"
        role="progressbar"
        aria-label={dictionary.progress.overallTitle}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
        data-testid="overall-progress-bar"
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
    </section>
  );
}
