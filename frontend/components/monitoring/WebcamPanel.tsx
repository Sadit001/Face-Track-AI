"use client";

import { AlertTriangle, Camera, CameraOff, ShieldCheck, Video } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { LoadingState } from "@/components/ui/LoadingState";
import type { DetectedFace } from "@/types/face";
import type { CameraStatus, CameraStreamInfo } from "@/types/monitoring";
import { FaceOverlay } from "./FaceOverlay";

interface WebcamPanelProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  overlayCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  cameraStatus: CameraStatus;
  errorMessage: string | null;
  streamInfo: CameraStreamInfo | null;
  faces: DetectedFace[];
  showBoundingBoxes: boolean;
  showFaceIds: boolean;
  showLandmarks: boolean;
  showExpressions: boolean;
  onStartCamera: () => void;
  onStopCamera: () => void;
}

export function WebcamPanel({
  videoRef,
  overlayCanvasRef,
  cameraStatus,
  errorMessage,
  streamInfo,
  faces,
  showBoundingBoxes,
  showFaceIds,
  showLandmarks,
  showExpressions,
  onStartCamera,
  onStopCamera,
}: WebcamPanelProps) {
  const isActive = cameraStatus === "active";
  const isLoading = cameraStatus === "requesting";
  const isError =
    cameraStatus === "permission-denied" ||
    cameraStatus === "unavailable" ||
    cameraStatus === "error";

  return (
    <Card className="overflow-hidden">
      {/* Monitor Top Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle bg-surface px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`h-2.5 w-2.5 rounded-full shrink-0 ${
              isActive
                ? "bg-emerald-400"
                : isLoading
                  ? "bg-amber-400 animate-pulse"
                  : isError
                    ? "bg-rose-400"
                    : "bg-slate-500"
            }`}
          />
          <span className="text-xs font-semibold text-text-primary truncate">
            Primary Optical Feed
          </span>
          {streamInfo && (
            <span className="hidden sm:inline text-[11px] font-mono text-text-muted truncate">
              {streamInfo.width}×{streamInfo.height}
              {streamInfo.frameRate ? ` @ ${streamInfo.frameRate}fps` : ""}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isActive ? (
            <Badge variant="success">Live Webcam Active</Badge>
          ) : isLoading ? (
            <Badge variant="warning">Requesting Access</Badge>
          ) : isError ? (
            <Badge variant="danger">Camera Error</Badge>
          ) : (
            <Badge variant="neutral">Standby</Badge>
          )}
        </div>
      </div>

      {/* Video & Overlay Stage */}
      <div className="relative aspect-video w-full bg-[#04070e] overflow-hidden">
        {/* Video Element kept mounted when active or requesting so srcObject attaches cleanly */}
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className={`h-full w-full object-contain ${
            isActive ? "block" : "hidden"
          }`}
        />

        {/* Synchronized Overlay Canvas */}
        <FaceOverlay
          canvasRef={overlayCanvasRef}
          faces={faces}
          videoWidth={streamInfo?.width ?? 1280}
          videoHeight={streamInfo?.height ?? 720}
          showBoundingBoxes={showBoundingBoxes}
          showFaceIds={showFaceIds}
          showLandmarks={showLandmarks}
          showExpressions={showExpressions}
        />

        {/* Idle State */}
        {cameraStatus === "idle" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-500/25 bg-blue-500/10 text-cyan-400">
              <Video className="h-6 w-6" />
            </div>
            <h3 className="text-base font-semibold text-slate-100">
              Webcam Feed Inactive
            </h3>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
              Click <span className="text-slate-200 font-medium">Start Camera</span>{" "}
              below to grant browser webcam permission and begin local video
              capture. No video frames are transmitted unless the FastAPI
              backend is connected.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <Button onClick={onStartCamera}>
                <Camera className="h-4 w-4" />
                Start Camera
              </Button>
            </div>
            <div className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              User-initiated permission • Tracks stop automatically when leaving
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#04070e]/90">
            <LoadingState
              label="Initializing Webcam Stream..."
              detail="Waiting for browser camera permission and media device lock."
            />
          </div>
        )}

        {/* Error / Permission Denied / Unavailable State */}
        {isError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center bg-[#04070e]/95">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/10 text-rose-400">
              {cameraStatus === "permission-denied" ? (
                <AlertTriangle className="h-5 w-5" />
              ) : (
                <CameraOff className="h-5 w-5" />
              )}
            </div>
            <h3 className="text-sm font-semibold text-slate-100">
              {cameraStatus === "permission-denied"
                ? "Camera Permission Denied"
                : cameraStatus === "unavailable"
                  ? "No Camera Device Available"
                  : "Unable to Start Camera"}
            </h3>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
              {errorMessage ??
                "Verify camera availability and browser site permissions."}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={onStartCamera}>
                Retry Camera Access
              </Button>
              <Button size="sm" variant="secondary" onClick={onStopCamera}>
                Reset State
              </Button>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
