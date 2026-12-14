
import cv2

print("Starting webcam test...")

# Use Windows DirectShow backend
cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)

print("Camera opened:", cap.isOpened())

if not cap.isOpened():
    print("Camera 0 failed. Trying default backend...")
    cap = cv2.VideoCapture(0)

if not cap.isOpened():
    print("ERROR: OpenCV cannot access the webcam.")
    exit()

print("Webcam connected successfully!")

while True:
    ret, frame = cap.read()

    if not ret:
        print("Could not read webcam frame.")
        break

    frame = cv2.flip(frame, 1)

    cv2.imshow("FaceTrack AI - Webcam Test", frame)

    if cv2.waitKey(1) & 0xFF == ord("q"):
        break

cap.release()
cv2.destroyAllWindows()

print("Webcam test finished.")
