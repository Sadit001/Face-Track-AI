from app.services.face_engine import FaceTrackEngine

print("Testing FaceTrack AI Engine...")

engine = FaceTrackEngine()

print("Engine initialized successfully!")
print("Next Face ID:", engine.next_face_id)