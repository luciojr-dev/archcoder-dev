import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  CURATED_RESOURCES,
  EXPECTED_RESOURCE_TOTAL,
  EXPECTED_STAGE_COUNTS,
  OFFICIAL_RESOURCE_URLS,
} from "@/data/resources";
import { NAV_TABS } from "@/types/roadmap";

const STAGE_COUNTS = EXPECTED_STAGE_COUNTS;

async function openFresh(page: Page) {
  await page.goto("/");
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();
  await expect(page.getByTestId("trail-view")).toBeVisible();
}

async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
}

async function installThemeLangRecorder(page: Page) {
  await page.addInitScript(() => {
    const win = window as unknown as {
      __themes: string[];
      __langs: string[];
    };
    win.__themes = [];
    win.__langs = [];
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        const target = record.target as Element;
        if (target.tagName !== "HTML") continue;
        if (record.attributeName === "data-theme") {
          const value = target.getAttribute("data-theme");
          if (value) win.__themes.push(value);
        }
        if (record.attributeName === "lang") {
          const value = target.getAttribute("lang");
          if (value) win.__langs.push(value);
        }
      }
    });
    observer.observe(document, {
      attributes: true,
      subtree: true,
      attributeFilter: ["data-theme", "lang"],
    });
  });
}

async function recordedTransitions(page: Page) {
  return page.evaluate(() => {
    const win = window as unknown as { __themes: string[]; __langs: string[] };
    return { themes: win.__themes, langs: win.__langs };
  });
}

