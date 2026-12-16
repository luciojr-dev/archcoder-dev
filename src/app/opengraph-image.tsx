import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export const alt = "archcoder.dev — Roadmap de IA, LLMs, RAG e Engenharia de Agentes";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const STAGES = [
  { step: "ETAPA 1", title: "Base & Intuição", count: "5 fontes" },
  { step: "ETAPA 2", title: "Arquiteturas & LLMs", count: "6 fontes" },
  { step: "ETAPA 3", title: "Bots, RAG & Agentes", count: "6 fontes" },
  { step: "ETAPA 4", title: "Qualidade & Produção", count: "4 fontes" },
];

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          backgroundColor: "#ffffff",
          color: "#111827",
          fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid rgba(0,0,0,0.1)",
            paddingBottom: "24px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                backgroundColor: "#111827",
                color: "#fdf6dc",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "22px",
                fontWeight: 700,
              }}
            >
              A
            </div>
            <span style={{ fontSize: "28px", fontWeight: 700, letterSpacing: "-0.02em" }}>
              archcoder.dev
            </span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "8px 16px",
              borderRadius: "999px",
              border: "1px solid rgba(17,24,39,0.22)",
              backgroundColor: "#fdf6dc",
              fontSize: "18px",
              fontWeight: 600,
            }}
          >
            21 fontes reais verificadas · PT | EN
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px", marginTop: "12px" }}>
          <div
            style={{
              fontSize: "54px",
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
            }}
          >
            Além do vibecoding superficial.
          </div>
          <div
            style={{
              fontSize: "24px",
              color: "#4b5563",
              lineHeight: 1.4,
              maxWidth: "960px",
            }}
          >
            Trilha gratuita em 4 etapas para dominar fundamentos de IA, LLMs, RAG, Segurança e
            Engenharia de Agentes.
          </div>
        </div>

        <div style={{ display: "flex", gap: "16px", width: "100%" }}>
          {STAGES.map((stage) => (
            <div
              key={stage.step}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                padding: "20px",
                borderRadius: "14px",
                border: "1px solid rgba(17,24,39,0.16)",
                backgroundColor: "#f8f9fa",
              }}
            >
              <span
                style={{
                  fontSize: "13px",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  color: "#6b7280",
                }}
              >
                {stage.step}
              </span>
              <span style={{ fontSize: "20px", fontWeight: 700, lineHeight: 1.25 }}>
                {stage.title}
              </span>
              <span style={{ fontSize: "15px", color: "#6b7280" }}>{stage.count}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
