"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { Dictionary } from "@/i18n";
import {
  NAV_TABS,
  type Locale,
  type NavTab,
  type ThemeMode,
} from "@/types/roadmap";
import { MonitorIcon, MoonIcon, SearchIcon, SunIcon } from "@/components/Icons";

type HeaderProps = Readonly<{
  dictionary: Dictionary;
  locale: Locale;
  theme: ThemeMode;
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onGoHome: () => void;
  onSelectLocale: (locale: Locale) => void;
  onSelectTheme: (theme: ThemeMode) => void;
  onOpenSearch: () => void;
}>;

export function Header({
  dictionary,
  locale,
  theme,
  activeTab,
  onSelectTab,
  onGoHome,
  onSelectLocale,
  onSelectTheme,
  onOpenSearch,
}: HeaderProps) {
  const activeTabRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const element = activeTabRef.current;
    if (element && typeof element.scrollIntoView === "function") {
      element.scrollIntoView({ block: "nearest", inline: "center" });
    }
  }, [activeTab]);

  const themeOptions: ReadonlyArray<{
    mode: ThemeMode;
    label: string;
    icon: ReactNode;
  }> = [
    { mode: "light", label: dictionary.header.switchToLight, icon: <SunIcon /> },
    { mode: "system", label: dictionary.header.switchToSystem, icon: <MonitorIcon /> },
    { mode: "dark", label: dictionary.header.switchToDark, icon: <MoonIcon /> },
  ];

  return (
    <header className="site-header">
      <div className="header-inner">
        <button
          type="button"
          className="brand"
          onClick={onGoHome}
          aria-label={dictionary.ui.homeAria}
          data-testid="brand-button"
        >
          {dictionary.header.brand}
        </button>

        <div className="header-controls">
          <button
            type="button"
            className="icon-btn"
            onClick={onOpenSearch}
            aria-label={`${dictionary.header.searchButton} (${dictionary.header.searchShortcut})`}
            aria-haspopup="dialog"
            title={`${dictionary.header.searchButton} · ${dictionary.header.searchShortcut}`}
            data-testid="open-search-button"
          >
            <SearchIcon />
          </button>

          <div
            className="segmented"
            role="group"
            aria-label={dictionary.header.languageLabel}
            data-testid="locale-switcher"
          >
            <button
              type="button"
              className="segmented-btn segmented-btn--text"
              aria-pressed={locale === "pt"}
              onClick={() => onSelectLocale("pt")}
              data-testid="locale-pt"
            >
              {dictionary.header.languagePt}
            </button>
            <button
              type="button"
              className="segmented-btn segmented-btn--text"
              aria-pressed={locale === "en"}
              onClick={() => onSelectLocale("en")}
              data-testid="locale-en"
            >
              {dictionary.header.languageEn}
            </button>
          </div>

          <div
            className="segmented segmented--pill"
            role="group"
            aria-label={dictionary.header.themeLabel}
            data-testid="theme-switcher"
          >
            {themeOptions.map((option) => (
              <button
                key={option.mode}
                type="button"
                className="segmented-btn"
                aria-pressed={theme === option.mode}
                aria-label={option.label}
                title={option.label}
                onClick={() => onSelectTheme(option.mode)}
                data-testid={`theme-${option.mode}`}
              >
                {option.icon}
              </button>
            ))}
          </div>
        </div>

        <nav className="tabs-wrap" aria-label={dictionary.tabs.navAriaLabel}>
          <div className="tabs" data-testid="tabs-scroller">
            {NAV_TABS.map((tab) => {
              const isActive = tab === activeTab;
              return (
                <button
                  key={tab}
                  type="button"
                  ref={isActive ? activeTabRef : undefined}
                  className="tab"
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => onSelectTab(tab)}
                  data-testid={`tab-${tab}`}
                >
                  {dictionary.tabs[tab]}
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </header>
  );
}
