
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

sys.path.insert(0, EXPRESSION_DIR)

from facial_fer_model import FacialExpressionRecog


# ==========================================
# 2. TRACKING CONFIGURATION
# ==========================================

expression_histories = {}

tracked_faces = {}

next_face_id = 1

MAX_MISSING_FRAMES = 150

MATCH_THRESHOLD = 100


# ==========================================
# 3. FACE TRACKING FUNCTIONS
# ==========================================

def calculate_center(face):

    x, y, w, h = face[:4]

    return (
        x + w / 2,
        y + h / 2
    )


def match_faces(detected_faces):

    global tracked_faces, next_face_id

    updated_tracks = {}

    used_ids = set()

    # Match current detections with previous tracks
    for face in detected_faces:

        center = calculate_center(face)

        best_id = None
        best_distance = MATCH_THRESHOLD

        for face_id, track in tracked_faces.items():

            if face_id in used_ids:
                continue

            old_center = track["center"]

            distance = np.sqrt(
                (center[0] - old_center[0]) ** 2 +
                (center[1] - old_center[1]) ** 2
            )

            if distance < best_distance:

                best_distance = distance
                best_id = face_id

        # Create a new ID if no match exists
        if best_id is None:

            best_id = next_face_id
            next_face_id += 1

            expression_histories[best_id] = deque(maxlen=5)

        used_ids.add(best_id)

        updated_tracks[best_id] = {
            "center": center,
            "face": face,
            "missing": 0
        }

    # Retain temporarily missing tracks
    for face_id, track in tracked_faces.items():

        if face_id not in updated_tracks:

            track["missing"] += 1

            if track["missing"] <= MAX_MISSING_FRAMES:

                updated_tracks[face_id] = track

            else:

                expression_histories.pop(face_id, None)

    tracked_faces = updated_tracks

    # Return currently visible faces only
    return {
        face_id: track["face"]
        for face_id, track in tracked_faces.items()
        if track["missing"] == 0
    }


# ==========================================
# 4. LOAD MODELS
# ==========================================

print("Loading YuNet Face Detector...")

face_detector = cv2.FaceDetectorYN.create(
    FACE_MODEL,
    "",
    (640, 480),
    0.6,
    0.3,
    5000
)

print("Loading MobileFaceNet Expression Model...")

expression_model = FacialExpressionRecog(
    modelPath=EXPRESSION_MODEL,
    backendId=cv2.dnn.DNN_BACKEND_OPENCV,
    targetId=cv2.dnn.DNN_TARGET_CPU
)

print("Both models loaded successfully!")


# ==========================================
# 5. CAMERA INITIALIZATION
# ==========================================

cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)

cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

if not cap.isOpened():

    print("ERROR: Cannot open webcam!")
    exit()

print("FaceTrack AI - Multi-Face Tracking Started!")
print("Press Q to exit.")


# ==========================================
# 6. MAIN LOOP
# ==========================================

try:

    while True:

        success, frame = cap.read()

        if not success:

            print("ERROR: Cannot read webcam frame!")
            break

        height, width = frame.shape[:2]

        face_detector.setInputSize((width, height))

        # Detect all faces
        _, faces = face_detector.detect(frame)

        if faces is None:
            faces = []

        # Sort detections from left to right
        faces = sorted(
            faces,
            key=lambda item: item[0]
        )

        # Match faces with previous frames
        active_faces = match_faces(faces)

        face_count = len(active_faces)

        # ==================================
        # PROCESS EACH TRACKED FACE
        # ==================================

        for face_id, face in active_faces.items():

            x, y, w, h = face[:4].astype(int)

            # AI expression prediction
            prediction = expression_model.infer(
                frame,
                face[:-1]
            )

            expression_index = int(prediction[0])

            raw_expression = FacialExpressionRecog.getDesc(
                expression_index
            )

            # Individual expression history
            if face_id not in expression_histories:

                expression_histories[face_id] = deque(maxlen=5)

            expression_histories[face_id].append(
                raw_expression
            )

            expression = Counter(
                expression_histories[face_id]
            ).most_common(1)[0][0]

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
            # DRAW FIVE LANDMARKS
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

            label = f"Face {face_id}: {expression.upper()}"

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

        cv2.rectangle(
            frame,
            (10, 10),
            (width - 10, 65),
            (30, 30, 30),
            -1
        )

        cv2.putText(
            frame,
            f"Total Faces Detected: {face_count}",
            (20, 47),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.8,
            (0, 255, 0),
            2
        )

        cv2.imshow(
            "FaceTrack AI - Multi-Face Tracking",
            frame
        )

        if cv2.waitKey(1) & 0xFF == ord("q"):
            break


except Exception as error:

    print("Runtime Error:", error)


finally:

    cap.release()
    cv2.destroyAllWindows()

    print("FaceTrack AI Stopped.")
