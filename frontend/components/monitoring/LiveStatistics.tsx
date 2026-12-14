import { Activity, Camera, Cpu, ScanFace, Users } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type {
  AnalysisStatus,
  CameraStatus,
  CameraStreamInfo,
} from "@/types/monitoring";

interface LiveStatisticsProps {
  facesDetected: number;
  activeFaceIds: number;
  processingFps: number | null;
  cameraStatus: CameraStatus;
  streamInfo: CameraStreamInfo | null;
  analysisStatus: AnalysisStatus;
  isDemoOverlay: boolean;
}

export function LiveStatistics({
  facesDetected,
  activeFaceIds,
  processingFps,
  cameraStatus,
  streamInfo,
  analysisStatus,
  isDemoOverlay,
}: LiveStatisticsProps) {
  const cameraLabel =
    cameraStatus === "active"
      ? `Active${streamInfo ? ` (${streamInfo.width}×${streamInfo.height})` : ""}`
      : cameraStatus === "requesting"
        ? "Requesting permission..."
        : cameraStatus === "permission-denied"
          ? "Permission Denied"
          : cameraStatus === "unavailable"
            ? "Unavailable"
            : cameraStatus === "error"
              ? "Device Error"
              : "Inactive";

  const processingLabel =
    analysisStatus === "streaming"
      ? "Streaming (FastAPI)"
      : isDemoOverlay
        ? "Demo Overlay Preview"
        : "Backend Disconnected";

  const fpsDisplay =
    processingFps !== null
      ? `${processingFps.toFixed(1)} FPS`
      : streamInfo?.frameRate
        ? `${streamInfo.frameRate} FPS (Cam)`
        : "--";

  const rows = [
    {
      label: "Faces Detected",
      value: isDemoOverlay ? `${facesDetected} (Demo)` : `${facesDetected}`,
      icon: ScanFace,
      accent: "text-blue-400",
    },
    {
      label: "Active Face IDs",
      value: isDemoOverlay ? `${activeFaceIds} (Demo)` : `${activeFaceIds}`,
      icon: Users,
      accent: "text-cyan-400",
    },
    {
      label: "Current FPS",
      value: fpsDisplay,
      icon: Cpu,
      accent: "text-violet-400",
    },
    {
      label: "Processing Status",
      value: processingLabel,
      icon: Activity,
      accent:
        analysisStatus === "streaming"
          ? "text-emerald-400"
          : isDemoOverlay
            ? "text-cyan-400"
            : "text-amber-400",
    },
    {
      label: "Camera Status",
      value: cameraLabel,
      icon: Camera,
      accent: cameraStatus === "active" ? "text-emerald-400" : "text-text-muted",
    },
  ];

  return (
    <Card>
      <CardHeader
        title="Live Telemetry"
        subtitle="Real-time hardware & inference state"
        action={
          isDemoOverlay ? (
            <Badge variant="demo">Demo Preview</Badge>
          ) : analysisStatus === "streaming" ? (
            <Badge variant="success">Live</Badge>
          ) : (
            <Badge variant="neutral">Awaiting Backend</Badge>
          )
        }
      />
      <CardBody className="space-y-2.5">
        {rows.map((row) => {
          const Icon = row.icon;
          return (
            <div
              key={row.label}
              className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface-elevated/60 px-3.5 py-2.5"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon className={`h-4 w-4 shrink-0 ${row.accent}`} />
                <span className="text-xs text-text-secondary truncate">
                  {row.label}
                </span>
              </div>
              <span className="text-xs font-semibold font-mono text-text-primary text-right">
                {row.value}
              </span>
            </div>
          );
        })}
      </CardBody>
    </Card>
  );
}
