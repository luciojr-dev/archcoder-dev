"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { formatMessage, getDictionary, type Dictionary } from "@/i18n";
import type { ImportResult } from "@/lib/storage";
import {
  STAGE_METADATA,
  type NavTab,
  type OverallProgressSummary,
} from "@/types/roadmap";

type NoticeState = Readonly<{ kind: "success" | "error"; message: string }> | null;

type ProgressViewProps = Readonly<{
  dictionary: Dictionary;
  overallProgress: OverallProgressSummary;
  onSelectTab: (tab: NavTab) => void;
  onExport: () => boolean;
  onImport: (rawJson: string) => ImportResult;
  onReset: () => void;
}>;

function readFileAsText(file: File): Promise<string> {
  if (typeof file.text === "function") {
    return file.text();
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read file."));
    reader.readAsText(file);
  });
}

export function ProgressView({
  dictionary,
  overallProgress,
  onSelectTab,
  onExport,
  onImport,
  onReset,
}: ProgressViewProps) {
  const [notice, setNotice] = useState<NoticeState>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { done, studying, todo, total, percentage } = overallProgress;
  const donePercent = total > 0 ? (done / total) * 100 : 0;
  const studyingPercent = total > 0 ? (studying / total) * 100 : 0;

  const handleExport = () => {
    if (onExport()) {
      setNotice({ kind: "success", message: dictionary.dataTransfer.exportSuccess });
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    input.value = "";
    if (!file) {
      return;
    }

    try {
      const rawJson = await readFileAsText(file);
      const result = onImport(rawJson);
      if (result.ok) {
        const importedDictionary = getDictionary(result.state.locale);
        setNotice({
          kind: "success",
          message: formatMessage(importedDictionary.dataTransfer.importSuccess, {
            count: result.importedCount,
          }),
        });
      } else {
        setNotice({
          kind: "error",
          message: dictionary.dataTransfer.importErrors[result.errorCode],
        });
      }
    } catch {
      setNotice({
        kind: "error",
        message: dictionary.dataTransfer.importErrors.INVALID_JSON,
      });
    }
  };

  const handleConfirmReset = () => {
    onReset();
    setConfirmingReset(false);
    setNotice({ kind: "success", message: dictionary.dataTransfer.resetSuccess });
  };

  return (
    <section className="page" aria-labelledby="progress-title" data-testid="progress-view">
      <h1 id="progress-title" className="page-title">
        {dictionary.tabs.progress}
      </h1>
      <p className="page-sub">{dictionary.detail.progressTabSubtitle}</p>

      <div className="summary" data-testid="overall-progress-section">
        <div className="summary-top">
          <p className="big-count mono" data-testid="overall-count-big">
            {done} <span className="big-count-total">/ {total}</span>
          </p>
          <p className="summary-percent" data-testid="overall-progress-percentage">
            {formatMessage(dictionary.progress.percentComplete, { percentage })}
          </p>
        </div>

        <div
          className="thin-bar thin-bar--lg"
          role="progressbar"
          aria-label={dictionary.progress.overallTitle}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percentage}
          data-testid="overall-progress-bar"
        >
          <span className="thin-bar-done" style={{ width: `${donePercent}%` }} />
          <span className="thin-bar-studying" style={{ width: `${studyingPercent}%` }} />
        </div>

        <ul className="summary-stats">
          <li data-testid="overall-done-count">
            <span className="status-mark" data-status="done" aria-hidden="true" />
            {formatMessage(dictionary.progress.completedOf, { done, total })}
          </li>
          <li data-testid="overall-studying-count">
            <span className="status-mark" data-status="studying" aria-hidden="true" />
            {formatMessage(dictionary.progress.studyingCount, { count: studying })}
          </li>
          <li data-testid="overall-todo-count">
            <span className="status-mark" data-status="todo" aria-hidden="true" />
            {formatMessage(dictionary.progress.todoCount, { count: todo })}
          </li>
        </ul>
      </div>

      <ul className="stage-cards">
        {STAGE_METADATA.map((stage) => {
          const summary = overallProgress.byStage[stage.id];
          const stageDone = summary.total > 0 ? (summary.done / summary.total) * 100 : 0;
          const stageStudying =
            summary.total > 0 ? (summary.studying / summary.total) * 100 : 0;
          return (
            <li key={stage.id}>
              <button
                type="button"
                className="stage-card"
                onClick={() => onSelectTab(stage.id)}
                data-testid={`progress-stage-card-${stage.id}`}
              >
                <span className="eyebrow">
                  {dictionary.detail.stageStepPrefix} {stage.order}
                </span>
                <span className="stage-card-title">{dictionary.stages[stage.id].title}</span>
                <span className="mono stage-card-count">
                  {summary.done}/{summary.total} · {summary.percentage}%
                </span>
                <span className="thin-bar" aria-hidden="true">
                  <span className="thin-bar-done" style={{ width: `${stageDone}%` }} />
                  <span className="thin-bar-studying" style={{ width: `${stageStudying}%` }} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <section className="cream-box backup" aria-labelledby="backup-title">
        <h2 id="backup-title" className="cream-title">
          {dictionary.detail.dataManagementTitle}
        </h2>
        <p className="backup-note">{dictionary.footer.localOnlyNote}</p>

        <div className="btn-row">
          <button
            type="button"
            className="btn"
            onClick={handleExport}
            data-testid="export-json-button"
          >
            {dictionary.dataTransfer.exportButton}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => fileInputRef.current?.click()}
            data-testid="import-json-button"
          >
            {dictionary.dataTransfer.importButton}
          </button>
          {!confirmingReset && (
            <button
              type="button"
              className="btn btn--danger"
              onClick={() => setConfirmingReset(true)}
              data-testid="reset-progress-button"
            >
              {dictionary.dataTransfer.resetButton}
            </button>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          tabIndex={-1}
          aria-label={dictionary.dataTransfer.importButton}
          onChange={handleFileChange}
          data-testid="import-file-input"
        />

        {confirmingReset && (
          <div
            className="confirm-row"
            role="alertdialog"
            aria-label={dictionary.dataTransfer.resetButton}
            data-testid="reset-confirm"
          >
            <p className="confirm-text">{dictionary.dataTransfer.resetConfirm}</p>
            <div className="btn-row">
              <button
                type="button"
                className="btn btn--danger"
                onClick={handleConfirmReset}
                data-testid="confirm-reset-button"
              >
                {dictionary.dataTransfer.confirmAction}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setConfirmingReset(false)}
                data-testid="cancel-reset-button"
              >
                {dictionary.dataTransfer.cancelAction}
              </button>
            </div>
          </div>
        )}

        {notice && (
          <div
            className={`notice notice--${notice.kind}`}
            role={notice.kind === "error" ? "alert" : "status"}
            data-testid="transfer-notice"
            data-notice-kind={notice.kind}
          >
            <span>{notice.message}</span>
            <button
              type="button"
              className="notice-dismiss"
              onClick={() => setNotice(null)}
              aria-label={dictionary.dataTransfer.dismissNotice}
              data-testid="dismiss-notice-button"
            >
              ×
            </button>
          </div>
        )}
      </section>
    </section>
  );
}
