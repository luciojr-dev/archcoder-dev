import { describe, expect, it } from "vitest";
import {
  CURATED_RESOURCES,
  EXPECTED_RESOURCE_TOTAL,
  EXPECTED_STAGE_COUNTS,
  OFFICIAL_RESOURCE_URLS,
  RESOURCE_BY_ID,
  RESOURCE_ID_SET,
  validateResources,
} from "@/data/resources";
import { STAGE_IDS } from "@/types/roadmap";

const LEGACY_V1_RESOURCE_IDS = [
  "3blue1brown-neural-networks",
  "google-ml-crash-course",
  "fastai-practical-deep-learning",
  "mit-6s191-intro-deep-learning",
  "karpathy-intro-to-llms",
  "jay-alammar-illustrated-transformer",
  "attention-is-all-you-need",
  "karpathy-neural-networks-zero-to-hero",
  "stanford-cs224n-nlp-deep-learning",
  "stanford-cs324-large-language-models",
  "prompt-engineering-guide",
  "rag-paper-arxiv",
  "lilian-weng-autonomous-agents",
  "anthropic-building-effective-agents",
  "model-context-protocol-intro",
  "huggingface-ai-agents-course",
  "hamel-husain-ai-evals",
  "chip-huyen-genai-platform",
] as const;

const EXPECTED_CANONICAL_ITEMS = [
  {
    order: 1,
    stage: "foundations",
    format: "video",
    track: "core",
    sourceLanguage: "en",
    url: "https://www.3blue1brown.com/topics/neural-networks",
  },
  {
    order: 2,
    stage: "foundations",
    format: "course",
    track: "core",
    sourceLanguage: "en",
    url: "https://developers.google.com/machine-learning/crash-course",
  },
  {
    order: 3,
    stage: "foundations",
    format: "course",
    track: "deep",
    sourceLanguage: "en",
    url: "https://course.fast.ai/",
  },
  {
    order: 4,
    stage: "foundations",
    format: "course",
    track: "deep",
    sourceLanguage: "en",
    url: "https://introtodeeplearning.com/",
  },
  {
    order: 5,
    stage: "foundations",
    format: "video",
    track: "core",
    sourceLanguage: "en",
    url: "https://www.youtube.com/watch?v=jkrNMKz9pWU",
  },
  {
    order: 6,
    stage: "architectures",
    format: "video",
    track: "core",
    sourceLanguage: "en",
    url: "https://www.youtube.com/watch?v=zjkBMFhNj_g",
  },
  {
    order: 7,
    stage: "architectures",
    format: "blog",
    track: "core",
    sourceLanguage: "en",
    url: "https://jalammar.github.io/illustrated-transformer/",
  },
  {
    order: 8,
    stage: "architectures",
    format: "paper",
    track: "deep",
    sourceLanguage: "en",
    url: "https://arxiv.org/abs/1706.03762",
  },
  {
    order: 9,
    stage: "architectures",
    format: "course",
    track: "deep",
    sourceLanguage: "en",
    url: "https://karpathy.ai/zero-to-hero.html",
  },
  {
    order: 10,
    stage: "architectures",
    format: "course",
    track: "deep",
    sourceLanguage: "en",
    url: "https://web.stanford.edu/class/cs224n/",
  },
  {
    order: 11,
    stage: "architectures",
    format: "course",
    track: "deep",
    sourceLanguage: "en",
    url: "https://stanford-cs324.github.io/winter2022/",
  },
  {
    order: 12,
    stage: "agents",
    format: "docs",
    track: "core",
    sourceLanguage: "en",
    url: "https://www.promptingguide.ai/",
  },
  {
    order: 13,
    stage: "agents",
    format: "paper",
    track: "deep",
    sourceLanguage: "en",
    url: "https://arxiv.org/abs/2005.11401",
  },
  {
    order: 14,
    stage: "agents",
    format: "blog",
    track: "core",
    sourceLanguage: "en",
    url: "https://www.anthropic.com/research/contextual-retrieval",
  },
  {
    order: 15,
    stage: "agents",
    format: "blog",
    track: "core",
    sourceLanguage: "en",
    url: "https://lilianweng.github.io/posts/2023-06-23-agent/",
  },
  {
    order: 16,
    stage: "agents",
    format: "blog",
    track: "core",
    sourceLanguage: "en",
    url: "https://www.anthropic.com/engineering/building-effective-agents",
  },
  {
    order: 17,
    stage: "agents",
    format: "docs",
    track: "core",
    sourceLanguage: "en",
    url: "https://modelcontextprotocol.io/docs/getting-started/intro",
  },
  {
    order: 18,
    stage: "production",
    format: "course",
    track: "deep",
    sourceLanguage: "en",
    url: "https://huggingface.co/learn/agents-course/unit0/introduction",
  },
  {
    order: 19,
    stage: "production",
    format: "blog",
    track: "core",
    sourceLanguage: "en",
    url: "https://hamel.dev/blog/posts/evals/",
  },
  {
    order: 20,
    stage: "production",
    format: "docs",
    track: "core",
    sourceLanguage: "en",
    url: "https://genai.owasp.org/llm-top-10/",
  },
  {
    order: 21,
    stage: "production",
    format: "blog",
    track: "core",
    sourceLanguage: "en",
    url: "https://huyenchip.com/2024/07/25/genai-platform.html",
  },
] as const;

