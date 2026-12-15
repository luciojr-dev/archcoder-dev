"use client";

import { useState } from "react";
import type { Dictionary } from "@/i18n";
import { RotateCcwIcon } from "@/components/Icons";

type FooterProps = Readonly<{
  dictionary: Dictionary;
  onResetProgress: () => void;
}>;

export function Footer({ dictionary, onResetProgress }: FooterProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  return (
    <footer className="sketch-panel app-footer">
      <div className="footer-notes">
        <p>{dictionary.footer.curatedNote}</p>
        <p>{dictionary.footer.localOnlyNote}</p>
      </div>

      <div>
        {confirmingReset ? (
          <div className="reset-confirm-box" role="alertdialog" aria-label={dictionary.dataTransfer.resetButton}>
            <span>{dictionary.dataTransfer.resetConfirm}</span>
            <button
              type="button"
              className="sketch-btn"
              onClick={() => {
                onResetProgress();
                setConfirmingReset(false);
              }}
              data-testid="confirm-reset-button"
            >
              {dictionary.dataTransfer.confirmAction}
            </button>
            <button
              type="button"
              className="sketch-btn sketch-btn--ghost"
              onClick={() => setConfirmingReset(false)}
              data-testid="cancel-reset-button"
            >
              {dictionary.dataTransfer.cancelAction}
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="sketch-btn sketch-btn--ghost"
            onClick={() => setConfirmingReset(true)}
            data-testid="reset-progress-button"
          >
            <RotateCcwIcon />
            <span>{dictionary.dataTransfer.resetButton}</span>
          </button>
        )}
      </div>
    </footer>
  );
}
