"use client";

import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getPresetPrompts } from "@/lib/presets";
import { useLocale } from "@/lib/i18n/locale-provider";

type PresetPromptsProps = {
  onSelect: (prompt: string) => void;
  disabled?: boolean;
};

export function PresetPrompts({
  onSelect,
  disabled = false,
}: PresetPromptsProps) {
  const { locale, dict } = useLocale();
  const presets = getPresetPrompts(locale);

  return (
    <div className="flex flex-wrap gap-2" aria-label={dict.presets.ariaLabel}>
      {presets.map((preset) => (
        <Badge
          key={preset.id}
          variant="secondary"
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-label={preset.label}
          title={preset.description}
          aria-disabled={disabled}
          onClick={() => {
            if (!disabled) {
              onSelect(preset.prompt);
            }
          }}
          onKeyDown={(event) => {
            if (!disabled && (event.key === "Enter" || event.key === " ")) {
              event.preventDefault();
              onSelect(preset.prompt);
            }
          }}
          className="hover:bg-secondary/70 focus-visible:ring-ring cursor-pointer gap-1.5 px-3 py-1.5 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
        >
          <Sparkles className="size-3.5" aria-hidden="true" />
          {preset.label}
        </Badge>
      ))}
    </div>
  );
}
