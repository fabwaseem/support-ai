"use client";

import { use, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/dashboard/page-header";
import { CodeSnippet } from "@/components/widgets/code-snippet";
import { FrameworkSnippets } from "@/components/widgets/framework-snippets";
import { snippets } from "@/lib/embed-snippets";
import { api } from "@/lib/api";
import { env } from "@/lib/env";
import { AlertCircle, CircleCheck, Info, Loader2, Send } from "@/lib/icons";
import type { Widget } from "@/types";

type VerifyResult = {
  installed: boolean;
  finalUrl?: string;
  statusCode?: number;
  error?: string;
};

export default function InstallPage({
  params,
}: {
  params: Promise<{ companyId: string; widgetId: string }>;
}) {
  const { widgetId } = use(params);

  const widgetQuery = useQuery<Widget>({
    queryKey: ["widget", widgetId],
    queryFn: async () =>
      (await api.get<Widget>(`/v1/widgets/${widgetId}`)).data,
  });

  const [url, setUrl] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState<VerifyResult | null>(null);

  if (widgetQuery.isLoading || !widgetQuery.data) {
    return (
      <>
        <PageHeader title="Install" />
        <Skeleton className="h-72 w-full" />
      </>
    );
  }

  const widget = widgetQuery.data;
  const baseSnippet = snippets.html({
    publicKey: widget.publicKey,
    appUrl: env.NEXT_PUBLIC_APP_URL,
  });

  async function verify() {
    if (!url.trim()) {
      toast.error("Enter a site URL first");
      return;
    }
    setVerifying(true);
    setResult(null);
    try {
      const { data } = await api.post<VerifyResult>(
        `/v1/widgets/${widgetId}/verify`,
        { url },
      );
      setResult(data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Verification failed";
      setResult({ installed: false, error: message });
    } finally {
      setVerifying(false);
    }
  }

  function sendToDeveloper() {
    const subject = encodeURIComponent("Install our Support AI widget");
    const body = encodeURIComponent(
      `Hey,\n\nPlease add this snippet to our website (before </body>):\n\n${baseSnippet}\n\nThanks!`,
    );
    if (typeof window !== "undefined") {
      window.location.href = `mailto:?subject=${subject}&body=${body}`;
    }
  }

  return (
    <>
      <PageHeader
        title="Install"
        description="Add the widget to your site in three steps."
      />

      <div className="space-y-6">
        <Card className="space-y-4 p-6">
          <div className="text-foreground text-base font-semibold">
            Add to your site
          </div>
          <ol className="text-muted-foreground list-decimal space-y-1 pl-5 text-sm">
            <li>Copy the snippet below.</li>
            <li>
              Paste it just before <code>&lt;/body&gt;</code> on every page of
              your site.
            </li>
            <li>Reload your site — the chat bubble should appear.</li>
          </ol>
          <CodeSnippet language="html" code={baseSnippet} />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={sendToDeveloper}>
              <Send className="mr-2 size-4" />
              Send to developer
            </Button>
          </div>
        </Card>

        <Card className="space-y-4 p-6">
          <div className="text-foreground text-base font-semibold">
            Choose your framework
          </div>
          <p className="text-muted-foreground text-sm">
            Same script, tailored for each stack.
          </p>
          <FrameworkSnippets publicKey={widget.publicKey} />
        </Card>

        <Card className="space-y-4 p-6">
          <div className="text-foreground text-base font-semibold">
            Verify installation
          </div>
          <p className="text-muted-foreground text-sm">
            Enter the URL where you installed the widget. We&apos;ll check it
            from our servers.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex-1 space-y-1">
              <Label htmlFor="verify-url" className="sr-only">
                Site URL
              </Label>
              <Input
                id="verify-url"
                type="url"
                placeholder="https://your-site.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={verifying}
              />
            </div>
            <Button onClick={verify} disabled={verifying}>
              {verifying ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Checking…
                </>
              ) : (
                "Check installation"
              )}
            </Button>
          </div>

          {result && result.installed && (
            <Alert>
              <CircleCheck className="size-4" />
              <AlertTitle>Widget detected</AlertTitle>
              <AlertDescription>
                Found the script on {result.finalUrl ?? url}.
              </AlertDescription>
            </Alert>
          )}

          {result && !result.installed && (
            <Alert variant="destructive">
              <AlertCircle className="size-4" />
              <AlertTitle>Could not detect the widget</AlertTitle>
              <AlertDescription>
                {result.error
                  ? result.error
                  : `We couldn't find the script tag on ${result.finalUrl ?? url}. Double-check that the snippet is present and the public key matches.`}
              </AlertDescription>
            </Alert>
          )}
        </Card>

        <Alert>
          <Info className="size-4" />
          <AlertTitle>Lock down where the widget can run</AlertTitle>
          <AlertDescription>
            Add your domain(s) to <strong>Allowed origins</strong> on the{" "}
            <em>Customize</em> tab. This prevents others from embedding your
            widget on their site and burning your AI quota.
          </AlertDescription>
        </Alert>
      </div>
    </>
  );
}
