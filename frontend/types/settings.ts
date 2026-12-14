export type AppTheme = "dark" | "light";

export type ResolutionPreset = "640x480" | "1280x720" | "1920x1080";

export interface AppSettings {
  theme: AppTheme;
  compactDensity: boolean;
  defaultShowSidebarLabels: boolean;
  selectedCameraId: string;
  resolutionPreset: ResolutionPreset;
  showBoundingBoxes: boolean;
  showLandmarks: boolean;
  showExpressions: boolean;
  showFaceIds: boolean;
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  theme: "dark",
  compactDensity: false,
  defaultShowSidebarLabels: true,
  selectedCameraId: "",
  resolutionPreset: "1280x720",
  showBoundingBoxes: true,
  showLandmarks: true,
  showExpressions: true,
  showFaceIds: true,
};

export const RESOLUTION_CONSTRAINTS: Record<
  ResolutionPreset,
  { width: number; height: number; label: string }
> = {
  "640x480": { width: 640, height: 480, label: "640 × 480 (SD — Low CPU)" },
  "1280x720": { width: 1280, height: 720, label: "1280 × 720 (HD — Recommended)" },
  "1920x1080": { width: 1920, height: 1080, label: "1920 × 1080 (Full HD)" },
};
