"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useCompany } from "@/lib/company-context";
import { X } from "@/lib/icons";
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
      className="dash-widget-preview-pointer-arrow"
      width="44"
      height="44"
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden
      data-side={side}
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
          <path
            d="M0 0.5 L7 4 L0 7.5 Z"
            fill="currentColor"
            stroke="none"
          />
        </marker>
      </defs>
      <path
        d="M6 8 C14 10 22 24 34 36"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        fill="none"
        markerEnd={`url(#${markerId})`}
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

  return createPortal(
    <div
      className="dash-widget-preview-pointer"
      data-side={position}
      role="status"
      aria-live="polite"
    >
      <div className="dash-widget-preview-pointer-card">
        <button
          type="button"
          className="dash-widget-preview-pointer-close"
          aria-label="Dismiss live preview hint"
          onClick={onDismiss}
        >
          <X size={14} />
        </button>
        <span className="dash-widget-preview-pointer-badge">Live preview</span>
        <p className="dash-widget-preview-pointer-text">
          Your widget is pinned to the corner — same as on your site. Edit
          settings to see changes instantly.
        </p>
        <button
          type="button"
          className="dash-widget-preview-pointer-dismiss"
          onClick={onDismiss}
        >
          Got it
        </button>
      </div>
      <PreviewArrow side={position} />
    </div>,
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
    config.fontFamily,
    config.customCss,
    companyName,
  ]);

  const showPointer = scriptReady && !pointerDismissed;

  return (
    <>
      {showInlineHint ? (
        <p className="dash-widget-preview-callout" role="status">
          Live preview is active in the corner of your screen.
        </p>
      ) : null}
      {showPointer ? (
        <PreviewPointer
          position={config.position}
          onDismiss={dismissPointer}
        />
      ) : null}
    </>
  );
}
