import type {
  BackendDetectionPayload,
  ConnectionStatus,
} from "@/types/monitoring";

export function getWsBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_WS_URL ?? "").trim().replace(/\/+$/, "");
}

export function isWsConfigured(): boolean {
  return getWsBaseUrl().length > 0;
}

export interface WebSocketClientCallbacks {
  onStatusChange: (status: ConnectionStatus, detail?: string) => void;
  onDetectionPayload: (payload: BackendDetectionPayload) => void;
  onError: (message: string) => void;
}

/**
 * Lightweight WebSocket client prepared for the future FastAPI /ws/monitoring endpoint.
 * Never fabricates a connected state or synthetic detection frames.
 */
export class FaceTrackWebSocketClient {
  private socket: WebSocket | null = null;
  private callbacks: WebSocketClientCallbacks;

  constructor(callbacks: WebSocketClientCallbacks) {
    this.callbacks = callbacks;
  }

  public connect(endpointPath = "/ws/monitoring"): void {
    const baseUrl = getWsBaseUrl();
    if (!baseUrl) {
      this.callbacks.onStatusChange(
        "disconnected",
        "NEXT_PUBLIC_WS_URL is not configured."
      );
      this.callbacks.onError(
        "AI backend WebSocket URL (NEXT_PUBLIC_WS_URL) is not configured yet."
      );
      return;
    }

    this.disconnect();
    this.callbacks.onStatusChange("connecting", "Connecting to FastAPI WebSocket...");

    try {
      const ws = new WebSocket(`${baseUrl}${endpointPath}`);
      this.socket = ws;

      ws.onopen = () => {
        this.callbacks.onStatusChange("connected", "Connected to FastAPI AI pipeline.");
      };

      ws.onmessage = (event: MessageEvent<string>) => {
        try {
          const parsed = JSON.parse(event.data) as BackendDetectionPayload;
          if (parsed && parsed.type === "frame_analysis") {
            this.callbacks.onDetectionPayload(parsed);
          }
        } catch {
          this.callbacks.onError("Received malformed frame payload from backend.");
        }
      };

      ws.onerror = () => {
        this.callbacks.onError(
          "WebSocket connection failed. Verify the FastAPI server is running."
        );
      };

      ws.onclose = () => {
        this.socket = null;
        this.callbacks.onStatusChange("disconnected", "WebSocket disconnected.");
      };
    } catch (err) {
      this.socket = null;
      const msg =
        err instanceof Error ? err.message : "Failed to initialize WebSocket.";
      this.callbacks.onStatusChange("disconnected", msg);
      this.callbacks.onError(msg);
    }
  }

  public sendFrame(base64Jpeg: string): boolean {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      return false;
    }
    this.socket.send(JSON.stringify({ type: "frame", data: base64Jpeg }));
    return true;
  }

  public disconnect(): void {
    if (this.socket) {
      this.socket.onopen = null;
      this.socket.onmessage = null;
      this.socket.onerror = null;
      this.socket.onclose = null;
      if (
        this.socket.readyState === WebSocket.OPEN ||
        this.socket.readyState === WebSocket.CONNECTING
      ) {
        this.socket.close();
      }
      this.socket = null;
    }
    this.callbacks.onStatusChange("disconnected");
  }
}
