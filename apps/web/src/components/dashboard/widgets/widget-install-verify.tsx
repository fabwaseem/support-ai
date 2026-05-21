"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { AlertCircle, CircleCheck, ExternalLink, Loader2 } from "@/lib/icons";
import type { Widget } from "@/types";

export type InstallVerifyResult = {
  installed: boolean;
  finalUrl?: string;
  statusCode?: number;
  error?: string;
  installSiteUrl?: string | null;
  installVerifiedAt?: string | null;
};

export function WidgetInstallVerify({
  widgetId,
  widget,
  defaultUrl,
  compact,
}: {
  widgetId: string;
  widget: Widget;
  defaultUrl?: string;
  compact?: boolean;
}) {
  const queryClient = useQueryClient();
  const [url, setUrl] = useState(
    widget.installSiteUrl ?? defaultUrl ?? "",
  );
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState<InstallVerifyResult | null>(null);

  useEffect(() => {
    if (widget.installSiteUrl && !url) {
      setUrl(widget.installSiteUrl);
    }
  }, [widget.installSiteUrl, url]);

  async function verify() {
    const trimmed = url.trim();
    if (!trimmed) {
      toast.error("Enter your site URL");
      return;
    }
    setVerifying(true);
    setResult(null);
    try {
      const { data } = await api.post<InstallVerifyResult>(
        `/v1/widgets/${widgetId}/verify`,
        { url: trimmed },
      );
      setResult(data);
      await queryClient.invalidateQueries({ queryKey: ["widget", widgetId] });
      if (data.installed) {
        toast.success("Widget script found on your site");
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Verification failed";
      setResult({ installed: false, error: message });
    } finally {
      setVerifying(false);
    }
  }

  const verified = Boolean(widget.installVerifiedAt);
  const showSuccess =
    result?.installed === true || (verified && result === null);
  const showError = result && !result.installed;

  return (
    <div className={compact ? "wks-verify wks-verify--compact" : "wks-verify"}>
      {verified && result === null ? (
        <div className="wks-alert wks-alert--success wks-verify-banner">
          <CircleCheck size={18} />
          <div>
            <strong>Installed on your site</strong>
            <p>
              Verified{" "}
              {widget.installVerifiedAt
                ? new Date(widget.installVerifiedAt).toLocaleString()
                : ""}
              {widget.installSiteUrl ? (
                <>
                  {" "}
                  ·{" "}
                  <a
                    href={widget.installSiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="wks-verify-link"
                  >
                    {widget.installSiteUrl}
                    <ExternalLink size={12} />
                  </a>
                </>
              ) : null}
            </p>
          </div>
        </div>
      ) : null}

      <div className="wks-verify-form">
        <label htmlFor={`verify-url-${widgetId}`} className="wks-verify-label">
          Site URL
        </label>
        <div className="wks-verify-row">
          <input
            id={`verify-url-${widgetId}`}
            type="url"
            className="wks-verify-input"
            placeholder="https://your-site.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={verifying}
          />
          <button
            type="button"
            className="dash-btn-primary"
            disabled={verifying}
            onClick={() => void verify()}
          >
            {verifying ? (
              <Loader2 size={16} className="dash-spin" />
            ) : null}
            {verified ? "Check again" : "Verify install"}
          </button>
        </div>
        <p className="wks-verify-hint">
          We fetch the page from our servers and look for{" "}
          <code>widget.js</code> with your public key.
        </p>
      </div>

      {showSuccess && result?.installed ? (
        <div className="wks-alert wks-alert--success">
          <CircleCheck size={18} />
          <div>
            <strong>Widget detected</strong>
            <p>
              Found the embed script on {result.finalUrl ?? url}.
            </p>
          </div>
        </div>
      ) : null}

      {showError ? (
        <div className="wks-alert wks-alert--error">
          <AlertCircle size={18} />
          <div>
            <strong>Not detected</strong>
            <p>
              {result.error === "FETCH_FAILED"
                ? "Could not load that URL. Check the address and that the site is publicly reachable."
                : result.error === "SCRIPT_NOT_FOUND"
                  ? `We loaded the page but did not find the widget script with key ${widget.publicKey.slice(0, 8)}…. Paste the snippet from Install and reload your site.`
                  : (result.error ??
                    "The script was not found. Confirm the snippet is before </body> and the public key matches.")}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
