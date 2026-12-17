
import asyncio
import base64
import binascii
import time
from datetime import datetime, timezone

import cv2
import numpy as np
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.services.face_engine import FaceTrackEngine

router = APIRouter()


@router.websocket("/ws/monitoring")
async def monitoring_websocket(websocket: WebSocket):
    await websocket.accept()

    print("FaceTrack AI: WebSocket client connected")

    frame_index = 0
    engine = None

    try:
        print("FaceTrack AI: Loading AI engine...")

        engine = await asyncio.to_thread(FaceTrackEngine)

        print("FaceTrack AI: AI engine ready. Starting frame processing.")

        while True:
            message = await websocket.receive_json()

            if not isinstance(message, dict) or message.get("type") != "frame":
                await websocket.send_json({
                    "type": "error",
                    "message": "Unsupported message type"
                })
                continue

            frame_data = message.get("data")

            if not isinstance(frame_data, str) or not frame_data:
                await websocket.send_json({
                    "type": "error",
                    "message": "Invalid frame data"
                })
                continue

            try:
                if "," in frame_data:
                    frame_data = frame_data.split(",", 1)[1]

                image_bytes = base64.b64decode(
                    frame_data,
                    validate=True
                )

                image_array = np.frombuffer(
                    image_bytes,
                    dtype=np.uint8
                )

                frame = cv2.imdecode(
                    image_array,
                    cv2.IMREAD_COLOR
                )

                if frame is None:
                    raise ValueError("Image decoding failed")

            except (ValueError, binascii.Error) as error:
                await websocket.send_json({
                    "type": "error",
                    "message": f"Invalid image frame: {error}"
                })
                continue

            start_time = time.perf_counter()

            faces = await asyncio.to_thread(
                engine.process_frame,
                frame
            )

            inference_time_ms = (
                time.perf_counter() - start_time
            ) * 1000

            processing_fps = (
                1000 / inference_time_ms
                if inference_time_ms > 0
                else 0
            )

            frame_index += 1

            if frame_index % 25 == 0:
                print(
                    f"Frames processed: {frame_index} | "
                    f"Faces: {len(faces)} | "
                    f"Inference: {inference_time_ms:.2f} ms"
                )

            await websocket.send_json({
                "type": "frame_analysis",
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "frameIndex": frame_index,
                "processingFps": round(processing_fps, 2),
                "inferenceTimeMs": round(inference_time_ms, 2),
                "faces": faces
            })

    except WebSocketDisconnect:
        print("FaceTrack AI: WebSocket client disconnected")

    except Exception as error:
        print(
            f"FaceTrack AI: WebSocket processing error: "
            f"{type(error).__name__}: {error}"
        )

        try:
            await websocket.close(code=1011)
        except Exception:
            pass
