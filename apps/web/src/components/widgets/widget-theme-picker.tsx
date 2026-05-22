"use client";

import { findWidgetThemeByCss, WIDGET_THEMES } from "@/lib/widget-themes";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function WidgetThemePicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (css: string) => void;
}) {
  const activeTheme = findWidgetThemeByCss(value);
  const selectValue = activeTheme?.id ?? (value.trim() ? "custom" : "none");

  return (
    <div className="space-y-2">
      <Select
        value={selectValue}
        onValueChange={(next) => {
          if (next === "none" || next === "custom") {
            if (next === "none") {
              onChange("");
            }
            return;
          }

          const theme = WIDGET_THEMES.find((item) => item.id === next);
          if (theme) {
            onChange(theme.css);
          }
        }}
      >
        <SelectTrigger id="w-theme" className="w-full">
          <SelectValue placeholder="Choose a starter theme" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="none">None — write your own CSS</SelectItem>
          {value.trim() && !activeTheme ? (
            <SelectItem value="custom" disabled>
              Custom CSS
            </SelectItem>
          ) : null}
          {WIDGET_THEMES.map((theme) => (
            <SelectItem key={theme.id} value={theme.id}>
              <span className="flex items-center gap-2">
                <span
                  aria-hidden
                  className="size-3.5 shrink-0 rounded-sm border"
                  style={{
                    background: `linear-gradient(135deg, ${theme.preview[0]} 0%, ${theme.preview[1]} 100%)`,
                  }}
                />
                {theme.name}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {activeTheme ? (
        <p className="text-muted-foreground text-xs">{activeTheme.description}</p>
      ) : value.trim() ? (
        <p className="text-muted-foreground text-xs">Custom CSS — not based on a starter theme.</p>
      ) : null}
    </div>
  );
}
