
"use client";

import { useEffect, useRef } from "react";
import { EXPRESSION_META } from "@/lib/demo-data";
import type { DetectedFace } from "@/types/face";

interface FaceOverlayProps {
  faces: DetectedFace[];
  videoWidth: number;
  videoHeight: number;
  showBoundingBoxes: boolean;
  showFaceIds: boolean;
  showLandmarks: boolean;
  showExpressions: boolean;
  canvasRef?: React.RefObject<HTMLCanvasElement | null>;
}

/**
 * Computes the rendered content box of a video element using object-contain
 * so normalized detection coordinates align with the video after resizing.
 */
function getContainedVideoRect(
  containerWidth: number,
  containerHeight: number,
  videoWidth: number,
  videoHeight: number
) {
  if (
    containerWidth <= 0 ||
    containerHeight <= 0 ||
    videoWidth <= 0 ||
    videoHeight <= 0
  ) {
    return {
      offsetX: 0,
      offsetY: 0,
      renderWidth: containerWidth,
      renderHeight: containerHeight,
    };
  }

  const containerRatio = containerWidth / containerHeight;
  const videoRatio = videoWidth / videoHeight;

  if (videoRatio > containerRatio) {
    const renderWidth = containerWidth;
    const renderHeight = containerWidth / videoRatio;

    return {
      offsetX: 0,
      offsetY: (containerHeight - renderHeight) / 2,
      renderWidth,
      renderHeight,
    };
  }

  const renderHeight = containerHeight;
  const renderWidth = containerHeight * videoRatio;

  return {
    offsetX: (containerWidth - renderWidth) / 2,
    offsetY: 0,
    renderWidth,
    renderHeight,
  };
}

