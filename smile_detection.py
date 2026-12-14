
import cv2
import mediapipe as mp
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
    num_faces=1,
    output_face_blendshapes=True
)

# -----------------------------------
# 2. Smile threshold
# -----------------------------------

SMILE_THRESHOLD = 0.50

# -----------------------------------
# 3. Webcam setup
# -----------------------------------

cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)

cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

if not cap.isOpened():
    print("Cannot access webcam.")
    exit()

last_timestamp = -1

print("FaceTrack AI - Smile Detection Started!")
print("Press Q to exit.")

# -----------------------------------
# 4. Face Landmarker
# -----------------------------------

with FaceLandmarker.create_from_options(options) as landmarker:

    while True:

        ret, frame = cap.read()

        if not ret:
            print("Cannot read camera frame.")
            break

        frame = cv2.flip(frame, 1)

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
        # 5. Smile analysis
        # -----------------------------------

        if results.face_blendshapes:

            blendshapes = results.face_blendshapes[0]

            scores = {
                item.category_name: item.score
                for item in blendshapes
            }

            left_smile = scores.get("mouthSmileLeft", 0.0)
            right_smile = scores.get("mouthSmileRight", 0.0)

            smile_score = (left_smile + right_smile) / 2

            if smile_score >= SMILE_THRESHOLD:
                status = "SMILE DETECTED"
                color = (0, 255, 0)
            else:
                status = "NEUTRAL / NO SMILE"
                color = (0, 0, 255)

            cv2.putText(
                frame,
                status,
                (15, 40),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.8,
                color,
                2
            )

            cv2.putText(
                frame,
                f"Smile Score: {smile_score:.3f}",
                (15, 80),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.7,
                (255, 255, 255),
                2
            )

            cv2.putText(
                frame,
                f"Left: {left_smile:.2f} Right: {right_smile:.2f}",
                (15, 115),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.55,
                (255, 255, 255),
                2
            )

        else:

            cv2.putText(
                frame,
                "No Face Detected",
                (15, 40),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.8,
                (0, 0, 255),
                2
            )

        cv2.imshow(
            "FaceTrack AI - Smile Detection",
            frame
        )

        if cv2.waitKey(1) & 0xFF == ord("q"):
            break

cap.release()
cv2.destroyAllWindows()

print("Smile Detection Stopped.")