test.describe("archcoder.dev clean UI — navigation and trail", () => {
  test.beforeEach(async ({ page }) => {
    await openFresh(page);
  });

  test("renders brand, 6 tabs and compact header controls without export/import/reset", async ({
    page,
  }) => {
    await expect(page.getByTestId("brand-button")).toHaveText("archcoder.dev");
    for (const tab of NAV_TABS) {
      await expect(page.getByTestId(`tab-${tab}`)).toBeVisible();
    }
    await expect(page.getByTestId("tab-trail")).toHaveAttribute("aria-current", "page");
    await expect(page.getByTestId("open-search-button")).toBeVisible();
    await expect(page.getByTestId("locale-pt")).toBeVisible();
    await expect(page.getByTestId("theme-light")).toBeVisible();
    await expect(page.getByTestId("theme-system")).toBeVisible();
    await expect(page.getByTestId("theme-dark")).toBeVisible();

    await expect(page.getByTestId("export-json-button")).toHaveCount(0);
    await expect(page.getByTestId("import-json-button")).toHaveCount(0);
    await expect(page.getByTestId("reset-progress-button")).toHaveCount(0);
  });

  test("shows 4 stages with 21 compact cards and a responsive layout", async ({ page }) => {
    for (const [stage, total] of Object.entries(STAGE_COUNTS)) {
      const column = page.getByTestId(`kanban-column-${stage}`);
      await expect(column).toBeVisible();
      await expect(column.locator('[data-testid^="trail-card-"]')).toHaveCount(total);
    }
    await expect(page.locator('[data-testid^="trail-card-"]')).toHaveCount(
      EXPECTED_RESOURCE_TOTAL,
    );

    // Compact cards: no "why it matters" paragraph and no external link in the trail
    const first = CURATED_RESOURCES[0]!;
    await expect(page.getByText(first.whyItMatters.pt)).toHaveCount(0);
    await expect(page.locator('[data-testid^="trail-card-"] a')).toHaveCount(0);

    const col1 = (await page.getByTestId("kanban-column-foundations").boundingBox())!;
    const col2 = (await page.getByTestId("kanban-column-architectures").boundingBox())!;
    const col4 = (await page.getByTestId("kanban-column-production").boundingBox())!;
    if (test.info().project.name === "mobile") {
      // vertical stacking on phones
      expect(Math.abs(col1.x - col2.x)).toBeLessThan(2);
      expect(col2.y).toBeGreaterThan(col1.y + col1.height - 2);
    } else {
      // 4 columns side by side on desktop
      expect(Math.abs(col1.y - col2.y)).toBeLessThan(2);
      expect(Math.abs(col1.y - col4.y)).toBeLessThan(2);
      expect(col2.x).toBeGreaterThan(col1.x + col1.width - 2);
    }
  });

  test("opens the detail panel for all 21 cards with the exact verified URL and safe rel", async ({
    page,
  }) => {
    for (const [index, resource] of CURATED_RESOURCES.entries()) {
      const card = page.getByTestId(`trail-card-${resource.id}`);
      await card.scrollIntoViewIfNeeded();
      await card.click();

      const panel = page.getByTestId("detail-panel");
      await expect(panel).toBeVisible();
      await expect(panel.getByRole("heading", { name: resource.title })).toBeVisible();
      await expect(panel.getByText(resource.whyItMatters.pt)).toBeVisible();

      const link = page.getByTestId("detail-source-link");
      await expect(link).toHaveAttribute("href", OFFICIAL_RESOURCE_URLS[index]!);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");

      await page.keyboard.press("Escape");
      await expect(panel).toHaveCount(0);
      await expect(card).toBeFocused();
    }
  });

  test("changes status in the detail panel and persists it after a full reload", async ({
    page,
  }) => {
    const id = "3blue1brown-neural-networks";
    const other = "attention-is-all-you-need";

    await page.getByTestId(`trail-card-${id}`).click();
    await page.getByTestId("detail-status-studying").click();
    await expect(page.getByTestId("detail-status-studying")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await page.getByTestId("detail-complete-checkbox").check();
    await expect(page.getByTestId("detail-status-done")).toHaveAttribute("aria-pressed", "true");
    await page.getByTestId("detail-close").click();

    await expect(page.getByTestId(`trail-card-${id}`)).toHaveAttribute("data-status", "done");
    await expect(page.getByTestId("stage-count-foundations")).toHaveText(
      `1/${STAGE_COUNTS.foundations}`,
    );

    await page.getByTestId(`trail-card-${other}`).scrollIntoViewIfNeeded();
    await page.getByTestId(`trail-card-${other}`).click();
    await page.getByTestId("detail-status-studying").click();
    await page.getByTestId("detail-backdrop").click({ position: { x: 5, y: 5 } });
    await expect(page.getByTestId("detail-panel")).toHaveCount(0);

    await page.reload();
    await expect(page.getByTestId(`trail-card-${id}`)).toHaveAttribute("data-status", "done");
    await expect(page.getByTestId(`trail-card-${other}`)).toHaveAttribute(
      "data-status",
      "studying",
    );
    await expect(page.getByTestId("stage-count-foundations")).toHaveText(
      `1/${STAGE_COUNTS.foundations}`,
    );

    await page.getByTestId("tab-progress").click();
    await expect(page.getByTestId("overall-done-count")).toContainText(
      `1 de ${EXPECTED_RESOURCE_TOTAL} concluídos`,
    );
    await expect(page.getByTestId("overall-studying-count")).toContainText("1 estudando");
  });

  test("keeps keyboard focus inside the detail dialog", async ({ page }) => {
    test.skip(test.info().project.name === "mobile", "keyboard focus trap is checked on desktop");

    await page.getByTestId(`trail-card-${CURATED_RESOURCES[0]!.id}`).click();
    const panel = page.getByTestId("detail-panel");
    await expect(page.getByTestId("detail-close")).toBeFocused();

    for (let i = 0; i < 12; i += 1) {
      await page.keyboard.press("Tab");
      const inside = await panel.evaluate((node) => node.contains(document.activeElement));
      expect(inside).toBe(true);
    }
    for (let i = 0; i < 12; i += 1) {
      await page.keyboard.press("Shift+Tab");
      const inside = await panel.evaluate((node) => node.contains(document.activeElement));
      expect(inside).toBe(true);
    }
  });
});

test.describe("archcoder.dev clean UI — subject tabs", () => {
  test.beforeEach(async ({ page }) => {
    await openFresh(page);
  });

  test("navigates the 4 subject tabs with verified links, format filter and quick completion", async ({
    page,
  }) => {
    for (const stage of ["foundations", "architectures", "agents", "production"] as const) {
      await page.getByTestId(`tab-${stage}`).click();
      await expect(page.getByTestId(`tab-${stage}`)).toHaveAttribute("aria-current", "page");
      await expect(page.getByTestId(`stage-view-${stage}`)).toBeVisible();

      const items = page.locator("[data-testid^='resource-item-']");
      await expect(items).toHaveCount(STAGE_COUNTS[stage]);

      for (const resource of CURATED_RESOURCES.filter((item) => item.stage === stage)) {
        const link = page.getByTestId(`resource-link-${resource.id}`);
        await expect(link).toHaveAttribute("href", OFFICIAL_RESOURCE_URLS[resource.order - 1]!);
        await expect(link).toHaveAttribute("target", "_blank");
        await expect(link).toHaveAttribute("rel", "noopener noreferrer");
      }
    }

    await page.getByTestId("tab-architectures").click();
    await page.getByTestId("format-filter-course").click();
    await expect(page.locator("[data-testid^='resource-item-']")).toHaveCount(3);
    await page.getByTestId("format-filter-all").click();
    await expect(page.locator("[data-testid^='resource-item-']")).toHaveCount(6);

    // quick completion without leaving the list
    await page.getByTestId("stage-check-attention-is-all-you-need").check();
    await expect(page.getByTestId("stage-view-progress-text")).toContainText("1 de 6 concluídos");

    await page.getByTestId("tab-trail").click();
    await expect(page.getByTestId("stage-count-architectures")).toHaveText("1/6");
    await expect(page.getByTestId("trail-card-attention-is-all-you-need")).toHaveAttribute(
      "data-status",
      "done",
    );

    await page.getByTestId("tab-progress").click();
    await expect(page.getByTestId("overall-done-count")).toContainText(
      `1 de ${EXPECTED_RESOURCE_TOTAL} concluídos`,
    );

    await page.reload();
    await page.getByTestId("tab-architectures").click();
    await expect(page.getByTestId("stage-check-attention-is-all-you-need")).toBeChecked();
  });
});

test.describe("archcoder.dev clean UI — language, theme and search", () => {
  test.beforeEach(async ({ page }) => {
    await openFresh(page);
  });

  test("switches PT | EN and persists after reload without flashing back to pt", async ({
    page,
  }) => {
    await expect(page.locator("html")).toHaveAttribute("lang", "pt");
    await expect(page.getByTestId("tab-architectures")).toHaveText("LLMs & Arquiteturas");

    await page.getByTestId("locale-en").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByTestId("tab-architectures")).toHaveText("LLMs & Architectures");
    await expect(page.getByTestId("tab-progress")).toHaveText("My Progress");
    await expect(page.getByText("Foundations & Intuition")).toBeVisible();

    await page.getByTestId(`trail-card-${CURATED_RESOURCES[0]!.id}`).click();
    await expect(page.getByText(CURATED_RESOURCES[0]!.whyItMatters.en)).toBeVisible();
    await page.keyboard.press("Escape");

    await installThemeLangRecorder(page);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByTestId("tab-architectures")).toHaveText("LLMs & Architectures");
    const { langs } = await recordedTransitions(page);
    expect(langs).toContain("en"); // proves the recorder observed the pre-paint script
    expect(langs).not.toContain("pt");
  });

  test("supports light, system and dark themes and never flashes on reload", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      colorScheme: "dark",
      viewport: test.info().project.use.viewport ?? { width: 1280, height: 800 },
      isMobile: test.info().project.use.isMobile,
      hasTouch: test.info().project.use.hasTouch,
    });
    const page = await context.newPage();
    await openFresh(page);

    // default theme is light even when the OS prefers dark
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    await page.getByTestId("theme-dark").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.getByTestId("theme-dark")).toHaveAttribute("aria-pressed", "true");

    await installThemeLangRecorder(page);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.getByTestId("tab-trail")).toBeVisible();
    const afterDark = await recordedTransitions(page);
    expect(afterDark.themes).toContain("dark"); // proves the recorder observed the pre-paint script
    expect(afterDark.themes).not.toContain("light");

    // system follows prefers-color-scheme
    await page.getByTestId("theme-system").click();
    await expect(page.getByTestId("theme-system")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.emulateMedia({ colorScheme: "light" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.getByTestId("theme-system")).toHaveAttribute("aria-pressed", "true");
    const afterSystem = await recordedTransitions(page);
    expect(afterSystem.themes).toContain("dark");
    expect(afterSystem.themes).not.toContain("light");

    await page.getByTestId("theme-light").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    await context.close();
  });

  test("searches with the magnifier button and Ctrl+K, opens details and toggles status", async ({
    page,
  }) => {
    await page.getByTestId("open-search-button").click();
    const modal = page.getByTestId("quick-search-modal");
    await expect(modal).toBeVisible();
    await expect(page.getByTestId("quick-search-input")).toBeFocused();

    // dialog must stay fully inside the viewport (virtual keyboard friendly: top aligned)
    const viewport = page.viewportSize()!;
    const box = (await modal.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 0.5);
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.height + 0.5);

    await page.getByTestId("quick-search-input").fill("avaliacoes");
    await expect(page.getByTestId("quick-search-results-count")).toContainText("1 resultado(s)");
    await page.getByTestId("search-status-hamel-husain-ai-evals").click();
    await expect(page.getByTestId("search-status-hamel-husain-ai-evals")).toHaveAttribute(
      "data-status",
      "studying",
    );

    await page.getByTestId("quick-search-input").fill("karpathy");
    await expect(page.getByTestId("quick-search-results-count")).toContainText("2 resultado(s)");
    await expect(page.getByTestId("search-link-karpathy-intro-to-llms")).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
    await page.getByTestId("search-open-karpathy-intro-to-llms").click();
    await expect(modal).toHaveCount(0);
    await expect(page.getByTestId("detail-panel")).toHaveAttribute(
      "data-resource-id",
      "karpathy-intro-to-llms",
    );
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("detail-panel")).toHaveCount(0);

    // keyboard shortcut, closing with Escape
    await page.keyboard.press("Control+k");
    await expect(modal).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(modal).toHaveCount(0);

    // and closing by clicking outside
    await page.getByTestId("open-search-button").click();
    await expect(modal).toBeVisible();
    await page.getByTestId("quick-search-backdrop").click({ position: { x: 2, y: viewport.height - 4 } });
    await expect(modal).toHaveCount(0);

    await page.getByTestId("tab-progress").click();
    await expect(page.getByTestId("overall-studying-count")).toContainText("1 estudando");
  });
});