export function FaceOverlay({
  faces,
  videoWidth,
  videoHeight,
  showBoundingBoxes,
  showFaceIds,
  showLandmarks,
  showExpressions,
  canvasRef: externalCanvasRef,
}: FaceOverlayProps) {
  const internalCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeCanvasRef = externalCanvasRef ?? internalCanvasRef;

  useEffect(() => {
    const canvas = activeCanvasRef.current;
    if (!canvas) return;

    const draw = () => {
      const parent = canvas.parentElement;
      if (!parent) return;

      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const targetWidth = Math.max(1, Math.round(rect.width * dpr));
      const targetHeight = Math.max(1, Math.round(rect.height * dpr));

      if (
        canvas.width !== targetWidth ||
        canvas.height !== targetHeight
      ) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);

      if (faces.length === 0) return;

      const frame = getContainedVideoRect(
        rect.width,
        rect.height,
        videoWidth,
        videoHeight
      );

      const hasDemoFace = faces.some((face) => face.isDemo);

      if (hasDemoFace) {
        ctx.save();

        ctx.font =
          "600 11px ui-monospace, SFMono-Regular, Menlo, monospace";

        const badgeText =
          "UI OVERLAY PREVIEW (MOCK DATA — NO AI INFERENCE)";

        const textWidth = ctx.measureText(badgeText).width;

        ctx.fillStyle = "rgba(6, 182, 212, 0.16)";
        ctx.strokeStyle = "rgba(6, 182, 212, 0.45)";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.roundRect(12, 12, textWidth + 16, 24, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#67e8f9";
        ctx.fillText(badgeText, 20, 28);

        ctx.restore();
      }

      for (const face of faces) {
        const bx = frame.offsetX + face.bbox.x * frame.renderWidth;
        const by = frame.offsetY + face.bbox.y * frame.renderHeight;
        const bw = face.bbox.width * frame.renderWidth;
        const bh = face.bbox.height * frame.renderHeight;

        const accentColor =
          face.trackingStatus === "re-identified"
            ? "#8b5cf6"
            : "#06b6d4";

        // Bounding Box
        if (showBoundingBoxes) {
          ctx.save();

          ctx.strokeStyle = accentColor;
          ctx.lineWidth = 1.5;
          ctx.globalAlpha = 0.55;
          ctx.strokeRect(bx, by, bw, bh);

          ctx.globalAlpha = 1;
          ctx.lineWidth = 2.5;

          const corner = Math.min(18, bw * 0.22, bh * 0.22);

          ctx.beginPath();

          // Top-left
          ctx.moveTo(bx, by + corner);
          ctx.lineTo(bx, by);
          ctx.lineTo(bx + corner, by);

          // Top-right
          ctx.moveTo(bx + bw - corner, by);
          ctx.lineTo(bx + bw, by);
          ctx.lineTo(bx + bw, by + corner);

          // Bottom-right
          ctx.moveTo(bx + bw, by + bh - corner);
          ctx.lineTo(bx + bw, by + bh);
          ctx.lineTo(bx + bw - corner, by + bh);

          // Bottom-left
          ctx.moveTo(bx + corner, by + bh);
          ctx.lineTo(bx, by + bh);
          ctx.lineTo(bx, by + bh - corner);

          ctx.stroke();
          ctx.restore();
        }

        // Face ID and detector confidence
        if (showFaceIds) {
          ctx.save();

          const label = `${face.faceId} • ${Math.round(
            face.confidence * 100
          )}%`;

          ctx.font =
            "600 11px ui-monospace, SFMono-Regular, Menlo, monospace";

          const textWidth = ctx.measureText(label).width;
          const pillWidth = textWidth + 14;
          const pillHeight = 22;
          const pillY = Math.max(4, by - pillHeight - 6);

          ctx.fillStyle = "rgba(7, 11, 20, 0.85)";
          ctx.strokeStyle = accentColor;
          ctx.lineWidth = 1;

          ctx.beginPath();
          ctx.roundRect(bx, pillY, pillWidth, pillHeight, 6);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#f1f5f9";
          ctx.fillText(label, bx + 7, pillY + 15);

          ctx.restore();
        }

        // Expression Label
        if (showExpressions) {
          ctx.save();

          const exprColor =
            EXPRESSION_META[face.expression]?.hex ?? "#38bdf8";

          // Only show expression confidence for demo data when available.
          // Real AI inference currently does not provide a calibrated
          // expression confidence value.
          const hasDemoConfidence =
            face.isDemo === true &&
            typeof face.expressionConfidence === "number";

          const exprLabel = hasDemoConfidence
            ? `${face.expression} (${Math.round(
              face.expressionConfidence! * 100
            )}%)`
            : face.expression;

          ctx.font = "500 11px ui-sans-serif, system-ui, sans-serif";

          const textWidth = ctx.measureText(exprLabel).width;
          const pillWidth = textWidth + 14;
          const pillHeight = 22;

          const pillY = Math.min(
            rect.height - pillHeight - 4,
            by + bh + 6
          );

          ctx.fillStyle = "rgba(7, 11, 20, 0.85)";
          ctx.strokeStyle = exprColor;
          ctx.lineWidth = 1;

          ctx.beginPath();
          ctx.roundRect(bx, pillY, pillWidth, pillHeight, 6);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = exprColor;
          ctx.fillText(exprLabel, bx + 7, pillY + 15);

          ctx.restore();
        }

        // Facial Landmarks and Tracking Points
        if (showLandmarks && face.landmarks.length > 0) {
          ctx.save();

          for (const point of face.landmarks) {
            const px =
              frame.offsetX + point.x * frame.renderWidth;

            const py =
              frame.offsetY + point.y * frame.renderHeight;

            ctx.fillStyle =
              point.group === "eye"
                ? "#38bdf8"
                : point.group === "mouth"
                  ? "#a78bfa"
                  : "#22d3ee";

            ctx.beginPath();
            ctx.arc(px, py, 2.75, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }
      }
    };

    draw();

    const observer = new ResizeObserver(() => draw());

    if (canvas.parentElement) {
      observer.observe(canvas.parentElement);
    }

    return () => observer.disconnect();
  }, [
    activeCanvasRef,
    faces,
    videoWidth,
    videoHeight,
    showBoundingBoxes,
    showFaceIds,
    showLandmarks,
    showExpressions,
  ]);

  return (
    <canvas
      ref={activeCanvasRef}
      aria-label="Facial detection and landmark overlay canvas"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
