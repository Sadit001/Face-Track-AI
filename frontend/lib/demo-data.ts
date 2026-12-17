
import type {
  DetectedFace,
  ExpressionCategory,
  ExpressionDistributionItem,
  ExpressionEventRecord,
  TrackedFaceRecord,
} from "@/types/face";
import type {
  ActivityEventItem,
  ActivitySessionRecord,
} from "@/types/monitoring";

export interface DemoStatMetric {
  id: string;
  label: string;
  value: string;
  description: string;
  deltaLabel: string;
  accent: "blue" | "cyan" | "violet" | "emerald";
}

export const DEMO_OVERVIEW_STATS: DemoStatMetric[] = [
  {
    id: "total-faces",
    label: "Total Faces Detected",
    value: "1,284",
    description: "Illustrative session detections (YuNet)",
    deltaLabel: "Demo baseline",
    accent: "blue",
  },
  {
    id: "active-ids",
    label: "Active Face IDs",
    value: "4",
    description: "Anonymous SFace tracking identifiers",
    deltaLabel: "Demo sample",
    accent: "cyan",
  },
  {
    id: "expressions-analyzed",
    label: "Expressions Analyzed",
    value: "3,912",
    description: "Predicted appearance classifications",
    deltaLabel: "Demo baseline",
    accent: "violet",
  },
  {
    id: "avg-fps",
    label: "Average Processing FPS",
    value: "24.6",
    description: "Target CPU pipeline throughput",
    deltaLabel: "Illustrative",
    accent: "emerald",
  },
];

export const DEMO_RECENT_ACTIVITY: ActivityEventItem[] = [
  {
    id: "evt-101",
    type: "face_registered",
    title: "Face ID registered",
    description: "SFace embedding vector indexed as anonymous tracker FT-1042.",
    timestamp: "10:42:18",
    faceId: "FT-1042",
    isDemo: true,
  },
  {
    id: "evt-102",
    type: "face_detected",
    title: "Face detected",
    description: "YuNet detector localized 2 concurrent faces in primary frame.",
    timestamp: "10:41:54",
    faceId: "FT-1041",
    isDemo: true,
  },
  {
    id: "evt-103",
    type: "expression_updated",
    title: "Expression analysis updated",
    description: "Appearance prediction shifted from Neutral to Happy (89% confidence).",
    timestamp: "10:40:32",
    faceId: "FT-1041",
    expression: "Happy",
    isDemo: true,
  },
  {
    id: "evt-104",
    type: "session_completed",
    title: "Monitoring session completed",
    description: "Demo Session #408 archived after 14m 20s with 3 unique Face IDs.",
    timestamp: "10:25:10",
    isDemo: true,
  },
];

export const DEMO_EXPRESSION_DISTRIBUTION: ExpressionDistributionItem[] = [
  { category: "Neutral", count: 1643, percentage: 42, avgConfidence: 0.91 },
  { category: "Happy", count: 1095, percentage: 28, avgConfidence: 0.88 },
  { category: "Surprised", count: 509, percentage: 13, avgConfidence: 0.82 },
  { category: "Sad", count: 430, percentage: 11, avgConfidence: 0.79 },
  { category: "Angry", count: 235, percentage: 6, avgConfidence: 0.84 },
];

export const EXPRESSION_META: Record<
  ExpressionCategory,
  { colorClass: string; barColor: string; hex: string; description: string }
> = {
  Happy: {
    colorClass: "text-emerald-400 bg-emerald-500/10 border-emerald-500/25",
    barColor: "bg-emerald-500",
    hex: "#10b981",
    description: "Upward lip corner curvature and cheek elevation cues.",
  },
  Neutral: {
    colorClass: "text-sky-400 bg-sky-500/10 border-sky-500/25",
    barColor: "bg-sky-500",
    hex: "#38bdf8",
    description: "Relaxed facial musculature without pronounced expression.",
  },
  Surprised: {
    colorClass: "text-cyan-400 bg-cyan-500/10 border-cyan-500/25",
    barColor: "bg-cyan-500",
    hex: "#06b6d4",
    description: "Elevated eyebrows and widened palpebral aperture.",
  },
  Sad: {
    colorClass: "text-violet-400 bg-violet-500/10 border-violet-500/25",
    barColor: "bg-violet-500",
    hex: "#8b5cf6",
    description: "Inner brow elevation with downward mouth corner tilt.",
  },
  Angry: {
    colorClass: "text-rose-400 bg-rose-500/10 border-rose-500/25",
    barColor: "bg-rose-500",
    hex: "#f43f5e",
    description: "Lowered brow furrow and compressed lip posture.",
  },
  Disgust: {
    colorClass: "text-orange-400 bg-orange-500/10 border-orange-500/25",
    barColor: "bg-orange-500",
    hex: "#f97316",
    description: "Facial appearance cues associated with the disgust classification.",
  },
  Fearful: {
    colorClass: "text-amber-400 bg-amber-500/10 border-amber-500/25",
    barColor: "bg-amber-500",
    hex: "#f59e0b",
    description: "Facial appearance cues associated with the fearful classification.",
  },
};

