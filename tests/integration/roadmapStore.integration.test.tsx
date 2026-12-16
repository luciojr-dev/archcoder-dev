import { act, render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  CURATED_RESOURCES,
  EXPECTED_RESOURCE_TOTAL,
  RoadmapProvider,
  STORAGE_KEY,
  useRoadmap,
  useRoadmapStore,
} from "@/index";

function createMockMatchMedia(initialMatches: boolean) {
  let matches = initialMatches;
  const listeners = new Set<(event: MediaQueryListEvent) => void>();

  const mql = {
    get matches() {
      return matches;
    },
    media: "(prefers-color-scheme: dark)",
    onchange: null,
    addEventListener: (
      _type: string,
      listener: (event: MediaQueryListEvent) => void,
    ) => {
      listeners.add(listener);
    },
    removeEventListener: (
      _type: string,
      listener: (event: MediaQueryListEvent) => void,
    ) => {
      listeners.delete(listener);
    },
    addListener: (listener: (event: MediaQueryListEvent) => void) => {
      listeners.add(listener);
    },
    removeListener: (listener: (event: MediaQueryListEvent) => void) => {
      listeners.delete(listener);
    },
    dispatchEvent: () => true,
  } as unknown as MediaQueryList;

  return {
    matchMedia: vi.fn().mockReturnValue(mql),
    triggerChange(nextMatches: boolean) {
      matches = nextMatches;
      const event = { matches: nextMatches } as MediaQueryListEvent;
      for (const listener of listeners) {
        listener(event);
      }
    },
  };
}

