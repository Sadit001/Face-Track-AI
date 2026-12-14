
import cv2
import mediapipe as mp
import time
from collections import deque, Counter

# =====================================
# 1. MEDIAPIPE CONFIGURATION
# =====================================

BaseOptions = mp.tasks.BaseOptions
FaceLandmarker = mp.tasks.vision.FaceLandmarker
FaceLandmarkerOptions = mp.tasks.vision.FaceLandmarkerOptions
VisionRunningMode = mp.tasks.vision.RunningMode

MODEL_PATH = "models/face_landmarker.task"

# Keep recent predictions for smoothing
expression_history = deque(maxlen=7)


# =====================================
# 2. BLENDSHAPE SCORE FUNCTIONS
# =====================================

def get_blendshape_scores(categories):

    scores = {}

    for category in categories:
        scores[category.category_name] = category.score

    return scores


def average(scores, name1, name2):

    return (
        scores.get(name1, 0.0) +
        scores.get(name2, 0.0)
    ) / 2


# =====================================
# 3. EXPRESSION CLASSIFICATION
# =====================================

def classify_expression(scores):

    # Happy
    smile = average(
        scores, "mouthSmileLeft", "mouthSmileRight"
    )

    # Sad
    frown = average(
        scores, "mouthFrownLeft", "mouthFrownRight"
    )

    mouth_lower_down = average(
        scores, "mouthLowerDownLeft", "mouthLowerDownRight"
    )

    mouth_shrug = scores.get("mouthShrugLower", 0.0)

    brow_inner_up = scores.get("browInnerUp", 0.0)

    # Angry-like
    brow_down = average(
        scores, "browDownLeft", "browDownRight"
    )

    eye_squint = average(
        scores, "eyeSquintLeft", "eyeSquintRight"
    )

    nose_sneer = average(
        scores, "noseSneerLeft", "noseSneerRight"
    )

    mouth_press = average(
        scores, "mouthPressLeft", "mouthPressRight"
    )

    # Surprised
    eye_wide = average(
        scores, "eyeWideLeft", "eyeWideRight"
    )

    jaw_open = scores.get("jawOpen", 0.0)

    mouth_funnel = scores.get("mouthFunnel", 0.0)

    # ---------------------------------
    # EXPRESSION SCORES
    # ---------------------------------

    happy_score = smile

    surprised_score = (
        0.40 * eye_wide +
        0.30 * jaw_open +
        0.20 * brow_inner_up +
        0.10 * mouth_funnel
    )

    angry_score = (
        0.35 * brow_down +
        0.25 * eye_squint +
        0.20 * nose_sneer +
        0.20 * mouth_press
    )

    sad_score = (
        0.35 * frown +
        0.30 * brow_inner_up +
        0.20 * mouth_lower_down +
        0.15 * mouth_shrug
    )

    # ---------------------------------
    # CLASSIFICATION RULES
    # ---------------------------------

    # Happy
    if smile > 0.50:
        return "Happy"

    # Surprised
    if (
        surprised_score > 0.30
        and eye_wide > 0.25
        and (jaw_open > 0.20 or brow_inner_up > 0.35)
    ):
        return "Surprised"

    # Angry-like
    if (
        angry_score > 0.27
        and brow_down > 0.25
        and (
            eye_squint > 0.20
            or nose_sneer > 0.20
            or mouth_press > 0.25
        )
    ):
        return "Angry-like"

    # Sad-like
    if (
        sad_score > 0.22
        and (
            frown > 0.15
            or (brow_inner_up > 0.40 and mouth_lower_down > 0.10)
        )
    ):
        return "Sad-like"

    # Tense-like
    if mouth_press > 0.45 and brow_down > 0.25:
        return "Tense-like"

    return "Neutral"


# =====================================
# 4. PREDICTION SMOOTHING
# =====================================

def smooth_prediction(expression):

    expression_history.append(expression)

    counts = Counter(expression_history)

    return counts.most_common(1)[0][0]


# =====================================
# 5. FACE LANDMARKER OPTIONS
# =====================================

options = FaceLandmarkerOptions(
    base_options=BaseOptions(
        model_asset_path=MODEL_PATH
    ),
    running_mode=VisionRunningMode.VIDEO,
    num_faces=1,
    output_face_blendshapes=True
)


# =====================================
# 6. START WEBCAM
# =====================================

cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)

# Reduce camera resolution for your laptop
cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

if not cap.isOpened():

    print("Cannot open webcam!")
    exit()

print("FaceTrack AI - Expression Detection Started!")
print("Press Q to exit.")


# =====================================
# 7. MAIN LOOP
# =====================================

with FaceLandmarker.create_from_options(options) as landmarker:

    last_timestamp = 0

    while cap.isOpened():

        success, frame = cap.read()

        if not success:
            print("Cannot read webcam frame.")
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

        timestamp = max(
            int(time.monotonic() * 1000),
            last_timestamp + 1
        )

        last_timestamp = timestamp

        result = landmarker.detect_for_video(
            mp_image,
            timestamp
        )

        expression = "No Face Detected"

        if result.face_blendshapes:

            categories = result.face_blendshapes[0]

            scores = get_blendshape_scores(categories)

            raw_expression = classify_expression(scores)

            expression = smooth_prediction(raw_expression)

        else:
            expression_history.clear()

        # =================================
        # 8. DISPLAY RESULT
        # =================================

        cv2.rectangle(
            frame,
            (10, 10),
            (frame.shape[1] - 10, 75),
            (30, 30, 30),
            -1
        )

        cv2.putText(
            frame,
            f"Expression: {expression}",
            (25, 53),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.9,
            (0, 255, 0),
            2
        )

        cv2.imshow(
            "FaceTrack AI - Expression Detection",
            frame
        )

        if cv2.waitKey(1) & 0xFF == ord("q"):
            break


# =====================================
# 9. CLEANUP
# =====================================

cap.release()
cv2.destroyAllWindows()

print("Expression Detection Stopped.")
