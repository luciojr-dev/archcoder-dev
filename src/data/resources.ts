import {
  CuratedResource,
  STAGE_IDS,
  StageId,
  isContentFormat,
  isStageId,
} from "@/types/roadmap";

export const EXPECTED_RESOURCE_TOTAL = 18;

export const EXPECTED_STAGE_COUNTS: Readonly<Record<StageId, number>> = {
  foundations: 4,
  architectures: 6,
  agents: 5,
  production: 3,
};

export const OFFICIAL_RESOURCE_URLS: readonly string[] = [
  "https://www.3blue1brown.com/topics/neural-networks",
  "https://developers.google.com/machine-learning/crash-course",
  "https://course.fast.ai/",
  "https://introtodeeplearning.com/",
  "https://www.youtube.com/watch?v=zjkBMFhNj_g",
  "https://jalammar.github.io/illustrated-transformer/",
  "https://arxiv.org/abs/1706.03762",
  "https://karpathy.ai/zero-to-hero.html",
  "https://web.stanford.edu/class/cs224n/",
  "https://stanford-cs324.github.io/winter2022/",
  "https://www.promptingguide.ai/",
  "https://arxiv.org/abs/2005.11401",
  "https://lilianweng.github.io/posts/2023-06-23-agent/",
  "https://www.anthropic.com/engineering/building-effective-agents",
  "https://modelcontextprotocol.io/docs/getting-started/intro",
  "https://huggingface.co/learn/agents-course/unit0/introduction",
  "https://hamel.dev/blog/posts/evals/",
  "https://huyenchip.com/2024/07/25/genai-platform.html",
];

