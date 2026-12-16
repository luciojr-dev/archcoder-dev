"use client";

import type { Dictionary } from "@/i18n";
import type { StudyTrack } from "@/types/roadmap";

type TrackOption = StudyTrack | "all";

type TrackFilterProps = Readonly<{
  dictionary: Dictionary;
  value: TrackOption;
  onChange: (track: TrackOption) => void;
}>;

export function TrackFilter({ dictionary, value, onChange }: TrackFilterProps) {
  const options: ReadonlyArray<{ id: TrackOption; label: string; title?: string }> = [
    { id: "all", label: dictionary.tracks.all },
    { id: "core", label: dictionary.tracks.core, title: dictionary.tracks.coreHint },
    { id: "deep", label: dictionary.tracks.deep, title: dictionary.tracks.deepHint },
  ];

  return (
    <div
      className="track-filter"
      role="group"
      aria-label={dictionary.tracks.filterLabel}
      data-testid="track-filter"
    >
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          className="track-btn"
          aria-pressed={value === option.id}
          title={option.title}
          onClick={() => onChange(option.id)}
          data-testid={`track-filter-${option.id}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