test.describe("archcoder.dev clean UI — My Progress and local backup", () => {
  test.beforeEach(async ({ page }) => {
    await openFresh(page);
  });

  test("exports JSON, rejects invalid JSON, imports a valid backup and resets with confirmation", async ({
    page,
  }) => {
    await page.getByTestId("locale-en").click();
    await page.getByTestId("theme-dark").click();
    await page.getByTestId("tab-foundations").click();
    await page.getByTestId("stage-check-3blue1brown-neural-networks").check();
    await page.getByTestId("tab-agents").click();
    await page.getByTestId("stage-check-anthropic-building-effective-agents").check();
    await page.getByTestId("tab-progress").click();

    await expect(page.getByTestId("overall-count-big")).toContainText(
      `2 / ${EXPECTED_RESOURCE_TOTAL}`,
    );
    await expect(page.getByTestId("overall-progress-percentage")).toContainText(
      `${Math.round((2 / EXPECTED_RESOURCE_TOTAL) * 100)}% complete`,
    );
    await expect(page.getByTestId("progress-stage-card-foundations")).toContainText(
      `1/${STAGE_COUNTS.foundations}`,
    );

    const downloadPromise = page.waitForEvent("download");
    await page.getByTestId("export-json-button").click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(
      /^archcoder-roadmap-progress-\d{4}-\d{2}-\d{2}\.json$/,
    );
    const exported = await readFile((await download.path())!, "utf-8");
    const parsed = JSON.parse(exported) as {
      version: number;
      locale: string;
      theme: string;
      progress: Record<string, string>;
    };
    expect(parsed.version).toBe(1);
    expect(parsed.locale).toBe("en");
    expect(parsed.theme).toBe("dark");
    expect(parsed.progress["3blue1brown-neural-networks"]).toBe("done");
    expect(parsed.progress["anthropic-building-effective-agents"]).toBe("done");
    await expect(page.getByTestId("transfer-notice")).toHaveAttribute(
      "data-notice-kind",
      "success",
    );

    // wipe everything, then work with a fresh state
    await page.evaluate(() => window.localStorage.clear());
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "pt");
    await page.getByTestId("tab-foundations").click();
    await page.getByTestId("stage-check-google-ml-crash-course").check();
    await page.getByTestId("tab-progress").click();

    // invalid JSON: friendly error and state untouched
    await page.getByTestId("import-file-input").setInputFiles({
      name: "invalid.json",
      mimeType: "application/json",
      buffer: Buffer.from("{ broken json !!!", "utf-8"),
    });
    await expect(page.getByTestId("transfer-notice")).toHaveAttribute("data-notice-kind", "error");
    await expect(page.getByTestId("overall-done-count")).toContainText(
      `1 de ${EXPECTED_RESOURCE_TOTAL} concluídos`,
    );

    // valid JSON: state, locale and theme are restored
    await page.getByTestId("import-file-input").setInputFiles({
      name: download.suggestedFilename(),
      mimeType: "application/json",
      buffer: Buffer.from(exported, "utf-8"),
    });
    await expect(page.getByTestId("transfer-notice")).toHaveAttribute(
      "data-notice-kind",
      "success",
    );
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.getByTestId("overall-count-big")).toContainText(
      `2 / ${EXPECTED_RESOURCE_TOTAL}`,
    );

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.getByTestId("tab-trail").click();
    await expect(page.getByTestId("trail-card-3blue1brown-neural-networks")).toHaveAttribute(
      "data-status",
      "done",
    );
    await expect(page.getByTestId("trail-card-google-ml-crash-course")).toHaveAttribute(
      "data-status",
      "todo",
    );

    // reset requires inline confirmation
    await page.getByTestId("tab-progress").click();
    await page.getByTestId("reset-progress-button").click();
    await page.getByTestId("cancel-reset-button").click();
    await expect(page.getByTestId("overall-count-big")).toContainText(
      `2 / ${EXPECTED_RESOURCE_TOTAL}`,
    );

    await page.getByTestId("reset-progress-button").click();
    await page.getByTestId("confirm-reset-button").click();
    await expect(page.getByTestId("overall-count-big")).toContainText(
      `0 / ${EXPECTED_RESOURCE_TOTAL}`,
    );
    await expect(page.getByTestId("transfer-notice")).toHaveAttribute(
      "data-notice-kind",
      "success",
    );
  });
});

