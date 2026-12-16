import { describe, expect, it } from "vitest";
import {
  DEFAULT_LOCALE,
  DICTIONARIES,
  IMPORT_ERROR_CODES,
  en,
  formatMessage,
  getDictionary,
  getFlatKeys,
  pt,
  translate,
} from "@/i18n";
import { CONTENT_FORMATS, STAGE_IDS, STUDY_STATUSES } from "@/types/roadmap";

describe("Native PT | EN i18n dictionaries", () => {
  it("uses pt as default locale and returns matching dictionaries", () => {
    expect(DEFAULT_LOCALE).toBe("pt");
    expect(getDictionary("pt")).toBe(pt);
    expect(getDictionary("en")).toBe(en);
    expect(Object.keys(DICTIONARIES).sort()).toEqual(["en", "pt"]);
  });

  it("maintains 100% key parity between pt and en", () => {
    const ptKeys = getFlatKeys(pt);
    const enKeys = getFlatKeys(en);
    expect(ptKeys).toEqual(enKeys);
    expect(ptKeys.length).toBeGreaterThan(40);
  });

  it("has non-empty trimmed strings for every key in both locales", () => {
    const ptKeys = getFlatKeys(pt);
    for (const key of ptKeys) {
      const ptValue = translate("pt", key);
      const enValue = translate("en", key);
      expect(ptValue).not.toBe(key);
      expect(enValue).not.toBe(key);
      expect(ptValue.trim().length).toBeGreaterThan(0);
      expect(enValue.trim().length).toBeGreaterThan(0);
    }
  });

  it("covers all 4 stage titles, 3 status labels, 5 formats, and all import error codes", () => {
    expect(pt.stages.foundations.title).toBe("Base & Intuição");
    expect(en.stages.foundations.title).toBe("Foundations & Intuition");
    expect(pt.stages.architectures.title).toBe("Arquiteturas & LLMs");
    expect(en.stages.architectures.title).toBe("Architectures & LLMs");
    expect(pt.stages.agents.title).toBe("Bots, RAG & Agentes");
    expect(en.stages.agents.title).toBe("Bots, RAG & Agents");
    expect(pt.stages.production.title).toBe("Qualidade & Produção");
    expect(en.stages.production.title).toBe("Quality & Production");

    expect(pt.status.todo).toBe("A estudar");
    expect(pt.status.studying).toBe("Estudando");
    expect(pt.status.done).toBe("Concluído");
    expect(en.status.todo).toBe("To Study");
    expect(en.status.studying).toBe("Studying");
    expect(en.status.done).toBe("Completed");

    for (const stageId of STAGE_IDS) {
      expect(pt.stages[stageId].title).toBeTruthy();
      expect(en.stages[stageId].title).toBeTruthy();
    }
    for (const status of STUDY_STATUSES) {
      expect(pt.status[status]).toBeTruthy();
      expect(en.status[status]).toBeTruthy();
    }
    for (const format of CONTENT_FORMATS) {
      expect(pt.formats[format]).toBeTruthy();
      expect(en.formats[format]).toBeTruthy();
    }
    for (const code of IMPORT_ERROR_CODES) {
      expect(pt.dataTransfer.importErrors[code].trim().length).toBeGreaterThan(0);
      expect(en.dataTransfer.importErrors[code].trim().length).toBeGreaterThan(0);
    }

    expect(pt.header.themeSystem).toBe("Sistema");
    expect(en.header.themeSystem).toBe("System");
    expect(pt.header.switchToSystem).toBe("Usar tema do sistema");
    expect(en.header.switchToSystem).toBe("Use system theme");

    expect(pt.tabs).toEqual({
      trail: "Trilha",
      foundations: "Base & IA",
      architectures: "LLMs & Arquiteturas",
      agents: "Bots, RAG & Agentes",
      production: "Qualidade & Produção",
      progress: "Meu Progresso",
      navAriaLabel: "Navegação principal por assunto",
    });
    expect(en.tabs).toEqual({
      trail: "Roadmap",
      foundations: "Foundations & AI",
      architectures: "LLMs & Architectures",
      agents: "Bots, RAG & Agents",
      production: "Quality & Production",
      progress: "My Progress",
      navAriaLabel: "Primary subject navigation",
    });

    expect(pt.detail.backToTrail).toBe("Voltar à trilha");
    expect(en.detail.backToTrail).toBe("Back to roadmap");
    expect(pt.detail.closePanel).toBe("Fechar detalhes");
    expect(en.detail.closePanel).toBe("Close details");
    expect(pt.detail.openOriginalSource).toBe("Abrir fonte original");
    expect(en.detail.openOriginalSource).toBe("Open original source");
    expect(pt.detail.markCompleted).toBe("Marcar como concluído");
    expect(en.detail.markCompleted).toBe("Mark as completed");
    expect(pt.detail.completedLabel).toBe("Concluído");
    expect(en.detail.completedLabel).toBe("Completed");
    expect(pt.detail.curatedChoicesTitle).toBe("Fontes essenciais verificadas");
    expect(en.detail.curatedChoicesTitle).toBe("Verified essential sources");
    expect(pt.detail.stageStepPrefix).toBe("Etapa");
    expect(en.detail.stageStepPrefix).toBe("Stage");
    expect(pt.detail.progressTabSubtitle.trim().length).toBeGreaterThan(0);
    expect(en.detail.progressTabSubtitle.trim().length).toBeGreaterThan(0);
    expect(pt.detail.dataManagementTitle).toBe("Backup local (JSON)");
    expect(en.detail.dataManagementTitle).toBe("Local backup (JSON)");

    expect(pt.tracks).toEqual({
      filterLabel: "Percurso",
      all: "Todos",
      core: "Essencial",
      deep: "Aprofundamento",
      coreHint: "Caminho rápido essencial do zero à produção",
      deepHint: "Cursos completos e papers fundacionais para ir fundo",
    });
    expect(en.tracks).toEqual({
      filterLabel: "Path",
      all: "All",
      core: "Core",
      deep: "Deep Dive",
      coreHint: "Focused core path from fundamentals to production",
      deepHint: "Full-length courses and foundational papers for deep mastery",
    });

    expect(pt.pedagogy.upNextBadge).toBe("Próximo passo");
    expect(en.pedagogy.upNextBadge).toBe("Up next");
    expect(pt.pedagogy.keyTakeawaysTitle).toBe("O que observar ao estudar");
    expect(en.pedagogy.keyTakeawaysTitle).toBe("What to focus on");
    expect(pt.pedagogy.previousResource).toBe("Anterior");
    expect(en.pedagogy.previousResource).toBe("Previous");
    expect(pt.pedagogy.nextResource).toBe("Próximo");
    expect(en.pedagogy.nextResource).toBe("Next");
    expect(pt.pedagogy.openDetails).toBe("Detalhes");
    expect(en.pedagogy.openDetails).toBe("Details");
    expect(pt.pedagogy.sourceLangBadge).toBe("EN");
    expect(en.pedagogy.sourceLangBadge).toBe("EN");

    expect(pt.footer.privacyNote.trim().length).toBeGreaterThan(0);
    expect(en.footer.privacyNote.trim().length).toBeGreaterThan(0);
    expect(pt.footer.githubLabel).toBe("GitHub");
    expect(en.footer.githubLabel).toBe("GitHub");
    expect(pt.footer.githubAriaLabel.trim().length).toBeGreaterThan(0);
    expect(en.footer.githubAriaLabel.trim().length).toBeGreaterThan(0);
  });

  it("interpolates placeholders and preserves missing placeholders gracefully", () => {
    expect(
      translate("pt", "progress.completedOf", { done: 5, total: 21 }),
    ).toBe("5 de 21 concluídos");
    expect(
      translate("en", "progress.completedOf", { done: 5, total: 21 }),
    ).toBe("5 of 21 completed");
    expect(
      translate("pt", "pedagogy.upNextCta", { title: "Neural Networks" }),
    ).toBe("Continuar: Neural Networks");
    expect(
      translate("en", "pedagogy.upNextCta", { title: "Neural Networks" }),
    ).toBe("Up next: Neural Networks");
    expect(formatMessage("Hello {name} ({missing})", { name: "Dev" })).toBe(
      "Hello Dev ({missing})",
    );
    expect(translate("pt", "unknown.path.key")).toBe("unknown.path.key");
  });
});
