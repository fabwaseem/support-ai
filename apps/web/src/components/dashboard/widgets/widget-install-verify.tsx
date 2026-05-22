"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { AlertCircle, CircleCheck, ExternalLink, Loader2 } from "@/lib/icons";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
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
    <div className={cn("space-y-4", compact && "space-y-3")}>
      {verified && result === null ? (
        <Alert className="border-emerald-500/30 bg-emerald-500/5 text-emerald-900 dark:text-emerald-100">
          <CircleCheck className="text-emerald-600" />
          <AlertTitle>Installed on your site</AlertTitle>
          <AlertDescription>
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
                  className="inline-flex items-center gap-1 underline underline-offset-2"
                >
                  {widget.installSiteUrl}
                  <ExternalLink className="size-3" />
                </a>
              </>
            ) : null}
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor={`verify-url-${widgetId}`}>Site URL</Label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id={`verify-url-${widgetId}`}
            type="url"
            placeholder="https://your-site.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={verifying}
            className="flex-1"
          />
          <Button
            type="button"
            disabled={verifying}
            onClick={() => void verify()}
            className="shrink-0"
          >
            {verifying ? (
              <Loader2 className="size-4 animate-spin" />
            ) : null}
            {verified ? "Check again" : "Verify install"}
          </Button>
        </div>
        <p className="text-muted-foreground text-xs">
          We fetch the page from our servers and look for{" "}
          <code className="text-foreground">widget.js</code> with your public
          key.
        </p>
      </div>

      {showSuccess && result?.installed ? (
        <Alert className="border-emerald-500/30 bg-emerald-500/5 text-emerald-900 dark:text-emerald-100">
          <CircleCheck className="text-emerald-600" />
          <AlertTitle>Widget detected</AlertTitle>
          <AlertDescription>
            Found the embed script on {result.finalUrl ?? url}.
          </AlertDescription>
        </Alert>
      ) : null}

      {showError ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>Not detected</AlertTitle>
          <AlertDescription>
            {result.error === "FETCH_FAILED"
              ? "Could not load that URL. Check the address and that the site is publicly reachable."
              : result.error === "SCRIPT_NOT_FOUND"
                ? `We loaded the page but did not find the widget script with key ${widget.publicKey.slice(0, 8)}…. Paste the snippet from Install and reload your site.`
                : (result.error ??
                  "The script was not found. Confirm the snippet is before </body> and the public key matches.")}
          </AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}
