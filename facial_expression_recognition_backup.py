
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
# 2. MULTI-FACE EXPRESSION HISTORY
# ==========================================

expression_histories = {}

# ==========================================
# 3. LOAD MODELS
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
# 4. CAMERA INITIALIZATION
# ==========================================

cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)

cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

if not cap.isOpened():
    print("ERROR: Cannot open webcam!")
    exit()

print("FaceTrack AI - Multi-Face Recognition Started!")
print("Press Q to exit.")

# ==========================================
# 5. MAIN LOOP
# ==========================================

try:

    while True:

        success, frame = cap.read()

        if not success:
            print("ERROR: Cannot read webcam frame!")
            break

        height, width = frame.shape[:2]

        face_detector.setInputSize((width, height))

        # Detect ALL faces
        _, faces = face_detector.detect(frame)

        face_count = 0

        if faces is not None and len(faces) > 0:

            # Sort faces from left to right
            faces = sorted(
                faces,
                key=lambda item: item[0]
            )

            face_count = len(faces)

            current_histories = {}

            # ==================================
            # PROCESS EVERY DETECTED FACE
            # ==================================

            for face_id, face in enumerate(faces):

                x, y, w, h = face[:4].astype(int)

                # ==================================
                # AI EXPRESSION PREDICTION
                # ==================================

                prediction = expression_model.infer(
                    frame,
                    face[:-1]
                )

                expression_index = int(prediction[0])

                raw_expression = FacialExpressionRecog.getDesc(
                    expression_index
                )

                # Independent history for each face
                if face_id not in expression_histories:
                    expression_histories[face_id] = deque(maxlen=5)

                expression_histories[face_id].append(
                    raw_expression
                )

                expression = Counter(
                    expression_histories[face_id]
                ).most_common(1)[0][0]

                current_histories[face_id] = expression_histories[face_id]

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
                # FACE ID AND EXPRESSION LABEL
                # ==================================

                label = f"Face {face_id + 1}: {expression.upper()}"

                cv2.putText(
                    frame,
                    label,
                    (x, max(y - 12, 25)),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.65,
                    (0, 255, 0),
                    2
                )

            # Keep only current face histories
            expression_histories = current_histories

        else:

            expression_histories.clear()

        # ==========================================
        # 6. DISPLAY FACE COUNT
        # ==========================================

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
            "FaceTrack AI - Multi-Face Expression Recognition",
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