describe("useRoadmapStore and RoadmapProvider integration", () => {
  it("hydrates from localStorage and persists status transitions across reloads", () => {
    const { result, unmount } = renderHook(() => useRoadmapStore());

    expect(result.current.hydrated).toBe(true);
    expect(result.current.resources).toHaveLength(EXPECTED_RESOURCE_TOTAL);
    expect(result.current.overallProgress.done).toBe(0);

    const targetId = CURATED_RESOURCES[0]!.id;
    const secondId = CURATED_RESOURCES[5]!.id;

    act(() => {
      result.current.cycleStatus(targetId); // todo -> studying
      result.current.setStatus(secondId, "done");
    });

    expect(result.current.progress[targetId]).toBe("studying");
    expect(result.current.progress[secondId]).toBe("done");
    expect(result.current.overallProgress.studying).toBe(1);
    expect(result.current.overallProgress.done).toBe(1);

    act(() => {
      result.current.cycleStatus(targetId); // studying -> done
    });

    expect(result.current.progress[targetId]).toBe("done");
    expect(result.current.overallProgress.done).toBe(2);
    expect(result.current.overallProgress.percentage).toBe(10);

    // Simulate page reload by unmounting and mounting a fresh hook instance
    unmount();
    const reloaded = renderHook(() => useRoadmapStore());

    expect(reloaded.result.current.hydrated).toBe(true);
    expect(reloaded.result.current.progress[targetId]).toBe("done");
    expect(reloaded.result.current.progress[secondId]).toBe("done");
    expect(reloaded.result.current.overallProgress.done).toBe(2);
  });

  it("persists PT <-> EN locale switching and light <-> dark theme switching across reloads", () => {
    const first = renderHook(() => useRoadmapStore());

    expect(first.result.current.locale).toBe("pt");
    expect(first.result.current.dictionary.stages.foundations.title).toBe(
      "Base & Intuição",
    );
    expect(first.result.current.theme).toBe("light");

    act(() => {
      first.result.current.toggleLocale();
      first.result.current.toggleTheme();
    });

    expect(first.result.current.locale).toBe("en");
    expect(first.result.current.dictionary.stages.foundations.title).toBe(
      "Foundations & Intuition",
    );
    expect(first.result.current.theme).toBe("dark");

    first.unmount();
    const second = renderHook(() => useRoadmapStore());

    expect(second.result.current.locale).toBe("en");
    expect(second.result.current.theme).toBe("dark");
    expect(second.result.current.dictionary.status.done).toBe("Completed");
  });

  it("supports combined filtering and Ctrl+K quickSearch without mutating filter state", () => {
    const { result } = renderHook(() => useRoadmapStore());

    act(() => {
      result.current.setStatus("attention-is-all-you-need", "done");
      result.current.setStageFilter("architectures");
      result.current.setFormatFilter("paper");
      result.current.setStatusFilter("done");
    });

    expect(result.current.hasActiveFilters).toBe(true);
    expect(result.current.filteredResources.map((r) => r.id)).toEqual([
      "attention-is-all-you-need",
    ]);
    expect(result.current.groupedFilteredResources.architectures).toHaveLength(1);
    expect(result.current.groupedFilteredResources.agents).toHaveLength(0);

    // Quick search remains independent across all 21 curated resources
    const quickResults = result.current.quickSearch("mcp");
    expect(quickResults.map((r) => r.id)).toEqual(["model-context-protocol-intro"]);

    act(() => {
      result.current.resetFilters();
    });

    expect(result.current.hasActiveFilters).toBe(false);
    expect(result.current.filteredResources).toHaveLength(EXPECTED_RESOURCE_TOTAL);
  });

  it("completes full export -> reset -> import roundtrip and rejects invalid payloads safely", () => {
    const { result, unmount } = renderHook(() => useRoadmapStore());

    act(() => {
      result.current.setLocale("en");
      result.current.setTheme("dark");
      result.current.setStatus("3blue1brown-neural-networks", "done");
      result.current.setStatus("karpathy-intro-to-llms", "studying");
      result.current.setStatus("hamel-husain-ai-evals", "done");
    });

    const exportedJson = result.current.exportJson();
    const snapshotStorageBeforeInvalid = window.localStorage.getItem(STORAGE_KEY);

    // Invalid import must fail cleanly without touching state or localStorage
    let invalidResult: ReturnType<typeof result.current.importJson>;
    act(() => {
      invalidResult = result.current.importJson("{bad json");
    });

    expect(invalidResult!.ok).toBe(false);
    if (!invalidResult!.ok) {
      expect(invalidResult!.errorCode).toBe("INVALID_JSON");
    }
    expect(result.current.progress["3blue1brown-neural-networks"]).toBe("done");
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(snapshotStorageBeforeInvalid);

    // Reset progress and mutate settings, then restore from exported JSON
    act(() => {
      result.current.resetProgress();
      result.current.setLocale("pt");
      result.current.setTheme("light");
    });

    expect(result.current.overallProgress.done).toBe(0);
    expect(result.current.overallProgress.studying).toBe(0);
    expect(result.current.locale).toBe("pt");
    expect(result.current.theme).toBe("light");

    let importResult: ReturnType<typeof result.current.importJson>;
    act(() => {
      importResult = result.current.importJson(exportedJson);
    });

    expect(importResult!.ok).toBe(true);
    expect(result.current.locale).toBe("en");
    expect(result.current.theme).toBe("dark");
    expect(result.current.progress["3blue1brown-neural-networks"]).toBe("done");
    expect(result.current.progress["karpathy-intro-to-llms"]).toBe("studying");
    expect(result.current.progress["hamel-husain-ai-evals"]).toBe("done");
    expect(result.current.overallProgress.done).toBe(2);
    expect(result.current.overallProgress.studying).toBe(1);

    // Verify restored state survives full reload
    unmount();
    const reloaded = renderHook(() => useRoadmapStore());
    expect(reloaded.result.current.locale).toBe("en");
    expect(reloaded.result.current.theme).toBe("dark");
    expect(reloaded.result.current.progress["3blue1brown-neural-networks"]).toBe("done");
    expect(reloaded.result.current.progress["karpathy-intro-to-llms"]).toBe("studying");
    expect(reloaded.result.current.progress["hamel-husain-ai-evals"]).toBe("done");
  });

  it("shares synchronized state across sibling consumers via RoadmapProvider", () => {
    function Controls() {
      const { toggleLocale, cycleStatus, locale } = useRoadmap();
      return (
        <div>
          <button type="button" onClick={toggleLocale}>
            lang:{locale}
          </button>
          <button
            type="button"
            onClick={() => cycleStatus("3blue1brown-neural-networks")}
          >
            advance
          </button>
        </div>
      );
    }

    function Readout() {
      const { dictionary, progress } = useRoadmap();
      return (
        <div>
          <span data-testid="stage-title">{dictionary.stages.foundations.title}</span>
          <span data-testid="card-status">
            {progress["3blue1brown-neural-networks"]}
          </span>
        </div>
      );
    }

    render(
      <RoadmapProvider>
        <Controls />
        <Readout />
      </RoadmapProvider>,
    );

    expect(screen.getByTestId("stage-title")).toHaveTextContent("Base & Intuição");
    expect(screen.getByTestId("card-status")).toHaveTextContent("todo");

    act(() => {
      screen.getByText("lang:pt").click();
      screen.getByText("advance").click();
    });

    expect(screen.getByTestId("stage-title")).toHaveTextContent(
      "Foundations & Intuition",
    );
    expect(screen.getByTestId("card-status")).toHaveTextContent("studying");
  });

  it("supports triple theme ('system') reacting to prefers-color-scheme and JSON roundtrip", () => {
    const mockMedia = createMockMatchMedia(false);
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = mockMedia.matchMedia;

    try {
      const { result, unmount } = renderHook(() => useRoadmapStore());
      expect(result.current.theme).toBe("light");
      expect(result.current.resolvedTheme).toBe("light");

      act(() => {
        result.current.setTheme("system");
      });

      expect(result.current.theme).toBe("system");
      expect(result.current.resolvedTheme).toBe("light");

      act(() => {
        mockMedia.triggerChange(true);
      });

      expect(result.current.theme).toBe("system");
      expect(result.current.resolvedTheme).toBe("dark");

      const exported = result.current.exportJson();

      // Reload preserves theme="system" and resolves against current system preference
      unmount();
      const reloaded = renderHook(() => useRoadmapStore());
      expect(reloaded.result.current.theme).toBe("system");
      expect(reloaded.result.current.resolvedTheme).toBe("dark");

      // Toggling from resolved dark flips explicitly to light
      act(() => {
        reloaded.result.current.toggleTheme();
      });
      expect(reloaded.result.current.theme).toBe("light");
      expect(reloaded.result.current.resolvedTheme).toBe("light");

      // Importing backup restores theme="system"
      act(() => {
        reloaded.result.current.resetProgress();
        reloaded.result.current.importJson(exported);
      });
      expect(reloaded.result.current.theme).toBe("system");
      expect(reloaded.result.current.resolvedTheme).toBe("dark");
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it("manages activeTab, selectedResource detail state, and quick toggleResourceCompleted persistence", () => {
    const { result, unmount } = renderHook(() => useRoadmapStore());

    expect(result.current.activeTab).toBe("trail");
    expect(result.current.selectedResourceId).toBeNull();
    expect(result.current.selectedResource).toBeNull();

    act(() => {
      result.current.setActiveTab("foundations");
      result.current.setSelectedResourceId("karpathy-intro-to-llms");
    });

    expect(result.current.activeTab).toBe("foundations");
    expect(result.current.selectedResourceId).toBe("karpathy-intro-to-llms");
    expect(result.current.selectedResource?.title).toBe("Intro to Large Language Models");

    act(() => {
      result.current.setSelectedResourceId("non-existent-id");
    });
    expect(result.current.selectedResourceId).toBeNull();
    expect(result.current.selectedResource).toBeNull();

    act(() => {
      result.current.setActiveTab("progress");
      result.current.toggleResourceCompleted("3blue1brown-neural-networks");
      result.current.setStatus("google-ml-crash-course", "studying");
      result.current.toggleResourceCompleted("google-ml-crash-course");
    });

    expect(result.current.activeTab).toBe("progress");
    expect(result.current.progress["3blue1brown-neural-networks"]).toBe("done");
    expect(result.current.progress["google-ml-crash-course"]).toBe("done");

    act(() => {
      result.current.toggleResourceCompleted("3blue1brown-neural-networks");
    });
    expect(result.current.progress["3blue1brown-neural-networks"]).toBe("todo");

    unmount();
    const reloaded = renderHook(() => useRoadmapStore());
    expect(reloaded.result.current.progress["3blue1brown-neural-networks"]).toBe("todo");
    expect(reloaded.result.current.progress["google-ml-crash-course"]).toBe("done");
  });

  it("computes recommendedNextResource, filters by track, and navigates adjacent items", () => {
    const { result } = renderHook(() => useRoadmapStore());

    expect(result.current.recommendedNextResource?.id).toBe(
      "3blue1brown-neural-networks",
    );

    act(() => {
      result.current.setStatus("3blue1brown-neural-networks", "done");
      result.current.setStatus("karpathy-intro-to-llms", "studying");
    });

    expect(result.current.recommendedNextResource?.id).toBe(
      "karpathy-intro-to-llms",
    );

    act(() => {
      result.current.setTrackFilter("deep");
    });

    expect(result.current.filters.track).toBe("deep");
    expect(result.current.filteredResources.every((r) => r.track === "deep")).toBe(
      true,
    );
    expect(result.current.recommendedNextResource?.id).toBe(
      "fastai-practical-deep-learning",
    );

    const neighbors = result.current.getAdjacent("jeremy-howard-hackers-guide-llms");
    expect(neighbors.index).toBe(4);
    expect(neighbors.total).toBe(21);
    expect(neighbors.previous?.id).toBe("mit-6s191-intro-deep-learning");
    expect(neighbors.next?.id).toBe("karpathy-intro-to-llms");
  });
});
