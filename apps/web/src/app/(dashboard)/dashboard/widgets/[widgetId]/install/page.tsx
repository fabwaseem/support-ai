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
    <div className="wks-install-steps">
      <WidgetSection
        title="Embed script"
        description="Add this once on every page where you want the chat bubble"
      >
        <div className="wks-install-step">
          <span className="wks-install-step-num">1</span>
          <div className="wks-install-step-body">
            <p className="wks-install-step-title">Copy the snippet</p>
            <p className="wks-install-step-desc">
              Paste it just before the closing <code>&lt;/body&gt;</code> tag.
              Reload your site — the chat launcher should appear in the corner.
            </p>
            <CodeSnippet language="html" code={baseSnippet} />
            <div className="wks-install-actions">
              <button
                type="button"
                className="dash-outline-btn"
                onClick={sendToDeveloper}
              >
                <Send size={16} />
                Email to developer
              </button>
            </div>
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

      <div className="wks-alert wks-alert--info">
        <Info size={18} />
        <p style={{ margin: 0 }}>
          Lock down production use: add your domain(s) under{" "}
          <strong>Allowed origins</strong> in Customize → Security. Empty
          origins allow any site (testing only).
        </p>
      </div>
    </div>
  );
}
