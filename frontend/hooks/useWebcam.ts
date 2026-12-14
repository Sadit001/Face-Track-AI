"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  CameraStatus,
  CameraStreamInfo,
  CapturedSnapshot,
  VideoDeviceInfo,
} from "@/types/monitoring";
import {
  RESOLUTION_CONSTRAINTS,
  type ResolutionPreset,
} from "@/types/settings";

interface UseWebcamOptions {
  selectedDeviceId?: string;
  resolutionPreset?: ResolutionPreset;
}

export function useWebcam(options: UseWebcamOptions = {}) {
  const { selectedDeviceId = "", resolutionPreset = "1280x720" } = options;

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [status, setStatus] = useState<CameraStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [streamInfo, setStreamInfo] = useState<CameraStreamInfo | null>(null);
  const [devices, setDevices] = useState<VideoDeviceInfo[]>([]);

  const stopTracks = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const refreshDevices = useCallback(async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.enumerateDevices
    ) {
      return;
    }
    try {
      const allDevices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = allDevices
        .filter((device) => device.kind === "videoinput")
        .map((device, index) => ({
          deviceId: device.deviceId,
          label: device.label || `Camera ${index + 1}`,
        }));
      setDevices(videoInputs);
    } catch {
      // Ignore enumeration failures before permission is granted
    }
  }, []);

  const stopCamera = useCallback(() => {
    stopTracks();
    setStreamInfo(null);
    setErrorMessage(null);
    setStatus("idle");
  }, [stopTracks]);

  const startCamera = useCallback(
    async (overrideDeviceId?: string, overrideResolution?: ResolutionPreset) => {
      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        setStatus("unavailable");
        setErrorMessage(
          "Your browser does not support webcam capture (navigator.mediaDevices.getUserMedia is unavailable)."
        );
        return;
      }

      stopTracks();
      setStatus("requesting");
      setErrorMessage(null);

      const targetResolution =
        RESOLUTION_CONSTRAINTS[overrideResolution ?? resolutionPreset];
      const deviceId = overrideDeviceId ?? selectedDeviceId;

      const videoConstraints: MediaTrackConstraints = {
        width: { ideal: targetResolution.width },
        height: { ideal: targetResolution.height },
        ...(deviceId ? { deviceId: { exact: deviceId } } : { facingMode: "user" }),
      };

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: false,
        });

        streamRef.current = stream;

        const videoEl = videoRef.current;
        if (videoEl) {
          videoEl.srcObject = stream;
          await videoEl.play();
        }

        const primaryTrack = stream.getVideoTracks()[0];
        const trackSettings = primaryTrack?.getSettings();

        // Listen for hardware disconnect / OS revocation
        if (primaryTrack) {
          primaryTrack.onended = () => {
            stopTracks();
            setStreamInfo(null);
            setStatus("idle");
          };
        }

        setStreamInfo({
          width: trackSettings?.width ?? targetResolution.width,
          height: trackSettings?.height ?? targetResolution.height,
          frameRate: trackSettings?.frameRate
            ? Math.round(trackSettings.frameRate)
            : null,
          deviceLabel: primaryTrack?.label || "Active Webcam",
        });

        setStatus("active");
        void refreshDevices();
      } catch (err) {
        stopTracks();
        setStreamInfo(null);

        if (err instanceof DOMException) {
          if (
            err.name === "NotAllowedError" ||
            err.name === "PermissionDeniedError"
          ) {
            setStatus("permission-denied");
            setErrorMessage(
              "Camera permission was denied. Allow camera access in your browser site settings and try again."
            );
            return;
          }
          if (
            err.name === "NotFoundError" ||
            err.name === "DevicesNotFoundError" ||
            err.name === "OverconstrainedError"
          ) {
            setStatus("unavailable");
            setErrorMessage(
              "No compatible webcam device was found. Connect a camera or verify it is enabled."
            );
            return;
          }
          if (
            err.name === "NotReadableError" ||
            err.name === "TrackStartError"
          ) {
            setStatus("error");
            setErrorMessage(
              "The camera is currently in use by another application or could not be opened."
            );
            return;
          }
        }

        setStatus("error");
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "An unexpected error occurred while starting the webcam."
        );
      }
    },
    [refreshDevices, resolutionPreset, selectedDeviceId, stopTracks]
  );

  const captureSnapshot = useCallback(
    (overlayCanvas?: HTMLCanvasElement | null): CapturedSnapshot | null => {
      const videoEl = videoRef.current;
      if (!videoEl || status !== "active" || videoEl.videoWidth === 0) {
        return null;
      }

      const canvas = document.createElement("canvas");
      canvas.width = videoEl.videoWidth;
      canvas.height = videoEl.videoHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        return null;
      }

      ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);

      let includedOverlay = false;
      if (overlayCanvas && overlayCanvas.width > 0 && overlayCanvas.height > 0) {
        ctx.drawImage(overlayCanvas, 0, 0, canvas.width, canvas.height);
        includedOverlay = true;
      }

      const dataUrl = canvas.toDataURL("image/png");
      return {
        id: `snap-${Date.now()}`,
        dataUrl,
        capturedAt: new Date().toLocaleTimeString(),
        width: canvas.width,
        height: canvas.height,
        includedDemoOverlay: includedOverlay,
      };
    },
    [status]
  );

  // Stop active camera tracks on unmount OR when Next.js <Activity> hides this route
  useEffect(() => {
    const videoEl = videoRef.current;
    return () => {
      if (streamRef.current) {
        for (const track of streamRef.current.getTracks()) {
          track.stop();
        }
        streamRef.current = null;
      }
      if (videoEl) {
        videoEl.srcObject = null;
      }
      setStreamInfo(null);
      setStatus((prev) => (prev === "active" || prev === "requesting" ? "idle" : prev));
    };
  }, []);

  return {
    videoRef,
    status,
    errorMessage,
    streamInfo,
    devices,
    startCamera,
    stopCamera,
    refreshDevices,
    captureSnapshot,
  };
}
