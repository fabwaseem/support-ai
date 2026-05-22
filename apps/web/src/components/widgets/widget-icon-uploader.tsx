"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Upload, X } from "@/lib/icons";
import {
  removeWidgetIcon,
  uploadWidgetIcon,
  type WidgetIconAsset,
} from "@/lib/upload-widget-icon";
import { cn } from "@/lib/utils";
import {
  validateWidgetIconFile,
  WIDGET_ICON_ACCEPT_STRING,
  WIDGET_ICON_MAX_BYTES,
} from "@/lib/validators/widget-icon-upload";

export function WidgetIconUploader({
  widgetId,
  asset,
  value,
  onChange,
  label,
  disabled,
  previewVariant = "avatar",
}: {
  widgetId: string;
  asset: WidgetIconAsset;
  value: string;
  onChange: (url: string) => void;
  label: string;
  disabled?: boolean;
  previewVariant?: "avatar" | "launcher";
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    const validationError = validateWidgetIconFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setUploading(true);
    try {
      const { assetUrl } = await uploadWidgetIcon(widgetId, asset, file);
      onChange(assetUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not upload icon");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function onInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) void handleFile(file);
  }

  async function remove() {
    setError(null);
    setUploading(true);
    try {
      if (value.trim()) {
        await removeWidgetIcon(widgetId, asset);
      }
      onChange("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove icon");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const hasPreview = !!value.trim();
  const previewClass =
    previewVariant === "launcher"
      ? "size-16 rounded-xl"
      : "size-16 rounded-lg";

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept={WIDGET_ICON_ACCEPT_STRING}
        className="sr-only"
        disabled={disabled || uploading}
        onChange={onInputChange}
      />

      {hasPreview ? (
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "flex shrink-0 items-center justify-center overflow-hidden border border-border bg-muted",
              previewClass,
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt={`${label} preview`}
              className="size-full object-contain p-1.5"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled || uploading}
              onClick={() => inputRef.current?.click()}
            >
              {uploading ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Upload size={14} />
              )}
              Replace
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={disabled || uploading}
              onClick={() => void remove()}
              aria-label={`Remove ${label.toLowerCase()}`}
            >
              <X size={14} />
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className={cn(
            "flex w-full flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border",
            "bg-muted/30 px-4 py-5 text-center transition-colors",
            "hover:border-ring/40 hover:bg-muted/50",
            "disabled:cursor-not-allowed disabled:opacity-50",
          )}
          disabled={disabled || uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? (
            <Loader2 size={22} className="animate-spin text-muted-foreground" />
          ) : (
            <Upload size={22} strokeWidth={1.75} className="text-muted-foreground" />
          )}
          <span className="text-sm font-medium">
            {uploading ? "Uploading…" : `Upload ${label.toLowerCase()}`}
          </span>
          <span className="text-xs text-muted-foreground">
            PNG or SVG · max {WIDGET_ICON_MAX_BYTES / (1024 * 1024)} MB
          </span>
        </button>
      )}

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
