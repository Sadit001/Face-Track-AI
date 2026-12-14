
import base64
import binascii
from datetime import datetime, timezone

import cv2
import numpy as np
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

router = APIRouter()


@router.websocket("/ws/monitoring")
async def monitoring_websocket(websocket: WebSocket):
    await websocket.accept()

    print("FaceTrack AI: WebSocket client connected")

    frame_index = 0

    try:
        while True:
            message = await websocket.receive_json()

            if message.get("type") != "frame":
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
                # Remove the data URL prefix.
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

            frame_index += 1

            height, width = frame.shape[:2]

            if frame_index % 25 == 0:
                print(
                    f"Frames received: {frame_index} | "
                    f"Resolution: {width}x{height}"
                )

            await websocket.send_json({
                "type": "frame_received",
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "frameIndex": frame_index,
                "width": width,
                "height": height,
                "status": "received"
            })

    except WebSocketDisconnect:
        print("FaceTrack AI: WebSocket client disconnected")
