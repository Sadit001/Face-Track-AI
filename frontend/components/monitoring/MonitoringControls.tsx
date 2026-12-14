"use client";

import {
  AlertCircle,
  Camera,
  CameraOff,
  Cpu,
  Eye,
  Play,
  Square,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import type { AnalysisStatus, CameraStatus } from "@/types/monitoring";

interface MonitoringControlsProps {
  cameraStatus: CameraStatus;
  analysisStatus: AnalysisStatus;
  analysisNotice: string | null;
  isDemoOverlayEnabled: boolean;
  onStartCamera: () => void;
  onStopCamera: () => void;
  onStartAnalysis: () => void;
  onStopAnalysis: () => void;
  onCaptureSnapshot: () => void;
  onToggleDemoOverlay: (enabled: boolean) => void;
}

export function MonitoringControls({
  cameraStatus,
  analysisStatus,
  analysisNotice,
  isDemoOverlayEnabled,
  onStartCamera,
  onStopCamera,
  onStartAnalysis,
  onStopAnalysis,
  onCaptureSnapshot,
  onToggleDemoOverlay,
}: MonitoringControlsProps) {
  const isCameraActive = cameraStatus === "active";
  const isCameraLoading = cameraStatus === "requesting";
  const isAnalysisActive = analysisStatus === "streaming";

  return (
    <Card>
      <CardBody className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Camera Controls vs AI Analysis Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {!isCameraActive ? (
              <Button
                onClick={onStartCamera}
                disabled={isCameraLoading}
                size="md"
              >
                <Camera className="h-4 w-4" />
                {isCameraLoading ? "Starting Camera..." : "Start Camera"}
              </Button>
            ) : (
              <Button onClick={onStopCamera} variant="danger" size="md">
                <CameraOff className="h-4 w-4" />
                Stop Camera
              </Button>
            )}

            <Button
              variant="secondary"
              size="md"
              disabled={!isCameraActive}
              onClick={onCaptureSnapshot}
            >
              <Camera className="h-4 w-4 text-cyan-400" />
              Capture Snapshot
            </Button>

            <div className="hidden sm:block h-6 w-px bg-border-subtle mx-1" />

            {!isAnalysisActive ? (
              <Button
                variant="outline"
                size="md"
                onClick={onStartAnalysis}
              >
                <Play className="h-4 w-4 text-blue-400" />
                Start Analysis
              </Button>
            ) : (
              <Button
                variant="danger"
                size="md"
                onClick={onStopAnalysis}
              >
                <Square className="h-4 w-4" />
                Stop Analysis
              </Button>
            )}
          </div>

          {/* Explicit Demo Overlay Preview Toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              role="switch"
              aria-checked={isDemoOverlayEnabled}
              onClick={() => onToggleDemoOverlay(!isDemoOverlayEnabled)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                isDemoOverlayEnabled
                  ? "border-cyan-500/40 bg-cyan-500/12 text-cyan-300"
                  : "border-border-subtle bg-surface-elevated text-text-secondary hover:text-text-primary"
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Demo Overlay Preview</span>
              <Badge variant={isDemoOverlayEnabled ? "demo" : "neutral"}>
                {isDemoOverlayEnabled ? "ON" : "OFF"}
              </Badge>
            </button>
          </div>
        </div>

        {/* Honest separation notice between Camera Stream and Python AI Analysis */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface-elevated/70 px-3.5 py-2.5 text-xs">
          <div className="flex items-start gap-2.5">
            {analysisNotice ? (
              <AlertCircle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
            ) : (
              <Cpu className="h-4 w-4 text-text-muted shrink-0 mt-0.5" />
            )}
            <p className="text-text-secondary leading-relaxed">
              {analysisNotice ?? (
                <>
                  <span className="font-medium text-text-primary">
                    Camera vs. AI Pipeline:
                  </span>{" "}
                  Webcam streaming runs locally in your browser.{" "}
                  <span className="text-text-primary">Start Analysis</span>{" "}
                  requires the external Python FastAPI + WebSocket inference
                  server (YuNet, MediaPipe, SFace, MobileFaceNet).
                </>
              )}
            </p>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
