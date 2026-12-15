"use client";

import type { Dictionary } from "@/i18n";
import type { Locale, ThemeMode } from "@/types/roadmap";
import {
  DownloadIcon,
  MoonIcon,
  SearchIcon,
  SketchUnderlineIcon,
  SunIcon,
  UploadIcon,
} from "@/components/Icons";

type HeaderProps = Readonly<{
  dictionary: Dictionary;
  locale: Locale;
  theme: ThemeMode;
  onSelectLocale: (locale: Locale) => void;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onExport: () => void;
  onTriggerImport: () => void;
}>;

export function Header({
  dictionary,
  locale,
  theme,
  onSelectLocale,
  onToggleTheme,
  onOpenSearch,
  onExport,
  onTriggerImport,
}: HeaderProps) {
  const isDark = theme === "dark";

  return (
    <header className="sketch-panel app-header">
      <div className="brand-block">
        <div className="brand-title-row">
          <span className="brand-title-wrap">
            <h1 className="brand-title">{dictionary.header.brand}</h1>
            <SketchUnderlineIcon className="brand-underline" />
          </span>
          <span className="brand-tagline">{dictionary.header.tagline}</span>
        </div>
        <p className="brand-subtitle">{dictionary.header.subtitle}</p>
      </div>

      <div className="header-actions">
        <button
          type="button"
          className="sketch-btn sketch-btn--primary"
          onClick={onOpenSearch}
          data-testid="open-search-button"
        >
          <SearchIcon />
          <span>{dictionary.header.searchButton}</span>
          <kbd className="shortcut-kbd">{dictionary.header.searchShortcut}</kbd>
        </button>

        <div
          className="locale-switch"
          role="group"
          aria-label={dictionary.header.languageLabel}
          data-testid="locale-switcher"
        >
          <button
            type="button"
            className="locale-btn"
            aria-pressed={locale === "pt"}
            onClick={() => onSelectLocale("pt")}
            data-testid="locale-pt"
          >
            {dictionary.header.languagePt}
          </button>
          <button
            type="button"
            className="locale-btn"
            aria-pressed={locale === "en"}
            onClick={() => onSelectLocale("en")}
            data-testid="locale-en"
          >
            {dictionary.header.languageEn}
          </button>
        </div>

        <button
          type="button"
          className="sketch-btn"
          onClick={onToggleTheme}
          aria-label={isDark ? dictionary.header.switchToLight : dictionary.header.switchToDark}
          aria-pressed={isDark}
          data-testid="theme-toggle"
        >
          {isDark ? <SunIcon /> : <MoonIcon />}
          <span>{isDark ? dictionary.header.themeLight : dictionary.header.themeDark}</span>
        </button>

        <button
          type="button"
          className="sketch-btn"
          onClick={onExport}
          data-testid="export-json-button"
        >
          <DownloadIcon />
          <span>{dictionary.dataTransfer.exportButton}</span>
        </button>

        <button
          type="button"
          className="sketch-btn"
          onClick={onTriggerImport}
          data-testid="import-json-button"
        >
          <UploadIcon />
          <span>{dictionary.dataTransfer.importButton}</span>
        </button>
      </div>
    </header>
  );
}
