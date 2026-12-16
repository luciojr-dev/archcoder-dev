import { ContentFormat, StageId, StudyStatus } from "@/types/roadmap";

export const IMPORT_ERROR_CODES = [
  "INVALID_JSON",
  "INVALID_STRUCTURE",
  "UNSUPPORTED_VERSION",
  "INVALID_LOCALE",
  "INVALID_THEME",
  "INVALID_PROGRESS",
  "NO_VALID_ITEMS",
] as const;

export type ImportErrorCode = (typeof IMPORT_ERROR_CODES)[number];

export type StageCopy = Readonly<{
  title: string;
  subtitle: string;
  shortLabel: string;
}>;

export type Dictionary = Readonly<{
  meta: Readonly<{
    siteTitle: string;
    siteDescription: string;
  }>;
  header: Readonly<{
    brand: string;
    tagline: string;
    subtitle: string;
    languageLabel: string;
    languagePt: string;
    languageEn: string;
    themeLabel: string;
    themeLight: string;
    themeSystem: string;
    themeDark: string;
    switchToLight: string;
    switchToSystem: string;
    switchToDark: string;
    searchButton: string;
    searchShortcut: string;
    boardLabel: string;
  }>;
  stages: Readonly<Record<StageId, StageCopy>>;
  status: Readonly<Record<StudyStatus, string>>;
  formats: Readonly<Record<ContentFormat, string>>;
  card: Readonly<{
    sourceLabel: string;
    formatLabel: string;
    levelLabel: string;
    estimatedTimeLabel: string;
    whyItMattersLabel: string;
    statusLabel: string;
    openResource: string;
    changeStatus: string;
  }>;
  progress: Readonly<{
    overallTitle: string;
    stageTitle: string;
    completedOf: string;
    studyingCount: string;
    todoCount: string;
    percentComplete: string;
  }>;
  filters: Readonly<{
    allStages: string;
    allFormats: string;
    allStatuses: string;
    stageLabel: string;
    formatLabel: string;
    statusLabel: string;
    clearFilters: string;
    activeCount: string;
    resultsCount: string;
  }>;
  search: Readonly<{
    placeholder: string;
    shortcutHint: string;
    modalTitle: string;
    noResults: string;
    close: string;
    resultsLabel: string;
  }>;
  dataTransfer: Readonly<{
    exportButton: string;
    importButton: string;
    resetButton: string;
    resetConfirm: string;
    resetSuccess: string;
    confirmAction: string;
    cancelAction: string;
    dismissNotice: string;
    exportSuccess: string;
    importSuccess: string;
    importErrors: Readonly<Record<ImportErrorCode, string>>;
  }>;
  emptyStates: Readonly<{
    noResourcesInStage: string;
    noFilterMatches: string;
    noSearchResults: string;
    resetFiltersCta: string;
  }>;
  footer: Readonly<{
    curatedNote: string;
    localOnlyNote: string;
    privacyNote: string;
    githubLabel: string;
    githubAriaLabel: string;
  }>;
  tabs: Readonly<{
    trail: string;
    foundations: string;
    architectures: string;
    agents: string;
    production: string;
    progress: string;
    navAriaLabel: string;
  }>;
  detail: Readonly<{
    backToTrail: string;
    closePanel: string;
    openOriginalSource: string;
    markCompleted: string;
    completedLabel: string;
    curatedChoicesTitle: string;
    stageStepPrefix: string;
    progressTabSubtitle: string;
    dataManagementTitle: string;
  }>;
  tracks: Readonly<{
    filterLabel: string;
    all: string;
    core: string;
    deep: string;
    coreHint: string;
    deepHint: string;
  }>;
  pedagogy: Readonly<{
    upNextBadge: string;
    upNextCta: string;
    allCompleted: string;
    keyTakeawaysTitle: string;
    previousResource: string;
    nextResource: string;
    openDetails: string;
    openStageTab: string;
    sourceLangBadge: string;
    sourceLangTooltip: string;
    studyingInline: string;
  }>;
  ui: Readonly<{
    trailSubtitle: string;
    filterAll: string;
    homeAria: string;
    viewDetails: string;
    legendAria: string;
  }>;
}>;
