
"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Image as ImageIcon, Trash2 } from "lucide-react";
import { DetectedFaces } from "@/components/monitoring/DetectedFaces";
import { LiveStatistics } from "@/components/monitoring/LiveStatistics";
import { MonitoringControls } from "@/components/monitoring/MonitoringControls";
import { WebcamPanel } from "@/components/monitoring/WebcamPanel";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { useAppRuntime } from "@/hooks/useAppSettings";
import { useMonitoring } from "@/hooks/useMonitoring";
import { useWebcam } from "@/hooks/useWebcam";
import type { CapturedSnapshot } from "@/types/monitoring";

export default function LiveMonitoringPage() {
  const { settings } = useAppRuntime();

  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [snapshots, setSnapshots] = useState<CapturedSnapshot[]>([]);

  const {
    videoRef,
    status: cameraStatus,
    errorMessage,
    streamInfo,
    startCamera,
    stopCamera,
    captureSnapshot,
  } = useWebcam({
    selectedDeviceId: settings.selectedCameraId,
    resolutionPreset: settings.resolutionPreset,
  });

  const {
    analysisStatus,
    analysisNotice,
    isDemoOverlayEnabled,
    displayedFaces,
    processingFps,
    startAnalysis,
    stopAnalysis,
    sendFrame,
    toggleDemoOverlay,
  } = useMonitoring();

  // Capture webcam frames and transmit them to FastAPI at approximately 5 FPS.
  useEffect(() => {
    if (cameraStatus !== "active" || analysisStatus !== "streaming") {
      return;
    }

    const intervalId = window.setInterval(() => {
      const video = videoRef.current;

      if (
        !video ||
        video.readyState < 2 ||
        video.videoWidth === 0 ||
        video.videoHeight === 0
      ) {
        return;
      }

      let canvas = frameCanvasRef.current;

      if (!canvas) {
        canvas = document.createElement("canvas");
        frameCanvasRef.current = canvas;
      }

      const scale = Math.min(1, 640 / video.videoWidth);

      const width = Math.round(video.videoWidth * scale);
      const height = Math.round(video.videoHeight * scale);

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      const context = canvas.getContext("2d");

      if (!context) {
        return;
      }

      context.drawImage(video, 0, 0, width, height);

      const jpegFrame = canvas.toDataURL("image/jpeg", 0.65);

      sendFrame(jpegFrame);
    }, 200);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [cameraStatus, analysisStatus, videoRef, sendFrame]);

  const handleCaptureSnapshot = () => {
    const snap = captureSnapshot(
      displayedFaces.length > 0 ? overlayCanvasRef.current : null
    );

    if (snap) {
      setSnapshots((prev) => [snap, ...prev].slice(0, 6));
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-4">
          <WebcamPanel
            videoRef={videoRef}
            overlayCanvasRef={overlayCanvasRef}
            cameraStatus={cameraStatus}
            errorMessage={errorMessage}
            streamInfo={streamInfo}
            faces={displayedFaces}
            showBoundingBoxes={settings.showBoundingBoxes}
            showFaceIds={settings.showFaceIds}
            showLandmarks={settings.showLandmarks}
            showExpressions={settings.showExpressions}
            onStartCamera={() => void startCamera()}
            onStopCamera={stopCamera}
          />

          <MonitoringControls
            cameraStatus={cameraStatus}
            analysisStatus={analysisStatus}
            analysisNotice={analysisNotice}
            isDemoOverlayEnabled={isDemoOverlayEnabled}
            onStartCamera={() => void startCamera()}
            onStopCamera={stopCamera}
            onStartAnalysis={startAnalysis}
            onStopAnalysis={stopAnalysis}
            onCaptureSnapshot={handleCaptureSnapshot}
            onToggleDemoOverlay={toggleDemoOverlay}
          />
        </div>

        <div className="xl:col-span-4 space-y-4">
          <LiveStatistics
            facesDetected={displayedFaces.length}
            activeFaceIds={displayedFaces.length}
            processingFps={processingFps}
            cameraStatus={cameraStatus}
            streamInfo={streamInfo}
            analysisStatus={analysisStatus}
            isDemoOverlay={isDemoOverlayEnabled && analysisStatus !== "streaming"}
          />

          <DetectedFaces faces={displayedFaces} />
        </div>
      </div>

      {snapshots.length > 0 && (
        <Card>
          <CardHeader
            title="Captured Snapshots"
            subtitle="Local PNG frames captured from your webcam stream (stored in browser memory only)"
            action={
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setSnapshots([])}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear All
              </Button>
            }
          />

          <CardBody>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {snapshots.map((snap) => (
                <div
                  key={snap.id}
                  className="overflow-hidden rounded-xl border border-border-subtle bg-surface-elevated"
                >
                  <div className="relative aspect-video bg-[#04070e]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={snap.dataUrl}
                      alt={`Webcam snapshot captured at ${snap.capturedAt}`}
                      className="h-full w-full object-contain"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 px-3 py-2.5 text-xs">
                    <div className="min-w-0">
                      <p className="font-mono text-text-primary flex items-center gap-1.5">
                        <ImageIcon className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                        {snap.capturedAt}
                      </p>

                      <div className="mt-1 flex items-center gap-1.5">
                        <span className="text-[11px] text-text-muted">
                          {snap.width}×{snap.height}
                        </span>

                        {snap.includedDemoOverlay && (
                          <Badge variant="demo">Demo Overlay</Badge>
                        )}
                      </div>
                    </div>

                    <a
                      href={snap.dataUrl}
                      download={`facetrack-snapshot-${snap.id}.png`}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-2.5 text-xs font-medium text-text-primary hover:bg-surface-muted"
                    >
                      <Download className="h-3.5 w-3.5" />
                      PNG
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