test.describe("archcoder.dev clean UI — responsive guarantees", () => {
  test("has zero horizontal overflow at 360, 375, 390, 768 and 1280 on every view", async ({
    page,
  }) => {
    test.skip(test.info().project.name !== "desktop", "viewport sweep runs once from the desktop project");
    test.setTimeout(90_000);

    await openFresh(page);

    for (const width of [360, 375, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: width < 700 ? 800 : 900 });
      await page.goto("/");
      await expect(page.getByTestId("trail-view")).toBeVisible();

      for (const tab of NAV_TABS) {
        await page.getByTestId(`tab-${tab}`).click();
        await expect(page.getByTestId(`tab-${tab}`)).toHaveAttribute("aria-current", "page");
        expect(await horizontalOverflow(page), `${tab} @${width}`).toBeLessThanOrEqual(0);
      }

      // header controls must always fit inside the viewport
      for (const id of [
        "open-search-button",
        "locale-pt",
        "locale-en",
        "theme-light",
        "theme-system",
        "theme-dark",
        "brand-button",
      ]) {
        const box = (await page.getByTestId(id).boundingBox())!;
        expect(box.x, `${id} left @${width}`).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width, `${id} right @${width}`).toBeLessThanOrEqual(width);
      }

      // the brand must never collide with the controls beside it
      const brandBox = (await page.getByTestId("brand-button").boundingBox())!;
      const searchBox = (await page.getByTestId("open-search-button").boundingBox())!;
      const brandText = await page
        .getByTestId("brand-button")
        .evaluate((node) => ({ scroll: node.scrollWidth, client: node.clientWidth }));
      expect(brandText.scroll, `brand clipped @${width}`).toBeLessThanOrEqual(brandText.client + 1);
      expect(brandBox.x + brandBox.width, `brand/search overlap @${width}`).toBeLessThanOrEqual(
        searchBox.x + 0.5,
      );

      // overlays on top of a populated view
      await page.getByTestId("tab-trail").click();
      await page.getByTestId(`trail-card-${CURATED_RESOURCES[11]!.id}`).click();
      await expect(page.getByTestId("detail-panel")).toBeVisible();
      expect(await horizontalOverflow(page), `detail @${width}`).toBeLessThanOrEqual(0);
      await page.keyboard.press("Escape");

      await page.getByTestId("open-search-button").click();
      await page.getByTestId("quick-search-input").fill("a");
      expect(await horizontalOverflow(page), `search @${width}`).toBeLessThanOrEqual(0);
      await page.keyboard.press("Escape");

      // English labels are longer: check overflow again
      await page.getByTestId("locale-en").click();
      for (const tab of NAV_TABS) {
        await page.getByTestId(`tab-${tab}`).click();
        expect(await horizontalOverflow(page), `EN ${tab} @${width}`).toBeLessThanOrEqual(0);
      }
      await page.getByTestId("locale-pt").click();
    }
  });

  test("offers comfortable touch targets on phones", async ({ page }) => {
    test.skip(test.info().project.name !== "mobile", "touch target sizes are checked on mobile");

    await openFresh(page);

    for (const tab of NAV_TABS) {
      const box = (await page.getByTestId(`tab-${tab}`).boundingBox())!;
      expect(box.height, `tab ${tab}`).toBeGreaterThanOrEqual(40);
    }
    for (const id of ["open-search-button", "locale-pt", "locale-en", "theme-light", "theme-dark"]) {
      const box = (await page.getByTestId(id).boundingBox())!;
      expect(box.height, id).toBeGreaterThanOrEqual(36);
      expect(box.width, id).toBeGreaterThanOrEqual(32);
    }
    const card = (await page.getByTestId(`trail-card-${CURATED_RESOURCES[0]!.id}`).boundingBox())!;
    expect(card.height).toBeGreaterThanOrEqual(44);

    await page.getByTestId("tab-architectures").click();
    const hit = (await page
      .getByTestId("stage-check-attention-is-all-you-need")
      .locator("xpath=..")
      .boundingBox())!;
    expect(hit.width).toBeGreaterThanOrEqual(44);
    expect(hit.height).toBeGreaterThanOrEqual(44);
    const pill = (await page.getByTestId("format-filter-course").boundingBox())!;
    expect(pill.height).toBeGreaterThanOrEqual(40);

    await page.getByTestId("tab-trail").click();
    await page.getByTestId(`trail-card-${CURATED_RESOURCES[0]!.id}`).click();
    for (const id of [
      "detail-status-todo",
      "detail-status-studying",
      "detail-status-done",
      "detail-close",
      "detail-back",
      "detail-prev",
      "detail-next",
    ]) {
      const box = (await page.getByTestId(id).boundingBox())!;
      expect(box.height, id).toBeGreaterThanOrEqual(40);
    }
  });

  test("keeps the tab strip scrollable inside the header on phones", async ({ page }) => {
    test.skip(test.info().project.name !== "mobile", "tab strip scrolling is a phone concern");

    await openFresh(page);

    const strip = page.getByTestId("tabs-scroller");
    const metrics = await strip.evaluate((node) => ({
      scrollWidth: node.scrollWidth,
      clientWidth: node.clientWidth,
    }));
    expect(metrics.scrollWidth).toBeGreaterThan(metrics.clientWidth);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);

    // selecting the last tab scrolls it into view and keeps it fully visible
    await page.getByTestId("tab-progress").click();
    await expect
      .poll(async () => {
        const box = (await page.getByTestId("tab-progress").boundingBox())!;
        return box.x >= 0 && box.x + box.width <= page.viewportSize()!.width;
      })
      .toBe(true);
  });
});