/**
 * Illustrative mock detection objects used ONLY when the user explicitly enables
 * the UI Overlay Preview in Live Monitoring while the Python backend is disconnected.
 */
export const DEMO_OVERLAY_FACES: DetectedFace[] = [
  {
    faceId: "FT-1041 (Demo)",
    confidence: 0.96,
    expression: "Neutral",
    expressionConfidence: 0.89,
    bbox: { x: 0.24, y: 0.18, width: 0.24, height: 0.44 },
    trackingStatus: "active",
    position: { centerX: 0.36, centerY: 0.4, zone: "Center-Left" },
    metrics: {
      blinkCount: 12,
      isSmiling: false,
      headPose: { yaw: -4.2, pitch: 1.8, roll: 0.5 },
    },
    landmarks: [
      { x: 0.31, y: 0.33, group: "eye" },
      { x: 0.41, y: 0.33, group: "eye" },
      { x: 0.36, y: 0.41, group: "nose" },
      { x: 0.32, y: 0.5, group: "mouth" },
      { x: 0.4, y: 0.5, group: "mouth" },
      { x: 0.36, y: 0.51, group: "mouth" },
      { x: 0.29, y: 0.28, group: "brow" },
      { x: 0.43, y: 0.28, group: "brow" },
    ],
    isDemo: true,
  },
  {
    faceId: "FT-1042 (Demo)",
    confidence: 0.91,
    expression: "Happy",
    expressionConfidence: 0.84,
    bbox: { x: 0.57, y: 0.23, width: 0.21, height: 0.39 },
    trackingStatus: "re-identified",
    position: { centerX: 0.675, centerY: 0.425, zone: "Center-Right" },
    metrics: {
      blinkCount: 7,
      isSmiling: true,
      headPose: { yaw: 6.4, pitch: -1.1, roll: -1.2 },
    },
    landmarks: [
      { x: 0.63, y: 0.36, group: "eye" },
      { x: 0.72, y: 0.36, group: "eye" },
      { x: 0.675, y: 0.43, group: "nose" },
      { x: 0.64, y: 0.51, group: "mouth" },
      { x: 0.71, y: 0.51, group: "mouth" },
      { x: 0.675, y: 0.53, group: "mouth" },
      { x: 0.61, y: 0.32, group: "brow" },
      { x: 0.74, y: 0.32, group: "brow" },
    ],
    isDemo: true,
  },
];

export const DEMO_TRACKED_FACES: TrackedFaceRecord[] = [
  {
    faceId: "FT-1041",
    trackingStatus: "active",
    firstSeen: "2026-12-14 10:28:04",
    lastSeen: "2026-12-14 10:42:19",
    confidence: 0.97,
    dominantExpression: "Neutral",
    blinkCount: 48,
    reidMatches: 2,
    framesTracked: 18420,
    embeddingDimension: 128,
    isDemo: true,
    history: [
      {
        id: "h-1",
        timestamp: "10:42:19",
        event: "detected",
        detail: "Sustained tracking lock in Center-Left frame zone.",
      },
      {
        id: "h-2",
        timestamp: "10:36:50",
        event: "expression_shift",
        detail: "Appearance classification changed from Happy to Neutral.",
      },
      {
        id: "h-3",
        timestamp: "10:31:12",
        event: "re-identified",
        detail: "Matched SFace cosine similarity 0.78 after brief exit.",
      },
      {
        id: "h-4",
        timestamp: "10:28:04",
        event: "detected",
        detail: "Initial YuNet detection and Face ID assignment.",
      },
    ],
  },
  {
    faceId: "FT-1042",
    trackingStatus: "re-identified",
    firstSeen: "2026-12-14 10:30:41",
    lastSeen: "2026-12-14 10:42:18",
    confidence: 0.93,
    dominantExpression: "Happy",
    blinkCount: 31,
    reidMatches: 4,
    framesTracked: 11210,
    embeddingDimension: 128,
    isDemo: true,
    history: [
      {
        id: "h-5",
        timestamp: "10:42:18",
        event: "re-identified",
        detail: "SFace re-identification confirmed (cosine score 0.81).",
      },
      {
        id: "h-6",
        timestamp: "10:39:02",
        event: "occluded",
        detail: "Temporary partial occlusion (> 8 frames); ID preserved.",
      },
      {
        id: "h-7",
        timestamp: "10:30:41",
        event: "detected",
        detail: "Assigned new anonymous tracking identifier FT-1042.",
      },
    ],
  },
  {
    faceId: "FT-1039",
    trackingStatus: "occluded",
    firstSeen: "2026-12-14 10:14:22",
    lastSeen: "2026-12-14 10:38:55",
    confidence: 0.84,
    dominantExpression: "Surprised",
    blinkCount: 22,
    reidMatches: 1,
    framesTracked: 6340,
    embeddingDimension: 128,
    isDemo: true,
    history: [
      {
        id: "h-8",
        timestamp: "10:38:55",
        event: "occluded",
        detail: "Head yaw exceeded 38°; awaiting landmark re-acquisition.",
      },
      {
        id: "h-9",
        timestamp: "10:14:22",
        event: "detected",
        detail: "Initial detection in peripheral right frame zone.",
      },
    ],
  },
  {
    faceId: "FT-1036",
    trackingStatus: "lost",
    firstSeen: "2026-12-14 09:52:10",
    lastSeen: "2026-12-14 10:08:44",
    confidence: 0.89,
    dominantExpression: "Neutral",
    blinkCount: 64,
    reidMatches: 3,
    framesTracked: 14900,
    embeddingDimension: 128,
    isDemo: true,
    history: [
      {
        id: "h-10",
        timestamp: "10:08:44",
        event: "lost",
        detail: "Subject exited camera field of view; embedding cached in session.",
      },
      {
        id: "h-11",
        timestamp: "09:52:10",
        event: "detected",
        detail: "Initial detection and landmark mesh initialization.",
      },
    ],
  },
];

