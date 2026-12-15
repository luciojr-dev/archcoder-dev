import { CURATED_RESOURCES } from "@/data/resources";
import { DEFAULT_LOCALE, getDictionary } from "@/i18n";
import { STAGE_METADATA } from "@/types/roadmap";

export default function HomePage() {
  const dict = getDictionary(DEFAULT_LOCALE);

  return (
    <main>
      <header>
        <h1>{dict.header.brand}</h1>
        <p>{dict.header.tagline}</p>
        <p>{dict.header.subtitle}</p>
      </header>
      <section aria-label={dict.progress.overallTitle}>
        <p>
          {CURATED_RESOURCES.length} {dict.footer.curatedNote}
        </p>
        <ul>
          {STAGE_METADATA.map((stage) => (
            <li key={stage.id}>
              <strong>{dict.stages[stage.id].title}</strong> —{" "}
              {dict.stages[stage.id].subtitle}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
