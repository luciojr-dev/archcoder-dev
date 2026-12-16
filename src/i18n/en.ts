import { Dictionary } from "@/i18n/types";

export const en: Dictionary = {
  meta: {
    siteTitle: "archcoder.dev — AI, Architectures, RAG & Agent Engineering Roadmap",
    siteDescription:
      "Free Kanban roadmap featuring 21 verified primary sources to master AI fundamentals, LLMs, RAG, and Agent Engineering.",
  },
  header: {
    brand: "archcoder.dev",
    tagline: "Beyond superficial vibecoding",
    subtitle:
      "Curated roadmap built on primary university courses, papers, and engineering blogs to master AI, LLMs, and Agents.",
    languageLabel: "Language",
    languagePt: "PT",
    languageEn: "EN",
    themeLabel: "Theme",
    themeLight: "Light",
    themeSystem: "System",
    themeDark: "Dark",
    switchToLight: "Switch to light theme",
    switchToSystem: "Use system theme",
    switchToDark: "Switch to dark theme",
    searchButton: "Quick search",
    searchShortcut: "Ctrl+K",
    boardLabel: "Roadmap Kanban board",
  },
  stages: {
    foundations: {
      title: "Foundations & Intuition",
      subtitle:
        "Intuitive math, machine learning fundamentals, and hands-on neural networks",
      shortLabel: "Stage 1",
    },
    architectures: {
      title: "Architectures & LLMs",
      subtitle:
        "Transformers, attention, pretraining, and how LLMs work under the hood",
      shortLabel: "Stage 2",
    },
    agents: {
      title: "Bots, RAG & Agents",
      subtitle:
        "Prompting, retrieval-augmented generation, tool use, MCP, and agent design",
      shortLabel: "Stage 3",
    },
    production: {
      title: "Quality & Production",
      subtitle:
        "Systematic evaluations (evals), observability, and production AI platforms",
      shortLabel: "Stage 4",
    },
  },
  status: {
    todo: "To Study",
    studying: "Studying",
    done: "Completed",
  },
  formats: {
    video: "Video",
    course: "Course",
    blog: "Blog",
    paper: "Paper",
    docs: "Docs",
  },
  card: {
    sourceLabel: "Source",
    formatLabel: "Format",
    levelLabel: "Level",
    estimatedTimeLabel: "Estimated time",
    whyItMattersLabel: "Why it matters",
    statusLabel: "Status",
    openResource: "Open original source",
    changeStatus: "Change status",
  },
  progress: {
    overallTitle: "Overall roadmap progress",
    stageTitle: "Stage progress",
    completedOf: "{done} of {total} completed",
    studyingCount: "{count} studying",
    todoCount: "{count} to study",
    percentComplete: "{percentage}% complete",
  },
  filters: {
    allStages: "All stages",
    allFormats: "All formats",
    allStatuses: "All statuses",
    stageLabel: "Stage",
    formatLabel: "Format",
    statusLabel: "Status",
    clearFilters: "Clear filters",
    activeCount: "{count} active filter(s)",
    resultsCount: "{count} of {total} resources",
  },
  search: {
    placeholder: "Search by title, source, topic, format, or stage...",
    shortcutHint: "Ctrl+K or ⌘K",
    modalTitle: "Quick roadmap search",
    noResults: "No curated resources match your search.",
    close: "Close",
    resultsLabel: "{count} result(s)",
  },
  dataTransfer: {
    exportButton: "Export JSON",
    importButton: "Import JSON",
    resetButton: "Reset progress",
    resetConfirm: "Are you sure you want to reset all saved progress?",
    resetSuccess: "Progress reset to the initial state.",
    confirmAction: "Confirm",
    cancelAction: "Cancel",
    dismissNotice: "Dismiss notice",
    exportSuccess: "Progress exported to a JSON file successfully.",
    importSuccess: "Progress imported successfully ({count} items restored).",
    importErrors: {
      INVALID_JSON:
        "The provided file does not contain valid JSON. Your current state was preserved.",
      INVALID_STRUCTURE:
        "The JSON structure does not match the expected archcoder.dev backup format.",
      UNSUPPORTED_VERSION:
        "Unsupported backup version. Please use a JSON file exported with version 1.",
      INVALID_LOCALE:
        "Invalid locale in the imported file. Accepted values are pt or en.",
      INVALID_THEME:
        "Invalid theme in the imported file. Accepted values are light, system, or dark.",
      INVALID_PROGRESS:
        "The progress map contains invalid status values for one or more known resources.",
      NO_VALID_ITEMS:
        "No recognized roadmap resources were found in the imported file.",
    },
  },
  emptyStates: {
    noResourcesInStage: "No visible resources in this stage under the current filters.",
    noFilterMatches: "No resources match the selected filter combination.",
    noSearchResults: "No cards found for \"{query}\".",
    resetFiltersCta: "Show all 21 resources",
  },
  footer: {
    curatedNote: "Curated 100% from verified primary sources.",
    localOnlyNote: "Your progress is stored locally in your browser (no account required).",
    privacyNote: "Progress saved locally in your browser, with zero tracking cookies.",
    githubLabel: "GitHub",
    githubAriaLabel: "Source code on GitHub",
  },
  tabs: {
    trail: "Roadmap",
    foundations: "Foundations & AI",
    architectures: "LLMs & Architectures",
    agents: "Bots, RAG & Agents",
    production: "Quality & Production",
    progress: "My Progress",
    navAriaLabel: "Primary subject navigation",
  },
  detail: {
    backToTrail: "Back to roadmap",
    closePanel: "Close details",
    openOriginalSource: "Open original source",
    markCompleted: "Mark as completed",
    completedLabel: "Completed",
    curatedChoicesTitle: "Verified essential sources",
    stageStepPrefix: "Stage",
    progressTabSubtitle:
      "Track your roadmap progress and back up or restore your local study state as JSON.",
    dataManagementTitle: "Local backup (JSON)",
  },
  tracks: {
    filterLabel: "Path",
    all: "All",
    core: "Core",
    deep: "Deep Dive",
    coreHint: "Focused core path from fundamentals to production",
    deepHint: "Full-length courses and foundational papers for deep mastery",
  },
  pedagogy: {
    upNextBadge: "Up next",
    upNextCta: "Up next: {title}",
    allCompleted: "Roadmap completed",
    keyTakeawaysTitle: "What to focus on",
    previousResource: "Previous",
    nextResource: "Next",
    openDetails: "Details",
    openStageTab: "Open {stage} tab",
    sourceLangBadge: "EN",
    sourceLangTooltip: "Original source in English",
    studyingInline: "{count} studying",
  },
  ui: {
    trailSubtitle: "From fundamentals to agent engineering, in 4 stages built on real sources.",
    filterAll: "All",
    homeAria: "archcoder.dev — back to the trail",
    viewDetails: "View details",
    legendAria: "Status legend",
  },
};
