export const LOCALES = ["pt", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export const THEME_MODES = ["light", "system", "dark"] as const;
export type ThemeMode = (typeof THEME_MODES)[number];
export type ResolvedTheme = "light" | "dark";

export const NAV_TABS = [
  "trail",
  "foundations",
  "architectures",
  "agents",
  "production",
  "progress",
] as const;
export type NavTab = (typeof NAV_TABS)[number];

export const STAGE_IDS = [
  "foundations",
  "architectures",
  "agents",
  "production",
] as const;
export type StageId = (typeof STAGE_IDS)[number];

export const STUDY_STATUSES = ["todo", "studying", "done"] as const;
export type StudyStatus = (typeof STUDY_STATUSES)[number];

export const CONTENT_FORMATS = [
  "video",
  "course",
  "blog",
  "paper",
  "docs",
] as const;
export type ContentFormat = (typeof CONTENT_FORMATS)[number];

export const STUDY_TRACKS = ["core", "deep"] as const;
export type StudyTrack = (typeof STUDY_TRACKS)[number];

export const SOURCE_LANGUAGES = ["en", "pt"] as const;
export type SourceLanguage = (typeof SOURCE_LANGUAGES)[number];

export type LocalizedText = Readonly<{
  pt: string;
  en: string;
}>;

export type LocalizedTakeaways = Readonly<{
  pt: readonly string[];
  en: readonly string[];
}>;

export type StageMeta = Readonly<{
  id: StageId;
  order: number;
  title: LocalizedText;
  subtitle: LocalizedText;
}>;

export type CuratedResource = Readonly<{
  id: string;
  order: number;
  stage: StageId;
  title: string;
  source: string;
  format: ContentFormat;
  track: StudyTrack;
  sourceLanguage: SourceLanguage;
  level: LocalizedText;
  estimatedTime: LocalizedText;
  whyItMatters: LocalizedText;
  keyTakeaways: LocalizedTakeaways;
  url: string;
}>;

export type ProgressMap = Record<string, StudyStatus>;

export type PersistedState = Readonly<{
  version: 1;
  locale: Locale;
  theme: ThemeMode;
  progress: ProgressMap;
}>;

export type ProgressExportPayload = Readonly<
  PersistedState & {
    exportedAt: string;
  }
>;

export type StageProgressSummary = Readonly<{
  stage: StageId;
  total: number;
  todo: number;
  studying: number;
  done: number;
  percentage: number;
}>;

export type OverallProgressSummary = Readonly<{
  total: number;
  todo: number;
  studying: number;
  done: number;
  percentage: number;
  byStage: Readonly<Record<StageId, StageProgressSummary>>;
}>;

export type RoadmapFilters = Readonly<{
  stage: StageId | "all";
  format: ContentFormat | "all";
  status: StudyStatus | "all";
  track: StudyTrack | "all";
  query: string;
}>;

export const STAGE_METADATA: readonly StageMeta[] = [
  {
    id: "foundations",
    order: 1,
    title: {
      pt: "Base & Intuição",
      en: "Foundations & Intuition",
    },
    subtitle: {
      pt: "Matemática intuitiva, aprendizado de máquina e redes neurais na prática",
      en: "Intuitive math, machine learning fundamentals, and hands-on neural networks",
    },
  },
  {
    id: "architectures",
    order: 2,
    title: {
      pt: "Arquiteturas & LLMs",
      en: "Architectures & LLMs",
    },
    subtitle: {
      pt: "Transformers, atenção, pré-treino e funcionamento interno de LLMs",
      en: "Transformers, attention, pretraining, and how LLMs work under the hood",
    },
  },
  {
    id: "agents",
    order: 3,
    title: {
      pt: "Bots, RAG & Agentes",
      en: "Bots, RAG & Agents",
    },
    subtitle: {
      pt: "Prompting, recuperação de conhecimento, ferramentas, MCP e arquitetura de agentes",
      en: "Prompting, retrieval-augmented generation, tool use, MCP, and agent design",
    },
  },
  {
    id: "production",
    order: 4,
    title: {
      pt: "Qualidade & Produção",
      en: "Quality & Production",
    },
    subtitle: {
      pt: "Avaliações sistemáticas (evals), observabilidade e plataformas de IA em produção",
      en: "Systematic evaluations (evals), observability, and production AI platforms",
    },
  },
];

export const STAGE_BY_ID: Readonly<Record<StageId, StageMeta>> = {
  foundations: STAGE_METADATA[0]!,
  architectures: STAGE_METADATA[1]!,
  agents: STAGE_METADATA[2]!,
  production: STAGE_METADATA[3]!,
};

function isInTuple<T extends string>(
  values: readonly T[],
  candidate: unknown,
): candidate is T {
  return typeof candidate === "string" && (values as readonly string[]).includes(candidate);
}

export function isLocale(value: unknown): value is Locale {
  return isInTuple(LOCALES, value);
}

export function isThemeMode(value: unknown): value is ThemeMode {
  return isInTuple(THEME_MODES, value);
}

export function isStageId(value: unknown): value is StageId {
  return isInTuple(STAGE_IDS, value);
}

export function isStudyStatus(value: unknown): value is StudyStatus {
  return isInTuple(STUDY_STATUSES, value);
}

export function isContentFormat(value: unknown): value is ContentFormat {
  return isInTuple(CONTENT_FORMATS, value);
}

export function isNavTab(value: unknown): value is NavTab {
  return isInTuple(NAV_TABS, value);
}

export function isStudyTrack(value: unknown): value is StudyTrack {
  return isInTuple(STUDY_TRACKS, value);
}

export function isSourceLanguage(value: unknown): value is SourceLanguage {
  return isInTuple(SOURCE_LANGUAGES, value);
}

/**
 * Maps a navigation tab to its StageId when it targets a stage view, or null for trail/progress.
 */
export function navTabToStageId(tab: NavTab): StageId | null {
  return isStageId(tab) ? tab : null;
}

/**
 * Maps a Kanban StageId symmetrically to its subject NavTab.
 */
export function stageIdToNavTab(stage: StageId): NavTab {
  return stage;
}

/**
 * Resolves a ThemeMode preference ("light" | "system" | "dark") to a concrete UI theme.
 */
export function resolveThemeMode(
  theme: ThemeMode,
  systemPrefersDark: boolean,
): ResolvedTheme {
  if (theme === "system") {
    return systemPrefersDark ? "dark" : "light";
  }
  return theme;
}

/**
 * Returns the text matching the active locale from a bilingual field.
 */
export function getLocalizedText(text: LocalizedText, locale: Locale): string {
  return text[locale];
}

/**
 * Computes the next sequential study status in the Kanban lifecycle.
 */
export function getNextStudyStatus(current: StudyStatus): StudyStatus {
  switch (current) {
    case "todo":
      return "studying";
    case "studying":
      return "done";
    case "done":
      return "todo";
  }
}

/**
 * Immutably updates a resource's study status when the ID is permitted.
 */
export function setResourceStatus(
  progress: ProgressMap,
  resourceId: string,
  nextStatus: StudyStatus,
  validIds?: ReadonlySet<string>,
): ProgressMap {
  if (validIds && !validIds.has(resourceId)) {
    return progress;
  }

  if (progress[resourceId] === nextStatus) {
    return progress;
  }

  return {
    ...progress,
    [resourceId]: nextStatus,
  };
}

/**
 * Immutably advances a resource's status along todo -> studying -> done -> todo.
 */
export function cycleResourceStatus(
  progress: ProgressMap,
  resourceId: string,
  validIds?: ReadonlySet<string>,
): ProgressMap {
  if (validIds && !validIds.has(resourceId)) {
    return progress;
  }

  const current = progress[resourceId] ?? "todo";
  return setResourceStatus(progress, resourceId, getNextStudyStatus(current), validIds);
}
