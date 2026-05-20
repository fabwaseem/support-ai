"use client";

import { use, useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/dashboard/page-header";
import { ColorPicker } from "@/components/widgets/color-picker";
import { TagInput } from "@/components/widgets/tag-input";
import { KnowledgeManager } from "@/components/widgets/knowledge-manager";
import { WidgetPreview } from "@/components/widgets/widget-preview";
import { api } from "@/lib/api";
import { Loader2, Sparkles } from "@/lib/icons";
import {
  widgetUpdateSchema,
  type WidgetUpdateInput,
} from "@/lib/schemas/widget";
import type { Widget } from "@/types";

export default function CustomizeWidgetPage({
  params,
}: {
  params: Promise<{ companyId: string; widgetId: string }>;
}) {
  const { widgetId } = use(params);
  const queryClient = useQueryClient();

  const widgetQuery = useQuery<Widget>({
    queryKey: ["widget", widgetId],
    queryFn: async () =>
      (await api.get<Widget>(`/v1/widgets/${widgetId}`)).data,
  });

  if (widgetQuery.isLoading || !widgetQuery.data) {
    return (
      <>
        <Skeleton className="mb-6 h-8 w-48" />
        <Skeleton className="h-96 w-full" />
      </>
    );
  }

  return (
    <CustomizeForm
      widget={widgetQuery.data}
      onSaved={(next) =>
        queryClient.setQueryData(["widget", widgetId], next)
      }
    />
  );
}

function CustomizeForm({
  widget,
  onSaved,
}: {
  widget: Widget;
  onSaved: (next: Widget) => void;
}) {
  const form = useForm<WidgetUpdateInput>({
    resolver: zodResolver(widgetUpdateSchema),
    defaultValues: {
      name: widget.name,
      botName: widget.botName,
      botAvatarUrl: widget.botAvatarUrl ?? "",
      brandColor: widget.brandColor,
      position: widget.position,
      welcomeMessage: widget.welcomeMessage,
      placeholder: widget.placeholder,
      systemPrompt: widget.systemPrompt,
      model: widget.model,
      temperature: widget.temperature,
      maxTokens: widget.maxTokens,
      businessContext: widget.businessContext ?? "",
      ragEnabled: widget.ragEnabled ?? true,
      ragTopK: widget.ragTopK ?? 5,
      allowedOrigins: widget.allowedOrigins,
      isActive: widget.isActive,
    },
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty, isSubmitting },
  } = form;

  const watched = useWatch({ control });

  const save = useMutation({
    mutationFn: async (values: WidgetUpdateInput) => {
      const payload = {
        ...values,
        botAvatarUrl:
          values.botAvatarUrl && values.botAvatarUrl !== ""
            ? values.botAvatarUrl
            : null,
      };
      const { data } = await api.patch<Widget>(
        `/v1/widgets/${widget.id}`,
        payload,
      );
      return data;
    },
    onSuccess: (data) => {
      onSaved(data);
      toast.success("Widget saved");
    },
    onError: (error) => {
      const message =
        error instanceof Error ? error.message : "Could not save changes";
      toast.error(message);
    },
  });

  const [testing, setTesting] = useState(false);
  const [testReply, setTestReply] = useState<string | null>(null);

  async function sendTestMessage() {
    setTesting(true);
    setTestReply(null);
    try {
      const { data } = await api.post<{ content: string }>(
        "/v1/chat/message",
        {
          widgetPublicKey: widget.publicKey,
          sessionId: `dashboard-test-${widget.id}`,
          message: "Send me a one-sentence test reply confirming you work.",
        },
      );
      setTestReply(data.content);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Test failed";
      toast.error(message);
    } finally {
      setTesting(false);
    }
  }

  useEffect(() => {
    function onUnload(event: BeforeUnloadEvent) {
      if (isDirty) {
        event.preventDefault();
        event.returnValue = "";
      }
    }
    window.addEventListener("beforeunload", onUnload);
    return () => window.removeEventListener("beforeunload", onUnload);
  }, [isDirty]);

  return (
    <form
      onSubmit={handleSubmit((values) => save.mutate(values))}
      className="grid gap-6 lg:grid-cols-[1fr_360px]"
    >
      <div>
        <PageHeader
          title="Customize"
          description="Appearance, AI behavior, knowledge base, and limits."
          actions={
            <Button type="submit" disabled={!isDirty || isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="mr-2 size-4 animate-spin" />
              ) : null}
              Save changes
            </Button>
          }
        />

        <Card className="p-0">
          <Tabs defaultValue="appearance" className="w-full">
            <TabsList className="border-b">
              <TabsTrigger value="appearance">Appearance</TabsTrigger>
              <TabsTrigger value="ai">AI</TabsTrigger>
              <TabsTrigger value="knowledge">Knowledge</TabsTrigger>
              <TabsTrigger value="limits">Limits</TabsTrigger>
            </TabsList>

            <TabsContent value="appearance" className="space-y-5 p-6">
              <div className="space-y-1.5">
                <Label htmlFor="name">Internal name</Label>
                <Input id="name" {...register("name")} />
                {errors.name ? (
                  <p className="text-destructive text-xs">
                    {errors.name.message}
                  </p>
                ) : null}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="botName">Bot name</Label>
                  <Input id="botName" {...register("botName")} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="botAvatarUrl">Bot avatar URL</Label>
                  <Input
                    id="botAvatarUrl"
                    type="url"
                    placeholder="https://…/avatar.png"
                    {...register("botAvatarUrl")}
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Brand color</Label>
                  <Controller
                    control={control}
                    name="brandColor"
                    render={({ field }) => (
                      <ColorPicker
                        value={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Position</Label>
                  <Controller
                    control={control}
                    name="position"
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="bottom-right">
                            Bottom right
                          </SelectItem>
                          <SelectItem value="bottom-left">
                            Bottom left
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="welcomeMessage">Welcome message</Label>
                <Textarea
                  id="welcomeMessage"
                  rows={3}
                  {...register("welcomeMessage")}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="placeholder">Input placeholder</Label>
                <Input id="placeholder" {...register("placeholder")} />
              </div>
            </TabsContent>

            <TabsContent value="ai" className="space-y-5 p-6">
              <div className="space-y-1.5">
                <Label>Model</Label>
                <Controller
                  control={control}
                  name="model"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gpt-4o-mini">
                          gpt-4o-mini (fast, cheap)
                        </SelectItem>
                        <SelectItem value="gpt-4o">
                          gpt-4o (smartest)
                        </SelectItem>
                        <SelectItem value="gpt-3.5-turbo">
                          gpt-3.5-turbo
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="systemPrompt">System prompt</Label>
                <Textarea
                  id="systemPrompt"
                  rows={8}
                  className="font-mono text-xs"
                  {...register("systemPrompt")}
                />
                <p className="text-muted-foreground text-xs">
                  ~{Math.ceil((watched.systemPrompt ?? "").length / 4)} tokens ·
                  Use{" "}
                  <code className="font-mono text-[10px]">
                    {"{{COMPANY_NAME}}"}
                  </code>{" "}
                  for substitution.
                </p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="businessContext">Business context</Label>
                <Textarea
                  id="businessContext"
                  rows={5}
                  placeholder="Shipping times, return window, support hours, brand tone…"
                  className="text-sm"
                  {...register("businessContext")}
                />
                <p className="text-muted-foreground text-xs">
                  Always included in the AI system message alongside retrieved
                  knowledge base excerpts.
                </p>
              </div>

              <div className="flex items-center justify-between rounded-md border p-4">
                <div>
                  <div className="text-foreground text-sm font-medium">
                    Knowledge base (RAG)
                  </div>
                  <p className="text-muted-foreground text-xs">
                    Retrieve relevant document chunks before each reply.
                  </p>
                </div>
                <Controller
                  control={control}
                  name="ragEnabled"
                  render={({ field }) => (
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Retrieval depth (top K)</Label>
                <Controller
                  control={control}
                  name="ragTopK"
                  render={({ field }) => (
                    <Select
                      value={String(field.value)}
                      onValueChange={(v) => field.onChange(Number(v))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="3">3 chunks</SelectItem>
                        <SelectItem value="5">5 chunks</SelectItem>
                        <SelectItem value="8">8 chunks</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>
                    Temperature ·{" "}
                    <span className="font-mono">
                      {watched.temperature?.toFixed(1) ?? "0.7"}
                    </span>
                  </Label>
                  <Controller
                    control={control}
                    name="temperature"
                    render={({ field }) => (
                      <Slider
                        min={0}
                        max={1}
                        step={0.1}
                        value={[field.value]}
                        onValueChange={(values) => {
                          const next = Array.isArray(values)
                            ? values[0]
                            : values;
                          if (typeof next === "number") field.onChange(next);
                        }}
                      />
                    )}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="maxTokens">Max tokens</Label>
                  <Input
                    id="maxTokens"
                    type="number"
                    min={256}
                    max={2048}
                    step={1}
                    {...register("maxTokens", { valueAsNumber: true })}
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={sendTestMessage}
                  disabled={testing}
                >
                  {testing ? (
                    <Loader2 className="mr-2 size-4 animate-spin" />
                  ) : (
                    <Sparkles className="mr-2 size-4" />
                  )}
                  Send test message
                </Button>
                {testReply ? (
                  <div className="bg-muted text-foreground max-w-md rounded-md p-3 text-sm">
                    {testReply}
                  </div>
                ) : null}
              </div>
            </TabsContent>

            <TabsContent value="knowledge" className="space-y-5 p-6">
              <KnowledgeManager widgetId={widget.id} />
            </TabsContent>

            <TabsContent value="limits" className="space-y-5 p-6">
              <div className="space-y-1.5">
                <Label>Allowed origins</Label>
                <Controller
                  control={control}
                  name="allowedOrigins"
                  render={({ field }) => (
                    <TagInput
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
                <p className="text-muted-foreground text-xs">
                  Empty list allows any origin (recommended only during testing).
                </p>
              </div>

              <div className="flex items-center justify-between rounded-md border p-4">
                <div>
                  <div className="text-foreground text-sm font-medium">
                    Widget status
                  </div>
                  <p className="text-muted-foreground text-xs">
                    Pause the widget to refuse new chats while keeping it live
                    on your site.
                  </p>
                </div>
                <Controller
                  control={control}
                  name="isActive"
                  render={({ field }) => (
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <WidgetPreview
          brandColor={watched.brandColor ?? widget.brandColor}
          position={watched.position ?? widget.position}
          welcomeMessage={watched.welcomeMessage ?? widget.welcomeMessage}
          placeholder={watched.placeholder ?? widget.placeholder}
          botName={watched.botName ?? widget.botName}
          botAvatarUrl={
            watched.botAvatarUrl && watched.botAvatarUrl !== ""
              ? watched.botAvatarUrl
              : null
          }
        />
      </div>
    </form>
  );
}
