"use client";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { BRAND_PRESETS } from "@/lib/schemas/widget";

export function ColorPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant="outline" className="h-10 justify-start gap-2 px-3">
            <span
              className="border-border size-5 rounded border"
              style={{ backgroundColor: value }}
              aria-hidden
            />
            <span className="font-mono text-sm">{value.toUpperCase()}</span>
          </Button>
        }
      />
      <PopoverContent align="start" className="w-64 space-y-3">
        <label className="text-foreground block text-xs font-medium">
          Pick a color
        </label>
        <input
          type="color"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-full cursor-pointer rounded-md border"
        />
        <div>
          <div className="text-muted-foreground mb-1.5 text-xs">Presets</div>
          <div className="grid grid-cols-8 gap-1.5">
            {BRAND_PRESETS.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={color}
                onClick={() => onChange(color)}
                className="border-border size-6 rounded border outline-offset-2 transition focus-visible:ring-2"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
