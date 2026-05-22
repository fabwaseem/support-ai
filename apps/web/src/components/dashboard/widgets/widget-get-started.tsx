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
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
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
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="text-muted-foreground flex justify-between text-xs font-medium">
          <span>
            {progress.completed} of {progress.total} complete
          </span>
          <span>{pct}%</span>
        </div>
        <div
          className="bg-muted h-2 overflow-hidden rounded-full"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="bg-primary h-full rounded-full transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <ol className="space-y-4">
        <li
          className={cn(
            "rounded-xl border p-4",
            customizeDone && "border-emerald-500/30 bg-emerald-500/5",
          )}
        >
          <div className="flex gap-3">
            <StepMark done={customizeDone}>1</StepMark>
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-medium">Customize look &amp; AI</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  nativeButton={false}
                  render={
                    <Link href={`${base}/customize` as Route} className="gap-1" />
                  }
                >
                  Open
                  <ChevronRight className="size-3.5" />
                </Button>
              </div>
              <p className="text-muted-foreground text-sm">
                Brand color, welcome message, model, and knowledge base.
              </p>
            </div>
          </div>
        </li>

        <li
          className={cn(
            "rounded-xl border p-4",
            installDone && "border-emerald-500/30 bg-emerald-500/5",
          )}
        >
          <div className="flex gap-3">
            <StepMark done={installDone}>2</StepMark>
            <div className="min-w-0 flex-1 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-medium">Install on your website</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  nativeButton={false}
                  render={
                    <Link href={`${base}/install` as Route} className="gap-1" />
                  }
                >
                  <Code className="size-3.5" />
                  Snippet
                  <ChevronRight className="size-3.5" />
                </Button>
              </div>
              <p className="text-muted-foreground text-sm">
                Add the embed script to your site, then verify we can detect it
                on your URL.
              </p>
              <WidgetInstallVerify
                widgetId={widgetId}
                widget={widget}
                defaultUrl={selectedCompany?.websiteUrl ?? undefined}
                compact
              />
            </div>
          </div>
        </li>

        <li
          className={cn(
            "rounded-xl border p-4",
            liveDone && "border-emerald-500/30 bg-emerald-500/5",
          )}
        >
          <div className="flex gap-3">
            <StepMark done={liveDone}>3</StepMark>
            <div className="min-w-0 flex-1 space-y-3">
              <h3 className="font-medium">Go live</h3>
              <p className="text-muted-foreground text-sm">
                When ready, turn the widget on so visitors can start new chats.
              </p>
              <div className="flex items-center justify-between gap-4 rounded-lg border bg-muted/30 p-3">
                <div className="space-y-0.5">
                  <Label htmlFor="onboarding-live" className="text-sm">
                    Widget live
                  </Label>
                  <p className="text-muted-foreground text-xs">
                    Paused widgets stay embedded but block new conversations.
                  </p>
                </div>
                <Switch
                  id="onboarding-live"
                  checked={widget.isActive}
                  disabled={toggleActive.isPending}
                  onCheckedChange={(checked) => toggleActive.mutate(checked)}
                />
              </div>
            </div>
          </div>
        </li>
      </ol>
    </div>
  );
}

function StepMark({
  done,
  children,
}: {
  done: boolean;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
        done
          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
          : "bg-muted text-muted-foreground",
      )}
    >
      {done ? "✓" : children}
    </span>
  );
}
