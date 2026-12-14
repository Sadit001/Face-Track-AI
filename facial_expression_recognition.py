
import cv2
import numpy as np
import os
import sys
from collections import deque, Counter

# ==========================================
# 1. MODEL PATHS
# ==========================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

EXPRESSION_DIR = os.path.join(
    BASE_DIR, "models", "expression"
)

FACE_MODEL = os.path.join(
    EXPRESSION_DIR,
    "face_detection_yunet_2023mar.onnx"
)

EXPRESSION_MODEL = os.path.join(
    EXPRESSION_DIR,
    "facial_expression_recognition_mobilefacenet_2022july_int8bq.onnx"
)

SFACE_MODEL = os.path.join(
    BASE_DIR,
    "models",
    "recognition",
    "face_recognition_sface_2021dec_int8bq.onnx"
)

sys.path.insert(0, EXPRESSION_DIR)

from facial_fer_model import FacialExpressionRecog


# ==========================================
# 2. PERFORMANCE SETTINGS
# ==========================================

CAMERA_WIDTH = 640
CAMERA_HEIGHT = 480

DETECTION_WIDTH = 480
DETECTION_HEIGHT = 360

MAX_FACES = 4

EXPRESSION_INTERVAL = 4

TRACK_MAX_MISSED = 15

IOU_THRESHOLD = 0.05
CENTER_DISTANCE_THRESHOLD = 1.2

cv2.setUseOptimized(True)
cv2.setNumThreads(2)


# ==========================================
# 3. RECOGNITION SETTINGS
# ==========================================

FACE_MATCH_THRESHOLD = 0.30

MAX_FEATURES_PER_ID = 20

GALLERY_DIVERSITY_THRESHOLD = 0.90

GALLERY_UPDATE_THRESHOLD = 0.50

NEW_FACE_CONFIRMATION_FRAMES = 3


# ==========================================
# 4. GLOBAL STORAGE
# ==========================================

known_face_features = {}

expression_histories = {}

expression_cache = {}

tracked_faces = {}

pending_faces = []

next_face_id = 1

frame_counter = 0


# ==========================================
# 5. LOAD MODELS
# ==========================================

print("Loading YuNet Face Detector...")

face_detector = cv2.FaceDetectorYN.create(
    FACE_MODEL,
    "",
    (DETECTION_WIDTH, DETECTION_HEIGHT),
    0.6,
    0.3,
    5000
)

print("Loading Expression Model...")

expression_model = FacialExpressionRecog(
    modelPath=EXPRESSION_MODEL,
    backendId=cv2.dnn.DNN_BACKEND_OPENCV,
    targetId=cv2.dnn.DNN_TARGET_CPU
)

print("Loading SFace Recognition Model...")

face_recognizer = cv2.FaceRecognizerSF.create(
    SFACE_MODEL,
    ""
)

print("All Models Loaded Successfully!")


# ==========================================
# 6. FACE FEATURE EXTRACTION
# ==========================================

def extract_face_features(frame, face):

    try:

        aligned_face = face_recognizer.alignCrop(
            frame,
            face
        )

        features = face_recognizer.feature(
            aligned_face
        )

        return features

    except cv2.error:

        return None


# ==========================================
# 7. FACE SIMILARITY
# ==========================================

def find_best_match(features, used_ids):

    best_id = None
    best_score = -1.0

    for face_id, gallery in known_face_features.items():

        if face_id in used_ids:
            continue

        for stored_feature in gallery:

            score = face_recognizer.match(
                features,
                stored_feature,
                cv2.FaceRecognizerSF_FR_COSINE
            )

            if score > best_score:

                best_score = score
                best_id = face_id

    return best_id, best_score


# ==========================================
# 8. REGISTER NEW FACE
# ==========================================

def register_new_face(features):

    global next_face_id

    face_id = next_face_id

    next_face_id += 1

    known_face_features[face_id] = deque(
        [features.copy()],
        maxlen=MAX_FEATURES_PER_ID
    )

    expression_histories[face_id] = deque(
        maxlen=5
    )

    expression_cache[face_id] = "Analyzing"

    print(f"New Face ID: {face_id} | Registered")

    return face_id


# ==========================================
# 9. UPDATE FACE GALLERY
# ==========================================

