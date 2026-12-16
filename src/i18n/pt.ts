import { Dictionary } from "@/i18n/types";

export const pt: Dictionary = {
  meta: {
    siteTitle: "archcoder.dev — Trilha de IA, Arquiteturas, RAG e Agentes",
    siteDescription:
      "Roadmap gratuito em Kanban com 21 fontes reais verificadas para dominar fundamentos de IA, LLMs, RAG e Engenharia de Agentes.",
  },
  header: {
    brand: "archcoder.dev",
    tagline: "Além do vibecoding superficial",
    subtitle:
      "Trilha curada com fontes reais de universidades, papers e engenharia de produção para dominar IA, LLMs e Agentes.",
    languageLabel: "Idioma",
    languagePt: "PT",
    languageEn: "EN",
    themeLabel: "Tema",
    themeLight: "Claro",
    themeSystem: "Sistema",
    themeDark: "Escuro",
    switchToLight: "Mudar para tema claro",
    switchToSystem: "Usar tema do sistema",
    switchToDark: "Mudar para tema escuro",
    searchButton: "Busca rápida",
    searchShortcut: "Ctrl+K",
    boardLabel: "Quadro Kanban da trilha",
  },
  stages: {
    foundations: {
      title: "Base & Intuição",
      subtitle:
        "Matemática intuitiva, aprendizado de máquina e redes neurais na prática",
      shortLabel: "Etapa 1",
    },
    architectures: {
      title: "Arquiteturas & LLMs",
      subtitle:
        "Transformers, atenção, pré-treino e funcionamento interno de LLMs",
      shortLabel: "Etapa 2",
    },
    agents: {
      title: "Bots, RAG & Agentes",
      subtitle:
        "Prompting, recuperação de conhecimento, ferramentas, MCP e arquitetura de agentes",
      shortLabel: "Etapa 3",
    },
    production: {
      title: "Qualidade & Produção",
      subtitle:
        "Avaliações sistemáticas (evals), observabilidade e plataformas de IA em produção",
      shortLabel: "Etapa 4",
    },
  },
  status: {
    todo: "A estudar",
    studying: "Estudando",
    done: "Concluído",
  },
  formats: {
    video: "Vídeo",
    course: "Curso",
    blog: "Blog",
    paper: "Paper",
    docs: "Docs",
  },
  card: {
    sourceLabel: "Fonte",
    formatLabel: "Formato",
    levelLabel: "Nível",
    estimatedTimeLabel: "Tempo estimado",
    whyItMattersLabel: "Por que importa",
    statusLabel: "Status",
    openResource: "Abrir fonte original",
    changeStatus: "Alterar status",
  },
  progress: {
    overallTitle: "Progresso geral da trilha",
    stageTitle: "Progresso da etapa",
    completedOf: "{done} de {total} concluídos",
    studyingCount: "{count} estudando",
    todoCount: "{count} a estudar",
    percentComplete: "{percentage}% concluído",
  },
  filters: {
    allStages: "Todas as etapas",
    allFormats: "Todos os formatos",
    allStatuses: "Todos os status",
    stageLabel: "Etapa",
    formatLabel: "Formato",
    statusLabel: "Status",
    clearFilters: "Limpar filtros",
    activeCount: "{count} filtro(s) ativo(s)",
    resultsCount: "{count} de {total} recursos",
  },
  search: {
    placeholder: "Buscar por título, autor, tema, formato ou etapa...",
    shortcutHint: "Ctrl+K ou ⌘K",
    modalTitle: "Busca rápida na curadoria",
    noResults: "Nenhum recurso encontrado para a busca informada.",
    close: "Fechar",
    resultsLabel: "{count} resultado(s)",
  },
  dataTransfer: {
    exportButton: "Exportar JSON",
    importButton: "Importar JSON",
    resetButton: "Resetar progresso",
    resetConfirm: "Tem certeza que deseja zerar todo o progresso salvo?",
    resetSuccess: "Progresso resetado para o estado inicial.",
    confirmAction: "Confirmar",
    cancelAction: "Cancelar",
    dismissNotice: "Fechar aviso",
    exportSuccess: "Progresso exportado em arquivo JSON com sucesso.",
    importSuccess: "Progresso importado com sucesso ({count} itens restaurados).",
    importErrors: {
      INVALID_JSON:
        "O arquivo informado não contém um JSON válido. Nenhum dado foi alterado.",
      INVALID_STRUCTURE:
        "A estrutura do JSON não corresponde ao formato esperado pelo archcoder.dev.",
      UNSUPPORTED_VERSION:
        "Versão de backup incompatível. Utilize um JSON exportado na versão 1.",
      INVALID_LOCALE:
        "Idioma inválido no arquivo importado. Valores aceitos: pt ou en.",
      INVALID_THEME:
        "Tema inválido no arquivo importado. Valores aceitos: light, system ou dark.",
      INVALID_PROGRESS:
        "O mapa de progresso contém status inválidos para um ou mais recursos conhecidos.",
      NO_VALID_ITEMS:
        "Nenhum recurso reconhecido da trilha foi encontrado no arquivo importado.",
    },
  },
  emptyStates: {
    noResourcesInStage: "Nenhum recurso visível nesta etapa com os filtros atuais.",
    noFilterMatches: "Nenhum recurso corresponde à combinação de filtros selecionada.",
    noSearchResults: "Nenhum card encontrado para \"{query}\".",
    resetFiltersCta: "Mostrar todos os 21 recursos",
  },
  footer: {
    curatedNote: "Curadoria 100% baseada em fontes reais verificadas.",
    localOnlyNote: "Seu progresso é salvo localmente no seu navegador (sem login).",
    privacyNote: "Progresso salvo localmente no navegador, sem cookies de rastreamento.",
    githubLabel: "GitHub",
    githubAriaLabel: "Código-fonte no GitHub",
  },
  tabs: {
    trail: "Trilha",
    foundations: "Base & IA",
    architectures: "LLMs & Arquiteturas",
    agents: "Bots, RAG & Agentes",
    production: "Qualidade & Produção",
    progress: "Meu Progresso",
    navAriaLabel: "Navegação principal por assunto",
  },
  detail: {
    backToTrail: "Voltar à trilha",
    closePanel: "Fechar detalhes",
    openOriginalSource: "Abrir fonte original",
    markCompleted: "Marcar como concluído",
    completedLabel: "Concluído",
    curatedChoicesTitle: "Fontes essenciais verificadas",
    stageStepPrefix: "Etapa",
    progressTabSubtitle:
      "Acompanhe sua evolução na trilha e faça backup local do seu progresso em JSON.",
    dataManagementTitle: "Backup local (JSON)",
  },
  tracks: {
    filterLabel: "Percurso",
    all: "Todos",
    core: "Essencial",
    deep: "Aprofundamento",
    coreHint: "Caminho rápido essencial do zero à produção",
    deepHint: "Cursos completos e papers fundacionais para ir fundo",
  },
  pedagogy: {
    upNextBadge: "Próximo passo",
    upNextCta: "Continuar: {title}",
    allCompleted: "Trilha concluída",
    keyTakeawaysTitle: "O que observar ao estudar",
    previousResource: "Anterior",
    nextResource: "Próximo",
    openDetails: "Detalhes",
    openStageTab: "Abrir aba {stage}",
    sourceLangBadge: "EN",
    sourceLangTooltip: "Fonte original em inglês",
    studyingInline: "{count} estudando",
  },
  ui: {
    trailSubtitle: "Do básico à engenharia de agentes, em 4 etapas com fontes reais.",
    filterAll: "Todos",
    homeAria: "archcoder.dev — voltar à trilha",
    viewDetails: "Ver detalhes",
    legendAria: "Legenda de status",
  },
};