export const CURATED_RESOURCES: readonly CuratedResource[] = [
  // Etapa 1 — Base & Intuição (Foundations & Intuition)
  {
    id: "3blue1brown-neural-networks",
    order: 1,
    stage: "foundations",
    title: "Neural Networks",
    source: "3Blue1Brown",
    format: "video",
    level: {
      pt: "Iniciante",
      en: "Beginner",
    },
    estimatedTime: {
      pt: "~1h30",
      en: "~1.5h",
    },
    whyItMatters: {
      pt: "Constrói intuição visual sólida sobre perceptrons, gradiente descendente e retropropagação antes de partir para o código.",
      en: "Builds strong visual intuition for perceptrons, gradient descent, and backpropagation before diving into code.",
    },
    url: "https://www.3blue1brown.com/topics/neural-networks",
  },
  {
    id: "google-ml-crash-course",
    order: 2,
    stage: "foundations",
    title: "Machine Learning Crash Course",
    source: "Google",
    format: "course",
    level: {
      pt: "Iniciante",
      en: "Beginner",
    },
    estimatedTime: {
      pt: "~15h",
      en: "~15h",
    },
    whyItMatters: {
      pt: "Consolida os fundamentos práticos de aprendizado supervisionado, perda, generalização e métricas de avaliação.",
      en: "Establishes practical foundations in supervised learning, loss functions, generalization, and evaluation metrics.",
    },
    url: "https://developers.google.com/machine-learning/crash-course",
  },
  {
    id: "fastai-practical-deep-learning",
    order: 3,
    stage: "foundations",
    title: "Practical Deep Learning for Coders",
    source: "fast.ai",
    format: "course",
    level: {
      pt: "Iniciante–Intermediário",
      en: "Beginner–Intermediate",
    },
    estimatedTime: {
      pt: "~25h",
      en: "~25h",
    },
    whyItMatters: {
      pt: "Ensina a treinar, depurar e colocar modelos de deep learning em prática usando PyTorch desde a primeira aula.",
      en: "Teaches how to train, debug, and ship real deep learning models with PyTorch from the very first lesson.",
    },
    url: "https://course.fast.ai/",
  },
  {
    id: "mit-6s191-intro-deep-learning",
    order: 4,
    stage: "foundations",
    title: "MIT 6.S191 — Intro to Deep Learning",
    source: "MIT",
    format: "course",
    level: {
      pt: "Intermediário",
      en: "Intermediate",
    },
    estimatedTime: {
      pt: "~15h",
      en: "~15h",
    },
    whyItMatters: {
      pt: "Conecta a base matemática às principais arquiteturas modernas de deep learning com rigor universitário.",
      en: "Bridges core mathematical foundations to modern deep learning architectures with university-level rigor.",
    },
    url: "https://introtodeeplearning.com/",
  },

  // Etapa 2 — Arquiteturas & LLMs (Architectures & LLMs)
  {
    id: "karpathy-intro-to-llms",
    order: 5,
    stage: "architectures",
    title: "Intro to Large Language Models",
    source: "Andrej Karpathy",
    format: "video",
    level: {
      pt: "Iniciante–Intermediário",
      en: "Beginner–Intermediate",
    },
    estimatedTime: {
      pt: "~1h",
      en: "~1h",
    },
    whyItMatters: {
      pt: "Explica de forma clara e técnica como LLMs são pré-treinados, ajustados e integrados com ferramentas externas.",
      en: "Gives a clear engineering overview of how LLMs are pretrained, fine-tuned, and paired with external tools.",
    },
    url: "https://www.youtube.com/watch?v=zjkBMFhNj_g",
  },
  {
    id: "jay-alammar-illustrated-transformer",
    order: 6,
    stage: "architectures",
    title: "The Illustrated Transformer",
    source: "Jay Alammar",
    format: "blog",
    level: {
      pt: "Intermediário",
      en: "Intermediate",
    },
    estimatedTime: {
      pt: "~45 min",
      en: "~45 min",
    },
    whyItMatters: {
      pt: "Desmistifica o mecanismo de autoatenção, queries, keys, values e fluxo de tensores com diagramas passo a passo.",
      en: "Demystifies self-attention, queries, keys, values, and tensor flow through clear step-by-step diagrams.",
    },
    url: "https://jalammar.github.io/illustrated-transformer/",
  },
  {
    id: "attention-is-all-you-need",
    order: 7,
    stage: "architectures",
    title: "Attention Is All You Need (arXiv)",
    source: "Vaswani et al. / arXiv",
    format: "paper",
    level: {
      pt: "Intermediário–Avançado",
      en: "Intermediate–Advanced",
    },
    estimatedTime: {
      pt: "~2h",
      en: "~2h",
    },
    whyItMatters: {
      pt: "Apresenta a especificação original da arquitetura Transformer que fundamenta praticamente todos os LLMs atuais.",
      en: "Presents the original Transformer architecture specification that underpins virtually every modern LLM.",
    },
    url: "https://arxiv.org/abs/1706.03762",
  },
  {
    id: "karpathy-neural-networks-zero-to-hero",
    order: 8,
    stage: "architectures",
    title: "Neural Networks: Zero to Hero",
    source: "Andrej Karpathy",
    format: "course",
    level: {
      pt: "Intermediário",
      en: "Intermediate",
    },
    estimatedTime: {
      pt: "~18h",
      en: "~18h",
    },
    whyItMatters: {
      pt: "Guia você na implementação de um GPT do zero em código para dominar tokenização, atenção e treinamento real.",
      en: "Walks through coding a GPT from scratch so you truly master tokenization, attention, and training loops.",
    },
    url: "https://karpathy.ai/zero-to-hero.html",
  },
  {
    id: "stanford-cs224n-nlp-deep-learning",
    order: 9,
    stage: "architectures",
    title: "CS224N — NLP with Deep Learning",
    source: "Stanford",
    format: "course",
    level: {
      pt: "Avançado",
      en: "Advanced",
    },
    estimatedTime: {
      pt: "~35h",
      en: "~35h",
    },
    whyItMatters: {
      pt: "Aprofunda processamento de linguagem natural desde embeddings até modelos de sequência e atenção em escala.",
      en: "Provides deep rigor in natural language processing from word embeddings to sequence models and attention.",
    },
    url: "https://web.stanford.edu/class/cs224n/",
  },
  {
    id: "stanford-cs324-large-language-models",
    order: 10,
    stage: "architectures",
    title: "CS324 — Large Language Models",
    source: "Stanford",
    format: "course",
    level: {
      pt: "Avançado",
      en: "Advanced",
    },
    estimatedTime: {
      pt: "~20h",
      en: "~20h",
    },
    whyItMatters: {
      pt: "Analisa leis de escala, dados de treinamento, treinamento distribuído e riscos estruturais de modelos de linguagem.",
      en: "Examines scaling laws, training data curation, distributed systems, and structural risks of large language models.",
    },
    url: "https://stanford-cs324.github.io/winter2022/",
  },

  // Etapa 3 — Bots, RAG & Agentes (Bots, RAG & Agents)
  {
    id: "prompt-engineering-guide",
    order: 11,
    stage: "agents",
    title: "Prompt Engineering Guide",
    source: "DAIR.AI",
    format: "docs",
    level: {
      pt: "Iniciante–Intermediário",
      en: "Beginner–Intermediate",
    },
    estimatedTime: {
      pt: "~4h",
      en: "~4h",
    },
    whyItMatters: {
      pt: "Organiza padrões sistemáticos de prompting, raciocínio passo a passo e controle de saída além da tentativa e erro.",
      en: "Organizes systematic prompting patterns, structured reasoning, and output control beyond ad-hoc trial and error.",
    },
    url: "https://www.promptingguide.ai/",
  },
  {
    id: "rag-paper-arxiv",
    order: 12,
    stage: "agents",
    title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (arXiv)",
    source: "Lewis et al. / arXiv",
    format: "paper",
    level: {
      pt: "Intermediário–Avançado",
      en: "Intermediate–Advanced",
    },
    estimatedTime: {
      pt: "~2h",
      en: "~2h",
    },
    whyItMatters: {
      pt: "Define o modelo conceitual original de RAG combinando memória paramétrica com recuperação externa verificável.",
      en: "Defines the foundational RAG architecture combining parametric model memory with verifiable external retrieval.",
    },
    url: "https://arxiv.org/abs/2005.11401",
  },
  {
    id: "lilian-weng-autonomous-agents",
    order: 13,
    stage: "agents",
    title: "LLM Powered Autonomous Agents",
    source: "Lilian Weng",
    format: "blog",
    level: {
      pt: "Intermediário",
      en: "Intermediate",
    },
    estimatedTime: {
      pt: "~1h",
      en: "~1h",
    },
    whyItMatters: {
      pt: "Estrutura a anatomia clássica de agentes baseada em planejamento, memória de curto/longo prazo e uso de ferramentas.",
      en: "Maps out the canonical agent blueprint across planning, short- and long-term memory, and tool execution.",
    },
    url: "https://lilianweng.github.io/posts/2023-06-23-agent/",
  },
  {
    id: "anthropic-building-effective-agents",
    order: 14,
    stage: "agents",
    title: "Building Effective Agents",
    source: "Anthropic",
    format: "blog",
    level: {
      pt: "Intermediário",
      en: "Intermediate",
    },
    estimatedTime: {
      pt: "~45 min",
      en: "~45 min",
    },
    whyItMatters: {
      pt: "Mostra quando preferir fluxos composicionais simples em vez de loops autônomos complexos na engenharia de agentes.",
      en: "Shows when to choose simple composable workflows over complex autonomous loops in real agent engineering.",
    },
    url: "https://www.anthropic.com/engineering/building-effective-agents",
  },
  {
    id: "model-context-protocol-intro",
    order: 15,
    stage: "agents",
    title: "Model Context Protocol — Intro",
    source: "Model Context Protocol",
    format: "docs",
    level: {
      pt: "Intermediário",
      en: "Intermediate",
    },
    estimatedTime: {
      pt: "~1h",
      en: "~1h",
    },
    whyItMatters: {
      pt: "Padroniza a integração segura entre modelos, ferramentas externas e fontes de contexto via protocolo aberto (MCP).",
      en: "Standardizes safe interoperability between language models, external tools, and context sources via an open protocol (MCP).",
    },
    url: "https://modelcontextprotocol.io/docs/getting-started/intro",
  },

  // Etapa 4 — Qualidade & Produção (Quality & Production)
  {
    id: "huggingface-ai-agents-course",
    order: 16,
    stage: "production",
    title: "AI Agents Course",
    source: "Hugging Face",
    format: "course",
    level: {
      pt: "Intermediário",
      en: "Intermediate",
    },
    estimatedTime: {
      pt: "~12h",
      en: "~12h",
    },
    whyItMatters: {
      pt: "Consolida construção, execução de ferramentas e avaliação de agentes reais em projetos práticos guiados.",
      en: "Consolidates building, tool orchestration, and evaluating real-world AI agents through guided hands-on units.",
    },
    url: "https://huggingface.co/learn/agents-course/unit0/introduction",
  },
  {
    id: "hamel-husain-ai-evals",
    order: 17,
    stage: "production",
    title: "Your AI Product Needs Evals",
    source: "Hamel Husain",
    format: "blog",
    level: {
      pt: "Intermediário–Avançado",
      en: "Intermediate–Advanced",
    },
    estimatedTime: {
      pt: "~45 min",
      en: "~45 min",
    },
    whyItMatters: {
      pt: "Ensina a criar ciclos disciplinados de análise de erros e avaliações automatizadas para sair do achismo.",
      en: "Teaches how to build disciplined error analysis and automated evaluation loops to replace guesswork.",
    },
    url: "https://hamel.dev/blog/posts/evals/",
  },
  {
    id: "chip-huyen-genai-platform",
    order: 18,
    stage: "production",
    title: "Building a Generative AI Platform",
    source: "Chip Huyen",
    format: "blog",
    level: {
      pt: "Avançado",
      en: "Advanced",
    },
    estimatedTime: {
      pt: "~1h",
      en: "~1h",
    },
    whyItMatters: {
      pt: "Detalha a arquitetura completa de sistemas de IA generativa em produção incluindo roteamento, guardrails e latência.",
      en: "Breaks down end-to-end production generative AI architecture covering context routing, guardrails, and latency.",
    },
    url: "https://huyenchip.com/2024/07/25/genai-platform.html",
  },
];