def update_gallery(face_id, features):

    gallery = known_face_features[face_id]

    if len(gallery) == 0:

        gallery.append(features.copy())
        return

    similarities = []

    for stored_feature in gallery:

        score = face_recognizer.match(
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

        print(
            f"Gallery Updated: Face {face_id} | "
            f"Samples: {len(gallery)}"
        )


# ==========================================
# 10. IOU CALCULATION
# ==========================================

def calculate_iou(box1, box2):

    x1, y1, w1, h1 = box1[:4]
    x2, y2, w2, h2 = box2[:4]

    left = max(x1, x2)
    top = max(y1, y2)

    right = min(x1 + w1, x2 + w2)
    bottom = min(y1 + h1, y2 + h2)

    intersection = (
        max(0, right - left) *
        max(0, bottom - top)
    )

    area1 = w1 * h1
    area2 = w2 * h2

    union = area1 + area2 - intersection

    if union <= 0:
        return 0.0

    return intersection / union


# ==========================================
# 11. CENTER DISTANCE
# ==========================================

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


# ==========================================
# 12. MATCH DETECTIONS WITH TRACKS
# ==========================================

def associate_faces(detected_faces):

    global tracked_faces

    candidates = []

    for face_id, track in tracked_faces.items():

        previous_face = track["box"]

        for index, current_face in enumerate(detected_faces):

            iou = calculate_iou(
                previous_face,
                current_face
            )

            distance = calculate_center_distance(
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

            # Reject implausible matches

            if (
                iou < IOU_THRESHOLD
                and normalized_distance > CENTER_DISTANCE_THRESHOLD
            ):
                continue

            # Reject extreme face-size changes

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


# ==========================================
# 13. NEW / RETURNING FACE IDENTIFICATION
# ==========================================

def identify_new_face(frame, face, used_ids):

    features = extract_face_features(
        frame,
        face
    )

    if features is None:
        return None

    best_id, best_score = find_best_match(
        features,
        used_ids
    )

    # Existing identity found

    if (
        best_id is not None
        and best_score >= FACE_MATCH_THRESHOLD
    ):

        update_gallery(
            best_id,
            features
        )

        return best_id

    # First registration

    if len(known_face_features) == 0:

        return register_new_face(features)

    # Unknown face: find its pending candidate

    pending_match = None
    best_iou = 0

    for candidate in pending_faces:

        iou = calculate_iou(
            candidate["box"],
            face
        )

        if iou > best_iou:

            best_iou = iou
            pending_match = candidate

    if best_iou >= IOU_THRESHOLD and pending_match is not None:

        pending_match["box"] = face.copy()

        pending_match["count"] += 1

        pending_match["features"] = features.copy()

    else:

        pending_match = {
            "box": face.copy(),
            "count": 1,
            "features": features.copy()
        }

        pending_faces.append(
            pending_match
        )

    if pending_match["count"] < NEW_FACE_CONFIRMATION_FRAMES:

        return None

    new_id = register_new_face(
        pending_match["features"]
    )

    pending_faces.remove(
        pending_match
    )

    return new_id


# ==========================================
# 14. EXPRESSION PREDICTION
# ==========================================

def predict_expression(frame, face_id, face):

    try:

        prediction = expression_model.infer(
            frame,
            face[:-1]
        )

        expression_index = int(prediction[0])

        raw_expression = FacialExpressionRecog.getDesc(
            expression_index
        )

        if face_id not in expression_histories:

            expression_histories[face_id] = deque(
                maxlen=5
            )

        expression_histories[face_id].append(
            raw_expression
        )

        expression = Counter(
            expression_histories[face_id]
        ).most_common(1)[0][0]

        expression_cache[face_id] = expression

        return expression

    except Exception as error:

        print(
            f"Expression Error for Face {face_id}:",
            error
        )

        return expression_cache.get(
            face_id,
            "Analyzing"
        )


# ==========================================
# 15. CAMERA INITIALIZATION
# ==========================================

cap = cv2.VideoCapture(
    0,
    cv2.CAP_DSHOW
)

cap.set(
    cv2.CAP_PROP_FRAME_WIDTH,
    CAMERA_WIDTH
)

cap.set(
    cv2.CAP_PROP_FRAME_HEIGHT,
    CAMERA_HEIGHT
)

cap.set(
    cv2.CAP_PROP_BUFFERSIZE,
    1
)

if not cap.isOpened():

    print("ERROR: Cannot open webcam!")
    sys.exit()

print("\nFaceTrack AI - Advanced Tracking Started!")

print("Maximum Faces:", MAX_FACES)

print("Detection Resolution:",
      DETECTION_WIDTH, "x", DETECTION_HEIGHT)

print("Expression Interval:", EXPRESSION_INTERVAL)

print("Press Q to exit.\n")


# ==========================================
# 16. MAIN LOOP
# ==========================================

try:

    while True:

        success, frame = cap.read()

        if not success:

            print("Camera read error!")
            break

        frame_counter += 1

        height, width = frame.shape[:2]

        # ==================================
        # REDUCED RESOLUTION FACE DETECTION
        # ==================================

        small_frame = cv2.resize(
            frame,
            (DETECTION_WIDTH, DETECTION_HEIGHT),
            interpolation=cv2.INTER_LINEAR
        )

        face_detector.setInputSize(
            (DETECTION_WIDTH, DETECTION_HEIGHT)
        )

        _, small_faces = face_detector.detect(
            small_frame
        )

        detected_faces = []

        if small_faces is not None:

            scale_x = width / DETECTION_WIDTH
            scale_y = height / DETECTION_HEIGHT

            for small_face in small_faces:

                face = small_face.copy()

                # Scale bounding box

                face[0] *= scale_x
                face[1] *= scale_y
                face[2] *= scale_x
                face[3] *= scale_y

                # Scale five landmarks

                for i in range(4, 14, 2):

                    face[i] *= scale_x
                    face[i + 1] *= scale_y

                detected_faces.append(face)

        detected_faces.sort(
            key=lambda item: item[0]
        )

        detected_faces = detected_faces[:MAX_FACES]

        # ==================================
        # MATCH WITH EXISTING TRACKS
        # ==================================

        assignments = associate_faces(
            detected_faces
        )

        active_faces = {}

        used_ids = set()

        # ==================================
        # UPDATE EXISTING TRACKS
        # ==================================

        for index, face in enumerate(detected_faces):

            if index not in assignments:
                continue

            face_id = assignments[index]

            active_faces[face_id] = face

            used_ids.add(face_id)

            tracked_faces[face_id]["box"] = face.copy()

            tracked_faces[face_id]["missed"] = 0

        # ==================================
        # IDENTIFY UNMATCHED FACES
        # ==================================

        for index, face in enumerate(detected_faces):

            if index in assignments:
                continue

            face_id = identify_new_face(
                frame,
                face,
                used_ids
            )

            if face_id is None:
                continue

            # Avoid assigning the same ID twice

            if face_id in used_ids:
                continue

            active_faces[face_id] = face

            used_ids.add(face_id)

            tracked_faces[face_id] = {
                "box": face.copy(),
                "missed": 0
            }

        # ==================================
        # REMOVE LOST TRACKS
        # ==================================

        for face_id in list(tracked_faces.keys()):

            if face_id not in active_faces:

                tracked_faces[face_id]["missed"] += 1

            if (
                tracked_faces[face_id]["missed"]
                > TRACK_MAX_MISSED
            ):

                del tracked_faces[face_id]

        # ==================================
        # EXPIRE OLD PENDING FACES
        # ==================================

        # Keep only recent pending candidates.
        # Their count is reset when they disappear.

        current_pending = []

        for candidate in pending_faces:

            matched = False

            for face in detected_faces:

                if (
                    calculate_iou(candidate["box"], face)
                    >= IOU_THRESHOLD
                ):

                    matched = True
                    break

            if not matched:

                candidate["count"] = 0

            if candidate["count"] > 0:

                current_pending.append(candidate)

        pending_faces[:] = current_pending

        # ==================================
        # PROCESS ACTIVE FACES
        # ==================================

        for face_id, face in active_faces.items():

            x, y, w, h = face[:4].astype(int)

            # Expression prediction every 4 frames

            if (
                face_id not in expression_cache
                or frame_counter % EXPRESSION_INTERVAL == 0
            ):

                expression = predict_expression(
                    frame,
                    face_id,
                    face
                )

            else:

                expression = expression_cache[face_id]

            # ==================================
            # DRAW FACE BOX
            # ==================================

            cv2.rectangle(
                frame,
                (x, y),
                (x + w, y + h),
                (0, 255, 0),
                2
            )

            # ==================================
            # DRAW LANDMARKS
            # ==================================

            landmarks = face[4:14].astype(int).reshape(5, 2)

            for point in landmarks:

                cv2.circle(
                    frame,
                    tuple(point),
                    3,
                    (0, 255, 255),
                    -1
                )

            # ==================================
            # FACE ID + EXPRESSION
            # ==================================

            label = (
                f"Face {face_id}: "
                f"{expression.upper()}"
            )

            cv2.putText(
                frame,
                label,
                (x, max(y - 12, 25)),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.65,
                (0, 255, 0),
                2
            )

        # ==================================
        # DISPLAY FACE COUNT
        # ==================================

        face_count = len(active_faces)

        cv2.rectangle(
            frame,
            (10, 10),
            (width - 10, 65),
            (30, 30, 30),
            -1
        )

        cv2.putText(
            frame,
            f"Total Faces: {face_count}",
            (20, 47),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.8,
            (0, 255, 0),
            2
        )

        cv2.imshow(
            "FaceTrack AI - Advanced Tracking",
            frame
        )

        if cv2.waitKey(1) & 0xFF == ord("q"):
            break


except Exception as error:

    print("Runtime Error:", error)

    import traceback
    traceback.print_exc()


finally:

    cap.release()

    cv2.destroyAllWindows()

    print("FaceTrack AI Stopped.")
