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

const EXPECTED_CANONICAL_ITEMS = [
  {
    order: 1,
    stage: "foundations",
    format: "video",
    url: "https://www.3blue1brown.com/topics/neural-networks",
  },
  {
    order: 2,
    stage: "foundations",
    format: "course",
    url: "https://developers.google.com/machine-learning/crash-course",
  },
  {
    order: 3,
    stage: "foundations",
    format: "course",
    url: "https://course.fast.ai/",
  },
  {
    order: 4,
    stage: "foundations",
    format: "course",
    url: "https://introtodeeplearning.com/",
  },
  {
    order: 5,
    stage: "architectures",
    format: "video",
    url: "https://www.youtube.com/watch?v=zjkBMFhNj_g",
  },
  {
    order: 6,
    stage: "architectures",
    format: "blog",
    url: "https://jalammar.github.io/illustrated-transformer/",
  },
  {
    order: 7,
    stage: "architectures",
    format: "paper",
    url: "https://arxiv.org/abs/1706.03762",
  },
  {
    order: 8,
    stage: "architectures",
    format: "course",
    url: "https://karpathy.ai/zero-to-hero.html",
  },
  {
    order: 9,
    stage: "architectures",
    format: "course",
    url: "https://web.stanford.edu/class/cs224n/",
  },
  {
    order: 10,
    stage: "architectures",
    format: "course",
    url: "https://stanford-cs324.github.io/winter2022/",
  },
  {
    order: 11,
    stage: "agents",
    format: "docs",
    url: "https://www.promptingguide.ai/",
  },
  {
    order: 12,
    stage: "agents",
    format: "paper",
    url: "https://arxiv.org/abs/2005.11401",
  },
  {
    order: 13,
    stage: "agents",
    format: "blog",
    url: "https://lilianweng.github.io/posts/2023-06-23-agent/",
  },
  {
    order: 14,
    stage: "agents",
    format: "blog",
    url: "https://www.anthropic.com/engineering/building-effective-agents",
  },
  {
    order: 15,
    stage: "agents",
    format: "docs",
    url: "https://modelcontextprotocol.io/docs/getting-started/intro",
  },
  {
    order: 16,
    stage: "production",
    format: "course",
    url: "https://huggingface.co/learn/agents-course/unit0/introduction",
  },
  {
    order: 17,
    stage: "production",
    format: "blog",
    url: "https://hamel.dev/blog/posts/evals/",
  },
  {
    order: 18,
    stage: "production",
    format: "blog",
    url: "https://huyenchip.com/2024/07/25/genai-platform.html",
  },
] as const;

describe("CURATED_RESOURCES and validateResources", () => {
  it("passes full validation on the canonical 18 resources", () => {
    const result = validateResources(CURATED_RESOURCES);
    expect(result.errors).toEqual([]);
    expect(result.valid).toBe(true);
  });

  it("contains exactly 18 items with 4 + 6 + 5 + 3 breakdown per stage", () => {
    expect(CURATED_RESOURCES).toHaveLength(EXPECTED_RESOURCE_TOTAL);
    expect(RESOURCE_ID_SET.size).toBe(EXPECTED_RESOURCE_TOTAL);
    expect(RESOURCE_BY_ID.size).toBe(EXPECTED_RESOURCE_TOTAL);
    expect(OFFICIAL_RESOURCE_URLS).toHaveLength(EXPECTED_RESOURCE_TOTAL);

    for (const stage of STAGE_IDS) {
      const count = CURATED_RESOURCES.filter((item) => item.stage === stage).length;
      expect(count).toBe(EXPECTED_STAGE_COUNTS[stage]);
    }
  });

  it("matches every official URL, order, stage, and format verbatim", () => {
    expect(CURATED_RESOURCES.map((item) => ({
      order: item.order,
      stage: item.stage,
      format: item.format,
      url: item.url,
    }))).toEqual(EXPECTED_CANONICAL_ITEMS);
  });

  it("provides concise bilingual level, estimatedTime, and single-sentence whyItMatters", () => {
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
      idx === 6 ? { ...item, url: "https://arxiv.org/abs/0000.00000" } : item,
    );
    const result = validateResources(mutated);
    expect(result.valid).toBe(false);
    expect(
      result.errors.some((e) => e.includes("does not match official URL")),
    ).toBe(true);
  });

  it("detects missing items and invalid stage distribution", () => {
    const truncated = CURATED_RESOURCES.slice(0, 17);
    const result = validateResources(truncated);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("Expected 18 curated resources"))).toBe(true);
    expect(result.errors.some((e) => e.includes('Stage "production"'))).toBe(true);
  });

  it("detects empty or multi-sentence whyItMatters fields", () => {
    const mutated = CURATED_RESOURCES.map((item, idx) =>
      idx === 0
        ? {
            ...item,
            whyItMatters: {
              pt: "Primeira frase. Segunda frase.",
              en: "",
            },
          }
        : item,
    );
    const result = validateResources(mutated);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("whyItMatters.pt"))).toBe(true);
    expect(result.errors.some((e) => e.includes("whyItMatters.en"))).toBe(true);
  });
});
