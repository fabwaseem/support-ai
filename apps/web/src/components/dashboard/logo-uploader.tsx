"use client";

import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Loader2, Upload, X } from "@/lib/icons";
import { uploadCompanyLogo } from "@/lib/upload-company-logo";
import { removeCompanyLogo } from "@/lib/remove-company-logo";
import { cn } from "@/lib/utils";
import {
  LOGO_ACCEPT_STRING,
  LOGO_MAX_BYTES,
  validateLogoFile,
} from "@/lib/validators/logo-upload";

export function LogoUploader({
  value,
  onChange,
  companyId,
  pending,
  disabled,
}: {
  value: string;
  onChange: (logoUrl: string) => void;
  companyId?: string;
  /** Use before a company row exists (create modal). */
  pending?: boolean;
  disabled?: boolean;
}) {
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    const validationError = validateLogoFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setUploading(true);
    try {
      const { logoUrl } = await uploadCompanyLogo(file, {
        companyId,
        pending,
      });
      onChange(logoUrl);
      if (companyId && !pending) {
        await queryClient.invalidateQueries({ queryKey: ["company-current"] });
        await queryClient.invalidateQueries({ queryKey: ["companies"] });
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not upload logo";
      setError(message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function onInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) void handleFile(file);
  }

  function remove() {
    void (async () => {
      setError(null);
      setUploading(true);
      try {
        if (value.trim() && companyId && !pending) {
          await removeCompanyLogo(companyId);
        }
        onChange("");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not remove logo");
      } finally {
        setUploading(false);
        if (inputRef.current) inputRef.current.value = "";
      }
    })();
  }

  const hasPreview = !!value.trim();

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept={LOGO_ACCEPT_STRING}
        className="sr-only"
        disabled={disabled || uploading}
        onChange={onInputChange}
      />

      {hasPreview ? (
        <div className="flex items-center gap-3">
          <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt="Company logo preview"
              className="size-full object-cover"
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
              onClick={remove}
              aria-label="Remove logo"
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
            "bg-muted/30 px-4 py-6 text-center transition-colors",
            "hover:border-ring/40 hover:bg-muted/50",
            "disabled:cursor-not-allowed disabled:opacity-50",
          )}
          disabled={disabled || uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? (
            <Loader2 size={22} className="animate-spin text-muted-foreground" />
          ) : (
            <Upload
              size={22}
              strokeWidth={1.75}
              className="text-muted-foreground"
            />
          )}
          <span className="text-sm font-medium">
            {uploading ? "Uploading…" : "Upload logo"}
          </span>
          <span className="text-xs text-muted-foreground">
            JPEG, PNG, or WebP · max {LOGO_MAX_BYTES / (1024 * 1024)} MB
          </span>
        </button>
      )}

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
