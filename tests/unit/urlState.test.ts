import { describe, expect, it } from "vitest";
import { buildRoadmapUrlSearch, parseRoadmapUrlParams } from "@/lib/urlState";

describe("URL state parser and serializer (urlState)", () => {
  it("parses valid tab, item, and lang parameters with or without leading '?'", () => {
    expect(
      parseRoadmapUrlParams(
        "?tab=agents&item=anthropic-contextual-retrieval&lang=en",
      ),
    ).toEqual({
      tab: "agents",
      itemId: "anthropic-contextual-retrieval",
      locale: "en",
    });

    expect(parseRoadmapUrlParams("tab=progress&lang=pt")).toEqual({
      tab: "progress",
      locale: "pt",
    });
  });

  it("ignores invalid tab, unknown item ID, and invalid locale safely", () => {
    expect(
      parseRoadmapUrlParams("?tab=hacked&item=non-existent-id&lang=fr"),
    ).toEqual({});

    expect(
      parseRoadmapUrlParams("?tab=production&item=invalid&lang=en"),
    ).toEqual({
      tab: "production",
      locale: "en",
    });
  });

  it("builds canonical search strings omitting default values", () => {
    expect(
      buildRoadmapUrlSearch({
        tab: "trail",
        itemId: null,
        locale: "pt",
      }),
    ).toBe("");

    expect(
      buildRoadmapUrlSearch({
        tab: "agents",
        itemId: "owasp-top-10-llm",
        locale: "en",
      }),
    ).toBe("?tab=agents&item=owasp-top-10-llm&lang=en");

    expect(
      buildRoadmapUrlSearch({
        tab: "trail",
        itemId: "unknown-resource",
        locale: "en",
      }),
    ).toBe("?lang=en");
  });

  it("roundtrips serialized URL search strings back through parseRoadmapUrlParams", () => {
    const query = buildRoadmapUrlSearch({
      tab: "foundations",
      itemId: "jeremy-howard-hackers-guide-llms",
      locale: "en",
    });

    expect(parseRoadmapUrlParams(query)).toEqual({
      tab: "foundations",
      itemId: "jeremy-howard-hackers-guide-llms",
      locale: "en",
    });
  });
});
