
import os
import sys
from pathlib import Path
from collections import deque, Counter

import cv2
import numpy as np


# ==========================================
# 1. PROJECT PATHS
# ==========================================

PROJECT_ROOT = Path(__file__).resolve().parents[3]

EXPRESSION_DIR = PROJECT_ROOT / "models" / "expression"

FACE_MODEL = EXPRESSION_DIR / "face_detection_yunet_2023mar.onnx"

EXPRESSION_MODEL = (
    EXPRESSION_DIR
    / "facial_expression_recognition_mobilefacenet_2022july_int8bq.onnx"
)

SFACE_MODEL = (
    PROJECT_ROOT
    / "models"
    / "recognition"
    / "face_recognition_sface_2021dec_int8bq.onnx"
)

sys.path.insert(0, str(EXPRESSION_DIR))

from facial_fer_model import FacialExpressionRecog


# ==========================================
# 2. PERFORMANCE SETTINGS
# ==========================================

DETECTION_WIDTH = 480
DETECTION_HEIGHT = 360

MAX_FACES = 4
EXPRESSION_INTERVAL = 4
TRACK_MAX_MISSED = 15

IOU_THRESHOLD = 0.05
CENTER_DISTANCE_THRESHOLD = 1.2

FACE_MATCH_THRESHOLD = 0.30

MAX_FEATURES_PER_ID = 20
GALLERY_DIVERSITY_THRESHOLD = 0.90

NEW_FACE_CONFIRMATION_FRAMES = 3

cv2.setUseOptimized(True)
cv2.setNumThreads(2)


# ==========================================
# 3. FACE TRACKING ENGINE
# ==========================================

