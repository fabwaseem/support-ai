"use client";

import type { Route } from "next";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useCompany } from "@/lib/company-context";
import {
  getOnboardingProgress,
  isWidgetCustomized,
  isWidgetInstallVerified,
} from "@/lib/widget-onboarding";
import { ChevronRight, Code } from "@/lib/icons";
import { WidgetInstallVerify } from "./widget-install-verify";
import type { Widget } from "@/types";

export function WidgetGetStarted({
  widget,
  widgetId,
  base,
}: {
  widget: Widget;
  widgetId: string;
  base: string;
}) {
  const { selectedCompany } = useCompany();
  const queryClient = useQueryClient();
  const progress = getOnboardingProgress(widget);

  const customizeDone = isWidgetCustomized(widget);
  const installDone = isWidgetInstallVerified(widget);
  const liveDone = widget.isActive;

  const toggleActive = useMutation({
    mutationFn: async (next: boolean) => {
      const { data } = await api.patch<Widget>(`/v1/widgets/${widgetId}`, {
        isActive: next,
      });
      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["widget", widgetId], data);
      queryClient.invalidateQueries({ queryKey: ["widgets"] });
      toast.success(data.isActive ? "Widget is live" : "Widget paused");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Could not update");
    },
  });

  const pct = Math.round((progress.completed / progress.total) * 100);

  return (
    <div className="wks-onboarding">
      <div className="wks-onboarding-progress">
        <div className="wks-onboarding-progress-meta">
          <span>
            {progress.completed} of {progress.total} complete
          </span>
          <span>{pct}%</span>
        </div>
        <div
          className="wks-onboarding-progress-bar"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span style={{ width: `${pct}%` }} />
        </div>
      </div>

      <ol className="wks-onboarding-steps">
        <li className="wks-onboarding-step" data-done={customizeDone}>
          <span className="wks-onboarding-step-mark">
            {customizeDone ? "✓" : "1"}
          </span>
          <div className="wks-onboarding-step-content">
            <div className="wks-onboarding-step-head">
              <h3>Customize look &amp; AI</h3>
              <Link
                href={`${base}/customize` as Route}
                className="wks-onboarding-step-link"
              >
                Open
                <ChevronRight size={14} />
              </Link>
            </div>
            <p>Brand color, welcome message, model, and knowledge base.</p>
          </div>
        </li>

        <li className="wks-onboarding-step" data-done={installDone}>
          <span className="wks-onboarding-step-mark">
            {installDone ? "✓" : "2"}
          </span>
          <div className="wks-onboarding-step-content">
            <div className="wks-onboarding-step-head">
              <h3>Install on your website</h3>
              <Link
                href={`${base}/install` as Route}
                className="wks-onboarding-step-link"
              >
                <Code size={14} />
                Snippet
                <ChevronRight size={14} />
              </Link>
            </div>
            <p>
              Add the embed script to your site, then verify we can detect it on
              your URL.
            </p>
            <WidgetInstallVerify
              widgetId={widgetId}
              widget={widget}
              defaultUrl={selectedCompany?.websiteUrl ?? undefined}
              compact
            />
          </div>
        </li>

        <li className="wks-onboarding-step" data-done={liveDone}>
          <span className="wks-onboarding-step-mark">
            {liveDone ? "✓" : "3"}
          </span>
          <div className="wks-onboarding-step-content">
            <div className="wks-onboarding-step-head">
              <h3>Go live</h3>
            </div>
            <p>
              When ready, turn the widget on so visitors can start new chats.
            </p>
            <div className="wks-toggle-row wks-onboarding-live">
              <div>
                <p className="wks-toggle-title">Widget live</p>
                <p className="wks-toggle-sub">
                  Paused widgets stay embedded but block new conversations.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={widget.isActive}
                className="dash-switch"
                data-on={widget.isActive ? "true" : "false"}
                disabled={toggleActive.isPending}
                onClick={() => toggleActive.mutate(!widget.isActive)}
              />
            </div>
          </div>
        </li>
      </ol>
    </div>
  );
}
