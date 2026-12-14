
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DEMO_OVERLAY_FACES } from "@/lib/demo-data";
import {
  FaceTrackWebSocketClient,
  isWsConfigured,
} from "@/services/websocket";
import type { DetectedFace } from "@/types/face";
import type { AnalysisStatus } from "@/types/monitoring";
import { useAppRuntime } from "./useAppSettings";

export function useMonitoring() {
  const { setConnectionState } = useAppRuntime();
  const wsClientRef = useRef<FaceTrackWebSocketClient | null>(null);

  const [analysisStatus, setAnalysisStatus] = useState<AnalysisStatus>("idle");
  const [analysisNotice, setAnalysisNotice] = useState<string | null>(null);
  const [isDemoOverlayEnabled, setIsDemoOverlayEnabled] = useState(false);
  const [liveFaces, setLiveFaces] = useState<DetectedFace[]>([]);
  const [processingFps, setProcessingFps] = useState<number | null>(null);

  const stopAnalysis = useCallback(() => {
    wsClientRef.current?.disconnect();
    setLiveFaces([]);
    setProcessingFps(null);
    setAnalysisStatus((prev) =>
      prev === "demo-preview" ? "demo-preview" : "idle"
    );
    setAnalysisNotice(null);
  }, []);

  const startAnalysis = useCallback(() => {
    if (!isWsConfigured()) {
      setConnectionState(
        "disconnected",
        "AI backend WebSocket URL (NEXT_PUBLIC_WS_URL) is not configured."
      );
      setAnalysisStatus("backend-disconnected");
      setAnalysisNotice(
        "Python FastAPI AI backend is not connected yet. Configure NEXT_PUBLIC_WS_URL and start the FastAPI service."
      );
      return;
    }

    if (!wsClientRef.current) {
      wsClientRef.current = new FaceTrackWebSocketClient({
        onStatusChange: (status, detail) => {
          setConnectionState(status, detail);

          if (status === "connected") {
            setAnalysisStatus("streaming");
            setAnalysisNotice(null);
          } else if (status === "disconnected") {
            setAnalysisStatus("backend-disconnected");
            setLiveFaces([]);
            setProcessingFps(null);
          }
        },
        onDetectionPayload: (payload) => {
          setLiveFaces(payload.faces);
          setProcessingFps(payload.processingFps);
        },
        onError: (msg) => {
          setAnalysisStatus("backend-disconnected");
          setAnalysisNotice(msg);
        },
      });
    }

    wsClientRef.current.connect();
  }, [setConnectionState]);

  // Send a captured JPEG frame through the connected WebSocket.
  const sendFrame = useCallback((base64Jpeg: string): boolean => {
    return wsClientRef.current?.sendFrame(base64Jpeg) ?? false;
  }, []);

  const toggleDemoOverlay = useCallback((enabled: boolean) => {
    setIsDemoOverlayEnabled(enabled);

    if (enabled) {
      setAnalysisStatus((prev) =>
        prev === "streaming" ? prev : "demo-preview"
      );
    } else {
      setAnalysisStatus((prev) =>
        prev === "demo-preview" ? "idle" : prev
      );
    }
  }, []);

  useEffect(() => {
    return () => {
      wsClientRef.current?.disconnect();
    };
  }, []);

  const displayedFaces: DetectedFace[] =
    analysisStatus === "streaming"
      ? liveFaces
      : isDemoOverlayEnabled
        ? DEMO_OVERLAY_FACES
        : [];

  return {
    analysisStatus,
    analysisNotice,
    isDemoOverlayEnabled,
    displayedFaces,
    processingFps,
    startAnalysis,
    stopAnalysis,
    sendFrame,
    toggleDemoOverlay,
  };
}