describe("CURATED_RESOURCES and validateResources", () => {
  it("passes full validation on the canonical 21 resources", () => {
    const result = validateResources(CURATED_RESOURCES);
    expect(result.errors).toEqual([]);
    expect(result.valid).toBe(true);
  });

  it("contains exactly 21 items with 5 + 6 + 6 + 4 breakdown per stage and preserves all 18 v1 IDs", () => {
    expect(CURATED_RESOURCES).toHaveLength(EXPECTED_RESOURCE_TOTAL);
    expect(RESOURCE_ID_SET.size).toBe(EXPECTED_RESOURCE_TOTAL);
    expect(RESOURCE_BY_ID.size).toBe(EXPECTED_RESOURCE_TOTAL);
    expect(OFFICIAL_RESOURCE_URLS).toHaveLength(EXPECTED_RESOURCE_TOTAL);

    for (const stage of STAGE_IDS) {
      const count = CURATED_RESOURCES.filter((item) => item.stage === stage).length;
      expect(count).toBe(EXPECTED_STAGE_COUNTS[stage]);
    }

    for (const legacyId of LEGACY_V1_RESOURCE_IDS) {
      expect(RESOURCE_ID_SET.has(legacyId)).toBe(true);
    }
  });

  it("matches every official URL, order, stage, format, track, and sourceLanguage verbatim", () => {
    expect(
      CURATED_RESOURCES.map((item) => ({
        order: item.order,
        stage: item.stage,
        format: item.format,
        track: item.track,
        sourceLanguage: item.sourceLanguage,
        url: item.url,
      })),
    ).toEqual(EXPECTED_CANONICAL_ITEMS);
  });

  it("provides concise bilingual level, estimatedTime, whyItMatters, and 2-3 keyTakeaways", () => {
    for (const item of CURATED_RESOURCES) {
      expect(item.title.trim().length).toBeGreaterThan(0);
      expect(item.source.trim().length).toBeGreaterThan(0);
      expect(item.level.pt.trim().length).toBeGreaterThan(0);
      expect(item.level.en.trim().length).toBeGreaterThan(0);
      expect(item.estimatedTime.pt.trim().length).toBeGreaterThan(0);
      expect(item.estimatedTime.en.trim().length).toBeGreaterThan(0);
      expect(item.whyItMatters.pt.trim().length).toBeGreaterThan(10);
      expect(item.whyItMatters.en.trim().length).toBeGreaterThan(10);
      expect(item.whyItMatters.pt).not.toContain("\n");
      expect(item.whyItMatters.en).not.toContain("\n");

      expect(item.keyTakeaways.pt.length).toBeGreaterThanOrEqual(2);
      expect(item.keyTakeaways.pt.length).toBeLessThanOrEqual(3);
      expect(item.keyTakeaways.en).toHaveLength(item.keyTakeaways.pt.length);
      for (const bullet of [...item.keyTakeaways.pt, ...item.keyTakeaways.en]) {
        expect(bullet.trim()).toBe(bullet);
        expect(bullet.length).toBeGreaterThan(10);
        expect(bullet).not.toContain("\n");
      }
    }
  });

  it("detects duplicate IDs", () => {
    const mutated = CURATED_RESOURCES.map((item, idx) =>
      idx === 1 ? { ...item, id: CURATED_RESOURCES[0]!.id } : item,
    );
    const result = validateResources(mutated);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("Duplicate resource id"))).toBe(true);
  });

  it("detects modified official URLs", () => {
    const mutated = CURATED_RESOURCES.map((item, idx) =>
      idx === 7 ? { ...item, url: "https://arxiv.org/abs/0000.00000" } : item,
    );
    const result = validateResources(mutated);
    expect(result.valid).toBe(false);
    expect(
      result.errors.some((e) => e.includes("does not match official URL")),
    ).toBe(true);
  });

  it("detects missing items and invalid stage distribution", () => {
    const truncated = CURATED_RESOURCES.slice(0, 20);
    const result = validateResources(truncated);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("Expected 21 curated resources"))).toBe(true);
    expect(result.errors.some((e) => e.includes('Stage "production"'))).toBe(true);
  });

  it("detects empty or multi-sentence whyItMatters and invalid pedagogy fields", () => {
    const mutated = CURATED_RESOURCES.map((item, idx) => {
      if (idx === 0) {
        return {
          ...item,
          whyItMatters: {
            pt: "Primeira frase. Segunda frase.",
            en: "",
          },
          keyTakeaways: {
            pt: ["Apenas um item curto"],
            en: ["Only one", "Two"],
          },
        };
      }
      if (idx === 1) {
        return {
          ...item,
          track: "fast" as unknown as typeof item.track,
          sourceLanguage: "fr" as unknown as typeof item.sourceLanguage,
        };
      }
      return item;
    });
    const result = validateResources(mutated);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("whyItMatters.pt"))).toBe(true);
    expect(result.errors.some((e) => e.includes("whyItMatters.en"))).toBe(true);
    expect(result.errors.some((e) => e.includes("keyTakeaways.pt"))).toBe(true);
    expect(result.errors.some((e) => e.includes("same length"))).toBe(true);
    expect(result.errors.some((e) => e.includes("invalid track"))).toBe(true);
    expect(result.errors.some((e) => e.includes("invalid sourceLanguage"))).toBe(true);
  });
});