export const DEMO_EXPRESSION_EVENTS: ExpressionEventRecord[] = [
  {
    id: "exp-1",
    faceId: "FT-1042",
    expression: "Happy",
    confidence: 0.91,
    timestamp: "10:42:14",
    isSmileDetected: true,
    isDemo: true,
  },
  {
    id: "exp-2",
    faceId: "FT-1041",
    expression: "Neutral",
    confidence: 0.94,
    timestamp: "10:41:59",
    isSmileDetected: false,
    isDemo: true,
  },
  {
    id: "exp-3",
    faceId: "FT-1039",
    expression: "Surprised",
    confidence: 0.83,
    timestamp: "10:38:21",
    isSmileDetected: false,
    isDemo: true,
  },
  {
    id: "exp-4",
    faceId: "FT-1041",
    expression: "Happy",
    confidence: 0.87,
    timestamp: "10:35:40",
    isSmileDetected: true,
    isDemo: true,
  },
  {
    id: "exp-5",
    faceId: "FT-1036",
    expression: "Sad",
    confidence: 0.78,
    timestamp: "10:04:12",
    isSmileDetected: false,
    isDemo: true,
  },
  {
    id: "exp-6",
    faceId: "FT-1042",
    expression: "Angry",
    confidence: 0.81,
    timestamp: "09:58:03",
    isSmileDetected: false,
    isDemo: true,
  },
];

export const DEMO_ACTIVITY_SESSIONS: ActivitySessionRecord[] = [
  {
    id: "SES-408",
    sessionDate: "2026-12-14",
    startTime: "10:10:50",
    durationSeconds: 860,
    facesDetected: 412,
    uniqueFaceIds: 3,
    analysisStatus: "Completed (Demo)",
    eventType: "Multi-Face Tracking",
    dominantExpression: "Neutral",
    avgFps: 24.8,
    notes: "Dual-subject tracking stability benchmark with SFace re-entry test.",
    faceIds: ["FT-1041", "FT-1042", "FT-1039"],
    isDemo: true,
  },
  {
    id: "SES-407",
    sessionDate: "2026-12-14",
    startTime: "09:32:15",
    durationSeconds: 1125,
    facesDetected: 528,
    uniqueFaceIds: 2,
    analysisStatus: "Completed (Demo)",
    eventType: "Expression Analysis",
    dominantExpression: "Happy",
    avgFps: 25.4,
    notes: "Smile detection & 7-class facial appearance classification pass.",
    faceIds: ["FT-1036", "FT-1041"],
    isDemo: true,
  },
  {
    id: "SES-406",
    sessionDate: "2026-12-13",
    startTime: "16:45:00",
    durationSeconds: 495,
    facesDetected: 194,
    uniqueFaceIds: 4,
    analysisStatus: "Completed (Demo)",
    eventType: "Re-Identification",
    dominantExpression: "Neutral",
    avgFps: 22.1,
    notes: "Cross-occlusion embedding match validation under low indoor light.",
    faceIds: ["FT-1031", "FT-1032", "FT-1033", "FT-1034"],
    isDemo: true,
  },
  {
    id: "SES-405",
    sessionDate: "2026-12-13",
    startTime: "14:12:30",
    durationSeconds: 310,
    facesDetected: 88,
    uniqueFaceIds: 1,
    analysisStatus: "Interrupted (Demo)",
    eventType: "System Calibration",
    dominantExpression: "Neutral",
    avgFps: 26.2,
    notes: "Blink threshold & MediaPipe landmark alignment calibration run.",
    faceIds: ["FT-1030"],
    isDemo: true,
  },
  {
    id: "SES-404",
    sessionDate: "2026-12-12",
    startTime: "11:05:18",
    durationSeconds: 1540,
    facesDetected: 642,
    uniqueFaceIds: 5,
    analysisStatus: "Archived (Demo)",
    eventType: "Multi-Face Tracking",
    dominantExpression: "Surprised",
    avgFps: 21.5,
    notes: "Five-person concurrent YuNet detection stress evaluation.",
    faceIds: ["FT-1021", "FT-1022", "FT-1023", "FT-1024", "FT-1025"],
    isDemo: true,
  },
];
