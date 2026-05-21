"use client";

import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { ColorPicker } from "@/components/widgets/color-picker";
import { TagInput } from "@/components/widgets/tag-input";
import { KnowledgeManager } from "@/components/widgets/knowledge-manager";
import { LiveWidgetPreview } from "@/components/dashboard/widgets/live-widget-preview";
import { api } from "@/lib/api";
import { Eye, EyeOff, Loader2, Sparkles } from "@/lib/icons";
import {
  WIDGET_CSS_SELECTORS,
  WIDGET_FONT_OPTIONS,
  widgetUpdateSchema,
  type WidgetUpdateInput,
} from "@/lib/schemas/widget";
import type { Widget } from "@/types";

const TABS = [
  { id: "appearance", label: "Appearance" },
  { id: "ai", label: "AI & behavior" },
  { id: "knowledge", label: "Knowledge" },
  { id: "limits", label: "Security" },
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
      const { data: session } = await api.post<{
        visitorToken: string;
      }>("/v1/chat/visitor/session", {
        widgetPublicKey: widget.publicKey,
      });
      const visitorHeaders = {
        "X-Visitor-Token": session.visitorToken,
      };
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

  return (
    <form
      className="wks-customize"
      data-dirty={isDirty ? "true" : "false"}
      onSubmit={handleSubmit((values) => save.mutate(values))}
    >
      <div className="wks-customize-bar">
        <p className="wks-customize-status">
          <span className="wks-customize-status-dot" aria-hidden />
          {isDirty ? "Unsaved changes" : "All changes saved"}
        </p>
        <div className="wks-customize-actions">
          <button
            type="button"
            className="dash-outline-btn dash-btn-sm"
            data-active={previewOn ? "true" : "false"}
            aria-pressed={previewOn}
            onClick={() => setPreviewOn((on) => !on)}
          >
            {previewOn ? <EyeOff size={16} /> : <Eye size={16} />}
            {previewOn ? "Hide preview" : "Live preview"}
          </button>
          <button
            type="submit"
            className="dash-btn-primary dash-btn-sm"
            disabled={!isDirty || isSubmitting}
          >
            {isSubmitting ? <Loader2 size={16} className="dash-spin" /> : null}
            Save changes
          </button>
        </div>
      </div>

      {previewOn ? (
        <div className="wks-customize-preview">
          <LiveWidgetPreview
            config={{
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
              fontFamily: watched.fontFamily ?? widget.fontFamily ?? "inter",
              customCss: watched.customCss ?? widget.customCss ?? "",
            }}
          />
        </div>
      ) : null}

      <div className="wks-customize-layout">
        <nav className="wks-customize-nav" role="tablist" aria-label="Settings">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className="wks-customize-tab"
              data-active={tab === t.id ? "true" : "false"}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="wks-customize-panel dash-panel">
          <div className="wks-customize-panel-inner" role="tabpanel">
            {tab === "appearance" ? (
              <div className="dash-form-stack">
                <div className="dash-field">
                  <label htmlFor="w-name">Internal name</label>
                  <input id="w-name" {...register("name")} />
                  {errors.name ? (
                    <span className="dash-field-error">
                      {errors.name.message}
                    </span>
                  ) : null}
                </div>
                <div className="dash-form-row-2">
                  <div className="dash-field">
                    <label htmlFor="w-bot">Bot name</label>
                    <input id="w-bot" {...register("botName")} />
                  </div>
                  <div className="dash-field">
                    <label htmlFor="w-avatar">Bot avatar URL</label>
                    <input
                      id="w-avatar"
                      placeholder="https://…"
                      {...register("botAvatarUrl")}
                    />
                  </div>
                </div>
                <div className="dash-form-row-2">
                  <div className="dash-field">
                    <span className="dash-field-label-block">Brand color</span>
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
                  <div className="dash-field">
                    <label htmlFor="w-pos">Position</label>
                    <select id="w-pos" {...register("position")}>
                      <option value="bottom-right">Bottom right</option>
                      <option value="bottom-left">Bottom left</option>
                    </select>
                  </div>
                </div>
                <div className="dash-field">
                  <label htmlFor="w-welcome">Welcome message</label>
                  <textarea
                    id="w-welcome"
                    rows={3}
                    {...register("welcomeMessage")}
                  />
                </div>
                <div className="dash-field">
                  <label htmlFor="w-placeholder">Input placeholder</label>
                  <input id="w-placeholder" {...register("placeholder")} />
                </div>
                <div className="dash-field">
                  <label htmlFor="w-font">Font family</label>
                  <select id="w-font" {...register("fontFamily")}>
                    {WIDGET_FONT_OPTIONS.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                  <span className="dash-field-hint">
                    Applies to all widget text. Google Fonts load automatically.
                  </span>
                </div>
                <div className="dash-field">
                  <label htmlFor="w-custom-css">Custom CSS</label>
                  <textarea
                    id="w-custom-css"
                    rows={8}
                    className="dash-textarea-mono"
                    placeholder={`#sai-widget-launcher {\n  box-shadow: 0 8px 32px rgba(0,0,0,0.2);\n}`}
                    {...register("customCss")}
                  />
                  {errors.customCss ? (
                    <span className="dash-field-error">
                      {errors.customCss.message}
                    </span>
                  ) : null}
                  <span className="dash-field-hint">
                    Injected into the widget. Use the selectors below — no{" "}
                    <code>@import</code> or scripts.
                  </span>
                  <details className="dash-css-reference">
                    <summary>CSS selectors reference</summary>
                    <ul className="dash-css-reference-list">
                      {WIDGET_CSS_SELECTORS.map((row) => (
                        <li key={"id" in row ? row.id : row.class}>
                          <code>{"id" in row ? row.id : row.class}</code>
                          <span>{row.desc}</span>
                        </li>
                      ))}
                    </ul>
                  </details>
                </div>
              </div>
            ) : null}

            {tab === "ai" ? (
              <div className="dash-form-stack">
                <div className="dash-field">
                  <label htmlFor="w-model">Model</label>
                  <select id="w-model" {...register("model")}>
                    <option value="gpt-4o-mini">gpt-4o-mini</option>
                    <option value="gpt-4o">gpt-4o</option>
                    <option value="gpt-3.5-turbo">gpt-3.5-turbo</option>
                  </select>
                </div>
                <div className="dash-field">
                  <label htmlFor="w-prompt">System prompt</label>
                  <textarea
                    id="w-prompt"
                    rows={8}
                    className="dash-textarea-mono"
                    {...register("systemPrompt")}
                  />
                  <span className="dash-field-hint">
                    ~{Math.ceil((watched.systemPrompt ?? "").length / 4)} tokens
                    · <code>{"{{COMPANY_NAME}}"}</code>
                  </span>
                </div>
                <div className="dash-field">
                  <label htmlFor="w-context">Business context</label>
                  <textarea
                    id="w-context"
                    rows={5}
                    placeholder="Shipping, returns, support hours…"
                    {...register("businessContext")}
                  />
                </div>
                <div className="wks-toggle-row">
                  <div>
                    <p className="wks-toggle-title">Knowledge base (RAG)</p>
                    <p className="wks-toggle-sub">
                      Retrieve relevant docs before each reply.
                    </p>
                  </div>
                  <Controller
                    control={control}
                    name="ragEnabled"
                    render={({ field }) => (
                      <button
                        type="button"
                        role="switch"
                        aria-checked={field.value}
                        className="dash-switch"
                        data-on={field.value ? "true" : "false"}
                        onClick={() => field.onChange(!field.value)}
                      />
                    )}
                  />
                </div>
                <div className="dash-field">
                  <label htmlFor="w-ragk">Retrieval depth</label>
                  <select
                    id="w-ragk"
                    value={String(watched.ragTopK ?? 5)}
                    onChange={(e) =>
                      form.setValue("ragTopK", Number(e.target.value), {
                        shouldDirty: true,
                      })
                    }
                  >
                    <option value="3">3 chunks</option>
                    <option value="5">5 chunks</option>
                    <option value="8">8 chunks</option>
                  </select>
                </div>
                <div className="dash-form-row-2">
                  <div className="dash-field">
                    <label htmlFor="w-temp">
                      Temperature ·{" "}
                      <code>{watched.temperature?.toFixed(1) ?? "0.7"}</code>
                    </label>
                    <input
                      id="w-temp"
                      type="range"
                      min={0}
                      max={1}
                      step={0.1}
                      {...register("temperature", { valueAsNumber: true })}
                    />
                  </div>
                  <div className="dash-field">
                    <label htmlFor="w-tokens">Max tokens</label>
                    <input
                      id="w-tokens"
                      type="number"
                      min={256}
                      max={2048}
                      {...register("maxTokens", { valueAsNumber: true })}
                    />
                  </div>
                </div>
                <div className="dash-test-row">
                  <button
                    type="button"
                    className="dash-outline-btn"
                    disabled={testing}
                    onClick={() => void sendTestMessage()}
                  >
                    {testing ? (
                      <Loader2 size={16} className="dash-spin" />
                    ) : (
                      <Sparkles size={16} />
                    )}
                    Send test message
                  </button>
                  {testReply ? (
                    <div className="wks-test-reply">{testReply}</div>
                  ) : null}
                </div>
              </div>
            ) : null}

            {tab === "knowledge" ? (
              <KnowledgeManager widgetId={widget.id} />
            ) : null}

            {tab === "limits" ? (
              <div className="dash-form-stack">
                <div className="dash-field">
                  <span className="dash-field-label-block">
                    Allowed origins
                  </span>
                  <Controller
                    control={control}
                    name="allowedOrigins"
                    render={({ field }) => (
                      <TagInput value={field.value} onChange={field.onChange} />
                    )}
                  />
                  <span className="dash-field-hint">
                    Leave empty to allow any origin (testing only).
                  </span>
                </div>
                <div className="wks-toggle-row">
                  <div>
                    <p className="wks-toggle-title">Widget live</p>
                    <p className="wks-toggle-sub">
                      Pause to block new chats while the script stays installed.
                    </p>
                  </div>
                  <Controller
                    control={control}
                    name="isActive"
                    render={({ field }) => (
                      <button
                        type="button"
                        role="switch"
                        aria-checked={field.value}
                        className="dash-switch"
                        data-on={field.value ? "true" : "false"}
                        onClick={() => field.onChange(!field.value)}
                      />
                    )}
                  />
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </form>
  );
}
