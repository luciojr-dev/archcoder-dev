import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RoadmapApp } from "@/components/RoadmapApp";
import { CURATED_RESOURCES, OFFICIAL_RESOURCE_URLS } from "@/data/resources";
import { STORAGE_KEY } from "@/lib/storage";

describe("RoadmapApp UI component suite", () => {
  it("renders the 4 Kanban stages and all 18 curated cards with verified links", () => {
    render(<RoadmapApp />);

    expect(screen.getByRole("heading", { level: 1, name: "archcoder.dev" })).toBeInTheDocument();
    expect(screen.getByTestId("kanban-column-foundations")).toBeInTheDocument();
    expect(screen.getByTestId("kanban-column-architectures")).toBeInTheDocument();
    expect(screen.getByTestId("kanban-column-agents")).toBeInTheDocument();
    expect(screen.getByTestId("kanban-column-production")).toBeInTheDocument();

    for (const [index, resource] of CURATED_RESOURCES.entries()) {
      const card = screen.getByTestId(`resource-card-${resource.id}`);
      expect(card).toBeInTheDocument();
      const link = screen.getByTestId(`resource-link-${resource.id}`);
      expect(link).toHaveAttribute("href", OFFICIAL_RESOURCE_URLS[index]);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }

    expect(screen.getByTestId("overall-done-count")).toHaveTextContent("0 de 18 concluídos");
    expect(screen.getByTestId("overall-progress-percentage")).toHaveTextContent("0% concluído");
  });

  it("updates card status, progress bars, and persists to localStorage", () => {
    render(<RoadmapApp />);

    fireEvent.click(screen.getByTestId("status-3blue1brown-neural-networks-studying"));
    expect(screen.getByTestId("resource-card-3blue1brown-neural-networks")).toHaveAttribute(
      "data-status",
      "studying",
    );
    expect(screen.getByTestId("overall-studying-count")).toHaveTextContent("1 estudando");

    fireEvent.click(screen.getByTestId("status-3blue1brown-neural-networks-done"));
    expect(screen.getByTestId("resource-card-3blue1brown-neural-networks")).toHaveAttribute(
      "data-status",
      "done",
    );
    expect(screen.getByTestId("overall-done-count")).toHaveTextContent("1 de 18 concluídos");
    expect(screen.getByTestId("stage-count-foundations")).toHaveTextContent("1/4");
    expect(screen.getByTestId("stage-progress-percent-foundations")).toHaveTextContent(
      "25% concluído",
    );

    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}") as {
      progress?: Record<string, string>;
    };
    expect(saved.progress?.["3blue1brown-neural-networks"]).toBe("done");
  });

  it("switches native PT | EN language and light/dark theme immediately", () => {
    render(<RoadmapApp />);

    fireEvent.click(screen.getByTestId("locale-en"));
    expect(document.documentElement.lang).toBe("en");
    expect(screen.getByText("Foundations & Intuition")).toBeInTheDocument();
    expect(screen.getByText("Quality & Production")).toBeInTheDocument();
    expect(screen.getByTestId("overall-done-count")).toHaveTextContent("0 of 18 completed");
    expect(
      screen.getByText(CURATED_RESOURCES[0]!.whyItMatters.en),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("theme-toggle"));
    expect(document.documentElement.dataset.theme).toBe("dark");

    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}") as {
      locale?: string;
      theme?: string;
    };
    expect(saved.locale).toBe("en");
    expect(saved.theme).toBe("dark");
  });

  it("filters by format and status, displays empty state, and clears filters", () => {
    render(<RoadmapApp />);

    fireEvent.click(screen.getByTestId("filter-format-paper"));
    expect(screen.getByTestId("filtered-results-count")).toHaveTextContent("2 de 18 recursos");
    expect(screen.getByTestId("active-filters-badge")).toHaveTextContent("1 filtro(s) ativo(s)");
    expect(screen.getByTestId("resource-card-attention-is-all-you-need")).toBeInTheDocument();
    expect(screen.getByTestId("resource-card-rag-paper-arxiv")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("filter-status-done"));
    expect(screen.getByTestId("global-empty-state")).toBeInTheDocument();
    expect(screen.getByTestId("filtered-results-count")).toHaveTextContent("0 de 18 recursos");

    fireEvent.click(screen.getByTestId("empty-state-reset-button"));
    expect(screen.getByTestId("filtered-results-count")).toHaveTextContent("18 de 18 recursos");
    expect(screen.queryByTestId("global-empty-state")).not.toBeInTheDocument();
  });

  it("opens Ctrl+K quick search modal, filters accent-insensitively, toggles status, and closes with Escape", () => {
    render(<RoadmapApp />);

    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    const modal = screen.getByTestId("quick-search-modal");
    expect(modal).toBeInTheDocument();

    const input = screen.getByTestId("quick-search-input");
    fireEvent.change(input, { target: { value: "avaliacoes" } });

    expect(screen.getByTestId("quick-search-results-count")).toHaveTextContent("1 resultado(s)");
    const evalsResult = within(modal).getByTestId("search-result-hamel-husain-ai-evals");
    expect(evalsResult).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("search-status-hamel-husain-ai-evals"));
    expect(screen.getByTestId("search-status-hamel-husain-ai-evals")).toHaveTextContent(
      "Estudando",
    );

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByTestId("quick-search-modal")).not.toBeInTheDocument();
    expect(screen.getByTestId("resource-card-hamel-husain-ai-evals")).toHaveAttribute(
      "data-status",
      "studying",
    );
  });

  it("exports progress JSON and validates valid vs invalid JSON imports without corrupting state", async () => {
    const createObjectUrlSpy = vi
      .spyOn(URL, "createObjectURL")
      .mockReturnValue("blob:mock-export-url");
    const revokeObjectUrlSpy = vi
      .spyOn(URL, "revokeObjectURL")
      .mockImplementation(() => undefined);
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => undefined);

    render(<RoadmapApp />);

    fireEvent.click(screen.getByTestId("status-3blue1brown-neural-networks-done"));
    fireEvent.click(screen.getByTestId("export-json-button"));

    expect(createObjectUrlSpy).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("transfer-notice")).toHaveAttribute("data-notice-kind", "success");

    const fileInput = screen.getByTestId("import-file-input") as HTMLInputElement;

    // Invalid JSON must show error and keep existing progress intact
    const badFile = new File(["{not-valid-json"], "broken.json", {
      type: "application/json",
    });
    fireEvent.change(fileInput, { target: { files: [badFile] } });

    await waitFor(() => {
      expect(screen.getByTestId("transfer-notice")).toHaveAttribute("data-notice-kind", "error");
    });
    expect(screen.getByTestId("resource-card-3blue1brown-neural-networks")).toHaveAttribute(
      "data-status",
      "done",
    );

    // Valid JSON restores progress, locale, and theme
    const validPayload = JSON.stringify({
      version: 1,
      locale: "en",
      theme: "dark",
      progress: {
        "attention-is-all-you-need": "done",
        "anthropic-building-effective-agents": "studying",
      },
    });
    const goodFile = new File([validPayload], "backup.json", {
      type: "application/json",
    });
    fireEvent.change(fileInput, { target: { files: [goodFile] } });

    await waitFor(() => {
      expect(screen.getByTestId("transfer-notice")).toHaveAttribute("data-notice-kind", "success");
    });
    expect(document.documentElement.lang).toBe("en");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(screen.getByTestId("resource-card-attention-is-all-you-need")).toHaveAttribute(
      "data-status",
      "done",
    );
    expect(screen.getByTestId("resource-card-anthropic-building-effective-agents")).toHaveAttribute(
      "data-status",
      "studying",
    );

    createObjectUrlSpy.mockRestore();
    revokeObjectUrlSpy.mockRestore();
    clickSpy.mockRestore();
  });

  it("resets progress only after explicit inline confirmation", () => {
    render(<RoadmapApp />);

    fireEvent.click(screen.getByTestId("status-google-ml-crash-course-done"));
    expect(screen.getByTestId("overall-done-count")).toHaveTextContent("1 de 18 concluídos");

    fireEvent.click(screen.getByTestId("reset-progress-button"));
    fireEvent.click(screen.getByTestId("cancel-reset-button"));
    expect(screen.getByTestId("overall-done-count")).toHaveTextContent("1 de 18 concluídos");

    fireEvent.click(screen.getByTestId("reset-progress-button"));
    fireEvent.click(screen.getByTestId("confirm-reset-button"));
    expect(screen.getByTestId("overall-done-count")).toHaveTextContent("0 de 18 concluídos");
  });
});
