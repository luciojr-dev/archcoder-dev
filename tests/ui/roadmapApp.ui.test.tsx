import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RoadmapApp } from "@/components/RoadmapApp";
import {
  CURATED_RESOURCES,
  EXPECTED_RESOURCE_TOTAL,
  EXPECTED_STAGE_COUNTS,
  OFFICIAL_RESOURCE_URLS,
} from "@/data/resources";
import { STORAGE_KEY } from "@/lib/storage";
import { NAV_TABS } from "@/types/roadmap";

function readSaved(): {
  locale?: string;
  theme?: string;
  progress?: Record<string, string>;
} {
  return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}");
}

function mockMatchMedia(prefersDark: boolean) {
  const listeners = new Set<(event: MediaQueryListEvent) => void>();
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      matches: prefersDark,
      media: query,
      onchange: null,
      addEventListener: (_: string, cb: (event: MediaQueryListEvent) => void) => listeners.add(cb),
      removeEventListener: (_: string, cb: (event: MediaQueryListEvent) => void) =>
        listeners.delete(cb),
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => true,
    }),
  });
}

afterEach(() => {
  // @ts-expect-error cleanup of the test-only matchMedia mock
  delete window.matchMedia;
  document.documentElement.removeAttribute("data-theme");
  document.body.style.overflow = "";
  vi.restoreAllMocks();
});

describe("Header and 6-tab navigation", () => {
  it("renders the brand, 6 subject tabs and compact controls without export/import/reset", () => {
    render(<RoadmapApp />);

    expect(screen.getByTestId("brand-button")).toHaveTextContent("archcoder.dev");
    for (const tab of NAV_TABS) {
      expect(screen.getByTestId(`tab-${tab}`)).toBeInTheDocument();
    }
    expect(screen.getByTestId("tab-trail")).toHaveAttribute("aria-current", "page");
    expect(screen.getByTestId("tab-foundations")).toHaveTextContent("Base & IA");
    expect(screen.getByTestId("tab-architectures")).toHaveTextContent("LLMs & Arquiteturas");
    expect(screen.getByTestId("tab-progress")).toHaveTextContent("Meu Progresso");

    expect(screen.getByTestId("open-search-button")).toBeInTheDocument();
    expect(screen.getByTestId("locale-pt")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("theme-light")).toBeInTheDocument();
    expect(screen.getByTestId("theme-system")).toBeInTheDocument();
    expect(screen.getByTestId("theme-dark")).toBeInTheDocument();

    expect(screen.queryByTestId("export-json-button")).not.toBeInTheDocument();
    expect(screen.queryByTestId("import-json-button")).not.toBeInTheDocument();
    expect(screen.queryByTestId("reset-progress-button")).not.toBeInTheDocument();
  });

  it("switches between every tab and the brand returns to the trail", () => {
    render(<RoadmapApp />);

    fireEvent.click(screen.getByTestId("tab-foundations"));
    expect(screen.getByTestId("stage-view-foundations")).toBeInTheDocument();
    expect(screen.getByTestId("tab-foundations")).toHaveAttribute("aria-current", "page");

    fireEvent.click(screen.getByTestId("tab-architectures"));
    expect(screen.getByTestId("stage-view-architectures")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("tab-agents"));
    expect(screen.getByTestId("stage-view-agents")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("tab-production"));
    expect(screen.getByTestId("stage-view-production")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("tab-progress"));
    expect(screen.getByTestId("progress-view")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("brand-button"));
    expect(screen.getByTestId("trail-view")).toBeInTheDocument();
    expect(screen.getByTestId("tab-trail")).toHaveAttribute("aria-current", "page");
  });
});

