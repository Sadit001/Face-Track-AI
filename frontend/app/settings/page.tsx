"use client";

import { useEffect, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Cpu,
  Monitor,
  RefreshCw,
  RotateCcw,
  Server,
  Shield,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { useAppRuntime } from "@/hooks/useAppSettings";
import { getApiBaseUrl } from "@/services/api";
import { getWsBaseUrl } from "@/services/websocket";
import type { VideoDeviceInfo } from "@/types/monitoring";
import {
  RESOLUTION_CONSTRAINTS,
  type ResolutionPreset,
} from "@/types/settings";

function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-border-subtle bg-surface-elevated/60 px-4 py-3">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-text-primary">{label}</p>
        <p className="mt-0.5 text-[11px] text-text-secondary leading-relaxed">
          {description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
          checked
            ? "bg-blue-600 border-blue-500"
            : "bg-surface-muted border-border-strong"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const {
    settings,
    updateSettings,
    resetSettings,
    connectionStatus,
    connectionDetail,
    checkBackendConnection,
  } = useAppRuntime();

  const [cameras, setCameras] = useState<VideoDeviceInfo[]>([]);
  const [cameraApiSupported, setCameraApiSupported] = useState<boolean>(true);
  const [refreshingDevices, setRefreshingDevices] = useState(false);

  const enumerateVideoDevices = async (): Promise<{
    supported: boolean;
    devices: VideoDeviceInfo[];
  }> => {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.enumerateDevices
    ) {
      return { supported: false, devices: [] };
    }

    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = devices
        .filter((d) => d.kind === "videoinput")
        .map((d, idx) => ({
          deviceId: d.deviceId,
          label:
            d.label ||
            `Camera Device ${idx + 1} (Label hidden until permission granted)`,
        }));
      return { supported: true, devices: videoInputs };
    } catch {
      return { supported: true, devices: [] };
    }
  };

  const loadCameraDevices = async () => {
    setRefreshingDevices(true);
    const result = await enumerateVideoDevices();
    setCameraApiSupported(result.supported);
    setCameras(result.devices);
    setRefreshingDevices(false);
  };

  useEffect(() => {
    let active = true;
    void enumerateVideoDevices().then((result) => {
      if (!active) return;
      setCameraApiSupported(result.supported);
      setCameras(result.devices);
    });
    return () => {
      active = false;
    };
  }, []);

  const apiUrl = getApiBaseUrl();
  const wsUrl = getWsBaseUrl();

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-text-secondary">
          Frontend preferences persist locally in your browser. Settings marked{" "}
          <span className="font-medium text-text-primary">
            Requires FastAPI Backend
          </span>{" "}
          will activate after backend integration.
        </p>
        <Button variant="secondary" size="sm" onClick={resetSettings}>
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Defaults
        </Button>
      </div>

      {/* General Settings */}
      <Card>
        <CardHeader
          title="General Settings"
          subtitle="Application theme, layout density, and default workspace behavior"
          action={<Monitor className="h-4 w-4 text-cyan-400" />}
        />
        <CardBody className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-border-subtle bg-surface-elevated/60 p-4 space-y-2.5">
              <p className="text-xs font-semibold text-text-primary">
                Application Theme
              </p>
              <p className="text-[11px] text-text-secondary">
                Dark Navy is recommended for video monitoring contrast.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                {(["dark", "light"] as const).map((themeOption) => (
                  <button
                    key={themeOption}
                    type="button"
                    onClick={() => updateSettings({ theme: themeOption })}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium capitalize transition-colors cursor-pointer ${
                      settings.theme === themeOption
                        ? "border-blue-500/50 bg-blue-500/15 text-blue-300"
                        : "border-border-subtle bg-surface text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    {themeOption === "dark" ? "Dark Navy" : "Light Slate"}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-border-subtle bg-surface-elevated/60 p-4 space-y-2.5">
              <p className="text-xs font-semibold text-text-primary">
                Workspace Density
              </p>
              <p className="text-[11px] text-text-secondary">
                Adjust outer container spacing for smaller laptop displays.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => updateSettings({ compactDensity: false })}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    !settings.compactDensity
                      ? "border-blue-500/50 bg-blue-500/15 text-blue-300"
                      : "border-border-subtle bg-surface text-text-secondary hover:text-text-primary"
                  }`}
                >
                  Comfortable
                </button>
                <button
                  type="button"
                  onClick={() => updateSettings({ compactDensity: true })}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    settings.compactDensity
                      ? "border-blue-500/50 bg-blue-500/15 text-blue-300"
                      : "border-border-subtle bg-surface text-text-secondary hover:text-text-primary"
                  }`}
                >
                  Compact
                </button>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Camera Settings */}
      <Card>
        <CardHeader
          title="Camera Settings"
          subtitle="Local browser MediaDevices selection and capture resolution preference"
          action={
            <Button
              size="sm"
              variant="secondary"
              onClick={() => void loadCameraDevices()}
              disabled={refreshingDevices}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshingDevices ? "animate-spin" : ""}`}
              />
              Refresh Devices
            </Button>
          }
        />
        <CardBody className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label
                htmlFor="camera-select"
                className="block text-xs font-semibold text-text-primary"
              >
                Preferred Camera Device
              </label>
              <select
                id="camera-select"
                value={settings.selectedCameraId}
                onChange={(e) =>
                  updateSettings({ selectedCameraId: e.target.value })
                }
                disabled={!cameraApiSupported}
                className="h-9 w-full rounded-lg border border-border-subtle bg-surface-elevated px-3 text-xs text-text-primary focus:border-blue-500/50 focus:outline-none disabled:opacity-50"
              >
                <option value="">System Default Camera</option>
                {cameras.map((cam) => (
                  <option key={cam.deviceId} value={cam.deviceId}>
                    {cam.label}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-text-muted">
                Browser privacy hides full device labels until webcam permission
                is granted on the Live Monitoring page.
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="resolution-select"
                className="block text-xs font-semibold text-text-primary"
              >
                Resolution Preference
              </label>
              <select
                id="resolution-select"
                value={settings.resolutionPreset}
                onChange={(e) =>
                  updateSettings({
                    resolutionPreset: e.target.value as ResolutionPreset,
                  })
                }
                className="h-9 w-full rounded-lg border border-border-subtle bg-surface-elevated px-3 text-xs text-text-primary focus:border-blue-500/50 focus:outline-none"
              >
                {(
                  Object.keys(RESOLUTION_CONSTRAINTS) as ResolutionPreset[]
                ).map((preset) => (
                  <option key={preset} value={preset}>
                    {RESOLUTION_CONSTRAINTS[preset].label}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-text-muted">
                1280×720 balances landmark clarity with low CPU/RAM usage.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface-elevated/60 px-4 py-3 text-xs">
            <div className="flex items-center gap-2.5">
              <Camera className="h-4 w-4 text-cyan-400 shrink-0" />
              <span className="text-text-secondary">
                Browser MediaDevices API Status:
              </span>
              <span className="font-medium text-text-primary">
                {cameraApiSupported
                  ? `Supported (${cameras.length} video input${cameras.length === 1 ? "" : "s"} detected)`
                  : "Not supported in this browser context"}
              </span>
            </div>
            <Badge variant={cameraApiSupported ? "success" : "danger"}>
              {cameraApiSupported ? "Ready" : "Unavailable"}
            </Badge>
          </div>
        </CardBody>
      </Card>

      {/* Analysis Overlay Settings */}
      <Card>
        <CardHeader
          title="Analysis & Overlay Settings"
          subtitle="Control which visual elements render on the Live Monitoring canvas overlay"
          action={<Cpu className="h-4 w-4 text-violet-400" />}
        />
        <CardBody className="space-y-3">
          <ToggleSwitch
            checked={settings.showBoundingBoxes}
            onChange={(next) => updateSettings({ showBoundingBoxes: next })}
            label="Show Face Bounding Boxes"
            description="Render YuNet face localization frames around detected faces."
          />
          <ToggleSwitch
            checked={settings.showLandmarks}
            onChange={(next) => updateSettings({ showLandmarks: next })}
            label="Show Facial Landmark Points"
            description="Display eye, brow, nose, and mouth keypoint markers on the overlay canvas."
          />
          <ToggleSwitch
            checked={settings.showExpressions}
            onChange={(next) => updateSettings({ showExpressions: next })}
            label="Show Expression Predictions"
            description="Render predicted facial appearance labels and confidence scores."
          />
          <ToggleSwitch
            checked={settings.showFaceIds}
            onChange={(next) => updateSettings({ showFaceIds: next })}
            label="Show Anonymous Face IDs"
            description="Display SFace session tracking identifiers (e.g. FT-1041) above each bounding box."
          />

          {/* Future Backend-Dependent Configuration Notice */}
          <div className="mt-2 rounded-xl border border-dashed border-border-strong bg-surface-elevated/40 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Server className="h-4 w-4 text-text-muted" />
                <span className="text-xs font-semibold text-text-primary">
                  Python FastAPI Inference Parameters
                </span>
              </div>
              <Badge variant="warning">Requires FastAPI Backend</Badge>
            </div>
            <p className="text-[11px] text-text-secondary leading-relaxed">
              Model inference thresholds (YuNet detection score, SFace cosine
              re-identification threshold, ONNX execution provider) are managed
              server-side once the FastAPI service is connected.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px] font-mono">
              <div className="rounded-lg border border-border-subtle bg-surface px-3 py-2">
                <span className="text-text-muted">NEXT_PUBLIC_API_URL: </span>
                <span className="text-text-primary">
                  {apiUrl || "Not configured"}
                </span>
              </div>
              <div className="rounded-lg border border-border-subtle bg-surface px-3 py-2">
                <span className="text-text-muted">NEXT_PUBLIC_WS_URL: </span>
                <span className="text-text-primary">
                  {wsUrl || "Not configured"}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-[11px] text-text-secondary">
                {connectionDetail}
              </span>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => void checkBackendConnection()}
                disabled={connectionStatus === "connecting"}
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${
                    connectionStatus === "connecting" ? "animate-spin" : ""
                  }`}
                />
                Test Backend Health
              </Button>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Privacy Settings */}
      <Card>
        <CardHeader
          title="Privacy & Biometric Data Handling"
          subtitle="Transparency and safeguards for camera permissions and facial data"
          action={<Shield className="h-4 w-4 text-emerald-400" />}
        />
        <CardBody className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="rounded-xl border border-border-subtle bg-surface-elevated/60 p-4 space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-text-primary">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              Explicit User-Initiated Camera Access
            </div>
            <p className="text-text-secondary leading-relaxed">
              FaceTrack AI never calls <span className="font-mono">getUserMedia</span>{" "}
              automatically on page load. Video capture only starts when you
              explicitly click <span className="font-medium text-text-primary">Start Camera</span>{" "}
              and stops immediately when you leave Live Monitoring or click Stop
              Camera.
            </p>
          </div>

          <div className="rounded-xl border border-border-subtle bg-surface-elevated/60 p-4 space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-text-primary">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              Ephemeral Anonymous Tracking IDs
            </div>
            <p className="text-text-secondary leading-relaxed">
              Face IDs generated by SFace embeddings are session-scoped tracking
              tokens, not personal identities. Avoid storing raw facial images
              or biometric vectors without explicit informed consent and
              encrypted transport (<span className="font-mono">https://</span> /{" "}
              <span className="font-mono">wss://</span>).
            </p>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
