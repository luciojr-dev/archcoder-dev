import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { CURATED_RESOURCES, OFFICIAL_RESOURCE_URLS } from "@/data/resources";

test.describe("archcoder.dev Kanban E2E", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => window.localStorage.clear());
    await page.reload();
  });

  test("renders 4 Kanban columns and all 18 curated cards with verified URLs and security attrs", async ({
    page,
  }) => {
    await expect(page.getByRole("heading", { level: 1, name: "archcoder.dev" })).toBeVisible();

    await expect(page.getByTestId("kanban-column-foundations")).toBeVisible();
    await expect(page.getByTestId("kanban-column-architectures")).toBeVisible();
    await expect(page.getByTestId("kanban-column-agents")).toBeVisible();
    await expect(page.getByTestId("kanban-column-production")).toBeVisible();

    await expect(page.locator("[data-resource-id]")).toHaveCount(18);

    for (const [index, resource] of CURATED_RESOURCES.entries()) {
      const link = page.getByTestId(`resource-link-${resource.id}`);
      await expect(link).toHaveAttribute("href", OFFICIAL_RESOURCE_URLS[index]!);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  test("updates card status (todo -> studying -> done), updates overall & stage progress, and persists across reload", async ({
    page,
  }) => {
    const firstId = "3blue1brown-neural-networks";
    const secondId = "attention-is-all-you-need";

    await expect(page.getByTestId("overall-done-count")).toContainText("0 de 18 concluídos");
    await expect(page.getByTestId("stage-count-foundations")).toHaveText("0/4");

    // todo -> studying -> done
    await page.getByTestId(`status-${firstId}-studying`).click();
    await expect(page.getByTestId(`resource-card-${firstId}`)).toHaveAttribute(
      "data-status",
      "studying",
    );
    await expect(page.getByTestId("overall-studying-count")).toContainText("1 estudando");

    await page.getByTestId(`status-${firstId}-done`).click();
    await expect(page.getByTestId(`resource-card-${firstId}`)).toHaveAttribute(
      "data-status",
      "done",
    );
    await expect(page.getByTestId("overall-done-count")).toContainText("1 de 18 concluídos");
    await expect(page.getByTestId("overall-progress-percentage")).toContainText("6% concluído");
    await expect(page.getByTestId("stage-count-foundations")).toHaveText("1/4");
    await expect(page.getByTestId("stage-progress-percent-foundations")).toContainText(
      "25% concluído",
    );

    await page.getByTestId(`status-${secondId}-studying`).click();

    // Full page reload must preserve exact status & progress from localStorage
    await page.reload();

    await expect(page.getByTestId(`resource-card-${firstId}`)).toHaveAttribute(
      "data-status",
      "done",
    );
    await expect(page.getByTestId(`resource-card-${secondId}`)).toHaveAttribute(
      "data-status",
      "studying",
    );
    await expect(page.getByTestId("overall-done-count")).toContainText("1 de 18 concluídos");
    await expect(page.getByTestId("overall-studying-count")).toContainText("1 estudando");
    await expect(page.getByTestId("stage-count-foundations")).toHaveText("1/4");
  });

  test("switches native PT | EN language and light/dark theme and persists across reload", async ({
    page,
  }) => {
    await expect(page.locator("html")).toHaveAttribute("lang", "pt");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(page.getByText("Base & Intuição")).toBeVisible();

    await page.getByTestId("locale-en").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByText("Foundations & Intuition")).toBeVisible();
    await expect(page.getByText("Quality & Production")).toBeVisible();
    await expect(page.getByText(CURATED_RESOURCES[0]!.whyItMatters.en)).toBeVisible();

    await page.getByTestId("theme-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    // Observe attribute mutations during reload to guarantee zero dark->light or en->pt flash
    await page.addInitScript(() => {
      const win = window as unknown as {
        __themeTransitions?: string[];
        __langTransitions?: string[];
      };
      win.__themeTransitions = [];
      win.__langTransitions = [];

      const observer = new MutationObserver((records) => {
        for (const record of records) {
          if (record.attributeName === "data-theme") {
            const value = document.documentElement.getAttribute("data-theme");
            if (value) win.__themeTransitions?.push(value);
          }
          if (record.attributeName === "lang") {
            const value = document.documentElement.getAttribute("lang");
            if (value) win.__langTransitions?.push(value);
          }
        }
      });

      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme", "lang"],
      });
    });

    // Verify reload preserves both EN locale and dark theme without flashing light/pt
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.getByText("Foundations & Intuition")).toBeVisible();

    const transitions = await page.evaluate(() => {
      const win = window as unknown as {
        __themeTransitions?: string[];
        __langTransitions?: string[];
      };
      return {
        themes: win.__themeTransitions ?? [],
        langs: win.__langTransitions ?? [],
      };
    });

    expect(transitions.themes).not.toContain("light");
    expect(transitions.langs).not.toContain("pt");
  });

  test("filters by format and status, clears filters, and supports Ctrl+K quick search", async ({
    page,
  }) => {
    await page.getByTestId("filter-format-paper").click();
    await expect(page.getByTestId("filtered-results-count")).toContainText("2 de 18 recursos");
    await expect(page.locator("[data-resource-id]")).toHaveCount(2);

    await page.getByTestId("filter-status-done").click();
    await expect(page.getByTestId("global-empty-state")).toBeVisible();
    await expect(page.getByTestId("filtered-results-count")).toContainText("0 de 18 recursos");

    await page.getByTestId("clear-filters-button").click();
    await expect(page.locator("[data-resource-id]")).toHaveCount(18);
    await expect(page.getByTestId("global-empty-state")).toHaveCount(0);

    // Quick Search via Ctrl+K
    await page.keyboard.press("Control+k");
    await expect(page.getByTestId("quick-search-modal")).toBeVisible();

    const searchInput = page.getByTestId("quick-search-input");
    await searchInput.fill("Karpathy");
    await expect(page.getByTestId("quick-search-results-count")).toContainText("2 resultado(s)");
    await expect(page.getByTestId("search-result-karpathy-intro-to-llms")).toBeVisible();
    await expect(
      page.getByTestId("search-result-karpathy-neural-networks-zero-to-hero"),
    ).toBeVisible();

    // Cycle status directly from Ctrl+K results
    await page.getByTestId("search-status-karpathy-intro-to-llms").click();
    await expect(page.getByTestId("search-status-karpathy-intro-to-llms")).toContainText(
      "Estudando",
    );

    await page.keyboard.press("Escape");
    await expect(page.getByTestId("quick-search-modal")).toHaveCount(0);
    await expect(page.getByTestId("resource-card-karpathy-intro-to-llms")).toHaveAttribute(
      "data-status",
      "studying",
    );
  });

  test("exports progress to JSON, rejects invalid JSON safely, and imports valid JSON restoring state", async ({
    page,
  }) => {
    // Configure distinct state before export
    await page.getByTestId("status-3blue1brown-neural-networks-done").click();
    await page.getByTestId("status-anthropic-building-effective-agents-studying").click();
    await page.getByTestId("locale-en").click();
    await page.getByTestId("theme-toggle").click();

    // Export JSON and verify downloaded file content
    const downloadPromise = page.waitForEvent("download");
    await page.getByTestId("export-json-button").click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/^archcoder-roadmap-progress-\d{4}-\d{2}-\d{2}\.json$/);

    const downloadPath = await download.path();
    expect(downloadPath).toBeTruthy();
    const exportedContent = await readFile(downloadPath!, "utf-8");
    const parsedExport = JSON.parse(exportedContent) as {
      version: number;
      locale: string;
      theme: string;
      progress: Record<string, string>;
    };
    expect(parsedExport.version).toBe(1);
    expect(parsedExport.locale).toBe("en");
    expect(parsedExport.theme).toBe("dark");
    expect(parsedExport.progress["3blue1brown-neural-networks"]).toBe("done");
    expect(parsedExport.progress["anthropic-building-effective-agents"]).toBe("studying");

    // Clear storage and reload to fresh PT/light/0% state
    await page.evaluate(() => window.localStorage.clear());
    await page.reload();
    await expect(page.getByTestId("overall-done-count")).toContainText("0 de 18 concluídos");
    await expect(page.locator("html")).toHaveAttribute("lang", "pt");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    // Mark one item locally, then upload INVALID JSON -> must show friendly error and preserve current state
    await page.getByTestId("status-google-ml-crash-course-studying").click();
    await page.getByTestId("import-file-input").setInputFiles({
      name: "invalid-backup.json",
      mimeType: "application/json",
      buffer: Buffer.from("{ broken json !!!", "utf-8"),
    });
    await expect(page.getByTestId("transfer-notice")).toHaveAttribute("data-notice-kind", "error");
    await expect(page.getByTestId("resource-card-google-ml-crash-course")).toHaveAttribute(
      "data-status",
      "studying",
    );

    // Now upload the VALID exported JSON -> restores EN, dark theme, and exact progress
    await page.getByTestId("import-file-input").setInputFiles({
      name: download.suggestedFilename(),
      mimeType: "application/json",
      buffer: Buffer.from(exportedContent, "utf-8"),
    });
    await expect(page.getByTestId("transfer-notice")).toHaveAttribute("data-notice-kind", "success");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.getByTestId("resource-card-3blue1brown-neural-networks")).toHaveAttribute(
      "data-status",
      "done",
    );
    await expect(
      page.getByTestId("resource-card-anthropic-building-effective-agents"),
    ).toHaveAttribute("data-status", "studying");
    await expect(page.getByTestId("resource-card-google-ml-crash-course")).toHaveAttribute(
      "data-status",
      "todo",
    );
  });
});