test.describe("archcoder.dev v1.1 — pedagogy, URL sync, SEO and footer", () => {
  test("supports up-next guidance, track filter, stage header link, prev/next detail nav, takeaways, EN badge and footer", async ({
    page,
  }) => {
    await openFresh(page);

    const first = CURATED_RESOURCES[0]!;
    const second = CURATED_RESOURCES[1]!;

    // Up next highlight + CTA
    await expect(page.getByTestId(`trail-card-${first.id}`)).toHaveAttribute(
      "data-recommended",
      "true",
    );
    await expect(page.getByTestId("up-next-cta")).toContainText(first.title);
    await page.getByTestId("up-next-cta").click();

    const panel = page.getByTestId("detail-panel");
    await expect(panel).toHaveAttribute("data-resource-id", first.id);
    await expect(panel.getByTestId("detail-takeaways")).toContainText(first.keyTakeaways.pt[0]!);
    await expect(panel.getByTestId("detail-source-lang")).toHaveText("EN");
    await expect(panel.getByTestId("detail-prev")).toBeDisabled();

    // Navigate continuously to #02 and mark as studying
    await panel.getByTestId("detail-next").click();
    await expect(panel).toHaveAttribute("data-resource-id", second.id);
    await panel.getByTestId("detail-status-studying").click();
    await panel.getByTestId("detail-close").click();

    // Track filter: Core (13) vs Deep (8) vs All (21)
    await page.getByTestId("track-filter-core").click();
    await expect(page.locator('[data-testid^="trail-card-"]')).toHaveCount(13);
    await page.getByTestId("track-filter-deep").click();
    await expect(page.locator('[data-testid^="trail-card-"]')).toHaveCount(8);
    await page.getByTestId("track-filter-all").click();
    await expect(page.locator('[data-testid^="trail-card-"]')).toHaveCount(21);

    // Clickable stage header opens subject tab
    await page.getByTestId("stage-header-link-foundations").click();
    await expect(page.getByTestId("stage-view-foundations")).toBeVisible();
    await expect(page.getByTestId("stage-view-studying-text")).toContainText("1 estudando");
    await expect(page.getByTestId(`stage-source-lang-${second.id}`)).toHaveText("EN");

    // StageView "Detalhes" opens DetailPanel directly
    await page.getByTestId(`stage-details-${second.id}`).click();
    await expect(page.getByTestId("detail-panel")).toHaveAttribute("data-resource-id", second.id);
    await page.keyboard.press("Escape");

    // Transparent footer
    await expect(page.getByTestId("footer-privacy-note")).toBeVisible();
    const gh = page.getByTestId("footer-github-link");
    await expect(gh).toHaveAttribute("href", "https://github.com/luciojr-dev/archcoder-dev");
    await expect(gh).toHaveAttribute("target", "_blank");
    await expect(gh).toHaveAttribute("rel", "noopener noreferrer");
  });

  test("preserves URL deep links across reload and closes detail / returns tab on browser Back", async ({
    page,
  }) => {
    await page.goto("/?tab=agents&item=anthropic-contextual-retrieval&lang=en");
    await expect(page.getByTestId("stage-view-agents")).toBeVisible();
    await expect(page.getByTestId("detail-panel")).toHaveAttribute(
      "data-resource-id",
      "anthropic-contextual-retrieval",
    );
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    // Reload (F5) preserves exact tab, detail panel and language
    await page.reload();
    await expect(page.getByTestId("stage-view-agents")).toBeVisible();
    await expect(page.getByTestId("detail-panel")).toHaveAttribute(
      "data-resource-id",
      "anthropic-contextual-retrieval",
    );
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    // Navigate from root -> agents -> open item -> Back closes detail -> Back returns to trail
    await openFresh(page);
    await page.getByTestId("tab-agents").click();
    await expect(page).toHaveURL(/\?tab=agents$/);

    await page.getByTestId("stage-details-anthropic-contextual-retrieval").click();
    await expect(page).toHaveURL(/\?tab=agents&item=anthropic-contextual-retrieval$/);
    await expect(page.getByTestId("detail-panel")).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/\?tab=agents$/);
    await expect(page.getByTestId("detail-panel")).toHaveCount(0);
    await expect(page.getByTestId("stage-view-agents")).toBeVisible();

    await page.goBack();
    await expect(page.getByTestId("trail-view")).toBeVisible();
  });

  test("serves favicon, robots, sitemap, and OpenGraph / Twitter metadata with HTTP 200", async ({
    page,
    request,
  }) => {
    test.skip(test.info().project.name !== "desktop", "SEO and asset endpoints are viewport-independent");

    const faviconRes = await request.get("/favicon.ico");
    expect(faviconRes.status()).toBe(200);
    expect((await faviconRes.body()).byteLength).toBeGreaterThan(100);

    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    const robotsText = await robotsRes.text();
    expect(robotsText).toContain("Sitemap: https://archcoder-dev.vercel.app/sitemap.xml");

    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    const sitemapXml = await sitemapRes.text();
    expect(sitemapXml).toContain("https://archcoder-dev.vercel.app");

    await page.goto("/");
    const ogTitle = await page.locator('meta[property="og:title"]').getAttribute("content");
    const ogImage = await page.locator('meta[property="og:image"]').getAttribute("content");
    const twitterCard = await page.locator('meta[name="twitter:card"]').getAttribute("content");

    expect(ogTitle).toContain("archcoder.dev");
    expect(ogImage).toBeTruthy();
    expect(twitterCard).toBe("summary_large_image");

    const ogImagePath = new URL(ogImage!).pathname;
    const ogRes = await request.get(ogImagePath);
    expect(ogRes.status()).toBe(200);
    expect(ogRes.headers()["content-type"]).toContain("image/png");
  });
});