class FaceTrackEngine:

    def __init__(self):

        print("FaceTrack AI: Initializing AI Engine...")

        self._validate_models()

        # YuNet detector
        self.face_detector = cv2.FaceDetectorYN.create(
            str(FACE_MODEL),
            "",
            (DETECTION_WIDTH, DETECTION_HEIGHT),
            0.6,
            0.3,
            5000
        )

        # Facial expression model
        self.expression_model = FacialExpressionRecog(
            modelPath=str(EXPRESSION_MODEL),
            backendId=cv2.dnn.DNN_BACKEND_OPENCV,
            targetId=cv2.dnn.DNN_TARGET_CPU
        )

        # SFace recognition model
        self.face_recognizer = cv2.FaceRecognizerSF.create(
            str(SFACE_MODEL),
            ""
        )

        # Per-engine tracking storage
        self.known_face_features = {}
        self.expression_histories = {}
        self.expression_cache = {}
        self.tracked_faces = {}
        self.pending_faces = []

        self.next_face_id = 1
        self.frame_counter = 0

        print("FaceTrack AI: All AI models loaded successfully.")

    # ======================================
    # MODEL VALIDATION
    # ======================================

    @staticmethod
    def _validate_models():

        required_models = [
            FACE_MODEL,
            EXPRESSION_MODEL,
            SFACE_MODEL
        ]

        for model_path in required_models:

            if not model_path.is_file():
                raise FileNotFoundError(
                    f"AI model not found: {model_path}"
                )

        fer_file = EXPRESSION_DIR / "facial_fer_model.py"

        if not fer_file.is_file():
            raise FileNotFoundError(
                f"Expression module not found: {fer_file}"
            )

    # ======================================
    # FACE FEATURE EXTRACTION
    # ======================================

    def extract_face_features(self, frame, face):

        try:

            aligned_face = self.face_recognizer.alignCrop(
                frame,
                face
            )

            features = self.face_recognizer.feature(
                aligned_face
            )

            return features

        except cv2.error as error:

            print("Face feature extraction error:", error)
            return None

    # ======================================
    # FACE SIMILARITY
    # ======================================

    def find_best_match(self, features, used_ids):

        best_id = None
        best_score = -1.0

        for face_id, gallery in self.known_face_features.items():

            if face_id in used_ids:
                continue

            for stored_feature in gallery:

                score = self.face_recognizer.match(
                    features,
                    stored_feature,
                    cv2.FaceRecognizerSF_FR_COSINE
                )

                if score > best_score:
                    best_score = score
                    best_id = face_id

        return best_id, best_score

    # ======================================
    # REGISTER NEW FACE
    # ======================================

    def register_new_face(self, features):

        face_id = self.next_face_id
        self.next_face_id += 1

        self.known_face_features[face_id] = deque(
            [features.copy()],
            maxlen=MAX_FEATURES_PER_ID
        )

        self.expression_histories[face_id] = deque(
            maxlen=5
        )

        self.expression_cache[face_id] = "Analyzing"

        return face_id

    # ======================================
    # UPDATE FACE GALLERY
    # ======================================

    def update_gallery(self, face_id, features):

        gallery = self.known_face_features[face_id]

        if not gallery:
            gallery.append(features.copy())
            return

        similarities = []

        for stored_feature in gallery:

            score = self.face_recognizer.match(
                features,
                stored_feature,
                cv2.FaceRecognizerSF_FR_COSINE
            )

            similarities.append(score)

        highest_similarity = max(similarities)

        if (
            highest_similarity < GALLERY_DIVERSITY_THRESHOLD
            and len(gallery) < MAX_FEATURES_PER_ID
        ):

            gallery.append(features.copy())

    # ======================================
    # IOU CALCULATION
    # ======================================

    @staticmethod
    def calculate_iou(box1, box2):

        x1, y1, w1, h1 = box1[:4]
        x2, y2, w2, h2 = box2[:4]

        left = max(x1, x2)
        top = max(y1, y2)

        right = min(x1 + w1, x2 + w2)
        bottom = min(y1 + h1, y2 + h2)

        intersection = (
            max(0, right - left)
            * max(0, bottom - top)
        )

        area1 = w1 * h1
        area2 = w2 * h2

        union = area1 + area2 - intersection

        if union <= 0:
            return 0.0

        return intersection / union

    # ======================================
    # CENTER DISTANCE
    # ======================================

    @staticmethod
    def calculate_center_distance(box1, box2):

        center1 = np.array([
            box1[0] + box1[2] / 2,
            box1[1] + box1[3] / 2
        ])

        center2 = np.array([
            box2[0] + box2[2] / 2,
            box2[1] + box2[3] / 2
        ])

        return np.linalg.norm(center1 - center2)

    # ======================================
    # MATCH DETECTIONS WITH TRACKS
    # ======================================

    def associate_faces(self, detected_faces):

        candidates = []

        for face_id, track in self.tracked_faces.items():

            previous_face = track["box"]

            for index, current_face in enumerate(detected_faces):

                iou = self.calculate_iou(
                    previous_face,
                    current_face
                )

                distance = self.calculate_center_distance(
                    previous_face,
                    current_face
                )

                max_dimension = max(
                    previous_face[2],
                    previous_face[3],
                    current_face[2],
                    current_face[3],
                    1
                )

                normalized_distance = distance / max_dimension

                if (
                    iou < IOU_THRESHOLD
                    and normalized_distance > CENTER_DISTANCE_THRESHOLD
                ):
                    continue

                old_area = max(
                    previous_face[2] * previous_face[3],
                    1
                )

                new_area = max(
                    current_face[2] * current_face[3],
                    1
                )

                area_ratio = new_area / old_area

                if area_ratio < 0.35 or area_ratio > 2.8:
                    continue

                proximity_score = max(
                    0,
                    1 - normalized_distance / CENTER_DISTANCE_THRESHOLD
                )

                match_score = iou + (0.25 * proximity_score)

                candidates.append(
                    (match_score, face_id, index)
                )

        candidates.sort(
            key=lambda item: item[0],
            reverse=True
        )

        assignments = {}

        used_ids = set()
        used_indices = set()

        for score, face_id, index in candidates:

            if face_id in used_ids:
                continue

            if index in used_indices:
                continue

            assignments[index] = face_id

            used_ids.add(face_id)
            used_indices.add(index)

        return assignments

    # ======================================
    # IDENTIFY NEW / RETURNING FACE
    # ======================================

    def identify_new_face(self, frame, face, used_ids):

        features = self.extract_face_features(
            frame,
            face
        )

        if features is None:
            return None, None

        best_id, best_score = self.find_best_match(
            features,
            used_ids
        )

        # Returning or previously registered face
        if (
            best_id is not None
            and best_score >= FACE_MATCH_THRESHOLD
        ):

            self.update_gallery(
                best_id,
                features
            )

            tracking_status = (
                "re-identified"
                if best_id not in self.tracked_faces
                else "active"
            )

            return best_id, tracking_status

        # First registration
        if len(self.known_face_features) == 0:

            new_id = self.register_new_face(features)

            return new_id, "active"

        # Find pending candidate
        pending_match = None
        best_iou = 0

        for candidate in self.pending_faces:

            iou = self.calculate_iou(
                candidate["box"],
                face
            )

            if iou > best_iou:
                best_iou = iou
                pending_match = candidate

        if (
            best_iou >= IOU_THRESHOLD
            and pending_match is not None
        ):

            pending_match["box"] = face.copy()
            pending_match["count"] += 1
            pending_match["features"] = features.copy()

        else:

            pending_match = {
                "box": face.copy(),
                "count": 1,
                "features": features.copy()
            }

            self.pending_faces.append(pending_match)

        if pending_match["count"] < NEW_FACE_CONFIRMATION_FRAMES:
            return None, None

        new_id = self.register_new_face(
            pending_match["features"]
        )

        self.pending_faces.remove(pending_match)

        return new_id, "active"

    # ======================================
    # EXPRESSION PREDICTION
    # ======================================

    def predict_expression(self, frame, face_id, face):

        try:

            prediction = self.expression_model.infer(
                frame,
                face[:-1]
            )

            expression_index = int(prediction[0])

            raw_expression = FacialExpressionRecog.getDesc(
                expression_index
            )

            if face_id not in self.expression_histories:

                self.expression_histories[face_id] = deque(
                    maxlen=5
                )

            self.expression_histories[face_id].append(
                raw_expression
            )

            expression = Counter(
                self.expression_histories[face_id]
            ).most_common(1)[0][0]

            self.expression_cache[face_id] = expression

            return expression

        except Exception as error:

            print(
                f"Expression error for Face {face_id}: {error}"
            )

            return self.expression_cache.get(
                face_id,
                "Analyzing"
            )

    # ======================================
    # EXPIRE PENDING FACES
    # ======================================

    def expire_pending_faces(self, detected_faces):

        current_pending = []

        for candidate in self.pending_faces:

            matched = False

            for face in detected_faces:

                if (
                    self.calculate_iou(candidate["box"], face)
                    >= IOU_THRESHOLD
                ):
                    matched = True
                    break

            if not matched:
                candidate["count"] = 0

            if candidate["count"] > 0:
                current_pending.append(candidate)

        self.pending_faces[:] = current_pending

    # ======================================
    # NORMALIZE FACE DATA
    # ======================================

    @staticmethod
    def normalize_face(face, frame_width, frame_height):

        x, y, w, h = face[:4]

        x1 = max(0.0, min(1.0, float(x / frame_width)))
        y1 = max(0.0, min(1.0, float(y / frame_height)))

        x2 = max(0.0, min(1.0, float((x + w) / frame_width)))
        y2 = max(0.0, min(1.0, float((y + h) / frame_height)))

        landmarks = face[4:14].reshape(5, 2)

        normalized_landmarks = []

        for point in landmarks:

            normalized_landmarks.append({
                "x": float(np.clip(point[0] / frame_width, 0, 1)),
                "y": float(np.clip(point[1] / frame_height, 0, 1))
            })

        center_x = (x1 + x2) / 2
        center_y = (y1 + y2) / 2

        if center_x < 0.33:
            zone = "left"
        elif center_x > 0.66:
            zone = "right"
        else:
            zone = "center"

        return {
            "bbox": {
                "x": x1,
                "y": y1,
                "width": max(0.0, x2 - x1),
                "height": max(0.0, y2 - y1)
            },
            "landmarks": normalized_landmarks,
            "position": {
                "centerX": center_x,
                "centerY": center_y,
                "zone": zone
            }
        }

    # ======================================
    # MAIN FRAME PROCESSING
    # ======================================

    def process_frame(self, frame):

        if frame is None or not isinstance(frame, np.ndarray):
            raise ValueError("Invalid input frame.")

        if frame.ndim != 3 or frame.shape[2] != 3:
            raise ValueError("Expected a 3-channel BGR image.")

        self.frame_counter += 1

        height, width = frame.shape[:2]

        # Resize for YuNet detection
        small_frame = cv2.resize(
            frame,
            (DETECTION_WIDTH, DETECTION_HEIGHT),
            interpolation=cv2.INTER_LINEAR
        )

        self.face_detector.setInputSize(
            (DETECTION_WIDTH, DETECTION_HEIGHT)
        )

        _, small_faces = self.face_detector.detect(
            small_frame
        )

        detected_faces = []

        if small_faces is not None:

            scale_x = width / DETECTION_WIDTH
            scale_y = height / DETECTION_HEIGHT

            for small_face in small_faces:

                face = small_face.copy()

                face[0] *= scale_x
                face[1] *= scale_y
                face[2] *= scale_x
                face[3] *= scale_y

                for i in range(4, 14, 2):

                    face[i] *= scale_x
                    face[i + 1] *= scale_y

                detected_faces.append(face)

        detected_faces.sort(
            key=lambda item: item[0]
        )

        detected_faces = detected_faces[:MAX_FACES]

        # Match existing tracks
        assignments = self.associate_faces(
            detected_faces
        )

        active_faces = {}
        tracking_statuses = {}
        used_ids = set()

        # Update existing tracks
        for index, face in enumerate(detected_faces):

            if index not in assignments:
                continue

            face_id = assignments[index]

            active_faces[face_id] = face
            tracking_statuses[face_id] = "active"

            used_ids.add(face_id)

            self.tracked_faces[face_id]["box"] = face.copy()
            self.tracked_faces[face_id]["missed"] = 0

        # Identify unmatched faces
        for index, face in enumerate(detected_faces):

            if index in assignments:
                continue

            face_id, tracking_status = self.identify_new_face(
                frame,
                face,
                used_ids
            )

            if face_id is None or face_id in used_ids:
                continue

            active_faces[face_id] = face
            tracking_statuses[face_id] = tracking_status

            used_ids.add(face_id)

            self.tracked_faces[face_id] = {
                "box": face.copy(),
                "missed": 0
            }

        # Remove lost tracks
        for face_id in list(self.tracked_faces.keys()):

            if face_id not in active_faces:

                self.tracked_faces[face_id]["missed"] += 1

                if (
                    self.tracked_faces[face_id]["missed"]
                    > TRACK_MAX_MISSED
                ):

                    del self.tracked_faces[face_id]

        # Expire pending candidates
        self.expire_pending_faces(detected_faces)

        # Process active faces
        results = []

        for face_id, face in active_faces.items():

            if (
                face_id not in self.expression_cache
                or self.frame_counter % EXPRESSION_INTERVAL == 0
            ):

                expression = self.predict_expression(
                    frame,
                    face_id,
                    face
                )

            else:

                expression = self.expression_cache[face_id]

            normalized = self.normalize_face(
                face,
                width,
                height
            )

            results.append({
                "faceId": str(face_id),
                "confidence": float(face[14]),
                "expression": expression.capitalize(),
                "bbox": normalized["bbox"],
                "landmarks": normalized["landmarks"],
                "trackingStatus": tracking_statuses.get(
                    face_id,
                    "active"
                ),
                "position": normalized["position"]
            })

        return results