export const RESOURCE_ID_SET: ReadonlySet<string> = new Set(
  CURATED_RESOURCES.map((item) => item.id),
);

export const RESOURCE_BY_ID: ReadonlyMap<string, CuratedResource> = new Map(
  CURATED_RESOURCES.map((item) => [item.id, item]),
);

export type ResourceValidationResult = Readonly<{
  valid: boolean;
  errors: readonly string[];
}>;

const KEBAB_CASE_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isValidHttpsUrl(candidate: string): boolean {
  try {
    const parsed = new URL(candidate);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function isConciseSingleSentence(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > 220) {
    return false;
  }
  if (/[\r\n]/.test(trimmed)) {
    return false;
  }
  const withoutTrailingPunctuation = trimmed.replace(/[.!?]+$/, "");
  return !/[.!?]\s+/.test(withoutTrailingPunctuation);
}

/**
 * Validates structural integrity, official URL parity, stage distribution,
 * and bilingual completeness of the curated roadmap items.
 */
export function validateResources(
  resources: readonly CuratedResource[] = CURATED_RESOURCES,
): ResourceValidationResult {
  const errors: string[] = [];

  if (resources.length !== EXPECTED_RESOURCE_TOTAL) {
    errors.push(
      `Expected ${EXPECTED_RESOURCE_TOTAL} curated resources, got ${resources.length}.`,
    );
  }

  const seenIds = new Set<string>();
  const seenUrls = new Set<string>();
  const seenOrders = new Set<number>();
  const stageCounts: Record<StageId, number> = {
    foundations: 0,
    architectures: 0,
    agents: 0,
    production: 0,
  };

  resources.forEach((resource, index) => {
    const expectedOrder = index + 1;

    if (!resource.id || resource.id.trim() !== resource.id || !KEBAB_CASE_REGEX.test(resource.id)) {
      errors.push(`Resource at index ${index} has invalid id "${resource.id}".`);
    } else if (seenIds.has(resource.id)) {
      errors.push(`Duplicate resource id "${resource.id}".`);
    } else {
      seenIds.add(resource.id);
    }

    if (resource.order !== expectedOrder) {
      errors.push(
        `Resource "${resource.id}" has order ${resource.order}, expected ${expectedOrder}.`,
      );
    } else if (seenOrders.has(resource.order)) {
      errors.push(`Duplicate order ${resource.order}.`);
    } else {
      seenOrders.add(resource.order);
    }

    if (!isStageId(resource.stage)) {
      errors.push(`Resource "${resource.id}" has invalid stage "${String(resource.stage)}".`);
    } else {
      stageCounts[resource.stage] += 1;
    }

    if (!isContentFormat(resource.format)) {
      errors.push(`Resource "${resource.id}" has invalid format "${String(resource.format)}".`);
    }

    if (resource.title.trim().length === 0) {
      errors.push(`Resource "${resource.id}" has empty title.`);
    }

    if (resource.source.trim().length === 0) {
      errors.push(`Resource "${resource.id}" has empty source.`);
    }

    if (resource.level.pt.trim().length === 0 || resource.level.en.trim().length === 0) {
      errors.push(`Resource "${resource.id}" is missing localized level text.`);
    }

    if (
      resource.estimatedTime.pt.trim().length === 0 ||
      resource.estimatedTime.en.trim().length === 0
    ) {
      errors.push(`Resource "${resource.id}" is missing localized estimatedTime text.`);
    }

    if (!isConciseSingleSentence(resource.whyItMatters.pt)) {
      errors.push(
        `Resource "${resource.id}" whyItMatters.pt must be a concise single sentence.`,
      );
    }

    if (!isConciseSingleSentence(resource.whyItMatters.en)) {
      errors.push(
        `Resource "${resource.id}" whyItMatters.en must be a concise single sentence.`,
      );
    }

    if (!isValidHttpsUrl(resource.url)) {
      errors.push(`Resource "${resource.id}" has invalid https URL "${resource.url}".`);
    } else if (seenUrls.has(resource.url)) {
      errors.push(`Duplicate resource URL "${resource.url}".`);
    } else {
      seenUrls.add(resource.url);
    }

    const officialUrl = OFFICIAL_RESOURCE_URLS[index];
    if (officialUrl && resource.url !== officialUrl) {
      errors.push(
        `Resource #${expectedOrder} ("${resource.id}") URL "${resource.url}" does not match official URL "${officialUrl}".`,
      );
    }
  });

  for (const stageId of STAGE_IDS) {
    const count = stageCounts[stageId];
    const expected = EXPECTED_STAGE_COUNTS[stageId];
    if (count !== expected) {
      errors.push(
        `Stage "${stageId}" has ${count} resources, expected ${expected}.`,
      );
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
