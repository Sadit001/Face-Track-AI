import WebSocket from "ws";

const ws = new WebSocket("ws://127.0.0.1:8000/ws/monitoring");

ws.on("open", () => {
    console.log("WebSocket Connected!");

    ws.send(JSON.stringify({
        type: "frame",
        data: "test-frame-data"
    }));
});

ws.on("message", (data) => {
    console.log("Backend Response:");
    console.log(data.toString());
    ws.close();
});

ws.on("error", (error) => {
    console.error("WebSocket Error:", error.message);
});

ws.on("close", () => {
    console.log("WebSocket Disconnected.");
});