"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { ColorPicker } from "@/components/widgets/color-picker";
import {
  DEFAULT_SYSTEM_PROMPT,
  widgetCreateSchema,
  type WidgetCreateInput,
} from "@/lib/schemas/widget";
import { Loader2 } from "@/lib/icons";

const MODELS = [
  { value: "gpt-4o-mini", label: "gpt-4o-mini — fast & affordable" },
  { value: "gpt-4o", label: "gpt-4o — smartest" },
  { value: "gpt-3.5-turbo", label: "gpt-3.5-turbo" },
] as const;

export function WidgetCreateForm({
  onSubmit,
  submitLabel,
}: {
  onSubmit: (values: WidgetCreateInput) => Promise<void>;
  submitLabel: string;
}) {
  const form = useForm<WidgetCreateInput>({
    resolver: zodResolver(widgetCreateSchema),
    defaultValues: {
      name: "",
      welcomeMessage: "Hi 👋 How can I help you today?",
      brandColor: "#6d5efc",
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

  return (
    <form className="dash-widget-create-form" onSubmit={handleSubmit(onSubmit)}>
      <div className="dash-field">
        <label htmlFor="widget-name">Widget name</label>
        <input
          id="widget-name"
          placeholder="Main website chat"
          {...register("name")}
        />
        {errors.name ? (
          <span className="dash-field-error">{errors.name.message}</span>
        ) : null}
      </div>

      <div className="dash-field">
        <label htmlFor="widget-welcome">Welcome message</label>
        <textarea
          id="widget-welcome"
          rows={3}
          {...register("welcomeMessage")}
        />
        {errors.welcomeMessage ? (
          <span className="dash-field-error">
            {errors.welcomeMessage.message}
          </span>
        ) : null}
      </div>

      <div className="dash-form-row-2">
        <div className="dash-field">
          <span className="dash-field-label-block">Brand color</span>
          <Controller
            control={control}
            name="brandColor"
            render={({ field }) => (
              <ColorPicker value={field.value} onChange={field.onChange} />
            )}
          />
        </div>
        <div className="dash-field">
          <label htmlFor="widget-position">Position</label>
          <select id="widget-position" {...register("position")}>
            <option value="bottom-right">Bottom right</option>
            <option value="bottom-left">Bottom left</option>
          </select>
        </div>
      </div>

      <div className="dash-field">
        <label htmlFor="widget-model">AI model</label>
        <select id="widget-model" {...register("model")}>
          {MODELS.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      <div className="dash-field">
        <label htmlFor="widget-prompt">System prompt</label>
        <textarea
          id="widget-prompt"
          rows={5}
          className="dash-textarea-mono"
          {...register("systemPrompt")}
        />
        <span className="dash-field-hint">
          Use <code>{"{{COMPANY_NAME}}"}</code> to inject your company name.
        </span>
        {errors.systemPrompt ? (
          <span className="dash-field-error">
            {errors.systemPrompt.message}
          </span>
        ) : null}
      </div>

      <button
        type="submit"
        className="dash-btn-primary"
        disabled={isSubmitting}
      >
        {isSubmitting ? <Loader2 size={16} className="dash-spin" /> : null}
        {submitLabel}
      </button>
    </form>
  );
}
