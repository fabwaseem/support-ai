"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useCompany } from "@/lib/company-context";
import { X } from "@/lib/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { WidgetPosition } from "@/types";
import type {
  WidgetInstanceHandle,
  WidgetPreviewConfig,
} from "@/types/widget-global";

const SCRIPT_ID = "support-ai-widget-script";
const POINTER_DISMISS_KEY = "support-ai.widget-preview-hint.dismissed";

function isPointerDismissed(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return localStorage.getItem(POINTER_DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

export type LiveWidgetPreviewConfig = {
  publicKey: string;
  brandColor: string;
  position: WidgetPosition;
  welcomeMessage: string;
  placeholder: string;
  botName: string;
  botAvatarUrl: string | null;
  launcherIconUrl: string | null;
  botAvatarSize: number;
  launcherIconSize: number;
  fontFamily: string;
  customCss: string;
};

function hasWidgetApi(): boolean {
  return typeof window !== "undefined" && !!window.SupportAIWidget?.mountPreview;
}

function useWidgetScript(): boolean {
  const [ready, setReady] = useState(hasWidgetApi);

  useEffect(() => {
    if (hasWidgetApi()) {
      setReady(true);
      return;
    }

    let cancelled = false;
    const markReady = () => {
      if (!cancelled && hasWidgetApi()) setReady(true);
    };

    const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      if (hasWidgetApi()) {
        markReady();
        return;
      }
      existing.addEventListener("load", markReady);
      return () => {
        cancelled = true;
        existing.removeEventListener("load", markReady);
      };
    }

    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = "/widget.js";
    script.async = true;
    script.onload = markReady;
    document.body.appendChild(script);

    return () => {
      cancelled = true;
      script.onload = null;
    };
  }, []);

  return ready;
}

function buildConfig(
  config: LiveWidgetPreviewConfig,
  companyName: string,
): WidgetPreviewConfig {
  return {
    publicKey: config.publicKey,
    brandColor: config.brandColor,
    position: config.position,
    welcomeMessage: config.welcomeMessage,
    placeholder: config.placeholder,
    botName: config.botName,
    botAvatarUrl: config.botAvatarUrl,
    launcherIconUrl: config.launcherIconUrl,
    botAvatarSize: config.botAvatarSize,
    launcherIconSize: config.launcherIconSize,
    companyName,
    fontFamily: config.fontFamily,
    customCss: config.customCss,
  };
}

function PreviewArrow({ side }: { side: WidgetPosition }) {
  const markerId =
    side === "bottom-left" ? "preview-arrowhead-left" : "preview-arrowhead-right";

  return (
    <svg
      className={cn(
        "text-primary block shrink-0 drop-shadow-sm motion-safe:animate-[preview-nudge_2.4s_ease-in-out_infinite]",
        side === "bottom-left" && "ml-0.5 motion-safe:animate-[preview-nudge-left_2.4s_ease-in-out_infinite]",
        side === "bottom-right" && "mr-0.5",
      )}
      width="44"
      height="44"
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden
    >
      <defs>
        <marker
          id={markerId}
          markerWidth="8"
          markerHeight="8"
          refX="6"
          refY="4"
          orient="auto"
          markerUnits="strokeWidth"
        >
          <path d="M0 0.5 L7 4 L0 7.5 Z" fill="currentColor" stroke="none" />
        </marker>
      </defs>
      <path
        d="M6 8 C14 10 22 24 34 36"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        fill="none"
        markerEnd={`url(#${markerId})`}
        transform={side === "bottom-left" ? "scale(-1, 1) translate(-44, 0)" : undefined}
      />
    </svg>
  );
}

function PreviewPointer({
  position,
  onDismiss,
}: {
  position: WidgetPosition;
  onDismiss: () => void;
}) {
  if (typeof document === "undefined") return null;

  const isRight = position === "bottom-right";

  return createPortal(
    <>
      <style>{`
        @keyframes preview-nudge {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(3px, 3px); }
        }
        @keyframes preview-nudge-left {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(3px, 3px); }
        }
        @media (prefers-reduced-motion: reduce) {
          .preview-pointer-arrow { animation: none !important; }
        }
      `}</style>
      <div
        className={cn(
          "pointer-events-auto fixed z-[2147482990] flex max-w-[min(280px,calc(100vw-120px))] flex-col gap-1.5 sm:max-sm:max-w-[min(240px,calc(100vw-88px))]",
          isRight
            ? "right-[72px] bottom-[92px] items-end sm:right-[108px] sm:bottom-[108px]"
            : "left-[72px] bottom-[92px] items-start sm:left-[108px] sm:bottom-[108px]",
        )}
        role="status"
        aria-live="polite"
      >
        <Card
          className={cn(
            "relative w-full border-primary/30 py-0 shadow-xl",
            isRight
              ? "after:absolute after:right-7 after:-bottom-[7px] after:size-3 after:rotate-45 after:border-r after:border-b after:border-primary/30 after:bg-card"
              : "after:absolute after:left-7 after:-bottom-[7px] after:size-3 after:rotate-45 after:border-b after:border-l after:border-primary/30 after:bg-card",
          )}
        >
          <CardContent className="relative px-3.5 py-3.5 pr-9">
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              className="absolute top-1.5 right-1.5"
              aria-label="Dismiss live preview hint"
              onClick={onDismiss}
            >
              <X className="size-3.5" />
            </Button>
            <Badge variant="secondary" className="text-[10px] tracking-wider uppercase">
              Live preview
            </Badge>
            <p className="mt-2 text-[13px] leading-snug">
              Your widget is pinned to the corner — same as on your site. Edit
              settings to see changes instantly.
            </p>
            <Button type="button" size="sm" className="mt-3 h-7 text-xs" onClick={onDismiss}>
              Got it
            </Button>
          </CardContent>
        </Card>
        <PreviewArrow side={position} />
      </div>
    </>,
    document.body,
  );
}

export function LiveWidgetPreview({
  config,
  showInlineHint = false,
}: {
  config: LiveWidgetPreviewConfig;
  showInlineHint?: boolean;
}) {
  const handleRef = useRef<WidgetInstanceHandle | null>(null);
  const scriptReady = useWidgetScript();
  const { selectedCompany } = useCompany();
  const companyName = selectedCompany?.name ?? "Your company";
  const [pointerDismissed, setPointerDismissed] = useState(isPointerDismissed);

  function dismissPointer() {
    setPointerDismissed(true);
    try {
      localStorage.setItem(POINTER_DISMISS_KEY, "1");
    } catch {
      /* ignore */
    }
  }

  useLayoutEffect(() => {
    const api = window.SupportAIWidget;
    if (!scriptReady || !api?.mountPreview) return;

    handleRef.current?.destroy();
    handleRef.current = api.mountPreview(buildConfig(config, companyName));

    return () => {
      handleRef.current?.destroy();
      handleRef.current = null;
    };
  }, [scriptReady, config.publicKey, companyName]);

  useEffect(() => {
    handleRef.current?.updateConfig(buildConfig(config, companyName));
  }, [
    config.brandColor,
    config.position,
    config.welcomeMessage,
    config.placeholder,
    config.botName,
    config.botAvatarUrl,
    config.launcherIconUrl,
    config.botAvatarSize,
    config.launcherIconSize,
    config.fontFamily,
    config.customCss,
    companyName,
  ]);

  const showPointer = scriptReady && !pointerDismissed;

  return (
    <>
      {showInlineHint ? (
        <p
          className="border-primary/20 bg-primary/5 m-0 rounded-lg border px-3.5 py-3 text-[13px] leading-snug"
          role="status"
        >
          Live preview is active in the corner of your screen.
        </p>
      ) : null}
      {showPointer ? (
        <PreviewPointer position={config.position} onDismiss={dismissPointer} />
      ) : null}
    </>
  );
}
