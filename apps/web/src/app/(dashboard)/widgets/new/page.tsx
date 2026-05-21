"use client";

import { useRouter } from "next/navigation";
import type { Route } from "next";
import { useQueryClient } from "@tanstack/react-query";
import { useCompany } from "@/lib/company-context";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/dashboard/page-header";
import { ColorPicker } from "@/components/widgets/color-picker";
import { WidgetPreview } from "@/components/widgets/widget-preview";
import { api } from "@/lib/api";
import { Loader2 } from "@/lib/icons";
import {
  DEFAULT_SYSTEM_PROMPT,
  widgetCreateSchema,
  type WidgetCreateInput,
} from "@/lib/schemas/widget";
import type { Widget } from "@/types";

export default function NewWidgetPage() {
  const { needsCompany, isLoading: companyLoading } = useCompany();
  const router = useRouter();
  const queryClient = useQueryClient();

  const form = useForm<WidgetCreateInput>({
    resolver: zodResolver(widgetCreateSchema),
    defaultValues: {
      name: "",
      welcomeMessage: "Hi 👋 How can I help you today?",
      brandColor: "#0F172A",
      position: "bottom-right",
      model: "gpt-4o-mini",
      systemPrompt: DEFAULT_SYSTEM_PROMPT,
    },
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = form;

  const watched = useWatch({ control });

  async function onSubmit(values: WidgetCreateInput) {
    try {
      const { data } = await api.post<Widget>("/v1/widgets", values);
      await queryClient.invalidateQueries({ queryKey: ["widgets"] });
      toast.success("Widget created");
      router.push(`/dashboard/widgets/${data.id}/install` as Route);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not create widget";
      toast.error(message);
    }
  }

  if (companyLoading || needsCompany) {
    return (
      <div className="dash-loading-screen">
        <div className="dash-loading-spinner" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="New widget"
        description="Configure the essentials. Fine-tune everything after creation."
      />
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid gap-6 lg:grid-cols-[1fr_360px]"
      >
        <Card className="space-y-5 p-6">
          <div className="space-y-1.5">
            <Label htmlFor="name">Internal name</Label>
            <Input id="name" placeholder="Main website widget" {...register("name")} />
            {errors.name ? (
              <p className="text-destructive text-xs">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="welcomeMessage">Welcome message</Label>
            <Textarea
              id="welcomeMessage"
              rows={3}
              {...register("welcomeMessage")}
            />
            {errors.welcomeMessage ? (
              <p className="text-destructive text-xs">
                {errors.welcomeMessage.message}
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Brand color</Label>
              <Controller
                control={control}
                name="brandColor"
                render={({ field }) => (
                  <ColorPicker value={field.value} onChange={field.onChange} />
                )}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Position</Label>
              <Controller
                control={control}
                name="position"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bottom-right">Bottom right</SelectItem>
                      <SelectItem value="bottom-left">Bottom left</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>AI model</Label>
            <Controller
              control={control}
              name="model"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gpt-4o-mini">gpt-4o-mini (fast, cheap)</SelectItem>
                    <SelectItem value="gpt-4o">gpt-4o (smartest)</SelectItem>
                    <SelectItem value="gpt-3.5-turbo">gpt-3.5-turbo</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="systemPrompt">System prompt</Label>
            <Textarea
              id="systemPrompt"
              rows={6}
              className="font-mono text-xs"
              {...register("systemPrompt")}
            />
            <p className="text-muted-foreground text-xs">
              Use{" "}
              <code className="font-mono text-[10px]">{"{{COMPANY_NAME}}"}</code>{" "}
              to inject the company name automatically.
            </p>
            {errors.systemPrompt ? (
              <p className="text-destructive text-xs">
                {errors.systemPrompt.message}
              </p>
            ) : null}
          </div>

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="mr-2 size-4 animate-spin" />
            ) : null}
            Create widget
          </Button>
        </Card>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <WidgetPreview
            brandColor={watched.brandColor ?? "#0F172A"}
            position={watched.position ?? "bottom-right"}
            welcomeMessage={watched.welcomeMessage ?? ""}
          />
        </div>
      </form>
    </div>
  );
}
