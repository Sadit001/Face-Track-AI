
import cv2
import mediapipe as mp
import time
from pathlib import Path

# -----------------------------------
# 1. Model path
# -----------------------------------

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "face_landmarker.task"

if not MODEL_PATH.exists():
    raise FileNotFoundError(
        f"Face Landmarker model not found: {MODEL_PATH}"
    )

# -----------------------------------
# 2. Initialize MediaPipe
# -----------------------------------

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
# 3. Start webcam
# -----------------------------------

cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)

if not cap.isOpened():
    print("Error: Cannot access webcam.")
    exit()

cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

print("FaceTrack AI - Landmark Tracking Started!")
print("Press Q to exit.")

last_timestamp = -1

# -----------------------------------
# 4. Create Face Landmarker
# -----------------------------------

with FaceLandmarker.create_from_options(options) as landmarker:

    while True:

        ret, frame = cap.read()

        if not ret:
            print("Failed to capture frame.")
            break

        # Mirror webcam
        frame = cv2.flip(frame, 1)

        # Convert BGR to RGB
        rgb_frame = cv2.cvtColor(
            frame,
            cv2.COLOR_BGR2RGB
        )

        # Create MediaPipe image
        mp_image = mp.Image(
            image_format=mp.ImageFormat.SRGB,
            data=rgb_frame
        )

        # Generate increasing timestamp
        timestamp_ms = int(time.monotonic() * 1000)

        if timestamp_ms <= last_timestamp:
            timestamp_ms = last_timestamp + 1

        last_timestamp = timestamp_ms

        # Detect facial landmarks
        results = landmarker.detect_for_video(
            mp_image,
            timestamp_ms
        )

        # -----------------------------------
        # 5. Draw facial landmarks
        # -----------------------------------

        if results.face_landmarks:

            for face_landmarks in results.face_landmarks:

                height, width, _ = frame.shape

                for landmark in face_landmarks:

                    x = int(landmark.x * width)
                    y = int(landmark.y * height)

                    cv2.circle(
                        frame,
                        (x, y),
                        1,
                        (0, 255, 0),
                        -1
                    )

                cv2.putText(
                    frame,
                    "Face Landmarks Detected",
                    (15, 35),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.7,
                    (0, 255, 0),
                    2
                )

                cv2.putText(
                    frame,
                    f"Landmarks: {len(face_landmarks)}",
                    (15, 65),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.6,
                    (255, 255, 255),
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

        # Display output
        cv2.imshow(
            "FaceTrack AI - Facial Landmark Tracking",
            frame
        )

        if cv2.waitKey(1) & 0xFF == ord("q"):
            break

# -----------------------------------
# 6. Release resources
# -----------------------------------

cap.release()
cv2.destroyAllWindows()

print("Landmark Tracking Stopped.")
