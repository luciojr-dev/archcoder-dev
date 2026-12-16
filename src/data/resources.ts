import {
  CuratedResource,
  STAGE_IDS,
  StageId,
  isContentFormat,
  isSourceLanguage,
  isStageId,
  isStudyTrack,
} from "@/types/roadmap";

export const EXPECTED_RESOURCE_TOTAL = 21;

export const EXPECTED_STAGE_COUNTS: Readonly<Record<StageId, number>> = {
  foundations: 5,
  architectures: 6,
  agents: 6,
  production: 4,
};

export const OFFICIAL_RESOURCE_URLS: readonly string[] = [
  "https://www.3blue1brown.com/topics/neural-networks",
  "https://developers.google.com/machine-learning/crash-course",
  "https://course.fast.ai/",
  "https://introtodeeplearning.com/",
  "https://www.youtube.com/watch?v=jkrNMKz9pWU",
  "https://www.youtube.com/watch?v=zjkBMFhNj_g",
  "https://jalammar.github.io/illustrated-transformer/",
  "https://arxiv.org/abs/1706.03762",
  "https://karpathy.ai/zero-to-hero.html",
  "https://web.stanford.edu/class/cs224n/",
  "https://stanford-cs324.github.io/winter2022/",
  "https://www.promptingguide.ai/",
  "https://arxiv.org/abs/2005.11401",
  "https://www.anthropic.com/research/contextual-retrieval",
  "https://lilianweng.github.io/posts/2023-06-23-agent/",
  "https://www.anthropic.com/engineering/building-effective-agents",
  "https://modelcontextprotocol.io/docs/getting-started/intro",
  "https://huggingface.co/learn/agents-course/unit0/introduction",
  "https://hamel.dev/blog/posts/evals/",
  "https://genai.owasp.org/llm-top-10/",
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
    track: "core",
    sourceLanguage: "en",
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
    keyTakeaways: {
      pt: [
        "Como camadas densas transformam representações entrada a entrada via pesos e vieses",
        "Por que o gradiente descendente minimiza a função de perda no espaço de parâmetros",
        "Como a regra da cadeia propaga erros de trás para frente no backpropagation",
      ],
      en: [
        "How dense layers transform input representations step by step via weights and biases",
        "Why gradient descent minimizes the loss surface across parameter space",
        "How the chain rule propagates error gradients backward during backpropagation",
      ],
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
    track: "core",
    sourceLanguage: "en",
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
    keyTakeaways: {
      pt: [
        "Separação rigorosa entre treino, validação e teste para evitar vazamento de dados",
        "Trade-off entre viés e variância, regularização L1/L2 e detecção de overfitting",
        "Escolha de métricas adequadas (precisão, recall, ROC-AUC) conforme o problema",
      ],
      en: [
        "Strict train, validation, and test splits to prevent subtle data leakage",
        "Bias-variance trade-off, L1/L2 regularization, and spotting overfitting early",
        "Choosing the right metric (precision, recall, ROC-AUC) for imbalanced classes",
      ],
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
    track: "deep",
    sourceLanguage: "en",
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
    keyTakeaways: {
      pt: [
        "Ciclo prático de transfer learning e fine-tuning com taxas de aprendizado discriminativas",
        "Leitura de matrizes de confusão e limpeza iterativa do conjunto de dados",
        "Implementação de loops de treino em PyTorch com validação reprodutível",
      ],
      en: [
        "Practical transfer learning and fine-tuning with discriminative learning rates",
        "Reading confusion matrices and iteratively cleaning mislabeled training data",
        "Building clean PyTorch training loops with reproducible validation baselines",
      ],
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
    track: "deep",
    sourceLanguage: "en",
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
    keyTakeaways: {
      pt: [
        "Evolução estrutural de MLPs para arquiteturas convolucionais, recorrentes e atenção",
        "Estabilidade numérica no treinamento: inicialização, normalização e otimizadores",
        "Noções de modelos generativos, espaços latentes e incerteza preditiva",
      ],
      en: [
        "Architectural progression from MLPs to CNNs, sequence models, and attention",
        "Training stability via weight initialization, normalization layers, and Adam",
        "Foundations of generative modeling, latent spaces, and predictive uncertainty",
      ],
    },
    url: "https://introtodeeplearning.com/",
  },
  {
    id: "jeremy-howard-hackers-guide-llms",
    order: 5,
    stage: "foundations",
    title: "A Hackers' Guide to Language Models",
    source: "Jeremy Howard (fast.ai)",
    format: "video",
    track: "core",
    sourceLanguage: "en",
    level: {
      pt: "Iniciante–Intermediário",
      en: "Beginner–Intermediate",
    },
    estimatedTime: {
      pt: "~1h30",
      en: "~1.5h",
    },
    whyItMatters: {
      pt: "Faz a ponte prática de código entre fundamentos de aprendizado de máquina e LLMs cobrindo tokens, embeddings, chamadas de API e modelos locais.",
      en: "Provides a practical code bridge from ML fundamentals to LLMs covering tokens, embeddings, API calls, and running local models.",
    },
    keyTakeaways: {
      pt: [
        "Como tokenizadores quebram texto em subpalavras e impactam custo e janela de contexto",
        "Uso direto de embeddings e APIs de modelos com código limpo e reprodutível",
        "Quando rodar modelos abertos localmente vs. modelos hospedados e ajuste fino simples",
      ],
      en: [
        "How subword tokenizers split text and directly affect context budgets and cost",
        "Working hands-on with embeddings, structured model APIs, and reproducible scripts",
        "Trade-offs between running open-weight models locally and hosted endpoints",
      ],
    },
    url: "https://www.youtube.com/watch?v=jkrNMKz9pWU",
  },

  // Etapa 2 — Arquiteturas & LLMs (Architectures & LLMs)
  {
    id: "karpathy-intro-to-llms",
    order: 6,
    stage: "architectures",
    title: "Intro to Large Language Models",
    source: "Andrej Karpathy",
    format: "video",
    track: "core",
    sourceLanguage: "en",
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
    keyTakeaways: {
      pt: [
        "Diferença entre pré-treino em larga escala, SFT e alinhamento por preferências (RLHF)",
        "Analogia de LLM como núcleo de sistema operacional com janela de contexto como RAM",
        "Vetores principais de ataque em modelos de linguagem e limites de confiabilidade",
      ],
      en: [
        "Distinction between internet-scale pretraining, SFT, and preference alignment",
        "Mental model of an LLM as an OS kernel with the context window acting as RAM",
        "Core LLM security threat vectors and inherent reliability boundaries",
      ],
    },
    url: "https://www.youtube.com/watch?v=zjkBMFhNj_g",
  },
  {
    id: "jay-alammar-illustrated-transformer",
    order: 7,
    stage: "architectures",
    title: "The Illustrated Transformer",
    source: "Jay Alammar",
    format: "blog",
    track: "core",
    sourceLanguage: "en",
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
    keyTakeaways: {
      pt: [
        "Cálculo completo de Query, Key e Value e normalização pelo fator raiz da dimensão",
        "Papel de múltiplas cabeças de atenção (Multi-Head) e conexões residuais + LayerNorm",
        "Codificação posicional para preservar ordem sequencial sem recorrência",
      ],
      en: [
        "End-to-end Query, Key, and Value projections with scaled dot-product attention",
        "Why Multi-Head Attention, residual connections, and LayerNorm stabilize depth",
        "How positional encodings inject token order without sequential recurrence",
      ],
    },
    url: "https://jalammar.github.io/illustrated-transformer/",
  },
  {
    id: "attention-is-all-you-need",
    order: 8,
    stage: "architectures",
    title: "Attention Is All You Need (arXiv)",
    source: "Vaswani et al. / arXiv",
    format: "paper",
    track: "deep",
    sourceLanguage: "en",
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
    keyTakeaways: {
      pt: [
        "Comparação formal de complexidade O(n²) vs. comprimento de caminho entre tokens",
        "Máscara causal no decodificador para garantir geração autorregressiva sem olhar o futuro",
        "Hiperparâmetros originais de dimensões, FFN e agenda de warmup de taxa de aprendizado",
      ],
      en: [
        "Formal complexity comparison of O(n^2) attention vs. maximum path length",
        "Causal masking in the decoder to enforce strictly autoregressive next-token prediction",
        "Canonical dimensions, position-wise FFN blocks, and warmup learning-rate schedule",
      ],
    },
    url: "https://arxiv.org/abs/1706.03762",
  },
  {
    id: "karpathy-neural-networks-zero-to-hero",
    order: 9,
    stage: "architectures",
    title: "Neural Networks: Zero to Hero",
    source: "Andrej Karpathy",
    format: "course",
    track: "deep",
    sourceLanguage: "en",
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
    keyTakeaways: {
      pt: [
        "Implementação na mão de autograd, embeddings e multiplicações de matriz em PyTorch",
        "Construção completa de Byte Pair Encoding (BPE) e suas armadilhas com Unicode/números",
        "Treinamento passo a passo de um modelo estilo GPT-2 reproduzindo logits e perda",
      ],
      en: [
        "Coding autograd, embeddings, and batched matrix operations from scratch",
        "Building a Byte Pair Encoding (BPE) tokenizer and handling edge cases cleanly",
        "Training a GPT-2-scale transformer step by step while verifying loss dynamics",
      ],
    },
    url: "https://karpathy.ai/zero-to-hero.html",
  },
  {
    id: "stanford-cs224n-nlp-deep-learning",
    order: 10,
    stage: "architectures",
    title: "CS224N — NLP with Deep Learning",
    source: "Stanford",
    format: "course",
    track: "deep",
    sourceLanguage: "en",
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
    keyTakeaways: {
      pt: [
        "Geometria de embeddings semânticos (Word2Vec/GloVe) e representações contextualizadas",
        "Arquiteturas encoder-decoder, beam search e estratégias de decodificação em texto",
        "Técnicas de adaptação eficiente de parâmetros (LoRA) e instrução em modelos modernos",
      ],
      en: [
        "Geometry of distributed word representations vs. contextualized hidden states",
        "Sequence-to-sequence decoding strategies including greedy, beam search, and sampling",
        "Parameter-efficient fine-tuning (LoRA) and instruction tuning in modern NLP",
      ],
    },
    url: "https://web.stanford.edu/class/cs224n/",
  },
  {
    id: "stanford-cs324-large-language-models",
    order: 11,
    stage: "architectures",
    title: "CS324 — Large Language Models",
    source: "Stanford",
    format: "course",
    track: "deep",
    sourceLanguage: "en",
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
    keyTakeaways: {
      pt: [
        "Leis de escala (Kaplan/Chinchilla) entre tamanho do modelo, tokens e orçamento de FLOPs",
        "Paralelismo de dados, tensor e pipeline necessário para treinar modelos distribuídos",
        "Curadoria, deduplicação e filtragem de corpora web além de riscos de memorização",
      ],
      en: [
        "Scaling laws (Kaplan/Chinchilla) balancing parameter count, tokens, and FLOPs",
        "Data, tensor, and pipeline parallelism strategies for distributed training clusters",
        "Web-scale dataset deduplication, filtering, and memorization risk mitigation",
      ],
    },
    url: "https://stanford-cs324.github.io/winter2022/",
  },

  // Etapa 3 — Bots, RAG & Agentes (Bots, RAG & Agents)
  {
    id: "prompt-engineering-guide",
    order: 12,
    stage: "agents",
    title: "Prompt Engineering Guide",
    source: "DAIR.AI",
    format: "docs",
    track: "core",
    sourceLanguage: "en",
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
    keyTakeaways: {
      pt: [
        "Quando usar zero-shot, few-shot estruturado e esquemas rígidos de saída (JSON)",
        "Padrões de raciocínio (Chain-of-Thought, ReAct) ligando pensamento à chamada de ação",
        "Limites do prompting puro e quando migrar para recuperação externa ou fine-tuning",
      ],
      en: [
        "When to apply zero-shot, curated few-shot examples, and strict output schemas",
        "Reasoning patterns such as Chain-of-Thought and ReAct connecting steps to actions",
        "Boundaries of prompt-only tuning vs. grounding with external retrieval or fine-tuning",
      ],
    },
    url: "https://www.promptingguide.ai/",
  },
  {
    id: "rag-paper-arxiv",
    order: 13,
    stage: "agents",
    title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (arXiv)",
    source: "Lewis et al. / arXiv",
    format: "paper",
    track: "deep",
    sourceLanguage: "en",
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
    keyTakeaways: {
      pt: [
        "Separação entre memória paramétrica nos pesos e memória não-paramétrica em índice vetorial",
        "Diferença entre RAG-Sequence e RAG-Token na marginalização de documentos recuperados",
        "Atualização dinâmica de fatos sem retreinar o modelo inteiro e rastreabilidade de fontes",
      ],
      en: [
        "Separating parametric model weights from non-parametric updatable vector indices",
        "RAG-Sequence vs. RAG-Token conditioning over retrieved latent document sets",
        "Updating factual knowledge dynamically with source provenance and fewer hallucinations",
      ],
    },
    url: "https://arxiv.org/abs/2005.11401",
  },
  {
    id: "anthropic-contextual-retrieval",
    order: 14,
    stage: "agents",
    title: "Contextual Retrieval in AI Systems",
    source: "Anthropic",
    format: "blog",
    track: "core",
    sourceLanguage: "en",
    level: {
      pt: "Intermediário",
      en: "Intermediate",
    },
    estimatedTime: {
      pt: "~30 min",
      en: "~30 min",
    },
    whyItMatters: {
      pt: "Mostra como resolver falhas clássicas de RAG em produção combinando chunking contextual, busca híbrida com BM25 e reranking.",
      en: "Shows how to fix classic production RAG retrieval failures by combining contextual chunking, BM25 hybrid search, and reranking.",
    },
    keyTakeaways: {
      pt: [
        "Por que chunks isolados perdem contexto e como prefixos contextuais reduzem falhas de busca",
        "Combinação de embeddings densos com busca léxica BM25 para códigos, IDs e termos exatos",
        "Ganho mensurável de precisão top-k ao aplicar reranking antes da geração final",
      ],
      en: [
        "Why standalone chunks lose document context and how prepended context fixes lookup",
        "Pairing dense embeddings with BM25 lexical matching for exact symbols, IDs, and terms",
        "Measurable top-k precision gains from reranking candidate passages before generation",
      ],
    },
    url: "https://www.anthropic.com/research/contextual-retrieval",
  },
  {
    id: "lilian-weng-autonomous-agents",
    order: 15,
    stage: "agents",
    title: "LLM Powered Autonomous Agents",
    source: "Lilian Weng",
    format: "blog",
    track: "core",
    sourceLanguage: "en",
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
    keyTakeaways: {
      pt: [
        "Decomposição de tarefas e autocrítica (Reflexion) para corrigir desvios durante a execução",
        "Arquitetura de memória de curto prazo (contexto) e longo prazo (índice vetorial externo)",
        "Modo de falha típico em loops longos: perda de foco, estouro de contexto e erros em cascata",
      ],
      en: [
        "Task decomposition and self-reflection loops to detect and recover from plan errors",
        "Separating short-term working context from long-term external vector memory stores",
        "Common failure modes in long agent loops: context drift, cost blowups, and cascading bugs",
      ],
    },
    url: "https://lilianweng.github.io/posts/2023-06-23-agent/",
  },
  {
    id: "anthropic-building-effective-agents",
    order: 16,
    stage: "agents",
    title: "Building Effective Agents",
    source: "Anthropic",
    format: "blog",
    track: "core",
    sourceLanguage: "en",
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
    keyTakeaways: {
      pt: [
        "Distinção clara entre workflows previsíveis (routing, chaining, evaluator-optimizer) e agentes",
        "Design de interfaces de ferramentas (ACI) claras, idempotentes e à prova de erros de uso",
        "Quando adicionar autonomia real com guardrails e critérios explícitos de parada",
      ],
      en: [
        "Clear distinction between predictable workflows (routing, chaining) and autonomous agents",
        "Designing Agent-Computer Interfaces (ACI) with unambiguous schemas and guardrails",
        "Only adding open-ended autonomy when feedback loops and stopping bounds are verified",
      ],
    },
    url: "https://www.anthropic.com/engineering/building-effective-agents",
  },
  {
    id: "model-context-protocol-intro",
    order: 17,
    stage: "agents",
    title: "Model Context Protocol — Intro",
    source: "Model Context Protocol",
    format: "docs",
    track: "core",
    sourceLanguage: "en",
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
    keyTakeaways: {
      pt: [
        "Separação de papéis entre Host, Client e Server usando transporte padronizado JSON-RPC",
        "Diferença prática entre Tools (ações executáveis), Resources (leitura) e Prompts",
        "Fronteiras de permissão e consentimento do usuário antes de expor ações sensíveis",
      ],
      en: [
        "Client-host-server topology decoupling AI apps from integrations via JSON-RPC",
        "Distinguishing Tools (model-invoked actions), Resources (context data), and Prompts",
        "Explicit capability negotiation and user consent boundaries for sensitive tool calls",
      ],
    },
    url: "https://modelcontextprotocol.io/docs/getting-started/intro",
  },

  // Etapa 4 — Qualidade & Produção (Quality & Production)
  {
    id: "huggingface-ai-agents-course",
    order: 18,
    stage: "production",
    title: "AI Agents Course",
    source: "Hugging Face",
    format: "course",
    track: "deep",
    sourceLanguage: "en",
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
    keyTakeaways: {
      pt: [
        "Ciclo Thought -> Action -> Observation implementado ponta a ponta com ferramentas reais",
        "Comparação prática entre agentes baseados em JSON vs. geração direta de código (CodeAgents)",
        "Instrumentação de traces e medição de taxa de sucesso em tarefas multi-etapa",
      ],
      en: [
        "End-to-end Thought-Action-Observation execution loop with real external tools",
        "Comparing JSON tool calling against executable CodeAgents in multi-step workflows",
        "Tracing step-by-step runs and measuring task completion reliability across benchmarks",
      ],
    },
    url: "https://huggingface.co/learn/agents-course/unit0/introduction",
  },
  {
    id: "hamel-husain-ai-evals",
    order: 19,
    stage: "production",
    title: "Your AI Product Needs Evals",
    source: "Hamel Husain",
    format: "blog",
    track: "core",
    sourceLanguage: "en",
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
    keyTakeaways: {
      pt: [
        "Análise manual de traces reais para catalogar modos de erro antes de escrever métricas",
        "Asserções determinísticas de código combinadas com LLM-as-a-Judge calibrado por humanos",
        "Conjunto curado de casos de regressão para validar cada alteração de prompt ou modelo",
      ],
      en: [
        "Inspecting real production traces first to build a concrete failure taxonomy",
        "Combining deterministic code assertions with human-aligned LLM-as-a-Judge checks",
        "Maintaining golden regression datasets before shipping prompt or model updates",
      ],
    },
    url: "https://hamel.dev/blog/posts/evals/",
  },
  {
    id: "owasp-top-10-llm",
    order: 20,
    stage: "production",
    title: "OWASP Top 10 for LLM & Generative AI Applications",
    source: "OWASP",
    format: "docs",
    track: "core",
    sourceLanguage: "en",
    level: {
      pt: "Intermediário",
      en: "Intermediate",
    },
    estimatedTime: {
      pt: "~1h",
      en: "~1h",
    },
    whyItMatters: {
      pt: "Mapeia riscos críticos de segurança em bots e agentes como prompt injection, vazamento de dados, permissões excessivas e validação de saída.",
      en: "Maps critical security risks for AI apps and agents including prompt injection, data leakage, excessive agency, and output handling.",
    },
    keyTakeaways: {
      pt: [
        "Defesa contra Prompt Injection direta e indireta vinda de páginas web e documentos RAG",
        "Princípio do menor privilégio para impedir Agência Excessiva em ferramentas externas",
        "Sanitização e validação estrita de saídas antes de executar SQL, HTML ou comandos",
      ],
      en: [
        "Defending against direct and indirect prompt injection hidden in web pages or RAG docs",
        "Applying least-privilege scopes to prevent Excessive Agency in tool and agent calls",
        "Strict output validation and sanitization before passing model text to SQL, HTML, or APIs",
      ],
    },
    url: "https://genai.owasp.org/llm-top-10/",
  },
  {
    id: "chip-huyen-genai-platform",
    order: 21,
    stage: "production",
    title: "Building a Generative AI Platform",
    source: "Chip Huyen",
    format: "blog",
    track: "core",
    sourceLanguage: "en",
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
    keyTakeaways: {
      pt: [
        "Arquitetura em camadas: roteador de modelos, cache semântico e gateway unificado",
        "Guardrails de entrada/saída equilibrando segurança, PII e orçamento de latência (TTFT)",
        "Observabilidade contínua de custo por requisição, falhas silenciosas e feedback do usuário",
      ],
      en: [
        "Layered platform design combining model routers, semantic caching, and unified gateways",
        "Input and output guardrails balancing PII safety checks against TTFT latency budgets",
        "Continuous production observability tracking per-request cost, silent failures, and feedback",
      ],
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

function validateTakeawayList(
  items: readonly string[] | undefined,
  resourceId: string,
  localeLabel: "pt" | "en",
  errors: string[],
): void {
  if (!Array.isArray(items) || items.length < 2 || items.length > 3) {
    errors.push(
      `Resource "${resourceId}" keyTakeaways.${localeLabel} must contain 2 or 3 items.`,
    );
    return;
  }

  for (const [idx, bullet] of items.entries()) {
    const trimmed = bullet.trim();
    if (
      trimmed.length === 0 ||
      trimmed !== bullet ||
      /[\r\n]/.test(bullet) ||
      trimmed.length > 160
    ) {
      errors.push(
        `Resource "${resourceId}" keyTakeaways.${localeLabel}[${idx}] must be a concise single-line bullet.`,
      );
    }
  }
}

/**
 * Validates structural integrity, official URL parity, stage distribution,
 * pedagogy metadata, and bilingual completeness of the curated roadmap items.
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

    if (!isStudyTrack(resource.track)) {
      errors.push(`Resource "${resource.id}" has invalid track "${String(resource.track)}".`);
    }

    if (!isSourceLanguage(resource.sourceLanguage)) {
      errors.push(
        `Resource "${resource.id}" has invalid sourceLanguage "${String(resource.sourceLanguage)}".`,
      );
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

    validateTakeawayList(resource.keyTakeaways?.pt, resource.id, "pt", errors);
    validateTakeawayList(resource.keyTakeaways?.en, resource.id, "en", errors);
    if (
      Array.isArray(resource.keyTakeaways?.pt) &&
      Array.isArray(resource.keyTakeaways?.en) &&
      resource.keyTakeaways.pt.length !== resource.keyTakeaways.en.length
    ) {
      errors.push(
        `Resource "${resource.id}" keyTakeaways.pt and keyTakeaways.en must have the same length.`,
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