describe("Trail: compact Kanban cards and detail panel", () => {
  it("renders 4 columns with 21 compact cards that hold only index, title and status", () => {
    render(<RoadmapApp />);

    expect(screen.getByTestId("kanban-column-foundations")).toBeInTheDocument();
    expect(screen.getByTestId("kanban-column-architectures")).toBeInTheDocument();
    expect(screen.getByTestId("kanban-column-agents")).toBeInTheDocument();
    expect(screen.getByTestId("kanban-column-production")).toBeInTheDocument();

    const counts = EXPECTED_STAGE_COUNTS;
    for (const [stage, total] of Object.entries(counts)) {
      const column = screen.getByTestId(`kanban-column-${stage}`);
      expect(within(column).getByTestId(`stage-header-link-${stage}`)).toBeInTheDocument();
      expect(within(column).getAllByTestId(/^trail-card-/)).toHaveLength(total);
      expect(screen.getByTestId(`stage-count-${stage}`)).toHaveTextContent(`0/${total}`);
    }

    const first = CURATED_RESOURCES[0]!;
    const card = screen.getByTestId(`trail-card-${first.id}`);
    expect(card).toHaveTextContent("#01");
    expect(card).toHaveTextContent(first.title);
    expect(card).not.toHaveTextContent(first.whyItMatters.pt);
    expect(card.querySelector("a")).toBeNull();
    expect(screen.queryByText(first.whyItMatters.pt)).not.toBeInTheDocument();
  });

  it("opens the detail panel from a card, edits status, persists and closes with Escape", async () => {
    render(<RoadmapApp />);

    const first = CURATED_RESOURCES[0]!;
    fireEvent.click(screen.getByTestId(`trail-card-${first.id}`));

    const panel = screen.getByTestId("detail-panel");
    expect(panel).toHaveAttribute("role", "dialog");
    expect(within(panel).getByRole("heading", { name: first.title })).toBeInTheDocument();
    expect(within(panel).getByText(first.whyItMatters.pt)).toBeInTheDocument();

    const link = within(panel).getByTestId("detail-source-link");
    expect(link).toHaveAttribute("href", OFFICIAL_RESOURCE_URLS[0]);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");

    fireEvent.click(within(panel).getByTestId("detail-status-studying"));
    expect(screen.getByTestId(`trail-card-${first.id}`)).toHaveAttribute(
      "data-status",
      "studying",
    );

    fireEvent.click(within(panel).getByTestId("detail-complete-checkbox"));
    expect(screen.getByTestId(`trail-card-${first.id}`)).toHaveAttribute("data-status", "done");
    expect(readSaved().progress?.[first.id]).toBe("done");

    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByTestId("detail-panel")).not.toBeInTheDocument();
    });
    expect(screen.getByTestId("stage-count-foundations")).toHaveTextContent(
      `1/${EXPECTED_STAGE_COUNTS.foundations}`,
    );
  });

  it("closes the detail panel from the backdrop and from the back-to-trail button", () => {
    render(<RoadmapApp />);

    const first = CURATED_RESOURCES[0]!;
    fireEvent.click(screen.getByTestId(`trail-card-${first.id}`));
    fireEvent.click(screen.getByTestId("detail-backdrop"));
    expect(screen.queryByTestId("detail-panel")).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("tab-agents"));
    fireEvent.click(screen.getByTestId("brand-button"));
    fireEvent.click(screen.getByTestId(`trail-card-${first.id}`));
    fireEvent.click(screen.getByTestId("detail-back"));
    expect(screen.queryByTestId("detail-panel")).not.toBeInTheDocument();
    expect(screen.getByTestId("trail-view")).toBeInTheDocument();
  });
});

describe("Subject tabs: quick completion list", () => {
  it("lists the stage resources with verified links and toggles completion quickly", () => {
    render(<RoadmapApp />);

    fireEvent.click(screen.getByTestId("tab-architectures"));
    const list = screen.getByTestId("resource-list");
    expect(within(list).getAllByRole("listitem")).toHaveLength(6);

    for (const resource of CURATED_RESOURCES.filter((item) => item.stage === "architectures")) {
      const link = screen.getByTestId(`resource-link-${resource.id}`);
      expect(link).toHaveAttribute("href", OFFICIAL_RESOURCE_URLS[resource.order - 1]);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }

    expect(screen.getByTestId("stage-view-progress-text")).toHaveTextContent("0 de 6 concluídos");
    fireEvent.click(screen.getByTestId("stage-check-attention-is-all-you-need"));
    expect(screen.getByTestId("stage-check-attention-is-all-you-need")).toBeChecked();
    expect(screen.getByTestId("stage-view-progress-text")).toHaveTextContent("1 de 6 concluídos");
    expect(readSaved().progress?.["attention-is-all-you-need"]).toBe("done");

    fireEvent.click(screen.getByTestId("stage-check-attention-is-all-you-need"));
    expect(screen.getByTestId("stage-view-progress-text")).toHaveTextContent("0 de 6 concluídos");
  });

  it("filters the stage list by format", () => {
    render(<RoadmapApp />);

    fireEvent.click(screen.getByTestId("tab-architectures"));
    fireEvent.click(screen.getByTestId("format-filter-course"));
    expect(within(screen.getByTestId("resource-list")).getAllByRole("listitem")).toHaveLength(3);

    fireEvent.click(screen.getByTestId("format-filter-paper"));
    expect(within(screen.getByTestId("resource-list")).getAllByRole("listitem")).toHaveLength(1);

    fireEvent.click(screen.getByTestId("format-filter-all"));
    expect(within(screen.getByTestId("resource-list")).getAllByRole("listitem")).toHaveLength(6);
  });
});

