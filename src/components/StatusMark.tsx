import type { StudyStatus } from "@/types/roadmap";

type StatusMarkProps = Readonly<{
  status: StudyStatus;
  label: string;
}>;

/**
 * Discreet status indicator: empty ring (todo), half-filled ring (studying), filled check (done).
 * The visible state is also exposed to assistive technology through a screen-reader label.
 */
export function StatusMark({ status, label }: StatusMarkProps) {
  return (
    <>
      <span className="status-mark" data-status={status} aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </>
  );
}
