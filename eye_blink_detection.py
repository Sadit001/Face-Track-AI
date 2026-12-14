
import cv2
import mediapipe as mp
import numpy as np
import time
from pathlib import Path

# -----------------------------------
# 1. EAR calculation function
# -----------------------------------

def calculate_ear(eye_points):
    p1, p2, p3, p4, p5, p6 = eye_points

    vertical_1 = np.linalg.norm(p2 - p6)
    vertical_2 = np.linalg.norm(p3 - p5)
    horizontal = np.linalg.norm(p1 - p4)

    if horizontal == 0:
        return 0.0

    ear = (vertical_1 + vertical_2) / (2.0 * horizontal)

    return ear


# -----------------------------------
# 2. Model setup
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
# 3. Eye landmark indexes
# -----------------------------------

RIGHT_EYE = [33, 160, 158, 133, 153, 144]
LEFT_EYE = [362, 385, 387, 263, 373, 380]

# Initial threshold (may need calibration)
EAR_THRESHOLD = 0.21
CLOSED_FRAMES_REQUIRED = 2

# -----------------------------------
# 4. Variables
# -----------------------------------

blink_count = 0
closed_frames = 0
eye_closed = False

# -----------------------------------
# 5. Webcam
# -----------------------------------

cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)

cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

if not cap.isOpened():
    print("Cannot access webcam.")
    exit()

last_timestamp = -1

print("FaceTrack AI - Eye Blink Detection Started!")
print("Press Q to exit.")

# -----------------------------------
# 6. Start Face Landmarker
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
        # 7. Process face landmarks
        # -----------------------------------

        if results.face_landmarks:

            landmarks = results.face_landmarks[0]

            right_eye = np.array([
                [landmarks[i].x * width,
                 landmarks[i].y * height]
                for i in RIGHT_EYE
            ])

            left_eye = np.array([
                [landmarks[i].x * width,
                 landmarks[i].y * height]
                for i in LEFT_EYE
            ])

            right_ear = calculate_ear(right_eye)
            left_ear = calculate_ear(left_eye)

            average_ear = (right_ear + left_ear) / 2.0

            # Draw eye landmarks
            for point in np.concatenate(
                (right_eye, left_eye)
            ):
                cv2.circle(
                    frame,
                    tuple(point.astype(int)),
                    2,
                    (0, 255, 0),
                    -1
                )

            # -----------------------------------
            # 8. Blink detection
            # -----------------------------------

            if average_ear < EAR_THRESHOLD:

                closed_frames += 1

                if (
                    closed_frames >= CLOSED_FRAMES_REQUIRED
                    and not eye_closed
                ):
                    blink_count += 1
                    eye_closed = True

            else:
                closed_frames = 0
                eye_closed = False

            eye_status = (
                "CLOSED"
                if average_ear < EAR_THRESHOLD
                else "OPEN"
            )

            cv2.putText(
                frame,
                f"Eye Status: {eye_status}",
                (15, 35),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.7,
                (0, 255, 0),
                2
            )

            cv2.putText(
                frame,
                f"EAR: {average_ear:.3f}",
                (15, 70),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.7,
                (255, 255, 255),
                2
            )

            cv2.putText(
                frame,
                f"Blink Count: {blink_count}",
                (15, 105),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.7,
                (0, 255, 255),
                2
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
            "FaceTrack AI - Eye Blink Detection",
            frame
        )

        if cv2.waitKey(1) & 0xFF == ord("q"):
            break

cap.release()
cv2.destroyAllWindows()

print("Total Blink Count:", blink_count)
print("Eye Blink Detection Stopped.")
