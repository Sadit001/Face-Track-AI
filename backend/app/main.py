
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.websocket import router as websocket_router


app = FastAPI(
    title="FaceTrack AI API",
    description="AI-powered Facial Analysis and Tracking Backend",
    version="1.0.0"
)

# Frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {
        "application": "FaceTrack AI",
        "status": "running",
        "message": "Backend is ready"
    }


@app.get("/health")
async def health_check():
    return {
        "status": "ok",
        "version": "1.0.0",
        "modelsLoaded": [],
        "uptimeSeconds": 0
    }


# Register WebSocket router
app.include_router(websocket_router)