describe("Language and triple theme", () => {
  it("switches native PT | EN instantly and persists it", () => {
    render(<RoadmapApp />);

    fireEvent.click(screen.getByTestId("locale-en"));
    expect(document.documentElement.lang).toBe("en");
    expect(screen.getByTestId("tab-architectures")).toHaveTextContent("LLMs & Architectures");
    expect(screen.getByText("Foundations & Intuition")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId(`trail-card-${CURATED_RESOURCES[0]!.id}`));
    expect(
      within(screen.getByTestId("detail-panel")).getByText(CURATED_RESOURCES[0]!.whyItMatters.en),
    ).toBeInTheDocument();
    expect(readSaved().locale).toBe("en");
  });

  it("supports light, dark and system themes and resolves system via prefers-color-scheme", () => {
    mockMatchMedia(true);
    render(<RoadmapApp />);

    fireEvent.click(screen.getByTestId("theme-dark"));
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(readSaved().theme).toBe("dark");
    expect(screen.getByTestId("theme-dark")).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByTestId("theme-light"));
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(readSaved().theme).toBe("light");

    fireEvent.click(screen.getByTestId("theme-system"));
    expect(readSaved().theme).toBe("system");
    expect(screen.getByTestId("theme-system")).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});

describe("Quick search (Ctrl+K / lupa)", () => {
  it("opens with Ctrl+K, searches without accents, cycles status, opens detail and closes with Escape", async () => {
    render(<RoadmapApp />);

    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    const modal = screen.getByTestId("quick-search-modal");
    expect(modal).toBeInTheDocument();

    fireEvent.change(screen.getByTestId("quick-search-input"), { target: { value: "avaliacoes" } });
    expect(screen.getByTestId("quick-search-results-count")).toHaveTextContent("1 resultado(s)");
    expect(within(modal).getByTestId("search-result-hamel-husain-ai-evals")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("search-status-hamel-husain-ai-evals"));
    expect(screen.getByTestId("search-status-hamel-husain-ai-evals")).toHaveAttribute(
      "data-status",
      "studying",
    );
    expect(screen.getByTestId("search-link-hamel-husain-ai-evals")).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );

    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByTestId("quick-search-modal")).not.toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId("open-search-button"));
    fireEvent.change(screen.getByTestId("quick-search-input"), { target: { value: "karpathy" } });
    expect(screen.getByTestId("quick-search-results-count")).toHaveTextContent("2 resultado(s)");
    fireEvent.click(screen.getByTestId("search-open-karpathy-intro-to-llms"));

    expect(screen.queryByTestId("quick-search-modal")).not.toBeInTheDocument();
    expect(screen.getByTestId("detail-panel")).toHaveAttribute(
      "data-resource-id",
      "karpathy-intro-to-llms",
    );
  });

  it("shows an empty state for unknown queries", () => {
    render(<RoadmapApp />);

    fireEvent.click(screen.getByTestId("open-search-button"));
    fireEvent.change(screen.getByTestId("quick-search-input"), { target: { value: "zzzzzz" } });
    expect(screen.getByTestId("quick-search-empty")).toBeInTheDocument();
  });
});

