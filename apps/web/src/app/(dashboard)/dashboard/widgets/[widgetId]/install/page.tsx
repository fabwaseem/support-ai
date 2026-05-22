"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { CodeSnippet } from "@/components/widgets/code-snippet";
import { FrameworkSnippets } from "@/components/widgets/framework-snippets";
import { WidgetInstallVerify } from "@/components/dashboard/widgets/widget-install-verify";
import { WidgetSection } from "@/components/dashboard/widgets/widget-ui";
import { useCompany } from "@/lib/company-context";
import { snippets } from "@/lib/embed-snippets";
import { api } from "@/lib/api";
import { env } from "@/lib/env";
import { Info, Send } from "@/lib/icons";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { Widget } from "@/types";

export default function InstallPage({
  params,
}: {
  params: Promise<{ widgetId: string }>;
}) {
  const { widgetId } = use(params);
  const { selectedCompany } = useCompany();

  const widgetQuery = useQuery<Widget>({
    queryKey: ["widget", widgetId],
    queryFn: async () =>
      (await api.get<Widget>(`/v1/widgets/${widgetId}`)).data,
  });

  if (widgetQuery.isLoading || !widgetQuery.data) {
    return null;
  }

  const widget = widgetQuery.data;
  const baseSnippet = snippets.html({
    publicKey: widget.publicKey,
    appUrl: env.NEXT_PUBLIC_APP_URL,
  });

  function sendToDeveloper() {
    const subject = encodeURIComponent("Install our support chat widget");
    const body = encodeURIComponent(
      `Hey,\n\nPlease add this snippet before </body> on our site:\n\n${baseSnippet}\n\nThanks!`,
    );
    if (typeof window !== "undefined") {
      window.location.href = `mailto:?subject=${subject}&body=${body}`;
    }
  }

  return (
    <div className="space-y-6">
      <WidgetSection
        title="Embed script"
        description="Add this once on every page where you want the chat bubble"
      >
        <div className="flex gap-4">
          <span className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
            1
          </span>
          <div className="min-w-0 flex-1 space-y-4">
            <div>
              <p className="font-medium">Copy the snippet</p>
              <p className="text-muted-foreground mt-1 text-sm">
                Paste it just before the closing <code>&lt;/body&gt;</code> tag.
                Reload your site — the chat launcher should appear in the corner.
              </p>
            </div>
            <CodeSnippet language="html" code={baseSnippet} />
            <Button type="button" variant="outline" onClick={sendToDeveloper}>
              <Send className="size-4" />
              Email to developer
            </Button>
          </div>
        </div>
      </WidgetSection>

      <WidgetSection
        title="Verify installation"
        description="Enter the page URL where you added the script — we fetch it and check for your widget"
      >
        <WidgetInstallVerify
          widgetId={widgetId}
          widget={widget}
          defaultUrl={selectedCompany?.websiteUrl ?? undefined}
        />
      </WidgetSection>

      <WidgetSection
        title="Framework guides"
        description="Same script, examples for popular stacks"
      >
        <FrameworkSnippets publicKey={widget.publicKey} />
      </WidgetSection>

      <Alert className="border-blue-500/30 bg-blue-500/5">
        <Info className="text-blue-600" />
        <AlertDescription>
          Lock down production use: add your domain(s) under{" "}
          <strong>Allowed origins</strong> in Customize → Security. Empty
          origins allow any site (testing only).
        </AlertDescription>
      </Alert>
    </div>
  );
}
