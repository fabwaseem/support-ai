"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { ColorPicker } from "@/components/widgets/color-picker";
import { Button } from "@/components/ui/button";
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
import { widgetCreateSchema, type WidgetCreateInput } from "@/lib/schemas/widget";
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
    },
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = form;

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <div className="space-y-2">
        <Label htmlFor="widget-name">Widget name</Label>
        <Input
          id="widget-name"
          placeholder="Main website chat"
          aria-invalid={!!errors.name}
          {...register("name")}
        />
        {errors.name ? (
          <p className="text-destructive text-xs">{errors.name.message}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="widget-welcome">Welcome message</Label>
        <Textarea
          id="widget-welcome"
          rows={3}
          aria-invalid={!!errors.welcomeMessage}
          {...register("welcomeMessage")}
        />
        {errors.welcomeMessage ? (
          <p className="text-destructive text-xs">
            {errors.welcomeMessage.message}
          </p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Brand color</Label>
          <Controller
            control={control}
            name="brandColor"
            render={({ field }) => (
              <ColorPicker value={field.value} onChange={field.onChange} />
            )}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="widget-position">Position</Label>
          <Controller
            control={control}
            name="position"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="widget-position" className="w-full">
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

      <div className="space-y-2">
        <Label htmlFor="widget-model">AI model</Label>
        <Controller
          control={control}
          name="model"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="widget-model" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MODELS.map((m) => (
                  <SelectItem key={m.value} value={m.value}>
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
        {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
        {submitLabel}
      </Button>
    </form>
  );
}
