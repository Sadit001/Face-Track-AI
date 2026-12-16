# FaceTrack AI

### AI-Powered Facial Detection, Recognition, Tracking, and Expression Analysis

FaceTrack AI is an ongoing computer vision project focused on developing a web-based system for facial detection, recognition, tracking, and expression analysis.

The project combines multiple pre-trained AI models and computer vision techniques to analyze facial features from live webcam input. It aims to provide a platform where multiple faces can be detected, assigned unique tracking IDs, and analyzed based on their visible facial expressions and movements.

The application is being developed using Python, OpenCV, FastAPI, and Next.js. Development is ongoing, with plans to expand its capabilities, improve performance, and introduce additional facial analysis features.

## Project Objectives

The main objective of FaceTrack AI is to develop a flexible and extensible facial analysis system that can process live video input and provide useful information through a web-based interface.

The project focuses on:

- Detecting multiple faces from live webcam input.
- Extracting facial features and comparing them for recognition.
- Assigning unique IDs to detected faces.
- Tracking faces across consecutive video frames.
- Re-identifying previously tracked faces when they return.
- Classifying visible facial expressions.
- Analyzing facial landmarks and movements.
- Building a web-based interface for monitoring and visualization.

## AI Models and Technologies

The project currently uses the following pre-trained models and computer vision techniques:

| Model / Technology | Purpose |
|---|---|
| YuNet | Face detection |
| SFace | Facial feature extraction and face recognition |
| MobileFaceNet | Facial expression recognition |
| MediaPipe Face Landmarker | Facial landmark detection |
| MediaPipe Blendshapes | Smile analysis |
| Eye Aspect Ratio (EAR) | Eye blink detection |
| OpenCV solvePnP | Head pose estimation |

### Facial Expression Recognition

The expression recognition model supports seven expression categories:

- Angry
- Disgust
- Fearful
- Happy
- Neutral
- Sad
- Surprised

These are model-generated classifications of visible facial expressions and should not be interpreted as confirmed emotional states.

## Current Features

### Face Detection
- Real-time face detection using YuNet.
- Facial bounding box extraction.
- Five-point facial landmark extraction.
- Support for detecting multiple faces.

### Face Recognition and Tracking
- Facial feature extraction using SFace.
- Facial feature similarity comparison.
- Unique Face ID assignment.
- Face tracking across consecutive frames.
- Basic re-identification logic.

### Facial Expression Recognition
- Facial expression classification using MobileFaceNet.
- Support for seven expression categories.
- Temporal smoothing to reduce prediction fluctuations.

### Facial Landmark Analysis
- Facial landmark detection using MediaPipe.
- Landmark-based facial analysis.
- Foundation for additional facial movement features.

### Additional Facial Analysis
The project also includes separate implementations for:

- Eye blink detection using Eye Aspect Ratio.
- Smile analysis using MediaPipe Blendshapes.
- Head movement estimation using facial landmarks and OpenCV.

### Web Application
The web interface includes:

- Overview Dashboard
- Live Monitoring
- Face Tracking
- Expression Analysis
- Activity History
- Application Settings

The frontend communicates with the backend through WebSocket-based frame transmission.

## Technology Stack

### Artificial Intelligence and Computer Vision
- Python
- OpenCV
- NumPy
- MediaPipe
- ONNX models

### Backend
- FastAPI
- Python
- WebSocket
- Uvicorn

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS

### Communication
- REST API
- WebSocket

## Project Structure

```text
Face-Track-AI/
│
├── backend/
│   └── app/
│       ├── services/
│       │   ├── __init__.py
│       │   └── face_engine.py
│       ├── main.py
│       └── websocket.py
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── services/
│   └── types/
│
├── models/
│   ├── expression/
│   │   ├── face_detection_yunet_2023mar.onnx
│   │   ├── facial_expression_recognition_mobilefacenet_2022july_int8bq.onnx
│   │   └── facial_fer_model.py
│   │
│   ├── recognition/
│   │   └── face_recognition_sface_2021dec_int8bq.onnx
│   │
│   └── face_landmarker.task
│
├── expression_detection.py
├── eye_blink_detection.py
├── face_detection.py
├── face_landmark.py
├── facial_expression_recognition.py
├── head_movement.py
├── smile_detection.py
├── webcam_test.py
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Python 3.12
- Node.js and npm
- Git
- A webcam

### 1. Clone the Repository

```bash
git clone https://github.com/Sadit001/Face-Track-AI.git
cd Face-Track-AI
```

### 2. Backend Setup

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate the environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the required packages:

```bash
pip install fastapi "uvicorn[standard]" opencv-python numpy python-multipart
```

Additional dependencies may be required depending on the enabled AI modules.

Start the backend server:

```bash
python -m uvicorn app.main:app --reload --app-dir backend --host 127.0.0.1 --port 8000
```

Backend URL:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Frontend Setup

Open a separate terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

Create a `.env.local` file inside the frontend directory:

```env
NEXT_PUBLIC_WS_URL=ws://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

Open the application:

```text
http://localhost:3000
```

## Development Roadmap

FaceTrack AI is an actively developing project. Several improvements and additional capabilities are planned for future development.

### Planned Improvements

- [ ] Complete real-time AI inference integration with the WebSocket backend.
- [ ] Improve multi-face tracking and re-identification reliability.
- [ ] Integrate eye blink detection into the main facial analysis pipeline.
- [ ] Integrate smile detection and head movement analysis.
- [ ] Improve facial expression prediction stability.
- [ ] Develop more detailed real-time monitoring features.
- [ ] Add face tracking history and session management.
- [ ] Implement face entry and exit event tracking.
- [ ] Improve processing performance for CPU-based systems.
- [ ] Introduce database integration for storing authorized analysis records.
- [ ] Implement user authentication and access control.
- [ ] Evaluate model performance using suitable datasets and evaluation metrics.
- [ ] Explore additional computer vision and machine learning capabilities.

The roadmap may evolve as development progresses and new requirements emerge.

## Development Approach

The project is being developed incrementally, with an emphasis on modular design and practical implementation.

Each component is developed and tested separately before being integrated into the main application. This approach makes it easier to improve existing functionality, experiment with different models, and introduce new features without redesigning the entire system.

Future development will focus on improving the reliability of facial tracking, integrating the individual analysis modules, and making the application more efficient and suitable for real-time use.

## Privacy and Responsible Use

FaceTrack AI processes facial images and extracts biometric features. It is intended for controlled development, testing, and research purposes.

Any real-world use should involve appropriate user consent, secure handling of facial data, and compliance with applicable privacy and data protection requirements.

The Face IDs generated by the system are tracking identifiers and do not represent verified personal identities.

## Developer

**Mahabubul Alam**

Computer Science and Engineering  
Independent University, Bangladesh

## Repository

GitHub: https://github.com/Sadit001/Face-Track-AI

FaceTrack AI is an ongoing project, and its features and capabilities will continue to evolve through future development and experimentation.
