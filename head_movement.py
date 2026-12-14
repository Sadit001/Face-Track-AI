
import cv2
import mediapipe as mp
import numpy as np
import time
from pathlib import Path

# -----------------------------------
# 1. Model setup
# -----------------------------------

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "face_landmarker.task"

BaseOptions = mp.tasks.BaseOptions
FaceLandmarker = mp.tasks.vision.FaceLandmarker
FaceLandmarkerOptions = mp.tasks.vision.FaceLandmarkerOptions
VisionRunningMode = mp.tasks.vision.RunningMode

options = FaceLandmarkerOptions(
    base_options=BaseOptions(
        model_asset_path=str(MODEL_PATH)
    ),
    running_mode=VisionRunningMode.VIDEO,
    num_faces=1
)

# -----------------------------------
# 2. 3D face reference points
# -----------------------------------

model_points = np.array([
    (0.0, 0.0, 0.0),          # Nose tip
    (0.0, -330.0, -65.0),     # Chin
    (-225.0, 170.0, -135.0),  # Left eye corner
    (225.0, 170.0, -135.0),   # Right eye corner
    (-150.0, -150.0, -125.0), # Left mouth corner
    (150.0, -150.0, -125.0)   # Right mouth corner
], dtype=np.float64)

# Corresponding MediaPipe landmark indexes
LANDMARK_IDS = [1, 152, 33, 263, 61, 291]

# -----------------------------------
# 3. Webcam
# -----------------------------------

cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)

cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

if not cap.isOpened():
    print("Cannot access webcam.")
    exit()

last_timestamp = -1

print("FaceTrack AI - Head Movement Tracking Started!")
print("Press Q to exit.")

# -----------------------------------
# 4. Face Landmarker
# -----------------------------------

with FaceLandmarker.create_from_options(options) as landmarker:

    while True:

        ret, frame = cap.read()

        if not ret:
            break

        frame = cv2.flip(frame, 1)

        height, width, _ = frame.shape

        rgb_frame = cv2.cvtColor(
            frame,
            cv2.COLOR_BGR2RGB
        )

        mp_image = mp.Image(
            image_format=mp.ImageFormat.SRGB,
            data=rgb_frame
        )

        timestamp_ms = int(time.monotonic() * 1000)

        if timestamp_ms <= last_timestamp:
            timestamp_ms = last_timestamp + 1

        last_timestamp = timestamp_ms

        results = landmarker.detect_for_video(
            mp_image,
            timestamp_ms
        )

        # -----------------------------------
        # 5. Head pose estimation
        # -----------------------------------

        if results.face_landmarks:

            landmarks = results.face_landmarks[0]

            image_points = np.array([
                (
                    landmarks[i].x * width,
                    landmarks[i].y * height
                )
                for i in LANDMARK_IDS
            ], dtype=np.float64)

            focal_length = width

            camera_matrix = np.array([
                [focal_length, 0, width / 2],
                [0, focal_length, height / 2],
                [0, 0, 1]
            ], dtype=np.float64)

            distortion = np.zeros((4, 1))

            success, rotation_vector, translation_vector = (
                cv2.solvePnP(
                    model_points,
                    image_points,
                    camera_matrix,
                    distortion,
                    flags=cv2.SOLVEPNP_ITERATIVE
                )
            )

            if success:

                rotation_matrix, _ = cv2.Rodrigues(
                    rotation_vector
                )

                projection_matrix = np.hstack(
                    (rotation_matrix, translation_vector)
                )

                _, _, _, _, _, _, euler_angles = (
                    cv2.decomposeProjectionMatrix(
                        projection_matrix
                    )
                )

                pitch, yaw, roll = euler_angles.flatten()

                # -----------------------------------
                # 6. Display head movement
                # -----------------------------------

                cv2.putText(
                    frame,
                    f"Yaw: {yaw:.1f}",
                    (15, 35),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.7,
                    (0, 255, 0),
                    2
                )

                cv2.putText(
                    frame,
                    f"Pitch: {pitch:.1f}",
                    (15, 70),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.7,
                    (0, 255, 255),
                    2
                )

                cv2.putText(
                    frame,
                    f"Roll: {roll:.1f}",
                    (15, 105),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.7,
                    (255, 0, 0),
                    2
                )

                # Draw nose reference point
                nose = tuple(image_points[0].astype(int))

                cv2.circle(
                    frame,
                    nose,
                    5,
                    (0, 0, 255),
                    -1
                )

        else:

            cv2.putText(
                frame,
                "No Face Detected",
                (15, 35),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.7,
                (0, 0, 255),
                2
            )

        cv2.imshow(
            "FaceTrack AI - Head Movement Tracking",
            frame
        )

        if cv2.waitKey(1) & 0xFF == ord("q"):
            break

cap.release()
cv2.destroyAllWindows()

print("Head Movement Tracking Stopped.")
