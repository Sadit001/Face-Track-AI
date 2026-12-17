
export type ExpressionCategory =
  | "Angry"
  | "Disgust"
  | "Fearful"
  | "Happy"
  | "Neutral"
  | "Sad"
  | "Surprised";

export type TrackingStatus = "active" | "re-identified" | "occluded" | "lost";

export type LandmarkGroup = "eye" | "brow" | "nose" | "mouth" | "contour";

export interface FaceLandmarkPoint {
  /** Normalized horizontal coordinate [0..1] relative to video frame width */
  x: number;
  /** Normalized vertical coordinate [0..1] relative to video frame height */
  y: number;
  /** Optional relative depth from MediaPipe Face Mesh */
  z?: number;
  group?: LandmarkGroup;
}

export interface NormalizedBoundingBox {
  /** Normalized top-left X coordinate [0..1] */
  x: number;
  /** Normalized top-left Y coordinate [0..1] */
  y: number;
  /** Normalized width [0..1] */
  width: number;
  /** Normalized height [0..1] */
  height: number;
}

export interface HeadPoseAngles {
  yaw: number;
  pitch: number;
  roll: number;
}

export interface FacialBehaviorMetrics {
  blinkCount: number;
  isSmiling: boolean;
  headPose: HeadPoseAngles;
}

export interface DetectedFace {
  /** Anonymous tracking identifier assigned by SFace / tracker, never a personal identity */
  faceId: string;
  /** YuNet / detector confidence score in [0..1] */
  confidence: number;
  /** Predicted visible facial expression category */
  expression: ExpressionCategory;
  /** Optional expression model confidence; may not be provided by the backend */
  expressionConfidence?: number;
  /** Normalized bounding box in frame coordinates [0..1] */
  bbox: NormalizedBoundingBox;
  /** Facial landmarks (YuNet 5-point or MediaPipe subset) in normalized coordinates [0..1] */
  landmarks: FaceLandmarkPoint[];
  /** Current tracker state */
  trackingStatus: TrackingStatus;
  /** Semantic position summary in frame */
  position: {
    centerX: number;
    centerY: number;
    zone: string;
  };
  /** Optional behavior metrics from Python CV pipeline */
  metrics?: FacialBehaviorMetrics;
  /** Indicates whether this object is illustrative mock data */
  isDemo?: boolean;
}

export interface FaceTrackingEvent {
  id: string;
  timestamp: string;
  event: "detected" | "re-identified" | "occluded" | "expression_shift" | "lost";
  detail: string;
}

export interface TrackedFaceRecord {
  faceId: string;
  trackingStatus: TrackingStatus;
  firstSeen: string;
  lastSeen: string;
  confidence: number;
  dominantExpression: ExpressionCategory;
  blinkCount: number;
  reidMatches: number;
  framesTracked: number;
  embeddingDimension: number;
  history: FaceTrackingEvent[];
  isDemo: boolean;
}

export interface ExpressionDistributionItem {
  category: ExpressionCategory;
  count: number;
  percentage: number;
  avgConfidence: number;
}

export interface ExpressionEventRecord {
  id: string;
  faceId: string;
  expression: ExpressionCategory;
  confidence: number;
  timestamp: string;
  isSmileDetected: boolean;
  isDemo: boolean;
}
