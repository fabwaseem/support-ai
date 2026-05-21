"use client";

import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Upload, X } from "@/lib/icons";
import { uploadCompanyLogo } from "@/lib/upload-company-logo";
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
    onChange("");
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  const hasPreview = !!value.trim();

  return (
    <div className="dash-logo-uploader">
      <input
        ref={inputRef}
        type="file"
        accept={LOGO_ACCEPT_STRING}
        className="dash-logo-input-hidden"
        disabled={disabled || uploading}
        onChange={onInputChange}
      />

      {hasPreview ? (
        <div className="dash-logo-preview-wrap">
          <div className="dash-logo-preview">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt="Company logo preview" />
          </div>
          <div className="dash-logo-preview-actions">
            <button
              type="button"
              className="dash-logo-btn-secondary"
              disabled={disabled || uploading}
              onClick={() => inputRef.current?.click()}
            >
              {uploading ? (
                <Loader2 size={14} className="dash-spin" />
              ) : (
                <Upload size={14} />
              )}
              Replace
            </button>
            <button
              type="button"
              className="dash-logo-btn-ghost"
              disabled={disabled || uploading}
              onClick={remove}
              aria-label="Remove logo"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="dash-logo-dropzone"
          disabled={disabled || uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? (
            <Loader2 size={22} className="dash-spin" />
          ) : (
            <Upload size={22} strokeWidth={1.75} />
          )}
          <span className="dash-logo-dropzone-title">
            {uploading ? "Uploading…" : "Upload logo"}
          </span>
          <span className="dash-logo-dropzone-hint">
            JPEG, PNG, or WebP · max {LOGO_MAX_BYTES / (1024 * 1024)} MB
          </span>
        </button>
      )}

      {error ? <span className="dash-field-error">{error}</span> : null}
    </div>
  );
}
