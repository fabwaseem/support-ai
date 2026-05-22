"use client";

import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { ColorPicker } from "@/components/widgets/color-picker";
import { CssCodeEditor } from "@/components/widgets/css-code-editor";
import { WidgetIconUploader } from "@/components/widgets/widget-icon-uploader";
import { WidgetThemePicker } from "@/components/widgets/widget-theme-picker";
import { TagInput } from "@/components/widgets/tag-input";
import { KnowledgeManager } from "@/components/widgets/knowledge-manager";
import { LiveWidgetPreview } from "@/components/dashboard/widgets/live-widget-preview";
import { api } from "@/lib/api";
import {
  BookOpen,
  Eye,
  EyeOff,
  Loader2,
  Palette,
  Settings,
  Sparkles,
} from "@/lib/icons";
import {
  WIDGET_CSS_SELECTORS,
  WIDGET_FONT_OPTIONS,
  widgetUpdateSchema,
  type WidgetUpdateInput,
} from "@/lib/schemas/widget";
import type { Widget } from "@/types";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "ai", label: "AI & behavior", icon: Sparkles },
  { id: "knowledge", label: "Knowledge", icon: BookOpen },
  { id: "limits", label: "Security", icon: Settings },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function WidgetCustomizeEditor({
  widget,
  onSaved,
}: {
  widget: Widget;
  onSaved: (next: Widget) => void;
}) {
  const [tab, setTab] = useState<TabId>("appearance");
  const [previewOn, setPreviewOn] = useState(false);

  const form = useForm<WidgetUpdateInput>({
    resolver: zodResolver(widgetUpdateSchema),
    defaultValues: {
      name: widget.name,
      botName: widget.botName,
      botAvatarUrl: widget.botAvatarUrl ?? "",
      launcherIconUrl: widget.launcherIconUrl ?? "",
      botAvatarSize: widget.botAvatarSize ?? 42,
      launcherIconSize: widget.launcherIconSize ?? 28,
      brandColor: widget.brandColor,
      position: widget.position,
      welcomeMessage: widget.welcomeMessage,
      placeholder: widget.placeholder,
      systemPrompt: widget.systemPrompt ?? "",
      model: widget.model,
      temperature: widget.temperature,
      maxTokens: widget.maxTokens,
      businessContext: widget.businessContext ?? "",
      ragEnabled: widget.ragEnabled ?? true,
      ragTopK: widget.ragTopK ?? 5,
      allowedOrigins: widget.allowedOrigins,
      isActive: widget.isActive,
      fontFamily: widget.fontFamily ?? "inter",
      customCss: widget.customCss ?? "",
    },
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty, isSubmitting },
  } = form;

  const watched = useWatch({ control });
  const brandColor = watched.brandColor ?? widget.brandColor;

  const save = useMutation({
    mutationFn: async (values: WidgetUpdateInput) => {
      const payload = {
        ...values,
        botAvatarUrl:
          values.botAvatarUrl && values.botAvatarUrl !== ""
            ? values.botAvatarUrl
            : null,
        launcherIconUrl:
          values.launcherIconUrl && values.launcherIconUrl !== ""
            ? values.launcherIconUrl
            : null,
        systemPrompt: values.systemPrompt.trim()
          ? values.systemPrompt.trim()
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
      toast.error(
        error instanceof Error ? error.message : "Could not save changes",
      );
    },
  });

  const [testing, setTesting] = useState(false);
  const [testReply, setTestReply] = useState<string | null>(null);

  async function sendTestMessage() {
    setTesting(true);
    setTestReply(null);
    try {
      const { data: session } = await api.post<{ visitorToken: string }>(
        "/v1/chat/visitor/session",
        { widgetPublicKey: widget.publicKey },
      );
      const visitorHeaders = { "X-Visitor-Token": session.visitorToken };
      const { data: conv } = await api.post<{ conversationId: string }>(
        "/v1/chat/conversations",
        { widgetPublicKey: widget.publicKey },
        { headers: visitorHeaders },
      );
      const { data } = await api.post<{ content: string }>(
        "/v1/chat/message",
        {
          widgetPublicKey: widget.publicKey,
          conversationId: conv.conversationId,
          message: "Send me a one-sentence test reply confirming you work.",
        },
        { headers: visitorHeaders },
      );
      setTestReply(data.content);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Test failed");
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

  const previewConfig = {
    publicKey: widget.publicKey,
    brandColor: watched.brandColor ?? widget.brandColor,
    position: watched.position ?? widget.position,
    welcomeMessage: watched.welcomeMessage ?? widget.welcomeMessage,
    placeholder: watched.placeholder ?? widget.placeholder,
    botName: watched.botName ?? widget.botName,
    botAvatarUrl:
      watched.botAvatarUrl && watched.botAvatarUrl !== ""
        ? watched.botAvatarUrl
        : null,
    launcherIconUrl:
      watched.launcherIconUrl && watched.launcherIconUrl !== ""
        ? watched.launcherIconUrl
        : null,
    botAvatarSize: watched.botAvatarSize ?? widget.botAvatarSize ?? 42,
    launcherIconSize: watched.launcherIconSize ?? widget.launcherIconSize ?? 28,
    fontFamily: watched.fontFamily ?? widget.fontFamily ?? "inter",
    customCss: watched.customCss ?? widget.customCss ?? "",
  };

  return (
    <form
      className="w-full"
      onSubmit={handleSubmit((values) => save.mutate(values))}
    >
      {previewOn ? <LiveWidgetPreview config={previewConfig} /> : null}

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted-foreground flex items-center gap-2 text-sm">
          <span
            className={cn(
              "size-2 rounded-full",
              isDirty ? "bg-amber-500" : "bg-emerald-500",
            )}
            aria-hidden
          />
          {isDirty ? "Unsaved changes" : "All changes saved"}
        </p>
        <div className="flex gap-2">
          <Button
            type="button"
            variant={previewOn ? "secondary" : "outline"}
            size="sm"
            aria-pressed={previewOn}
            onClick={() => setPreviewOn((on) => !on)}
          >
            {previewOn ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
            {previewOn ? "Hide preview" : "Live preview"}
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={!isDirty || isSubmitting}
          >
            {isSubmitting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : null}
            Save changes
          </Button>
        </div>
      </div>

      <nav
        className="mb-6 flex w-full gap-1 rounded-lg border p-1"
        aria-label="Customize sections"
      >
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md px-1 py-2 text-xs font-medium transition-colors sm:text-sm",
                active
                  ? "text-white shadow-sm"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
              style={active ? { backgroundColor: brandColor } : undefined}
            >
              <Icon className="size-3.5 shrink-0 sm:size-4" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </nav>

      <Card className="w-full gap-0 py-0">
        <CardContent className="px-4 py-5 sm:px-6 sm:py-6">
          {tab === "appearance" ? (
            <div className="space-y-8">
              <FormBlock title="Identity">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <Field
                    label="Internal name"
                    htmlFor="w-name"
                    error={errors.name?.message}
                    className="sm:col-span-2 lg:col-span-3"
                  >
                    <Input id="w-name" {...register("name")} />
                  </Field>
                  <Field label="Bot name" htmlFor="w-bot">
                    <Input id="w-bot" {...register("botName")} />
                  </Field>
                  <Field label="Bot avatar">
                    <Controller
                      control={control}
                      name="botAvatarUrl"
                      render={({ field }) => (
                        <WidgetIconUploader
                          widgetId={widget.id}
                          asset="bot-avatar"
                          value={field.value ?? ""}
                          onChange={field.onChange}
                          label="Bot avatar"
                          disabled={isSubmitting}
                          previewVariant="avatar"
                        />
                      )}
                    />
                  </Field>
                  <Field
                    label={`Bot avatar size · ${watched.botAvatarSize ?? 42}px`}
                    className="sm:col-span-2 lg:col-span-3"
                  >
                    <Controller
                      control={control}
                      name="botAvatarSize"
                      render={({ field }) => (
                        <Slider
                          min={24}
                          max={72}
                          step={2}
                          value={[field.value ?? 42]}
                          onValueChange={(values) => {
                            const next = Array.isArray(values) ? values[0] : values;
                            field.onChange(next);
                          }}
                        />
                      )}
                    />
                  </Field>
                </div>
              </FormBlock>

              <FormBlock title="Look & feel">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <Field
                    label="Launcher icon"
                    className="sm:col-span-2 lg:col-span-3"
                  >
                    <Controller
                      control={control}
                      name="launcherIconUrl"
                      render={({ field }) => (
                        <WidgetIconUploader
                          widgetId={widget.id}
                          asset="launcher-icon"
                          value={field.value ?? ""}
                          onChange={field.onChange}
                          label="Launcher icon"
                          disabled={isSubmitting}
                          previewVariant="launcher"
                        />
                      )}
                    />
                  </Field>
                  <Field
                    label={`Launcher icon size · ${watched.launcherIconSize ?? 28}px`}
                    className="sm:col-span-2 lg:col-span-3"
                  >
                    <Controller
                      control={control}
                      name="launcherIconSize"
                      render={({ field }) => (
                        <Slider
                          min={16}
                          max={44}
                          step={2}
                          value={[field.value ?? 28]}
                          onValueChange={(values) => {
                            const next = Array.isArray(values) ? values[0] : values;
                            field.onChange(next);
                          }}
                        />
                      )}
                    />
                  </Field>
                  <Field label="Brand color">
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
                  </Field>
                  <Field label="Position" htmlFor="w-pos">
                    <Controller
                      control={control}
                      name="position"
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger id="w-pos" className="w-full">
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
                  </Field>
                  <Field label="Font family" htmlFor="w-font">
                    <Controller
                      control={control}
                      name="fontFamily"
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger id="w-font" className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {WIDGET_FONT_OPTIONS.map((f) => (
                              <SelectItem key={f.value} value={f.value}>
                                {f.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </Field>
                </div>
              </FormBlock>

              <FormBlock title="Messages">
                <div className="grid gap-4 lg:grid-cols-2">
                  <Field label="Welcome message" htmlFor="w-welcome">
                    <Textarea
                      id="w-welcome"
                      rows={3}
                      {...register("welcomeMessage")}
                    />
                  </Field>
                  <Field label="Input placeholder" htmlFor="w-placeholder">
                    <Input id="w-placeholder" {...register("placeholder")} />
                  </Field>
                </div>
              </FormBlock>

              <FormBlock title="Custom CSS">
                <Controller
                  control={control}
                  name="customCss"
                  render={({ field }) => (
                    <div className="space-y-4">
                      <Field label="Starter theme" htmlFor="w-theme">
                        <WidgetThemePicker
                          value={field.value ?? ""}
                          onChange={field.onChange}
                        />
                      </Field>
                      <Field
                        label="CSS overrides"
                        htmlFor="w-custom-css"
                        error={errors.customCss?.message}
                      >
                        <CssCodeEditor
                          id="w-custom-css"
                          value={field.value ?? ""}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          error={errors.customCss?.message}
                        />
                      </Field>
                    </div>
                  )}
                />
                <Accordion>
                  <AccordionItem value="selectors" className="border-none">
                    <AccordionTrigger className="text-muted-foreground py-2 text-sm hover:no-underline">
                      CSS selectors reference
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className="space-y-2 text-xs">
                        {WIDGET_CSS_SELECTORS.map((row) => (
                          <li
                            key={"id" in row ? row.id : row.class}
                            className="flex gap-2"
                          >
                            <code className="text-foreground shrink-0">
                              {"id" in row ? row.id : row.class}
                            </code>
                            <span className="text-muted-foreground">
                              {row.desc}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </FormBlock>
            </div>
          ) : null}

          {tab === "ai" ? (
            <div className="space-y-8">
              <FormBlock title="Model settings">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <Field label="Model" htmlFor="w-model">
                    <Controller
                      control={control}
                      name="model"
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger id="w-model" className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="gpt-4o-mini">
                              gpt-4o-mini
                            </SelectItem>
                            <SelectItem value="gpt-4o">gpt-4o</SelectItem>
                            <SelectItem value="gpt-3.5-turbo">
                              gpt-3.5-turbo
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </Field>
                  <Field label="Max tokens" htmlFor="w-tokens">
                    <Input
                      id="w-tokens"
                      type="number"
                      min={256}
                      max={2048}
                      {...register("maxTokens", { valueAsNumber: true })}
                    />
                  </Field>
                  <Field
                    label={`Temperature · ${watched.temperature?.toFixed(1) ?? "0.7"}`}
                    className="sm:col-span-2 lg:col-span-3"
                  >
                    <Controller
                      control={control}
                      name="temperature"
                      render={({ field }) => (
                        <Slider
                          min={0}
                          max={1}
                          step={0.1}
                          value={[field.value ?? 0.7]}
                          onValueChange={(values) => {
                            const next = Array.isArray(values)
                              ? values[0]
                              : values;
                            field.onChange(next);
                          }}
                        />
                      )}
                    />
                  </Field>
                </div>
              </FormBlock>

              <FormBlock title="Knowledge retrieval">
                <div className="space-y-4">
                  <ToggleRow
                    id="w-rag"
                    label="Knowledge base (RAG)"
                    description="Retrieve relevant docs before each reply."
                    control={control}
                    name="ragEnabled"
                  />
                  <Field label="Retrieval depth" htmlFor="w-ragk">
                    <Select
                      value={String(watched.ragTopK ?? 5)}
                      onValueChange={(value) =>
                        form.setValue("ragTopK", Number(value), {
                          shouldDirty: true,
                        })
                      }
                    >
                      <SelectTrigger id="w-ragk" className="w-full sm:max-w-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="3">3 chunks</SelectItem>
                        <SelectItem value="5">5 chunks</SelectItem>
                        <SelectItem value="8">8 chunks</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                </div>
              </FormBlock>

              <FormBlock title="Instructions">
                <div className="space-y-4">
                  <Field
                    label="Custom system prompt (optional)"
                    htmlFor="w-prompt"
                    error={errors.systemPrompt?.message}
                  >
                    <Textarea
                      id="w-prompt"
                      rows={8}
                      className="font-mono text-xs"
                      placeholder="Leave empty to use the built-in assistant instructions."
                      {...register("systemPrompt")}
                    />
                    {watched.systemPrompt?.trim() ? (
                      <p className="text-muted-foreground text-xs">
                        ~{Math.ceil(watched.systemPrompt.length / 4)} tokens ·{" "}
                        <code className="text-foreground">
                          {"{{COMPANY_NAME}}"}
                        </code>{" "}
                        is supported
                      </p>
                    ) : (
                      <p className="text-muted-foreground text-xs">
                        When empty, a secure default prompt handles support,
                        product help, and policy questions automatically.
                      </p>
                    )}
                  </Field>
                  <Field label="Business context" htmlFor="w-context">
                    <Textarea
                      id="w-context"
                      rows={4}
                      placeholder="Shipping, returns, support hours…"
                      {...register("businessContext")}
                    />
                  </Field>
                </div>
              </FormBlock>

              <FormBlock title="Test">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={testing}
                    onClick={() => void sendTestMessage()}
                  >
                    {testing ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Sparkles className="size-4" />
                    )}
                    Send test message
                  </Button>
                  {testReply ? (
                    <div className="bg-muted/50 flex-1 rounded-lg border p-3">
                      <p className="mb-1 text-xs font-medium">Test reply</p>
                      <p className="text-sm whitespace-pre-wrap">{testReply}</p>
                    </div>
                  ) : null}
                </div>
              </FormBlock>
            </div>
          ) : null}

          {tab === "knowledge" ? (
            <KnowledgeManager widgetId={widget.id} />
          ) : null}

          {tab === "limits" ? (
            <div className="space-y-8">
              <FormBlock title="Allowed origins">
                <Field label="Domains">
                  <Controller
                    control={control}
                    name="allowedOrigins"
                    render={({ field }) => (
                      <TagInput value={field.value} onChange={field.onChange} />
                    )}
                  />
                  <p className="text-muted-foreground text-xs">
                    Leave empty to allow any origin (testing only).
                  </p>
                </Field>
              </FormBlock>

              <FormBlock title="Availability">
                <ToggleRow
                  id="w-live"
                  label="Widget live"
                  description="Pause to block new chats while the script stays installed."
                  control={control}
                  name="isActive"
                />
              </FormBlock>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </form>
  );
}

function FormBlock({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-b pb-8 last:border-b-0 last:pb-0">
      <h3 className="mb-4 text-sm font-semibold">{title}</h3>
      {children}
    </section>
  );
}

function Field({
  label,
  htmlFor,
  error,
  className,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error ? <p className="text-destructive text-xs">{error}</p> : null}
    </div>
  );
}

function ToggleRow({
  id,
  label,
  description,
  control,
  name,
}: {
  id: string;
  label: string;
  description: string;
  control: ReturnType<typeof useForm<WidgetUpdateInput>>["control"];
  name: "ragEnabled" | "isActive";
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border px-4 py-3">
      <div className="space-y-0.5">
        <Label htmlFor={id}>{label}</Label>
        <p className="text-muted-foreground text-xs">{description}</p>
      </div>
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <Switch
            id={id}
            checked={field.value}
            onCheckedChange={field.onChange}
          />
        )}
      />
    </div>
  );
}