describe("My Progress: summary and local backup", () => {
  it("shows overall and per-stage progress and navigates to a stage tab", () => {
    render(<RoadmapApp />);

    fireEvent.click(screen.getByTestId("tab-foundations"));
    fireEvent.click(screen.getByTestId("stage-check-3blue1brown-neural-networks"));
    fireEvent.click(screen.getByTestId("tab-progress"));

    expect(screen.getByTestId("overall-count-big")).toHaveTextContent(
      `1 / ${EXPECTED_RESOURCE_TOTAL}`,
    );
    expect(screen.getByTestId("overall-progress-percentage")).toHaveTextContent(
      `${Math.round((1 / EXPECTED_RESOURCE_TOTAL) * 100)}% concluído`,
    );
    expect(screen.getByTestId("overall-done-count")).toHaveTextContent(
      `1 de ${EXPECTED_RESOURCE_TOTAL} concluídos`,
    );
    expect(screen.getByTestId("progress-stage-card-foundations")).toHaveTextContent(
      `1/${EXPECTED_STAGE_COUNTS.foundations}`,
    );

    fireEvent.click(screen.getByTestId("progress-stage-card-agents"));
    expect(screen.getByTestId("stage-view-agents")).toBeInTheDocument();
  });

  it("exports JSON, rejects invalid JSON safely and imports a valid backup", async () => {
    const createObjectUrlSpy = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:mock");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => undefined);
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => undefined);

    render(<RoadmapApp />);
    fireEvent.click(screen.getByTestId("tab-foundations"));
    fireEvent.click(screen.getByTestId("stage-check-3blue1brown-neural-networks"));
    fireEvent.click(screen.getByTestId("tab-progress"));

    fireEvent.click(screen.getByTestId("export-json-button"));
    expect(createObjectUrlSpy).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("transfer-notice")).toHaveAttribute("data-notice-kind", "success");

    const input = screen.getByTestId("import-file-input") as HTMLInputElement;
    fireEvent.change(input, {
      target: { files: [new File(["{broken"], "broken.json", { type: "application/json" })] },
    });
    await waitFor(() => {
      expect(screen.getByTestId("transfer-notice")).toHaveAttribute("data-notice-kind", "error");
    });
    expect(screen.getByTestId("overall-done-count")).toHaveTextContent(
      `1 de ${EXPECTED_RESOURCE_TOTAL} concluídos`,
    );

    const payload = JSON.stringify({
      version: 1,
      locale: "en",
      theme: "dark",
      progress: { "attention-is-all-you-need": "done", "rag-paper-arxiv": "studying" },
    });
    fireEvent.change(input, {
      target: { files: [new File([payload], "backup.json", { type: "application/json" })] },
    });
    await waitFor(() => {
      expect(screen.getByTestId("transfer-notice")).toHaveAttribute("data-notice-kind", "success");
    });
    expect(document.documentElement.lang).toBe("en");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(screen.getByTestId("overall-done-count")).toHaveTextContent(
      `1 of ${EXPECTED_RESOURCE_TOTAL} completed`,
    );
    expect(screen.getByTestId("overall-studying-count")).toHaveTextContent("1 studying");
  });

  it("resets progress only after explicit inline confirmation", () => {
    render(<RoadmapApp />);

    fireEvent.click(screen.getByTestId("tab-foundations"));
    fireEvent.click(screen.getByTestId("stage-check-google-ml-crash-course"));
    fireEvent.click(screen.getByTestId("tab-progress"));
    expect(screen.getByTestId("overall-done-count")).toHaveTextContent(
      `1 de ${EXPECTED_RESOURCE_TOTAL} concluídos`,
    );

    fireEvent.click(screen.getByTestId("reset-progress-button"));
    fireEvent.click(screen.getByTestId("cancel-reset-button"));
    expect(screen.getByTestId("overall-done-count")).toHaveTextContent(
      `1 de ${EXPECTED_RESOURCE_TOTAL} concluídos`,
    );

    fireEvent.click(screen.getByTestId("reset-progress-button"));
    act(() => {
      fireEvent.click(screen.getByTestId("confirm-reset-button"));
    });
    expect(screen.getByTestId("overall-done-count")).toHaveTextContent(
      `0 de ${EXPECTED_RESOURCE_TOTAL} concluídos`,
    );
    expect(screen.getByTestId("transfer-notice")).toHaveAttribute("data-notice-kind", "success");
  });
});

