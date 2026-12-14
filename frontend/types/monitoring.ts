import type { DetectedFace, ExpressionCategory } from "./face";

export type ConnectionStatus = "disconnected" | "connecting" | "connected";

export type CameraStatus =
  | "idle"
  | "requesting"
  | "active"
  | "permission-denied"
  | "unavailable"
  | "error";

export type AnalysisStatus =
  | "idle"
  | "backend-disconnected"
  | "demo-preview"
  | "streaming";

export interface VideoDeviceInfo {
  deviceId: string;
  label: string;
}

export interface CameraStreamInfo {
  width: number;
  height: number;
  frameRate: number | null;
  deviceLabel: string;
}

export interface CapturedSnapshot {
  id: string;
  dataUrl: string;
  capturedAt: string;
  width: number;
  height: number;
  includedDemoOverlay: boolean;
}

export interface LiveMonitoringStats {
  facesDetected: number;
  activeFaceIds: number;
  currentFps: number | null;
  processingStatus: string;
  cameraStatusLabel: string;
  totalBlinks: number;
}

/**
 * Expected WebSocket payload contract from the future Python FastAPI backend
 * (OpenCV + YuNet + MediaPipe + SFace + MobileFaceNet).
 */
export interface BackendDetectionPayload {
  type: "frame_analysis";
  timestamp: string;
  frameIndex: number;
  processingFps: number;
  inferenceTimeMs: number;
  faces: DetectedFace[];
}

export interface BackendHealthResponse {
  status: "ok" | "degraded";
  version: string;
  modelsLoaded: string[];
  uptimeSeconds: number;
}

export interface ActivityEventItem {
  id: string;
  type: "face_registered" | "face_detected" | "expression_updated" | "session_completed";
  title: string;
  description: string;
  timestamp: string;
  faceId?: string;
  expression?: ExpressionCategory;
  isDemo: boolean;
}

export interface ActivitySessionRecord {
  id: string;
  sessionDate: string;
  startTime: string;
  durationSeconds: number;
  facesDetected: number;
  uniqueFaceIds: number;
  analysisStatus: "Completed (Demo)" | "Interrupted (Demo)" | "Archived (Demo)";
  eventType: "Multi-Face Tracking" | "Expression Analysis" | "Re-Identification" | "System Calibration";
  dominantExpression: ExpressionCategory;
  avgFps: number;
  notes: string;
  faceIds: string[];
  isDemo: boolean;
}
