import type { WidgetPosition } from "./index";

export type WidgetPreviewConfig = {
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
  companyName: string;
  fontFamily: string;
  customCss: string;
};

export type WidgetInstanceHandle = {
  updateConfig: (cfg: WidgetPreviewConfig) => void;
  destroy: () => void;
  setOpen: (open: boolean) => void;
};

declare global {
  interface Window {
    SupportAIWidget?: {
      mountPreview: (config: WidgetPreviewConfig) => WidgetInstanceHandle;
    };
  }
}