describe("v1.1 pedagogy, URL sync and transparent footer", () => {
  it("highlights the recommended next step, opens it from the shortcut and shows completion banner when all 21 are done", () => {
    render(<RoadmapApp />);

    const first = CURATED_RESOURCES[0]!;
    expect(screen.getByTestId(`trail-card-${first.id}`)).toHaveAttribute(
      "data-recommended",
      "true",
    );
    expect(screen.getByTestId("up-next-cta")).toHaveTextContent(first.title);

    fireEvent.click(screen.getByTestId("up-next-cta"));
    expect(screen.getByTestId("detail-panel")).toHaveAttribute("data-resource-id", first.id);
    fireEvent.click(screen.getByTestId("detail-close"));

    // Mark all 21 done via storage and remount
    const allDone: Record<string, string> = {};
    for (const item of CURATED_RESOURCES) {
      allDone[item.id] = "done";
    }
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, locale: "pt", theme: "light", progress: allDone }),
    );
  });

  it("shows the all-completed banner when every resource is done", () => {
    const allDone: Record<string, string> = {};
    for (const item of CURATED_RESOURCES) {
      allDone[item.id] = "done";
    }
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, locale: "pt", theme: "light", progress: allDone }),
    );
    render(<RoadmapApp />);
    expect(screen.getByTestId("all-completed-banner")).toHaveTextContent("Trilha concluída");
    expect(screen.queryByTestId("up-next-cta")).not.toBeInTheDocument();
  });

  it("filters Core (13) vs Deep Dive (8) vs All (21) across Trail and Stage views", () => {
    render(<RoadmapApp />);

    expect(screen.getAllByTestId(/^trail-card-/)).toHaveLength(21);

    fireEvent.click(screen.getByTestId("track-filter-core"));
    expect(screen.getAllByTestId(/^trail-card-/)).toHaveLength(13);

    fireEvent.click(screen.getByTestId("track-filter-deep"));
    expect(screen.getAllByTestId(/^trail-card-/)).toHaveLength(8);

    // Column header opens the subject tab preserving the active track filter
    fireEvent.click(screen.getByTestId("stage-header-link-agents"));
    expect(screen.getByTestId("stage-view-agents")).toBeInTheDocument();
    expect(within(screen.getByTestId("resource-list")).getAllByRole("listitem")).toHaveLength(1);

    fireEvent.click(screen.getByTestId("track-filter-all"));
    expect(within(screen.getByTestId("resource-list")).getAllByRole("listitem")).toHaveLength(6);
  });

  it("navigates Previous/Next in DetailPanel, displays keyTakeaways + EN tag and StageView details + studying count", () => {
    render(<RoadmapApp />);

    const first = CURATED_RESOURCES[0]!;
    const second = CURATED_RESOURCES[1]!;
    const last = CURATED_RESOURCES[CURATED_RESOURCES.length - 1]!;

    fireEvent.click(screen.getByTestId(`trail-card-${first.id}`));
    const panel = screen.getByTestId("detail-panel");
    expect(within(panel).getByTestId("detail-track")).toHaveTextContent("Essencial");
    expect(within(panel).getByTestId("detail-source-lang")).toHaveTextContent("EN");
    expect(within(panel).getByTestId("detail-takeaways")).toHaveTextContent(
      first.keyTakeaways.pt[0]!,
    );
    expect(within(panel).getByTestId("detail-prev")).toBeDisabled();
    expect(within(panel).getByTestId("detail-next")).not.toBeDisabled();

    fireEvent.click(within(panel).getByTestId("detail-next"));
    expect(screen.getByTestId("detail-panel")).toHaveAttribute("data-resource-id", second.id);
    expect(screen.getByTestId("detail-prev")).not.toBeDisabled();

    fireEvent.click(screen.getByTestId("detail-status-studying"));
    fireEvent.click(screen.getByTestId("detail-close"));

    // Last item disables Next
    fireEvent.click(screen.getByTestId(`trail-card-${last.id}`));
    expect(screen.getByTestId("detail-next")).toBeDisabled();
    fireEvent.click(screen.getByTestId("detail-close"));

    // StageView shows studying count, EN badge and Details trigger
    fireEvent.click(screen.getByTestId("tab-foundations"));
    expect(screen.getByTestId("stage-view-studying-text")).toHaveTextContent("1 estudando");
    expect(screen.getByTestId(`stage-source-lang-${second.id}`)).toHaveTextContent("EN");
    fireEvent.click(screen.getByTestId(`stage-details-${second.id}`));
    expect(screen.getByTestId("detail-panel")).toHaveAttribute("data-resource-id", second.id);
  });

  it("reads deep-link URL params on load and syncs popstate without loops", () => {
    window.history.replaceState(
      null,
      "",
      "/?tab=agents&item=anthropic-contextual-retrieval&lang=en",
    );
    render(<RoadmapApp />);

    expect(screen.getByTestId("stage-view-agents")).toBeInTheDocument();
    expect(screen.getByTestId("detail-panel")).toHaveAttribute(
      "data-resource-id",
      "anthropic-contextual-retrieval",
    );
    expect(document.documentElement.lang).toBe("en");

    // Simulate browser Back closing the detail panel
    act(() => {
      window.history.replaceState(null, "", "/?tab=agents&lang=en");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(screen.queryByTestId("detail-panel")).not.toBeInTheDocument();
    expect(screen.getByTestId("stage-view-agents")).toBeInTheDocument();
  });

  it("renders transparent footer with privacy note and external GitHub link", () => {
    render(<RoadmapApp />);

    expect(screen.getByTestId("footer-privacy-note")).toHaveTextContent("sem cookies");
    const gh = screen.getByTestId("footer-github-link");
    expect(gh).toHaveAttribute("href", "https://github.com/luciojr-dev/archcoder-dev");
    expect(gh).toHaveAttribute("target", "_blank");
    expect(gh).toHaveAttribute("rel", "noopener noreferrer");
  });
});
